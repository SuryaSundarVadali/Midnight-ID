import { Buffer } from 'buffer';

const AES_GCM_IV_LENGTH = 12;
const HKDF_INFO = 'midnight-id-vault';

const getCrypto = (): Crypto => {
  if (!globalThis.crypto || !globalThis.crypto.subtle) {
    throw new Error('Web Crypto API is not available');
  }

  return globalThis.crypto;
};

const toBytes = (value: string): Uint8Array => {
  const encoded = new TextEncoder().encode(value);
  return new Uint8Array(encoded);
};

const concatBytes = (left: Uint8Array, right: Uint8Array): Uint8Array => {
  const output = new Uint8Array(left.length + right.length);
  output.set(left, 0);
  output.set(right, left.length);
  return output;
};

const normalizeToBytes = (data: any): Uint8Array => {
  if (data instanceof Uint8Array) {
    return data;
  }

  if (data instanceof ArrayBuffer) {
    return new Uint8Array(data);
  }

  if (typeof data === 'string') {
    return toBytes(data);
  }

  return toBytes(JSON.stringify(data));
};

export async function deriveKeyFromSignature(signature: string, salt: string): Promise<CryptoKey> {
  const crypto = getCrypto();
  const signatureBytes = toBytes(signature);
  const saltBytes = toBytes(salt);

  // Use HKDF so the same signature deterministically yields the same vault key.
  const keyMaterial = await crypto.subtle.importKey('raw', signatureBytes.buffer as ArrayBuffer, 'HKDF', false, [
    'deriveKey',
  ]);

  const infoBytes = toBytes(HKDF_INFO);
  return crypto.subtle.deriveKey(
    {
      name: 'HKDF',
      hash: 'SHA-256',
      salt: saltBytes.buffer as ArrayBuffer,
      info: infoBytes.buffer as ArrayBuffer,
    },
    keyMaterial,
    {
      name: 'AES-GCM',
      length: 256,
    },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptFile(data: any, key: CryptoKey): Promise<Buffer> {
  const crypto = getCrypto();
  const iv = crypto.getRandomValues(new Uint8Array(AES_GCM_IV_LENGTH));
  const plaintext = normalizeToBytes(data);

  const ciphertext = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv,
    },
    key,
    plaintext.buffer as ArrayBuffer
  );

  const payload = concatBytes(iv, new Uint8Array(ciphertext));
  return Buffer.from(payload);
}

export async function decryptFile(
  payload: Buffer | Uint8Array | ArrayBuffer,
  key: CryptoKey
): Promise<Uint8Array> {
  const crypto = getCrypto();
  const bytes = normalizeToBytes(payload);

  if (bytes.length <= AES_GCM_IV_LENGTH) {
    throw new Error('Encrypted payload is too short');
  }

  const iv = bytes.slice(0, AES_GCM_IV_LENGTH);
  const ciphertext = bytes.slice(AES_GCM_IV_LENGTH);

  const plaintext = await crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: new Uint8Array(iv),
    },
    key,
    new Uint8Array(ciphertext).buffer as ArrayBuffer
  );

  return new Uint8Array(plaintext as ArrayBuffer);
}

export async function decryptJson<T>(
  payload: Buffer | Uint8Array | ArrayBuffer,
  key: CryptoKey
): Promise<T> {
  const plaintext = await decryptFile(payload, key);
  const decoded = new TextDecoder().decode(plaintext);
  return JSON.parse(decoded) as T;
}

// SECURITY NOTE: If using MPC wallets, ensure signature generation is deterministic.
// Non-deterministic signatures require a separate user secret for stable key derivation.
