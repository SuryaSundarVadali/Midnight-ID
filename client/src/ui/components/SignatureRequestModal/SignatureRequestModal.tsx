import React from 'react';
import Modal from '../Modal/Modal';
import Button from '../Button/Button';
import { useAuth } from '../../../contexts/auth-context';

export interface SignatureRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SignatureRequestModal: React.FC<SignatureRequestModalProps> = ({ isOpen, onClose }) => {
  const auth = useAuth();

  const handleSignRequest = async () => {
    try {
      await auth.requestEncryptionSignature();
      // Modal will auto-close when signature is verified
    } catch (error) {
      console.error('Signature request failed:', error);
    }
  };

  const handleSkip = () => {
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Sign Message for Encryption"
      subtitle="Your signature is used to encrypt your identity data"
      size="medium"
    >
      <div className="space-y-6">
        {/* Explanation */}
        <div className="rounded-lg border border-info bg-info-bg p-4">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <svg
                className="h-6 w-6 text-blue-primary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div className="flex-1">
              <h4 className="text-small font-semibold text-text-primary mb-2">
                Why do we need your signature?
              </h4>
              <ul className="text-small text-text-secondary space-y-2">
                <li className="flex items-start">
                  <span className="text-blue-primary mr-2">•</span>
                  <span>Your signature generates a unique encryption key</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-primary mr-2">•</span>
                  <span>Only you can decrypt your data with this signature</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-primary mr-2">•</span>
                  <span>No keys are stored - your wallet is the key</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-primary mr-2">•</span>
                  <span>This signature is NOT a blockchain transaction</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Status indicator */}
        {auth.authState === 'signature_pending' && (
          <div className="rounded-lg border border-border-primary bg-background-input p-4">
            <div className="flex items-center space-x-3">
              <div className="animate-spin h-5 w-5 border-2 border-blue-primary border-t-transparent rounded-full" />
              <span className="text-small text-text-secondary">
                Waiting for signature in your wallet...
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
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            variant="secondary"
            size="large"
            onClick={handleSkip}
            disabled={auth.isLoading}
            className="flex-1"
          >
            Skip for Now
          </Button>
          <Button
            variant="primary"
            size="large"
            onClick={handleSignRequest}
            loading={auth.isLoading}
            disabled={auth.authState === 'signature_pending'}
            className="flex-1"
          >
            {auth.authState === 'signature_pending' ? 'Signing...' : 'Sign Message'}
          </Button>
        </div>

        {/* Additional info */}
        <div className="rounded-lg bg-background-secondary p-3">
          <p className="text-micro text-text-muted text-center">
            💡 You can enable passkey login after signing to make future logins seamless
          </p>
        </div>
      </div>
    </Modal>
  );
};

export default SignatureRequestModal;
