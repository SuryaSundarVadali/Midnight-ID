/**
 * Shared TypeScript Types for Midnight Integration
 */

/**
 * Network configuration
 */
export interface NetworkConfig {
  name: string;
  rpcUrl: string;
  zkConfigUrl: string;
  indexerUrl: string;
  contractAddress?: string;
}

/**
 * Wallet configuration
 */
export interface WalletConfig {
  seedPhrase?: string;
  privateKey?: string;
  providerType: 'browser' | 'node' | 'lace';
}

/**
 * Transaction result
 */
export interface TransactionResult {
  txHash: string;
  success: boolean;
  blockHeight: number;
  timestamp: Date;
  error?: string;
}

/**
 * Contract deployment result
 */
export interface DeploymentResult {
  contractAddress: string;
  txHash: string;
  blockHeight: number;
}

/**
 * User identity state (from ledger)
 */
export interface UserIdentityState {
  isRegistered: boolean;
  commitment?: Uint8Array;
  registrationRound?: bigint;
}

/**
 * Verification request state (from ledger)
 */
export interface VerificationRequestState {
  exists: boolean;
  requestId: Uint8Array;
  requiredAgeMin: number;
  requireCitizenship: boolean;
  verifierAddress: Uint8Array;
  expiryRound: bigint;
  isValid: boolean;
}

/**
 * Call options for contract transactions
 */
export interface CallOptions {
  from: string;           // Sender address
  gasLimit?: number;
  timeout?: number;       // Milliseconds
}

/**
 * Witness implementations for ZK circuits
 */
export interface CircuitWitnesses {
  getUserSecret?: () => Uint8Array;
  getDateOfBirth?: () => { year: number; month: number; day: number };
  getCitizenship?: () => boolean;
  getAadhaarDataHash?: () => Uint8Array;
  getCommitmentNonce?: () => Uint8Array;
  generateNullifier?: (requestId: Uint8Array) => Uint8Array;
}

/**
 * ZK proof generation status
 */
export interface ProofStatus {
  status: 'preparing' | 'proving' | 'submitting' | 'completed' | 'failed';
  progress?: number;      // 0-100
  message: string;
  error?: string;
}

/**
 * Contract state query result
 */
export interface ContractState {
  authority: Uint8Array;
  round: bigint;
  verificationCount: bigint;
}
