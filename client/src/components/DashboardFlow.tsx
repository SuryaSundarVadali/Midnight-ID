/**
 * Dashboard Flow Component
 * Visual transition: Upload -> Encrypt -> IPFS -> Ready
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/auth-context';
import { parseAadhaarXML } from '../aadhaar/parser';
import { createValidator } from '../aadhaar/validator';
import { encryptData } from '../lib/encryption-utils';
import { uploadToIPFS, storeCredentialCID } from '../lib/ipfs-service';
import { generateProof } from '../lib/midnight-proof-service';
import Button from '../ui/components/Button/Button';
import Card, { CardContent, CardHeader } from '../ui/components/Card/Card';

type FlowState =
  | 'idle'
  | 'uploading'
  | 'parsing'
  | 'encrypting'
  | 'ipfs_upload'
  | 'ready'
  | 'generating_proof'
  | 'proof_complete';

interface FlowStep {
  id: FlowState;
  label: string;
  icon: string;
}

const FLOW_STEPS: FlowStep[] = [
  { id: 'uploading', label: 'Upload Aadhaar XML', icon: '📄' },
  { id: 'parsing', label: 'Parsing & Validating', icon: '🔍' },
  { id: 'encrypting', label: 'Encrypting Data', icon: '🔐' },
  { id: 'ipfs_upload', label: 'Uploading to IPFS', icon: '☁️' },
  { id: 'ready', label: 'Ready for Verification', icon: '✅' },
];

export default function DashboardFlow() {
  const auth = useAuth();

  const [flowState, setFlowState] = useState<FlowState>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [credentialCID, setCredentialCID] = useState<string | null>(null);
  const [proofCID, setProofCID] = useState<string | null>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setFlowState('uploading');
    setProgress(10);

    try {
      // Step 1: Read file
      const xmlContent = await file.text();
      setProgress(20);

      // Step 2: Parse and validate
      setFlowState('parsing');
      const validator = createValidator('../../../config/uidai-cert.pem');
      const aadhaarData = await parseAadhaarXML(xmlContent, validator);
      setProgress(40);

      // Step 3: Request encryption signature
      if (!auth.encryptionSignature) {
        const signature = await auth.requestEncryptionSignature();
        if (!signature) {
          throw new Error('Encryption signature required');
        }
      }

      // Step 4: Encrypt data
      setFlowState('encrypting');
      const { cipherText, iv } = await encryptData(
        { aadhaar: aadhaarData },
        auth.encryptionSignature!
      );
      setProgress(60);

      // Step 5: Upload to IPFS
      setFlowState('ipfs_upload');
      const { cid } = await uploadToIPFS(cipherText, iv, auth.walletAddress!);
      setProgress(80);

      // Step 6: Store CID
      storeCredentialCID(auth.walletAddress!, cid);
      setCredentialCID(cid);
      setProgress(100);

      // Step 7: Complete
      setFlowState('ready');

      // Optionally bind passkey after successful upload
      if (!auth.hasPasskey && auth.isPasskeyEnabled) {
        setTimeout(() => {
          auth.bindPasskey().catch(console.error);
        }, 1000);
      }
    } catch (err: any) {
      console.error('Upload flow failed:', err);
      setError(err.message);
      setFlowState('idle');
    }
  };

  const handleGenerateProof = async () => {
    if (!credentialCID || !auth.encryptionSignature || !auth.walletAddress) {
      setError('Missing required data for proof generation');
      return;
    }

    setFlowState('generating_proof');
    setProgress(0);
    setError(null);

    try {
      // Mock request ID - in production, this comes from verifier
      const requestId = '0x' + '1'.repeat(64);

      const result = await generateProof(
        {
          requestId,
          encryptedData: { cipherText: '', iv: '' }, // This should be fetched from IPFS using credentialCID
          walletAddress: auth.walletAddress,
          signature: auth.encryptionSignature,
          requirements: {
            minAge: 18,
            requireCitizenship: true,
          },
        },
        (status, progress) => {
          console.log(status, progress);
          setProgress(progress);
        }
      );

      if (result.success && result.proofCID) {
        setProofCID(result.proofCID);
        setFlowState('proof_complete');
      } else {
        throw new Error(result.error || 'Proof generation failed');
      }
    } catch (err: any) {
      console.error('Proof generation failed:', err);
      setError(err.message);
      setFlowState('ready');
    }
  };

  const getCurrentStepIndex = () => {
    return FLOW_STEPS.findIndex((step) => step.id === flowState);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Auth Status */}
      <Card className="mb-8">
        <CardHeader title="Authentication Status" />
        <CardContent>
          <div className="space-y-3">
            <StatusRow
              label="Wallet"
              status={auth.walletAddress ? 'connected' : 'disconnected'}
              value={auth.walletAddress ? `${auth.walletAddress.slice(0, 10)}...` : 'Not connected'}
            />
            <StatusRow
              label="Encryption Key"
              status={auth.encryptionSignature ? 'signed' : 'pending'}
              value={auth.encryptionSignature ? 'Ready' : 'Sign message to enable'}
            />
            <StatusRow
              label="Passkey"
              status={auth.hasPasskey ? 'bound' : 'not-bound'}
              value={
                auth.hasPasskey
                  ? '✅ Bound'
                  : auth.isPasskeyEnabled
                    ? '⚠️ Available (not bound)'
                    : '❌ Not supported'
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Upload Flow */}
      <Card className="mb-8">
        <CardHeader
          title="Credential Management"
          subtitle="Upload and encrypt your Aadhaar data"
        />
        <CardContent>
          {/* Progress Steps */}
          {flowState !== 'idle' && flowState !== 'ready' && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                {FLOW_STEPS.map((step, index) => {
                  const currentIndex = getCurrentStepIndex();
                  const isActive = index === currentIndex;
                  const isComplete = index < currentIndex;

                  return (
                    <React.Fragment key={step.id}>
                      <div className="flex flex-col items-center">
                        <motion.div
                          animate={{
                            scale: isActive ? 1.2 : 1,
                            backgroundColor: isComplete
                              ? '#00FF88'
                              : isActive
                                ? '#0066FF'
                                : '#2A2A2A',
                          }}
                          className="w-12 h-12 rounded-full flex items-center justify-center text-2xl mb-2"
                        >
                          {step.icon}
                        </motion.div>
                        <p className="text-small text-text-secondary text-center max-w-[80px]">
                          {step.label}
                        </p>
                      </div>
                      {index < FLOW_STEPS.length - 1 && (
                        <div className="flex-1 h-1 bg-border-primary mx-2 relative overflow-hidden">
                          <motion.div
                            className="absolute inset-0 bg-blue-primary"
                            initial={{ width: '0%' }}
                            animate={{
                              width: isComplete ? '100%' : isActive ? '50%' : '0%',
                            }}
                            transition={{ duration: 0.5 }}
                          />
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-background-input rounded-full h-3 overflow-hidden">
                <motion.div
                  className="bg-blue-primary h-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <p className="text-center text-small text-text-secondary mt-2">
                {progress}%
              </p>
            </div>
          )}

          {/* Upload Button */}
          {flowState === 'idle' && (
            <div className="text-center">
              <label htmlFor="file-upload">
                <Button variant="primary" size="large">
                  📤 Upload Aadhaar XML
                </Button>
              </label>
              <input
                id="file-upload"
                type="file"
                accept=".xml"
                onChange={handleFileUpload}
                className="hidden"
              />
              <p className="text-small text-text-muted mt-4">
                Your data is encrypted locally and stored on IPFS
              </p>
            </div>
          )}

          {/* Ready State */}
          {flowState === 'ready' && credentialCID && (
            <div className="text-center space-y-4">
              <div className="text-6xl mb-4">✅</div>
              <h3 className="text-h5 font-bold text-text-primary">
                Credential Encrypted & Stored
              </h3>
              <p className="text-body text-text-secondary">
                IPFS CID: <code className="text-blue-primary">{credentialCID}</code>
              </p>
              <Button variant="primary" size="large" onClick={handleGenerateProof}>
                ⚡ Generate ZK Proof
              </Button>
            </div>
          )}

          {/* Generating Proof */}
          {flowState === 'generating_proof' && (
            <div className="text-center space-y-4">
              <div className="text-6xl mb-4 animate-pulse">🔄</div>
              <h3 className="text-h5 font-bold text-text-primary">
                Generating Zero-Knowledge Proof
              </h3>
              <p className="text-body text-text-secondary">This may take 15-30 seconds...</p>
              <div className="w-full max-w-md mx-auto bg-background-input rounded-full h-3 overflow-hidden">
                <motion.div
                  className="bg-yellow-primary h-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>
          )}

          {/* Proof Complete */}
          {flowState === 'proof_complete' && proofCID && (
            <div className="text-center space-y-4">
              <div className="text-6xl mb-4">🎉</div>
              <h3 className="text-h5 font-bold text-text-primary">Proof Generated!</h3>
              <p className="text-body text-text-secondary">
                Proof CID: <code className="text-success">{proofCID}</code>
              </p>
              <div className="flex gap-4 justify-center">
                <Button variant="secondary" onClick={() => setFlowState('ready')}>
                  Generate Another
                </Button>
                <Button variant="primary">Share Proof</Button>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mt-4 p-4 bg-error-bg border border-error rounded-lg">
              <p className="text-error font-medium">❌ Error: {error}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatusRow({
  label,
  status,
  value,
}: {
  label: string;
  status: string;
  value: string;
}) {
  const color =
    status === 'connected' || status === 'signed' || status === 'bound'
      ? 'text-success'
      : 'text-text-muted';

  return (
    <div className="flex items-center justify-between p-3 bg-background-input rounded-lg">
      <span className="text-body text-text-secondary">{label}</span>
      <span className={`text-body font-medium ${color}`}>{value}</span>
    </div>
  );
}
