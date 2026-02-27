import React, { useEffect, useState } from 'react';
import Modal from '../Modal/Modal';
import Button from '../Button/Button';
import Input from '../Input/Input';
import { useWallet } from '../../../wallet';
import { useAuth } from '../../../contexts/auth-context';

const LACE_CHROME_STORE_URL = 'https://chromewebstore.google.com/';

export interface ConnectWalletModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnected?: () => void;
}

const ConnectWalletModal: React.FC<ConnectWalletModalProps> = ({
  isOpen,
  onClose,
  onConnected,
}) => {
  const { connectLace, loginWithMPC, isConnecting, error, isConnected } = useWallet();
  const auth = useAuth();
  const [email, setEmail] = useState('');
  const [hasNotified, setHasNotified] = useState(false);
  const [laceAvailable, setLaceAvailable] = useState(false);
  const [showPasskeyLogin, setShowPasskeyLogin] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLaceAvailable(Boolean(window?.midnight?.mnLace));
      // Check if passkey is available
      if (auth.isPasskeyEnabled) {
        setShowPasskeyLogin(true);
      }
    }
  }, [isOpen, auth.isPasskeyEnabled]);

  useEffect(() => {
    if (isOpen && (isConnected || auth.authState === 'authenticated') && !hasNotified) {
      setHasNotified(true);
      onConnected?.();
    }

    if (!isConnected && hasNotified) {
      setHasNotified(false);
    }
  }, [hasNotified, isConnected, auth.authState, isOpen, onConnected]);

  const handleLaceConnect = async () => {
    await connectLace();
    // Request encryption signature after connection
    if (isConnected) {
      setTimeout(() => {
        auth.requestEncryptionSignature().catch(console.error);
      }, 500);
    }
  };

  const handleMpcLogin = async () => {
    await loginWithMPC(email.trim());
  };

  const handlePasskeyLogin = async () => {
    try {
      await auth.loginWithPasskey();
    } catch (error: any) {
      console.error('Passkey login failed:', error);
      // Fallback to wallet login
      setShowPasskeyLogin(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Connect your wallet"
      subtitle="Choose a Midnight-compatible wallet to continue"
      size="medium"
    >
      <div className="space-y-6">
        {/* Passkey Login (if available and returning user) */}
        {showPasskeyLogin && auth.isPasskeyEnabled && (
          <div className="p-5 rounded-lg border-2 border-blue-primary bg-info-bg">
            <div className="flex items-center space-x-3 mb-4">
              <div className="h-12 w-12 rounded-full bg-blue-primary text-text-primary flex items-center justify-center">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                </svg>
              </div>
              <div>
                <p className="text-h6 font-bold text-text-primary">Welcome Back! 🔐</p>
                <p className="text-small text-text-secondary">Sign in with your passkey</p>
              </div>
            </div>
            <Button
              variant="primary"
              size="large"
              fullWidth
              onClick={handlePasskeyLogin}
              loading={auth.isLoading}
            >
              Sign in with Passkey
            </Button>
            <button
              onClick={() => setShowPasskeyLogin(false)}
              className="text-small text-text-muted hover:text-text-secondary mt-3 w-full text-center"
            >
              Use wallet instead
            </button>
          </div>
        )}

        {/* Wallet Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-lg border border-border-primary bg-background-card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 rounded-full bg-blue-primary/15 text-blue-primary flex items-center justify-center">
                  <span className="text-lg font-bold">L</span>
                </div>
                <div>
                  <p className="text-body font-semibold text-text-primary">Browser Wallet</p>
                  <p className="text-small text-text-secondary">Lace for Midnight</p>
                </div>
              </div>
              {!laceAvailable && (
                <a
                  href={LACE_CHROME_STORE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="text-small text-blue-primary hover:text-blue-light"
                >
                  Install
                </a>
              )}
            </div>
            <p className="text-small text-text-secondary mb-4">
              Use the Lace extension to prove and sign directly in your browser.
            </p>
            <Button
              variant="primary"
              size="medium"
              fullWidth
              onClick={handleLaceConnect}
              disabled={!laceAvailable}
              loading={isConnecting}
            >
              Connect Lace
            </Button>
          </div>

          <div className="p-5 rounded-lg border border-border-primary bg-background-card">
            <div className="flex items-center space-x-3 mb-4">
              <div className="h-10 w-10 rounded-full bg-yellow-primary/15 text-yellow-primary flex items-center justify-center">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4h16v16H4V4zm0 4h16M8 4v16"
                  />
                </svg>
              </div>
              <div>
                <p className="text-body font-semibold text-text-primary">Log in with Email</p>
                <p className="text-small text-text-secondary">Embedded MPC Wallet</p>
              </div>
            </div>
            <p className="text-small text-text-secondary mb-4">
              Generate proofs locally, then sign via MPC without an extension.
            </p>
            <div className="space-y-3">
              <Input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
              />
              <Button
                variant="secondary"
                size="medium"
                fullWidth
                onClick={handleMpcLogin}
                disabled={!email.trim()}
                loading={isConnecting}
              >
                Log in with Email
              </Button>
            </div>
          </div>
        </div>

        {/* Authentication Status */}
        {auth.authState !== 'disconnected' && (
          <div className="rounded-lg border border-border-primary bg-background-input p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-small text-text-secondary">Auth Status:</span>
              <span className="text-small font-medium text-blue-primary capitalize">
                {auth.authState.replace(/_/g, ' ')}
              </span>
            </div>
            {auth.walletAddress && (
              <div className="flex items-center justify-between">
                <span className="text-small text-text-secondary">Wallet:</span>
                <code className="text-micro font-mono text-text-primary">
                  {auth.walletAddress.slice(0, 10)}...{auth.walletAddress.slice(-8)}
                </code>
              </div>
            )}
            {auth.authState === 'signature_verified' && !auth.hasPasskey && auth.isPasskeyEnabled && (
              <div className="mt-4 pt-4 border-t border-border-primary">
                <p className="text-small text-text-secondary mb-3">
                  🔐 Secure your account with a passkey for easier future logins
                </p>
                <Button
                  variant="secondary"
                  size="small"
                  fullWidth
                  onClick={() => auth.bindPasskey().catch(console.error)}
                  loading={auth.isLoading}
                >
                  Set up Passkey
                </Button>
              </div>
            )}
          </div>
        )}

        {(error || auth.error) && (
          <div className="rounded-lg border border-error/40 bg-error/10 px-4 py-3 text-small text-error">
            {error || auth.error}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default ConnectWalletModal;
