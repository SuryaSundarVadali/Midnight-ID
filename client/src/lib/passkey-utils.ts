/**
 * WebAuthn/Passkey Utilities
 * Handles passkey creation, authentication, and wallet binding
 */

import {
  startRegistration,
  startAuthentication,
  browserSupportsWebAuthn,
} from '@simplewebauthn/browser';
import type {
  RegistrationResponseJSON,
  AuthenticationResponseJSON,
} from '@simplewebauthn/types';

export interface PasskeyRegistrationOptions {
  walletAddress: string;
  challenge: string;
}

export interface PasskeyAuthenticationOptions {
  challenge: string;
}

export interface PasskeyCredential {
  id: string;
  publicKey: string;
  walletAddress: string;
  createdAt: number;
}

/**
 * Convert string to base64url encoding (URL-safe base64)
 */
function toBase64Url(data: string): string {
  // Convert string to UTF-8 bytes
  const bytes = new TextEncoder().encode(data);
  // Convert to regular base64
  let base64 = '';
  const len = bytes.length;
  for (let i = 0; i < len; i++) {
    base64 += String.fromCharCode(bytes[i]);
  }
  base64 = btoa(base64);
  // Convert to base64url
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

/**
 * Generate a random challenge for authentication
 */
function generateChallenge(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return toBase64Url(Array.from(array, b => String.fromCharCode(b)).join(''));
}

/**
 * Check if browser supports WebAuthn/Passkeys
 */
export function isPasskeySupported(): boolean {
  return browserSupportsWebAuthn();
}

/**
 * Create a new Passkey and bind it to a wallet address
 */
export async function createPasskey(
  walletAddress: string,
  signature: string
): Promise<RegistrationResponseJSON> {
  if (!isPasskeySupported()) {
    throw new Error('Passkeys are not supported in this browser');
  }

  // Create base64url encoded challenge from signature
  const challenge = toBase64Url(signature);
  // Create base64url encoded user ID from wallet address
  const userId = toBase64Url(walletAddress);

  // Generate registration options
  const registrationOptions = {
    challenge: challenge,
    rp: {
      name: 'Midnight ZK-ID',
      id: window.location.hostname,
    },
    user: {
      id: userId,
      name: walletAddress,
      displayName: `Midnight Wallet ${walletAddress.slice(0, 8)}...`,
    },
    pubKeyCredParams: [
      { alg: -7, type: 'public-key' as const }, // ES256
      { alg: -257, type: 'public-key' as const }, // RS256
    ],
    authenticatorSelection: {
      authenticatorAttachment: 'platform' as const,
      userVerification: 'required' as const,
      residentKey: 'required' as const,
    },
    timeout: 60000,
    attestation: 'none' as const,
  };

  try {
    const registrationResponse = await startRegistration({ optionsJSON: registrationOptions });
    return registrationResponse;
  } catch (error: any) {
    console.error('Passkey registration failed:', error);
    throw new Error(`Failed to create passkey: ${error.message}`);
  }
}

/**
 * Authenticate using an existing Passkey
 */
export async function authenticateWithPasskey(
  challenge?: string
): Promise<AuthenticationResponseJSON> {
  if (!isPasskeySupported()) {
    throw new Error('Passkeys are not supported in this browser');
  }

  // Generate a random challenge if not provided, otherwise encode the provided one
  const encodedChallenge = challenge ? toBase64Url(challenge) : generateChallenge();

  const authenticationOptions = {
    challenge: encodedChallenge,
    rpId: window.location.hostname,
    userVerification: 'required' as const,
    timeout: 60000,
  };

  try {
    const authenticationResponse = await startAuthentication({ optionsJSON: authenticationOptions });
    return authenticationResponse;
  } catch (error: any) {
    console.error('Passkey authentication failed:', error);
    throw new Error(`Failed to authenticate with passkey: ${error.message}`);
  }
}

/**
 * Get list of available passkeys for the current domain
 */
export async function getAvailablePasskeys(): Promise<boolean> {
  if (!isPasskeySupported()) {
    return false;
  }

  try {
    // Check if conditional mediation is available
    const available = await (PublicKeyCredential as any).isConditionalMediationAvailable?.();
    return !!available;
  } catch {
    return false;
  }
}

/**
 * Store passkey binding in localStorage (temporary solution)
 * In production, this should be stored in a backend database
 */
export function storePasskeyBinding(
  credentialId: string,
  walletAddress: string,
  publicKey: string
): void {
  const bindings = getPasskeyBindings();
  bindings[credentialId] = {
    id: credentialId,
    publicKey,
    walletAddress,
    createdAt: Date.now(),
  };
  localStorage.setItem('zkid_passkey_bindings', JSON.stringify(bindings));
}

/**
 * Get all passkey bindings
 */
export function getPasskeyBindings(): Record<string, PasskeyCredential> {
  const stored = localStorage.getItem('zkid_passkey_bindings');
  return stored ? JSON.parse(stored) : {};
}

/**
 * Get wallet address associated with a passkey credential ID
 */
export function getWalletForPasskey(credentialId: string): string | null {
  const bindings = getPasskeyBindings();
  return bindings[credentialId]?.walletAddress || null;
}

/**
 * Check if a wallet has a bound passkey
 */
export function hasPasskeyForWallet(walletAddress: string): boolean {
  const bindings = getPasskeyBindings();
  return Object.values(bindings).some((b) => b.walletAddress === walletAddress);
}

/**
 * Delete passkey binding
 */
export function removePasskeyBinding(credentialId: string): void {
  const bindings = getPasskeyBindings();
  delete bindings[credentialId];
  localStorage.setItem('zkid_passkey_bindings', JSON.stringify(bindings));
}
