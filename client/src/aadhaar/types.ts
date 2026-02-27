/**
 * Aadhaar Data Type Definitions
 * Based on UIDAI Aadhaar Paperless Offline eKYC XML Schema
 */

/**
 * Raw Aadhaar XML data structure
 */
export interface AadhaarXMLData {
  // Personal Information
  uid: string;                    // Aadhaar number (12 digits)
  name: string;                   // Full name
  gender: 'M' | 'F' | 'T';       // Gender (Male/Female/Transgender)
  dateOfBirth: string;            // Format: DD-MM-YYYY

  // Address Information
  address: {
    careOf?: string;              // C/O
    house?: string;               // House/Building number
    street?: string;              // Street name
    landmark?: string;            // Landmark
    locality?: string;            // Locality/Area
    villageTownCity: string;      // VTC name
    subDistrict?: string;         // Sub-district
    district: string;             // District
    state: string;                // State
    postOffice?: string;          // Post Office
    pincode: string;              // 6-digit pincode
  };

  // Contact Information (hashed)
  mobileHash?: string;            // SHA-256 hash of mobile number
  emailHash?: string;             // SHA-256 hash of email

  // Photo
  photo?: string;                 // Base64 encoded photo
}

/**
 * Parsed and validated Aadhaar data (after signature verification)
 */
export interface ValidatedAadhaarData {
  // Core identity attributes
  uid: string;
  name: string;
  gender: 'M' | 'F' | 'T';

  // Date components (for ZK circuit)
  dateOfBirth: {
    day: number;
    month: number;
    year: number;
  };

  // Computed age
  age: number;

  // Citizenship (always true for UIDAI Aadhaar)
  isCitizen: boolean;

  // Address
  address: AadhaarXMLData['address'];

  // Contact hashes
  mobileHash?: string;
  emailHash?: string;

  // Photo
  photo?: string;

  // Metadata
  xmlHash: string;                // SHA-256 hash of entire XML
  signatureValid: boolean;        // UIDAI signature verification status
  parsedAt: Date;                 // When parsed
}

/**
 * Aadhaar XML structure (raw from file)
 */
export interface AadhaarXMLStructure {
  OfflinePaperlessKyc: {
    $: {
      referenceId: string;        // Reference ID
      timestamp: string;           // Timestamp
      version: string;             // Schema version
    };
    UidData: Array<{
      $: {
        uid: string;
      };
      Poi: Array<{                // Proof of Identity
        $: {
          dob: string;
          gender: string;
          name: string;
          phone?: string;
          email?: string;
        };
      }>;
      Poa: Array<{                // Proof of Address
        $: {
          careof?: string;
          country: string;
          dist: string;
          house?: string;
          landmark?: string;
          loc?: string;
          pc: string;              // Pincode
          po?: string;
          state: string;
          street?: string;
          subdist?: string;
          vtc: string;
        };
      }>;
      Pht?: Array<string>;        // Photo (Base64)
    }>;
    Signature: Array<any>;        // XML Digital Signature
  };
}

/**
 * ZK Witness data (for Compact circuit)
 */
export interface AadhaarWitnessData {
  // Private inputs for ZK circuit
  dateOfBirth: {
    year: number;
    month: number;
    day: number;
  };
  isCitizen: boolean;
  aadhaarDataHash: Uint8Array;    // 32 bytes
  commitmentNonce: Uint8Array;    // 32 bytes
}

/**
 * Identity commitment data
 */
export interface IdentityCommitment {
  commitment: Uint8Array;         // 32 bytes
  userPublicKey: Uint8Array;      // 32 bytes
  registrationRound: bigint;
}

/**
 * Verification request structure
 */
export interface VerificationRequest {
  requestId: Uint8Array;          // 32 bytes
  requiredAgeMin: number;         // Minimum age (0 if N/A)
  requireCitizenship: boolean;    // Must be citizen
  verifierAddress: Uint8Array;    // 32 bytes
  expiryRound: bigint;
}

/**
 * Verification result
 */
export interface VerificationResult {
  requestId: Uint8Array;
  userCommitment: Uint8Array;
  verifiedAt: bigint;
  success: boolean;
}

/**
 * UIDAI Certificate Info
 */
export interface UIDAICertificate {
  publicKey: string;              // PEM format
  issuer: string;
  validFrom: Date;
  validTo: Date;
}

/**
 * Error types
 */
export enum AadhaarValidationError {
  INVALID_XML_FORMAT = 'INVALID_XML_FORMAT',
  SIGNATURE_VERIFICATION_FAILED = 'SIGNATURE_VERIFICATION_FAILED',
  MISSING_REQUIRED_FIELDS = 'MISSING_REQUIRED_FIELDS',
  INVALID_DATE_FORMAT = 'INVALID_DATE_FORMAT',
  INVALID_UID = 'INVALID_UID',
  EXPIRED_CERTIFICATE = 'EXPIRED_CERTIFICATE',
}

export class AadhaarError extends Error {
  constructor(
    public code: AadhaarValidationError,
    message: string
  ) {
    super(message);
    this.name = 'AadhaarError';
  }
}
