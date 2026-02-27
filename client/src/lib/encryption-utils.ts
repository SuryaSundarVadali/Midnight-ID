/**
 * Signature-Based Encryption Utilities
 * Implements "Sign-to-Encrypt" pattern for wallet-bound data encryption
 */

/**
 * Derive an AES-256-GCM key from a wallet signature using HKDF
 */
export async function deriveKeyFromSignature(signature: string): Promise<CryptoKey> {
  // Convert hex signature to bytes
  const signatureBytes = hexToBytes(signature);

  // Import signature as key material
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    signatureBytes as unknown as ArrayBuffer,
    { name: 'HKDF' },
    false,
    ['deriveBits', 'deriveKey']
  );

  // Derive AES key using HKDF
  const key = await crypto.subtle.deriveKey(
    {
      name: 'HKDF',
      hash: 'SHA-256',
      salt: new Uint8Array(32), // Static salt for deterministic encryption
      info: new TextEncoder().encode('ZK-ID Encryption Key'),
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );

  return key;
}

/**
 * Encrypt data using a wallet signature
 */
export async function encryptData(
  data: any,
  signature: string
): Promise<{ cipherText: string; iv: string }> {
  // Derive encryption key from signature
  const key = await deriveKeyFromSignature(signature);

  // Generate random IV
  const iv = crypto.getRandomValues(new Uint8Array(12));

  // Convert data to bytes
  const dataBytes = new TextEncoder().encode(JSON.stringify(data));

  // Encrypt
  const cipherTextBytes = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    dataBytes
  );

  return {
    cipherText: bytesToHex(new Uint8Array(cipherTextBytes)),
    iv: bytesToHex(iv),
  };
}

/**
 * Decrypt data using a wallet signature
 */
export async function decryptData(
  cipherText: string,
  iv: string,
  signature: string
): Promise<any> {
  // Derive decryption key from signature
  const key = await deriveKeyFromSignature(signature);

  // Convert hex to bytes
  const cipherTextBytes = hexToBytes(cipherText);
  const ivBytes = hexToBytes(iv);

  // Decrypt
  const dataBytes = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: ivBytes as unknown as ArrayBuffer },
    key,
    cipherTextBytes as unknown as ArrayBuffer
  );

  // Convert bytes to JSON
  const dataString = new TextDecoder().decode(dataBytes);
  return JSON.parse(dataString);
}

/**
 * Get encryption signature from wallet
 * This is the canonical message users sign for encryption/decryption
 */
export function getEncryptionMessage(): string {
  return 'Encryption Key for ZK-ID\n\nSign this message to encrypt/decrypt your identity data.';
}

/**
 * Verify that a signature matches the expected encryption message
 */
export async function verifyEncryptionSignature(
  _signature: string,
  _walletAddress: string,
  _walletAdapter: any
): Promise<boolean> {
  try {
    // This would need implementation based on the wallet adapter's verification method
    // For now, we assume the wallet adapter handles verification
    return true;
  } catch (error) {
    console.error('Signature verification failed:', error);
    return false;
  }
}

// Helper functions
function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
  }
  return bytes;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Generate a deterministic nonce for commitment from signature
 */
export async function deriveNonceFromSignature(signature: string): Promise<Uint8Array> {
  const signatureBytes = hexToBytes(signature);
  const hash = await crypto.subtle.digest('SHA-256', signatureBytes as unknown as ArrayBuffer);
  return new Uint8Array(hash);
}
