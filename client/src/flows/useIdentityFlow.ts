import { useCallback, useMemo, useState } from 'react';
import { decryptJson, deriveKeyFromSignature } from '../lib/encryption';

export type IdentityFlowStep = 'idle' | 'login' | 'fetch-cid' | 'decrypt' | 'prove' | 'done' | 'error';

export interface IdentityFlowResult {
  step: IdentityFlowStep;
  error?: string;
  cid?: string;
  decryptedCredentials?: any;
  proof?: any;
}

export interface IdentityFlowDeps {
  did: string;
  ensureWalletConnected: () => Promise<void>;
  signMessage: (message: string) => Promise<string>;
  fetchCid: (did: string) => Promise<string>;
  fetchEncryptedBlob: (cid: string) => Promise<Uint8Array | ArrayBuffer>;
  generateProof: (decryptedCreds: any, challenge: string) => Promise<any>;
  salt?: string;
}

const buildVaultMessage = (did: string) => `Authorize Vault Access for ${did}`;

export function useIdentityFlow(deps: IdentityFlowDeps) {
  const {
    did,
    ensureWalletConnected,
    signMessage,
    fetchCid,
    fetchEncryptedBlob,
    generateProof,
  } = deps;

  const salt = useMemo(() => deps.salt ?? `midnight-id:${did}`, [deps.salt, did]);

  const [state, setState] = useState<IdentityFlowResult>({ step: 'idle' });

  const startVerification = useCallback(
    async (challenge: string) => {
      try {
        setState({ step: 'login' });
        await ensureWalletConnected();

        setState({ step: 'fetch-cid' });
        const cid = await fetchCid(did);

        const signature = await signMessage(buildVaultMessage(did));
        const key = await deriveKeyFromSignature(signature, salt);

        const encryptedBlob = await fetchEncryptedBlob(cid);
        setState({ step: 'decrypt', cid });

        const decryptedCredentials = await decryptJson<any>(encryptedBlob, key);

        setState({ step: 'prove', cid, decryptedCredentials });
        const proof = await generateProof(decryptedCredentials, challenge);

        setState({ step: 'done', cid, decryptedCredentials, proof });
        return proof;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        setState({ step: 'error', error: message });
        throw new Error(message);
      }
    },
    [did, ensureWalletConnected, fetchCid, fetchEncryptedBlob, generateProof, salt, signMessage]
  );

  return {
    ...state,
    startVerification,
  };
}
