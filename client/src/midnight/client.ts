/**
 * Main Midnight Client
 * Orchestrates wallet, ZK config, and contract interactions
 */

import type {
  NetworkConfig,
  WalletConfig,
  CircuitWitnesses,
  TransactionResult,
  ProofStatus,
} from '../types';
import { ValidatedAadhaarData } from '../aadhaar/types';
import { createZKConfigManager, ZKConfigManager } from './zkConfig';
import { createContractManager, ContractManager } from './contract';
import * as crypto from 'crypto';

/**
 * Main Midnight-ID Client
 * High-level interface for Midnight-ID operations
 */
export class ZKIDClient {
  private config: NetworkConfig;
  private walletConfig: WalletConfig;
  private zkConfigManager: ZKConfigManager | null = null;
  private contractManager: ContractManager | null = null;
  private providers: any = null;
  private initialized = false;

  // User state cache
  private userSecret: Uint8Array | null = null;
  private userPublicKey: Uint8Array | null = null;
  private storedAadhaarData: ValidatedAadhaarData | null = null;
  private storedNonce: Uint8Array | null = null;

  constructor(config: NetworkConfig, walletConfig: WalletConfig) {
    this.config = config;
    this.walletConfig = walletConfig;
  }

  /**
   * Initialize client (connect wallet, load ZK config, connect contract)
   */
  async initialize(): Promise<void> {
    if (this.initialized) {
      console.log('✓ Client already initialized');
      return;
    }

    console.log('→ Initializing Midnight-ID Client...');

    try {
      // Step 1: Initialize providers
      await this.initializeProviders();

      // Step 2: Connect wallet
      await this.connectWallet();

      // Step 3: Initialize ZK Config
      this.zkConfigManager = await createZKConfigManager(this.config);

      // Step 4: Initialize contract manager
      this.contractManager = await createContractManager(
        this.config,
        this.zkConfigManager,
        this.providers
      );

      this.initialized = true;
      console.log('✓ Midnight-ID Client initialized successfully');
    } catch (error) {
      console.error('✗ Initialization failed:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to initialize client: ${errorMessage}`);
    }
  }

  /**
   * Initialize Midnight providers
   */
  private async initializeProviders(): Promise<void> {
    console.log('→ Initializing Midnight providers...');

    try {
      // Initialize individual providers based on midnight-js architecture
      // Using the available provider packages
      const { indexerPublicDataProvider } = await import(
        '@midnight-ntwrk/midnight-js-indexer-public-data-provider'
      );
      const { levelPrivateStateProvider } = await import(
        '@midnight-ntwrk/midnight-js-level-private-state-provider'
      );
      
      // Create placeholder providers object
      // In production, these should be properly configured
      this.providers = {
        publicDataProvider: indexerPublicDataProvider(
          this.config.indexerUrl || 'http://localhost:8080',
          this.config.indexerUrl || 'http://localhost:8080'
        ),
        privateStateProvider: levelPrivateStateProvider({ midnightDbName: './private-state' }),
        zkConfigProvider: this.zkConfigManager?.getProvider(),
      };

      console.log('✓ Providers initialized');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      throw new Error(`Provider initialization failed: ${errorMessage}`);
    }
  }

  /**
   * Connect wallet
   */
  private async connectWallet(): Promise<void> {
    console.log('→ Connecting wallet...');

    try {
      // Generate user secret from seed phrase or private key
      if (this.walletConfig.seedPhrase) {
        this.userSecret = this.deriveSecretFromSeedPhrase(this.walletConfig.seedPhrase);
      } else if (this.walletConfig.privateKey) {
        this.userSecret = Buffer.from(this.walletConfig.privateKey, 'hex');
      } else {
        throw new Error('No wallet credentials provided');
      }

      // Derive public key
      this.userPublicKey = this.derivePublicKey(this.userSecret);

      console.log(`✓ Wallet connected: ${this.bytesToHex(this.userPublicKey)}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      throw new Error(`Wallet connection failed: ${errorMessage}`);
    }
  }

  /**
   * Register user identity on-chain
   * @param aadhaarData Validated Aadhaar data
   * @param nonce 32-byte nonce for commitment
   * @param onProgress Progress callback
   */
  async registerIdentity(
    aadhaarData: ValidatedAadhaarData,
    nonce: Uint8Array,
    onProgress?: (status: ProofStatus) => void
  ): Promise<TransactionResult> {
    this.ensureInitialized();

    console.log('→ Registering identity...');

    // Store Aadhaar data and nonce for future use
    this.storedAadhaarData = aadhaarData;
    this.storedNonce = nonce;

    // Build witnesses
    const witnesses = this.buildRegistrationWitnesses(aadhaarData, nonce);

    // Call contract
    return this.contractManager!.registerIdentity(
      this.userPublicKey!,
      witnesses,
      { from: this.getWalletAddress() },
      onProgress
    );
  }

  /**
   * Create verification request (verifier side)
   * @param requiredAgeMin Minimum age
   * @param requireCitizenship Require citizenship
   * @param validityRounds Validity duration
   * @param onProgress Progress callback
   */
  async createVerificationRequest(
    requiredAgeMin: number,
    requireCitizenship: boolean,
    validityRounds: number,
    onProgress?: (status: ProofStatus) => void
  ): Promise<{ result: TransactionResult; requestId: Uint8Array }> {
    this.ensureInitialized();

    // Generate unique request ID
    const requestId = this.generateRequestId();

    console.log(`→ Creating verification request: ${this.bytesToHex(requestId)}`);

    // Build verifier witnesses
    const witnesses: CircuitWitnesses = {
      getUserSecret: () => this.userSecret!,
    };

    const result = await this.contractManager!.createVerificationRequest(
      requestId,
      requiredAgeMin,
      requireCitizenship,
      BigInt(validityRounds),
      witnesses,
      { from: this.getWalletAddress() },
      onProgress
    );

    return { result, requestId };
  }

  /**
   * Verify identity against request (user side)
   * @param requestId Request ID to verify against
   * @param aadhaarData Validated Aadhaar data (if not stored)
   * @param nonce Nonce (if not stored)
   * @param onProgress Progress callback
   */
  async verifyIdentity(
    requestId: Uint8Array,
    aadhaarData?: ValidatedAadhaarData,
    nonce?: Uint8Array,
    onProgress?: (status: ProofStatus) => void
  ): Promise<TransactionResult> {
    this.ensureInitialized();

    // Use stored data if available
    const data = aadhaarData || this.storedAadhaarData;
    const nonceData = nonce || this.storedNonce;

    if (!data || !nonceData) {
      throw new Error('Aadhaar data and nonce required. Call registerIdentity first or provide them.');
    }

    console.log(`→ Verifying identity for request: ${this.bytesToHex(requestId)}`);

    // Build witnesses
    const witnesses = this.buildVerificationWitnesses(data, nonceData, requestId);

    // Call contract
    return this.contractManager!.verifyIdentity(
      this.userPublicKey!,
      requestId,
      witnesses,
      { from: this.getWalletAddress() },
      onProgress
    );
  }

  /**
   * Check if user is registered
   */
  async isUserRegistered(): Promise<boolean> {
    this.ensureInitialized();
    return this.contractManager!.isUserRegistered(this.userPublicKey!);
  }

  /**
   * Get user's public key
   */
  getUserPublicKey(): Uint8Array {
    if (!this.userPublicKey) {
      throw new Error('Wallet not connected');
    }
    return this.userPublicKey;
  }

  /**
   * Build witnesses for identity registration
   */
  private buildRegistrationWitnesses(
    aadhaarData: ValidatedAadhaarData,
    nonce: Uint8Array
  ): CircuitWitnesses {
    const aadhaarHashBytes = Buffer.from(aadhaarData.xmlHash, 'hex');

    return {
      getUserSecret: () => this.userSecret!,
      getAadhaarDataHash: () => aadhaarHashBytes,
      getCommitmentNonce: () => nonce,
    };
  }

  /**
   * Build witnesses for identity verification
   */
  private buildVerificationWitnesses(
    aadhaarData: ValidatedAadhaarData,
    nonce: Uint8Array,
    _requestId: Uint8Array
  ): CircuitWitnesses {
    const aadhaarHashBytes = Buffer.from(aadhaarData.xmlHash, 'hex');

    return {
      getUserSecret: () => this.userSecret!,
      getDateOfBirth: () => ({
        year: aadhaarData.dateOfBirth.year,
        month: aadhaarData.dateOfBirth.month,
        day: aadhaarData.dateOfBirth.day,
      }),
      getCitizenship: () => aadhaarData.isCitizen,
      getAadhaarDataHash: () => aadhaarHashBytes,
      getCommitmentNonce: () => nonce,
      generateNullifier: (reqId: Uint8Array) => this.computeNullifier(reqId),
    };
  }

  /**
   * Compute nullifier for replay attack prevention
   */
  private computeNullifier(requestId: Uint8Array): Uint8Array {
    const combined = Buffer.concat([this.userSecret!, requestId]);
    return new Uint8Array(crypto.createHash('sha256').update(combined).digest());
  }

  /**
   * Generate unique request ID
   */
  private generateRequestId(): Uint8Array {
    return new Uint8Array(crypto.randomBytes(32));
  }

  /**
   * Derive secret from seed phrase (simplified)
   */
  private deriveSecretFromSeedPhrase(seedPhrase: string): Uint8Array {
    // In production, use proper BIP39/BIP32 derivation
    const hash = crypto.createHash('sha256').update(seedPhrase).digest();
    return new Uint8Array(hash);
  }

  /**
   * Derive public key from secret (hash-based for simplicity)
   */
  private derivePublicKey(secret: Uint8Array): Uint8Array {
    const hash = crypto.createHash('sha256').update(secret).digest();
    return new Uint8Array(hash);
  }

  /**
   * Get wallet address as string
   */
  private getWalletAddress(): string {
    return this.bytesToHex(this.userPublicKey!);
  }

  /**
   * Convert bytes to hex string
   */
  private bytesToHex(bytes: Uint8Array): string {
    return Buffer.from(bytes).toString('hex');
  }

  /**
   * Ensure client is initialized
   */
  private ensureInitialized(): void {
    if (!this.initialized) {
      throw new Error('Client not initialized. Call initialize() first.');
    }
  }
}

/**
 * Create and initialize Midnight-ID client
 * @param networkConfig Network configuration
 * @param walletConfig Wallet configuration
 */
export async function createZKIDClient(
  networkConfig: NetworkConfig,
  walletConfig: WalletConfig
): Promise<ZKIDClient> {
  const client = new ZKIDClient(networkConfig, walletConfig);
  await client.initialize();
  return client;
}

/**
 * Example usage:
 *
 * // Initialize client
 * const client = await createZKIDClient(
 *   { name: 'testnet', rpcUrl: '...', zkConfigUrl: '...', indexerUrl: '...' },
 *   { seedPhrase: 'your seed phrase', providerType: 'node' }
 * );
 *
 * // Parse Aadhaar XML
 * const validator = createValidator('./config/uidai-cert.pem');
 * const xmlString = await readAadhaarXMLFile('./aadhaar.xml');
 * const aadhaarData = await parseAadhaarXML(xmlString, validator);
 *
 * // Register identity
 * const nonce = generateNonce();
 * await client.registerIdentity(aadhaarData, nonce, (status) => {
 *   console.log(`${status.message} (${status.progress}%)`);
 * });
 *
 * // Verifier creates request
 * const { requestId } = await client.createVerificationRequest(18, true, 1000);
 *
 * // User verifies identity
 * await client.verifyIdentity(requestId, undefined, undefined, (status) => {
 *   console.log(`${status.message} (${status.progress}%)`);
 * });
 */
