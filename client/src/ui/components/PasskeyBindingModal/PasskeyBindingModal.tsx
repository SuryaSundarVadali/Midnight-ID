import React from 'react';
import Modal from '../Modal/Modal';
import Button from '../Button/Button';
import { useAuth } from '../../../contexts/auth-context';

export interface PasskeyBindingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSkip?: () => void;
}

const PasskeyBindingModal: React.FC<PasskeyBindingModalProps> = ({ isOpen, onClose, onSkip }) => {
  const auth = useAuth();

  const handleBindPasskey = async () => {
    try {
      await auth.bindPasskey();
      // Modal will auto-close when passkey is bound
    } catch (error) {
      console.error('Passkey binding failed:', error);
    }
  };

  const handleSkip = () => {
    onSkip?.();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Set Up Passkey Login"
      subtitle="Secure your account with biometric authentication"
      size="medium"
    >
      <div className="space-y-6">
        {/* Hero section */}
        <div className="text-center py-4">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-blue-primary to-purple-primary mb-4">
            <svg className="h-10 w-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </div>
          <h3 className="text-h5 font-bold text-text-primary mb-2">
            Make Future Logins Seamless
          </h3>
          <p className="text-body text-text-secondary max-w-md mx-auto">
            Use your fingerprint, face recognition, or device PIN to securely access your account
            without connecting your wallet every time.
          </p>
        </div>

        {/* Benefits list */}
        <div className="grid gap-4">
          <div className="flex items-start space-x-3 p-4 rounded-lg bg-background-secondary">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-success/20 flex items-center justify-center">
              <svg className="h-5 w-5 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h4 className="text-small font-semibold text-text-primary mb-1">Instant Login</h4>
              <p className="text-small text-text-secondary">
                Skip wallet connection and sign in with just a touch or glance
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3 p-4 rounded-lg bg-background-secondary">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-success/20 flex items-center justify-center">
              <svg className="h-5 w-5 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h4 className="text-small font-semibold text-text-primary mb-1">Highly Secure</h4>
              <p className="text-small text-text-secondary">
                Passkeys use cryptographic keys stored securely on your device
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3 p-4 rounded-lg bg-background-secondary">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-success/20 flex items-center justify-center">
              <svg className="h-5 w-5 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <h4 className="text-small font-semibold text-text-primary mb-1">Wallet Bound</h4>
              <p className="text-small text-text-secondary">
                Your passkey is cryptographically linked to your wallet address
              </p>
            </div>
          </div>
        </div>

        {/* Warning for browser support */}
        {!auth.isPasskeyEnabled && (
          <div className="rounded-lg border border-warning/40 bg-warning/10 p-4">
            <div className="flex items-start space-x-3">
              <svg className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div className="flex-1">
                <p className="text-small font-semibold text-warning mb-1">
                  Browser Not Supported
                </p>
                <p className="text-small text-text-secondary">
                  Your browser doesn't support passkeys. Try Chrome, Edge, or Safari.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Status indicator */}
        {auth.authState === 'passkey_binding' && (
          <div className="rounded-lg border border-border-primary bg-background-input p-4">
            <div className="flex items-center space-x-3">
              <div className="animate-spin h-5 w-5 border-2 border-blue-primary border-t-transparent rounded-full" />
              <span className="text-small text-text-secondary">
                Follow the prompts on your device to create a passkey...
              </span>
            </div>
          </div>
        )}

        {/* Error display */}
        {auth.error && (
          <div className="rounded-lg border border-error/40 bg-error/10 px-4 py-3 text-small text-error">
            {auth.error}
          </div>
        )}

        {/* Action buttons */}
        <div className="flex flex-col-reverse sm:flex-row gap-3">
          <Button
            variant="secondary"
            size="large"
            onClick={handleSkip}
            disabled={auth.isLoading}
            className="flex-1"
          >
            Maybe Later
          </Button>
          <Button
            variant="primary"
            size="large"
            onClick={handleBindPasskey}
            loading={auth.isLoading}
            disabled={!auth.isPasskeyEnabled || auth.authState === 'passkey_binding'}
            className="flex-1"
          >
            {auth.authState === 'passkey_binding' ? 'Setting Up...' : 'Set Up Passkey'}
          </Button>
        </div>

        {/* Privacy note */}
        <div className="rounded-lg bg-background-secondary p-3">
          <p className="text-micro text-text-muted text-center">
            🔒 Your passkey never leaves your device. We cannot access or recover it.
          </p>
        </div>
      </div>
    </Modal>
  );
};

export default PasskeyBindingModal;
