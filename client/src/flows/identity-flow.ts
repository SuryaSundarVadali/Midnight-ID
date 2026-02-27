export type IdentityPhase = 'registration' | 'verification';
export type IdentityStep =
  | 'idle'
  | 'login'
  | 'parse-credential'
  | 'sign-vault'
  | 'encrypt'
  | 'upload-ipfs'
  | 'map-cid'
  | 'request'
  | 'fetch-cid'
  | 'download'
  | 'decrypt'
  | 'prove'
  | 'submit'
  | 'done'
  | 'error';

export interface IdentityFlowState {
  phase: IdentityPhase;
  step: IdentityStep;
  error?: string;
}

export interface IdentityFlowContext {
  did?: string;
  cid?: string;
  challenge?: string;
}

export type IdentityFlowEvent =
  | { type: 'START_REGISTRATION' }
  | { type: 'START_VERIFICATION' }
  | { type: 'LOGIN_SUCCESS' }
  | { type: 'PARSE_SUCCESS' }
  | { type: 'VAULT_SIGNATURE_READY' }
  | { type: 'ENCRYPTED' }
  | { type: 'UPLOADED'; cid: string }
  | { type: 'MAPPED' }
  | { type: 'REQUEST_RECEIVED'; challenge: string }
  | { type: 'CID_READY'; cid: string }
  | { type: 'DOWNLOADED' }
  | { type: 'DECRYPTED' }
  | { type: 'PROOF_READY' }
  | { type: 'SUBMITTED' }
  | { type: 'FAIL'; error: string };

export const initialIdentityFlowState: IdentityFlowState = {
  phase: 'registration',
  step: 'idle',
};

export function identityFlowReducer(
  state: IdentityFlowState,
  event: IdentityFlowEvent
): IdentityFlowState {
  switch (event.type) {
    case 'START_REGISTRATION':
      return { phase: 'registration', step: 'login' };
    case 'START_VERIFICATION':
      return { phase: 'verification', step: 'request' };
    case 'LOGIN_SUCCESS':
      return { ...state, step: state.phase === 'registration' ? 'parse-credential' : 'fetch-cid' };
    case 'PARSE_SUCCESS':
      return { ...state, step: 'sign-vault' };
    case 'VAULT_SIGNATURE_READY':
      return { ...state, step: 'encrypt' };
    case 'ENCRYPTED':
      return { ...state, step: 'upload-ipfs' };
    case 'UPLOADED':
      return { ...state, step: 'map-cid' };
    case 'MAPPED':
      return { ...state, step: 'done' };
    case 'REQUEST_RECEIVED':
      return { ...state, step: 'login' };
    case 'CID_READY':
      return { ...state, step: 'download' };
    case 'DOWNLOADED':
      return { ...state, step: 'sign-vault' };
    case 'DECRYPTED':
      return { ...state, step: 'prove' };
    case 'PROOF_READY':
      return { ...state, step: 'submit' };
    case 'SUBMITTED':
      return { ...state, step: 'done' };
    case 'FAIL':
      return { ...state, step: 'error', error: event.error };
    default:
      return state;
  }
}

// IPFS NOTE: Browser nodes are ephemeral; use a pinning service or persistence layer for storage.
// METADATA NOTE: CIDs are public; avoid PII in filenames or IPFS metadata tags.
