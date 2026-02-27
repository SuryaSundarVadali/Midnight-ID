import React, { useMemo, useState } from 'react';
import Button from '../ui/components/Button/Button';
import Input from '../ui/components/Input/Input';

interface ProofPayload {
  publicSignals?: {
    challenge?: string;
  };
  [key: string]: any;
}

interface VerifierDashboardProps {
  fetchProofByCid: (cid: string) => Promise<ProofPayload>;
  decryptProof?: (payload: ProofPayload) => Promise<ProofPayload>;
  checkOnChain?: (challenge: string) => Promise<boolean>;
}

const buildChallenge = (): string => {
  const bytes = new Uint8Array(16);
  globalThis.crypto?.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
};

const VerifierDashboard: React.FC<VerifierDashboardProps> = ({
  fetchProofByCid,
  decryptProof,
  checkOnChain,
}) => {
  const [challenge, setChallenge] = useState<string>('');
  const [proofCid, setProofCid] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'verified' | 'failed'>('idle');
  const [error, setError] = useState<string | null>(null);

  const challengeLabel = useMemo(() => (challenge ? `0x${challenge}` : 'Not generated'), [
    challenge,
  ]);

  const handleRequestVerification = () => {
    setChallenge(buildChallenge());
    setStatus('idle');
    setError(null);
  };

  const handleFetchProof = async () => {
    try {
      if (!proofCid.trim()) {
        throw new Error('Proof CID is required');
      }

      if (!challenge) {
        throw new Error('Generate a challenge first');
      }

      setStatus('loading');
      setError(null);

      let payload = await fetchProofByCid(proofCid.trim());

      if (decryptProof) {
        payload = await decryptProof(payload);
      }

      const proofChallenge = payload.publicSignals?.challenge;

      if (proofChallenge !== challenge) {
        throw new Error('Challenge mismatch: proof does not match this request');
      }

      setStatus('verified');
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message);
      setStatus('failed');
    }
  };

  const handleCheckOnChain = async () => {
    if (!checkOnChain) {
      return;
    }

    try {
      if (!challenge) {
        throw new Error('Generate a challenge first');
      }

      setStatus('loading');
      setError(null);

      const verified = await checkOnChain(challenge);
      setStatus(verified ? 'verified' : 'failed');

      if (!verified) {
        setError('On-chain proof not found');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message);
      setStatus('failed');
    }
  };

  return (
    <section className="rounded-2xl border border-border-primary bg-background-card p-6 space-y-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-h4 text-text-primary font-semibold">Verifier Dashboard</h2>
        <p className="text-body text-text-secondary">
          Request verification, then validate proof CIDs or check on-chain status.
        </p>
      </div>

      <div className="rounded-xl border border-border-primary bg-background-primary p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-small text-text-secondary">Current Challenge</span>
          <span className="text-small font-mono text-text-primary">{challengeLabel}</span>
        </div>
        <Button variant="primary" size="medium" onClick={handleRequestVerification}>
          Request Verification
        </Button>
      </div>

      <div className="space-y-3">
        <Input
          value={proofCid}
          onChange={(event) => setProofCid(event.target.value)}
          placeholder="Paste proof CID"
        />
        <div className="flex flex-col md:flex-row gap-3">
          <Button variant="secondary" size="medium" onClick={handleFetchProof}>
            Verify Proof CID
          </Button>
          {checkOnChain && (
            <Button variant="secondary" size="medium" onClick={handleCheckOnChain}>
              Check On-Chain Status
            </Button>
          )}
        </div>
      </div>

      {status === 'verified' && (
        <div className="rounded-lg border border-success/40 bg-success/10 px-4 py-3 text-small text-success">
          Proof verified for this challenge.
        </div>
      )}

      {status === 'failed' && error && (
        <div className="rounded-lg border border-error/40 bg-error/10 px-4 py-3 text-small text-error">
          {error}
        </div>
      )}

      {decryptProof && (
        <p className="text-small text-text-secondary">
          Encrypted proofs require the verifier wallet to sign and decrypt locally.
        </p>
      )}
    </section>
  );
};

export default VerifierDashboard;
