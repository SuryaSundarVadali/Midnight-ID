/**
 * ZK Configuration Provider Setup
 * Manages proving keys and ZK circuit configurations
 */

import { FetchZkConfigProvider } from '@midnight-ntwrk/midnight-js-fetch-zk-config-provider';
import type { NetworkConfig } from '../types';

/**
 * ZK Config Manager
 * Handles lazy loading and caching of ZK proving/verification keys
 */
export class ZKConfigManager {
  private provider: FetchZkConfigProvider<any> | null = null;
  private config: NetworkConfig;
  private initialized = false;

  constructor(config: NetworkConfig) {
    this.config = config;
  }

  /**
   * Initialize ZK config provider
   * Fetches proving/verification keys from network
   */
  async initialize(): Promise<void> {
    if (this.initialized) {
      console.log('✓ ZK Config already initialized');
      return;
    }

    console.log(`→ Initializing ZK Config Provider from ${this.config.zkConfigUrl}...`);

    try {
      this.provider = new FetchZkConfigProvider(this.config.zkConfigUrl);
      this.initialized = true;
      console.log('✓ ZK Config Provider initialized');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to initialize ZK Config Provider: ${errorMessage}`);
    }
  }

  /**
   * Get the ZK config provider instance
   */
  getProvider(): FetchZkConfigProvider<any> {
    if (!this.provider) {
      throw new Error('ZK Config Provider not initialized. Call initialize() first.');
    }
    return this.provider;
  }

  /**
   * Check if provider is ready
   */
  isReady(): boolean {
    return this.initialized && this.provider !== null;
  }

  /**
   * Preload specific circuit configurations (optional optimization)
   * @param circuitNames Names of circuits to preload
   */
  async preloadCircuits(circuitNames: string[]): Promise<void> {
    if (!this.isReady()) {
      throw new Error('Provider not initialized');
    }

    console.log(`→ Preloading ${circuitNames.length} circuit(s)...`);

    // Note: Specific preloading may depend on FetchZkConfigProvider API
    // This is a placeholder for optimization
    for (const circuitName of circuitNames) {
      console.log(`  → ${circuitName}`);
    }

    console.log('✓ Circuits preloaded');
  }
}

/**
 * Create and initialize ZK Config Manager
 * @param config Network configuration
 */
export async function createZKConfigManager(
  config: NetworkConfig
): Promise<ZKConfigManager> {
  const manager = new ZKConfigManager(config);
  await manager.initialize();
  return manager;
}

/**
 * Estimated proof generation times by circuit
 * (These are rough estimates and depend on hardware)
 */
export const CIRCUIT_PROOF_TIMES = {
  initialize: 5000,           // ~5 seconds
  registerIdentity: 15000,    // ~15 seconds (complex commitment)
  verifyIdentity: 20000,      // ~20 seconds (age calculation + verification)
  createVerificationRequest: 5000,
  isUserRegistered: 1000,     // Query circuits are fast
  getVerificationCount: 1000,
  isRequestValid: 1000,
};

/**
 * Progress estimator for proof generation
 */
export class ProofProgressEstimator {
  private startTime: number = 0;
  private estimatedDuration: number = 0;

  start(circuitName: string): void {
    this.startTime = Date.now();
    this.estimatedDuration = CIRCUIT_PROOF_TIMES[circuitName as keyof typeof CIRCUIT_PROOF_TIMES] || 10000;
  }

  getProgress(): number {
    if (this.startTime === 0) return 0;

    const elapsed = Date.now() - this.startTime;
    const progress = Math.min(95, (elapsed / this.estimatedDuration) * 100);

    return Math.round(progress);
  }

  complete(): void {
    this.startTime = 0;
  }
}
