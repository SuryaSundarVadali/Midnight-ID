/**
 * IPFS Storage Service
 * Handles encrypted credential storage and retrieval
 */

export interface IPFSUploadResult {
  cid: string;
  url: string;
  size: number;
}

export interface EncryptedCredential {
  cipherText: string;
  iv: string;
  walletAddress: string;
  timestamp: number;
  version: string;
}

/**
 * Upload encrypted credential to IPFS
 */
export async function uploadToIPFS(
  cipherText: string,
  iv: string,
  walletAddress: string
): Promise<IPFSUploadResult> {
  const credential: EncryptedCredential = {
    cipherText,
    iv,
    walletAddress,
    timestamp: Date.now(),
    version: '1.0',
  };

  const blob = new Blob([JSON.stringify(credential)], { type: 'application/json' });

  // Option 1: Use IPFS HTTP API (e.g., Infura, Pinata)
  const ipfsGateway = import.meta.env.VITE_IPFS_API || 'https://api.pinata.cloud';

  try {
    const formData = new FormData();
    formData.append('file', blob);

    const response = await fetch(`${ipfsGateway}/pinning/pinFileToIPFS`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${import.meta.env.VITE_PINATA_JWT}`,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`IPFS upload failed: ${response.statusText}`);
    }

    const data = await response.json();
    const cid = data.IpfsHash;

    return {
      cid,
      url: `https://gateway.pinata.cloud/ipfs/${cid}`,
      size: blob.size,
    };
  } catch (error) {
    console.error('IPFS upload error:', error);
    throw new Error('Failed to upload to IPFS');
  }
}

/**
 * Download encrypted credential from IPFS
 */
export async function downloadFromIPFS(cid: string): Promise<EncryptedCredential> {
  const ipfsGateway = import.meta.env.VITE_IPFS_GATEWAY || 'https://gateway.pinata.cloud';
  const url = `${ipfsGateway}/ipfs/${cid}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`IPFS download failed: ${response.statusText}`);
    }

    const credential = await response.json();

    // Validate structure
    if (
      !credential.cipherText ||
      !credential.iv ||
      !credential.walletAddress ||
      !credential.version
    ) {
      throw new Error('Invalid credential format');
    }

    return credential;
  } catch (error) {
    console.error('IPFS download error:', error);
    throw new Error('Failed to download from IPFS');
  }
}

/**
 * Store credential CID in local storage
 */
export function storeCredentialCID(walletAddress: string, cid: string): void {
  const credentials = getStoredCredentials();
  credentials[walletAddress] = {
    cid,
    timestamp: Date.now(),
  };
  localStorage.setItem('zkid_credentials', JSON.stringify(credentials));
}

/**
 * Get credential CID for a wallet address
 */
export function getCredentialCID(walletAddress: string): string | null {
  const credentials = getStoredCredentials();
  return credentials[walletAddress]?.cid || null;
}

/**
 * Get all stored credentials
 */
function getStoredCredentials(): Record<string, { cid: string; timestamp: number }> {
  const stored = localStorage.getItem('zkid_credentials');
  return stored ? JSON.parse(stored) : {};
}

/**
 * Delete credential CID
 */
export function deleteCredentialCID(walletAddress: string): void {
  const credentials = getStoredCredentials();
  delete credentials[walletAddress];
  localStorage.setItem('zkid_credentials', JSON.stringify(credentials));
}

/**
 * Upload ZK proof to IPFS
 */
export async function uploadProofToIPFS(proof: any): Promise<IPFSUploadResult> {
  const blob = new Blob([JSON.stringify(proof)], { type: 'application/json' });
  const ipfsGateway = import.meta.env.VITE_IPFS_API || 'https://api.pinata.cloud';

  try {
    const formData = new FormData();
    formData.append('file', blob);

    const response = await fetch(`${ipfsGateway}/pinning/pinFileToIPFS`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${import.meta.env.VITE_PINATA_JWT}`,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Proof upload failed: ${response.statusText}`);
    }

    const data = await response.json();
    const cid = data.IpfsHash;

    return {
      cid,
      url: `https://gateway.pinata.cloud/ipfs/${cid}`,
      size: blob.size,
    };
  } catch (error) {
    console.error('Proof upload error:', error);
    throw new Error('Failed to upload proof to IPFS');
  }
}

/**
 * Download and verify proof from IPFS
 */
export async function downloadProofFromIPFS(cid: string): Promise<any> {
  const ipfsGateway = import.meta.env.VITE_IPFS_GATEWAY || 'https://gateway.pinata.cloud';
  const url = `${ipfsGateway}/ipfs/${cid}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Proof download failed: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Proof download error:', error);
    throw new Error('Failed to download proof from IPFS');
  }
}
