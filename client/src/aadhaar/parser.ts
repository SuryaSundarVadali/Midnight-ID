/**
 * Aadhaar XML Parser
 * Extracts and validates data from UIDAI Aadhaar XML files
 */

import * as xml2js from 'xml2js';
import {
  AadhaarXMLData,
  AadhaarXMLStructure,
  ValidatedAadhaarData,
  AadhaarWitnessData,
  AadhaarValidationError,
  AadhaarError,
} from './types';
import {
  AadhaarSignatureValidator,
  validateUID,
  validateDateFormat,
} from './validator';

/**
 * Aadhaar XML Parser
 */
export class AadhaarXMLParser {
  constructor(private validator: AadhaarSignatureValidator) {}

  /**
   * Parse and validate Aadhaar XML file
   * @param xmlString Raw XML content
   * @returns Validated Aadhaar data
   */
  async parseAndValidate(xmlString: string): Promise<ValidatedAadhaarData> {
    // Step 1: Verify UIDAI digital signature
    console.log('→ Verifying UIDAI digital signature...');
    const signatureValid = this.validator.verifySignature(xmlString);

    if (!signatureValid) {
      throw new AadhaarError(
        AadhaarValidationError.SIGNATURE_VERIFICATION_FAILED,
        'UIDAI signature verification failed'
      );
    }
    console.log('✓ Signature verified');

    // Step 2: Parse XML structure
    console.log('→ Parsing XML structure...');
    const parsedXML = await this.parseXML(xmlString);
    console.log('✓ XML parsed');

    // Step 3: Extract and validate data
    console.log('→ Extracting Aadhaar data...');
    const aadhaarData = this.extractData(parsedXML);
    this.validateData(aadhaarData);
    console.log('✓ Data validated');

    // Step 4: Compute metadata
    const xmlHash = this.validator.computeXMLHash(xmlString);
    const dateComponents = this.parseDateString(aadhaarData.dateOfBirth);
    const age = this.calculateAge(dateComponents);

    // Step 5: Build validated data
    const validated: ValidatedAadhaarData = {
      uid: aadhaarData.uid,
      name: aadhaarData.name,
      gender: aadhaarData.gender,
      dateOfBirth: dateComponents,
      age,
      isCitizen: true, // All UIDAI Aadhaar holders are Indian citizens
      address: aadhaarData.address,
      mobileHash: aadhaarData.mobileHash,
      emailHash: aadhaarData.emailHash,
      photo: aadhaarData.photo,
      xmlHash,
      signatureValid: true,
      parsedAt: new Date(),
    };

    console.log('✓ Aadhaar data validated successfully');
    return validated;
  }

  /**
   * Parse XML string to structured object
   */
  private async parseXML(xmlString: string): Promise<AadhaarXMLStructure> {
    try {
      const parser = new xml2js.Parser({
        explicitArray: true,
        mergeAttrs: false,
      });

      const result = await parser.parseStringPromise(xmlString);

      if (!result.OfflinePaperlessKyc) {
        throw new Error('Invalid Aadhaar XML structure: Missing OfflinePaperlessKyc root');
      }

      return result as AadhaarXMLStructure;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new AadhaarError(
        AadhaarValidationError.INVALID_XML_FORMAT,
        `XML parsing failed: ${message}`
      );
    }
  }

  /**
   * Extract Aadhaar data from parsed XML structure
   */
  private extractData(xml: AadhaarXMLStructure): AadhaarXMLData {
    try {
      const uidData = xml.OfflinePaperlessKyc.UidData[0];
      const poi = uidData.Poi[0].$; // Proof of Identity
      const poa = uidData.Poa[0].$; // Proof of Address

      const data: AadhaarXMLData = {
        uid: uidData.$.uid,
        name: poi.name,
        gender: poi.gender as 'M' | 'F' | 'T',
        dateOfBirth: poi.dob,

        address: {
          careOf: poa.careof,
          house: poa.house,
          street: poa.street,
          landmark: poa.landmark,
          locality: poa.loc,
          villageTownCity: poa.vtc,
          subDistrict: poa.subdist,
          district: poa.dist,
          state: poa.state,
          postOffice: poa.po,
          pincode: poa.pc,
        },

        mobileHash: poi.phone,
        emailHash: poi.email,
        photo: uidData.Pht ? uidData.Pht[0] : undefined,
      };

      return data;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new AadhaarError(
        AadhaarValidationError.MISSING_REQUIRED_FIELDS,
        `Failed to extract data: ${message}`
      );
    }
  }

