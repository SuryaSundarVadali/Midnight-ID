/**
 * Authentication Context with Passkey Integration
 * Manages: Wallet Connection -> Signature -> Passkey Binding -> Dashboard
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useWallet } from '../wallet/useWallet';
import {
  createPasskey,
  authenticateWithPasskey,
  isPasskeySupported,
  storePasskeyBinding,
  getWalletForPasskey,
  hasPasskeyForWallet,
} from '../lib/passkey-utils';
import { getEncryptionMessage } from '../lib/encryption-utils';

export type AuthState =
  | 'disconnected'
  | 'wallet_connected'
  | 'signature_pending'
  | 'signature_verified'
  | 'passkey_binding'
  | 'passkey_bound'
  | 'authenticated';

export interface AuthContextValue {
  // State
  authState: AuthState;
  walletAddress: string | null;
  encryptionSignature: string | null;
  isPasskeyEnabled: boolean;
  hasPasskey: boolean;

  // Actions
  connectWallet: () => Promise<void>;
  requestEncryptionSignature: () => Promise<string>;
  bindPasskey: () => Promise<void>;
  loginWithPasskey: () => Promise<void>;
  loginWithWallet: () => Promise<void>;
  logout: () => void;

  // Status
  isLoading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const wallet = useWallet();

  const [authState, setAuthState] = useState<AuthState>('disconnected');
  const [encryptionSignature, setEncryptionSignature] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isPasskeyEnabled = isPasskeySupported();
  const hasPasskey =
    wallet.address && wallet.isConnected ? hasPasskeyForWallet(wallet.address) : false;

  // Update auth state when wallet connection changes
  useEffect(() => {
    if (wallet.isConnected && wallet.address) {
      if (hasPasskey) {
        setAuthState('passkey_bound');
      } else {
        setAuthState('wallet_connected');
      }
    } else {
      setAuthState('disconnected');
    }
  }, [wallet.isConnected, wallet.address, hasPasskey]);

  /**
   * Connect wallet (Lace/MPC)
   */
  const connectWallet = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // This will trigger the wallet selection modal
      // Implementation depends on your wallet integration
      // For now, we assume useWallet() handles this
      if (!wallet.isConnected) {
        throw new Error('Please connect your wallet first');
      }

      setAuthState('wallet_connected');
    } catch (err: any) {
      setError(err.message);
      console.error('Wallet connection failed:', err);
    } finally {
      setIsLoading(false);
    }
  }, [wallet]);

  /**
   * Request encryption signature from wallet
   */
  const requestEncryptionSignature = useCallback(async (): Promise<string> => {
    if (!wallet.address || !wallet.isConnected) {
      throw new Error('Wallet not connected');
    }

    setIsLoading(true);
    setError(null);
    setAuthState('signature_pending');

    try {
      const message = getEncryptionMessage();

      // Request signature from wallet
      // This needs to be implemented based on your wallet adapter
      const signature = await requestWalletSignature(wallet, message);

      setEncryptionSignature(signature);
      setAuthState('signature_verified');

      return signature;
    } catch (err: any) {
      setError(err.message);
      setAuthState('wallet_connected');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [wallet]);

  /**
   * Bind passkey to current wallet
   */
  const bindPasskey = useCallback(async () => {
    if (!wallet.address || !encryptionSignature) {
      throw new Error('Wallet signature required');
    }

    if (hasPasskey) {
      console.log('Passkey already bound');
      setAuthState('passkey_bound');
      return;
    }

    setIsLoading(true);
    setError(null);
    setAuthState('passkey_binding');

    try {
      // Create passkey
      const registrationResponse = await createPasskey(wallet.address, encryptionSignature);

      // Store binding (in production, this should be stored in backend)
      storePasskeyBinding(
        registrationResponse.id,
        wallet.address,
        registrationResponse.response.publicKey || ''
      );

      setAuthState('passkey_bound');
      console.log('✅ Passkey successfully bound to wallet');
    } catch (err: any) {
      setError(err.message);
      setAuthState('signature_verified');
      console.error('Passkey binding failed:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [wallet.address, encryptionSignature, hasPasskey]);

  /**
   * Login with passkey (returning user)
   */
  const loginWithPasskey = useCallback(async () => {
    if (!isPasskeyEnabled) {
      throw new Error('Passkeys not supported');
    }

    setIsLoading(true);
    setError(null);

    try {
      // Generate challenge
      const challenge = generateChallenge();

      // Authenticate with passkey
      const authResponse = await authenticateWithPasskey(challenge);

      // Get associated wallet address
      const associatedWallet = getWalletForPasskey(authResponse.id);

      if (!associatedWallet) {
        throw new Error('No wallet bound to this passkey');
      }

      // TODO: Connect to the associated wallet automatically
      // This would require storing wallet connection details
      // For now, we just verify the passkey exists

      setAuthState('authenticated');
      console.log('✅ Logged in with passkey');
    } catch (err: any) {
      setError(err.message);
      console.error('Passkey login failed:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [isPasskeyEnabled]);

  /**
   * Login with wallet (fallback)
   */
  const loginWithWallet = useCallback(async () => {
    await connectWallet();
    const signature = await requestEncryptionSignature();

    if (signature) {
      setAuthState('authenticated');
    }
  }, [connectWallet, requestEncryptionSignature]);

  /**
   * Logout
   */
  const logout = useCallback(() => {
    wallet.disconnect();
    setEncryptionSignature(null);
    setAuthState('disconnected');
    setError(null);
  }, [wallet]);

  const value: AuthContextValue = {
    authState,
    walletAddress: wallet.address,
    encryptionSignature,
    isPasskeyEnabled,
    hasPasskey,
    connectWallet,
    requestEncryptionSignature,
    bindPasskey,
    loginWithPasskey,
    loginWithWallet,
    logout,
    isLoading,
    error,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Helper functions

function generateChallenge(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function requestWalletSignature(wallet: any, message: string): Promise<string> {
  // TODO: Implement based on your wallet adapter
  // For Lace, this might be:
  // const signature = await window.cardano.signData(address, message);

  // For now, return a mock signature
  // In production, this MUST call the actual wallet API
  console.warn('Using mock signature - implement wallet.signMessage()');

  const encoder = new TextEncoder();
  const data = encoder.encode(message + wallet.address);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}
