/**
 * Midnight-ID Client SDK
 * Main entry point for client-side integration
 */

// Core client exports
export {
  ZKIDClient,
  createZKIDClient,
} from './midnight/client';

export {
  ContractManager,
  createContractManager,
} from './midnight/contract';

export {
  ZKConfigManager,
  createZKConfigManager,
  CIRCUIT_PROOF_TIMES,
  ProofProgressEstimator,
} from './midnight/zkConfig';

// Aadhaar exports
export {
  AadhaarXMLParser,
  parseAadhaarXML,
  readAadhaarXMLFile,
  generateNonce,
} from './aadhaar/parser';

export {
  AadhaarSignatureValidator,
  UIDAICertificateManager,
  createValidator,
  validateUID,
  validateDateFormat,
} from './aadhaar/validator';

export {
  AadhaarXMLData,
  ValidatedAadhaarData,
  AadhaarWitnessData,
  IdentityCommitment,
  VerificationRequest,
  VerificationResult,
  AadhaarValidationError,
  AadhaarError,
} from './aadhaar/types';

// Type exports
export {
  NetworkConfig,
  WalletConfig,
  TransactionResult,
  DeploymentResult,
  UserIdentityState,
  VerificationRequestState,
  CallOptions,
  CircuitWitnesses,
  ProofStatus,
  ContractState,
} from './types';