  /**
   * Validate extracted Aadhaar data
   */
  private validateData(data: AadhaarXMLData): void {
    // Validate UID
    if (!validateUID(data.uid)) {
      throw new AadhaarError(
        AadhaarValidationError.INVALID_UID,
        'Invalid Aadhaar UID format or checksum'
      );
    }

    // Validate date of birth
    if (!validateDateFormat(data.dateOfBirth)) {
      throw new AadhaarError(
        AadhaarValidationError.INVALID_DATE_FORMAT,
        'Invalid date of birth format (expected DD-MM-YYYY)'
      );
    }

    // Validate required fields
    if (!data.name || !data.gender) {
      throw new AadhaarError(
        AadhaarValidationError.MISSING_REQUIRED_FIELDS,
        'Missing required fields: name or gender'
      );
    }

    if (!data.address.district || !data.address.state || !data.address.pincode) {
      throw new AadhaarError(
        AadhaarValidationError.MISSING_REQUIRED_FIELDS,
        'Missing required address fields'
      );
    }
  }

  /**
   * Parse date string (DD-MM-YYYY) to components
   */
  private parseDateString(dateStr: string): { day: number; month: number; year: number } {
    const [day, month, year] = dateStr.split('-').map(Number);
    return { day, month, year };
  }

  /**
   * Calculate age from date components
   */
  private calculateAge(dob: { day: number; month: number; year: number }): number {
    const today = new Date();
    const birthDate = new Date(dob.year, dob.month - 1, dob.day);

    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    // Adjust if birthday hasn't occurred yet this year
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  }

  /**
   * Generate ZK witness data from validated Aadhaar data
   * @param validatedData Validated Aadhaar data
   * @param nonce 32-byte nonce for commitment
   */
  generateWitnessData(
    validatedData: ValidatedAadhaarData,
    nonce: Uint8Array
  ): AadhaarWitnessData {
    if (nonce.length !== 32) {
      throw new Error('Nonce must be 32 bytes');
    }

    // Convert XML hash to bytes
    const xmlHashBytes = this.validator.computeXMLHashBytes(validatedData.xmlHash);

    const witnessData: AadhaarWitnessData = {
      dateOfBirth: {
        year: validatedData.dateOfBirth.year,
        month: validatedData.dateOfBirth.month,
        day: validatedData.dateOfBirth.day,
      },
      isCitizen: validatedData.isCitizen,
      aadhaarDataHash: xmlHashBytes,
      commitmentNonce: nonce,
    };

    return witnessData;
  }
}

/**
 * Utility function to read Aadhaar XML from file
 * @param filePath Path to XML file
 */
export async function readAadhaarXMLFile(filePath: string): Promise<string> {
  const fs = await import('fs/promises');
  return fs.readFile(filePath, 'utf8');
}

/**
 * Complete parsing workflow
 * @param xmlString Raw XML content
 * @param validator Signature validator instance
 */
export async function parseAadhaarXML(
  xmlString: string,
  validator: AadhaarSignatureValidator
): Promise<ValidatedAadhaarData> {
  const parser = new AadhaarXMLParser(validator);
  return parser.parseAndValidate(xmlString);
}

/**
 * Generate random nonce for commitments
 */
export function generateNonce(): Uint8Array {
  const crypto = require('crypto');
  return new Uint8Array(crypto.randomBytes(32));
}

/**
 * Example usage:
 *
 * const validator = createValidator('./config/uidai-cert.pem');
 * const xmlString = await readAadhaarXMLFile('./aadhaar.xml');
 * const validatedData = await parseAadhaarXML(xmlString, validator);
 *
 * const nonce = generateNonce();
 * const parser = new AadhaarXMLParser(validator);
 * const witnessData = parser.generateWitnessData(validatedData, nonce);
 */
