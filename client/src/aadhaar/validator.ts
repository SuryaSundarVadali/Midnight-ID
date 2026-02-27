/**
 * Aadhaar XML Signature Validator
 * Verifies UIDAI digital signatures using xml-crypto
 */

import { SignedXml } from 'xml-crypto';
import * as fs from 'fs';
import * as crypto from 'crypto';
import {
  AadhaarValidationError,
  AadhaarError,
  UIDAICertificate,
} from './types';

/**
 * UIDAI Certificate Manager
 */
export class UIDAICertificateManager {
  private certificates: Map<string, UIDAICertificate> = new Map();

  /**
   * Load UIDAI public certificate from PEM file
   * @param certPath Path to .pem certificate file
   */
  loadCertificate(certPath: string): void {
    try {
      const certPem = fs.readFileSync(certPath, 'utf8');

      // Parse certificate details
      const cert = crypto.X509Certificate
        ? new crypto.X509Certificate(certPem)
        : null;

      if (!cert) {
        throw new Error('X509Certificate not available (Node.js < 15.6.0)');
      }

      const certInfo: UIDAICertificate = {
        publicKey: certPem,
        issuer: cert.issuer,
        validFrom: new Date(cert.validFrom),
        validTo: new Date(cert.validTo),
      };

      this.certificates.set('default', certInfo);
      console.log('✓ UIDAI certificate loaded successfully');
    } catch (error) {
      throw new AadhaarError(
        AadhaarValidationError.EXPIRED_CERTIFICATE,
        `Failed to load certificate: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Get the default UIDAI certificate
   */
  getCertificate(): UIDAICertificate {
    const cert = this.certificates.get('default');
    if (!cert) {
      throw new AadhaarError(
        AadhaarValidationError.EXPIRED_CERTIFICATE,
        'No UIDAI certificate loaded'
      );
    }

    // Check certificate validity
    const now = new Date();
    if (now < cert.validFrom || now > cert.validTo) {
      throw new AadhaarError(
        AadhaarValidationError.EXPIRED_CERTIFICATE,
        'UIDAI certificate has expired'
      );
    }

    return cert;
  }
}

/**
 * Custom key info provider for xml-crypto
 * (Reserved for future use)
 */
// @ts-ignore - Reserved for future XML signature verification
class UIDAIKeyInfoProvider {
  constructor(private publicKey: string) {}

  getKeyInfo(): string {
    return '<X509Data></X509Data>';
  }

  getKey(): Buffer {
    return Buffer.from(this.publicKey);
  }
}

/**
 * Aadhaar XML Signature Validator
 */
export class AadhaarSignatureValidator {
  constructor(private certManager: UIDAICertificateManager) {}

  /**
   * Verify UIDAI XML digital signature
   * @param xmlString Raw Aadhaar XML string
   * @returns true if signature is valid
   */
  verifySignature(xmlString: string): boolean {
    try {
      const cert = this.certManager.getCertificate();

      // Parse XML signature
      const signedXml = new SignedXml();
      (signedXml as any).publicKey = cert.publicKey;

      // Load XML
      signedXml.loadSignature(this.extractSignature(xmlString));

      // Verify signature using the public key
      const isValid = signedXml.checkSignature(xmlString);

      if (!isValid) {
        console.error('Signature verification failed');
        return false;
      }

      return true;
    } catch (error) {
      console.error('Signature verification error:', error);
      throw new AadhaarError(
        AadhaarValidationError.SIGNATURE_VERIFICATION_FAILED,
        `Signature verification failed: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Extract signature node from XML
   */
  private extractSignature(xmlString: string): string {
    const signatureRegex = /<Signature[^>]*>[\s\S]*?<\/Signature>/i;
    const match = xmlString.match(signatureRegex);

    if (!match) {
      throw new AadhaarError(
        AadhaarValidationError.SIGNATURE_VERIFICATION_FAILED,
        'No signature found in XML'
      );
    }

    return match[0];
  }

  /**
   * Compute SHA-256 hash of XML content
   * @param xmlString Raw XML string
   * @returns Hex-encoded hash
   */
  computeXMLHash(xmlString: string): string {
    return crypto.createHash('sha256').update(xmlString).digest('hex');
  }

  /**
   * Compute SHA-256 hash as Uint8Array (for ZK circuit)
   * @param xmlString Raw XML string
   * @returns 32-byte hash
   */
  computeXMLHashBytes(xmlString: string): Uint8Array {
    const hash = crypto.createHash('sha256').update(xmlString).digest();
    return new Uint8Array(hash);
  }
}

/**
 * Validate Aadhaar UID format
 * @param uid 12-digit Aadhaar number
 */
export function validateUID(uid: string): boolean {
  // UID must be exactly 12 digits
  if (!/^\d{12}$/.test(uid)) {
    return false;
  }

  // Verhoeff algorithm check (optional, for strict validation)
  // Note: UIDAI uses Verhoeff checksum for UID validation
  return verhoeffCheck(uid);
}

/**
 * Verhoeff algorithm for Aadhaar UID validation
 * @param uid 12-digit string
 */
function verhoeffCheck(uid: string): boolean {
  // Verhoeff multiplication table
  const d = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
    [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
    [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
    [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
    [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
    [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
    [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
    [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
    [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
  ];

  // Permutation table
  const p = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
    [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
    [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
    [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
    [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
    [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
    [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
  ];

  let c = 0;
  const digits = uid.split('').map(Number).reverse();

  for (let i = 0; i < digits.length; i++) {
    c = d[c][p[i % 8][digits[i]]];
  }

  return c === 0;
}

/**
 * Validate date format (DD-MM-YYYY)
 */
export function validateDateFormat(dateStr: string): boolean {
  const regex = /^(\d{2})-(\d{2})-(\d{4})$/;
  const match = dateStr.match(regex);

  if (!match) {
    return false;
  }

  const day = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const year = parseInt(match[3], 10);

  // Basic validation
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  if (year < 1900 || year > new Date().getFullYear()) return false;

  return true;
}

/**
 * Export configured validator instance
 */
export function createValidator(certPath: string): AadhaarSignatureValidator {
  const certManager = new UIDAICertificateManager();
  certManager.loadCertificate(certPath);
  return new AadhaarSignatureValidator(certManager);
}
