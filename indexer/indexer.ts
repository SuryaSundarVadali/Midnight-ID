/**
 * Midnight Indexer Client
 * Monitors contract events and state changes via GraphQL
 */

import { createClient, Client, SubscriptionClient } from 'graphql-ws';
import fetch from 'cross-fetch';

/**
 * Contract state change event
 */
export interface ContractStateEvent {
  address: string;
  state: any;
  chainState: any;
  blockHeight: number;
  timestamp: Date;
}

/**
 * Transaction event
 */
export interface TransactionEvent {
  txHash: string;
  from: string;
  circuitName: string;
  status: 'success' | 'failed' | 'pending';
  blockHeight: number;
  timestamp: Date;
}

/**
 * Verification event (parsed from state)
 */
export interface VerificationEvent {
  requestId: string;
  userCommitment: string;
  verifiedAt: bigint;
  success: boolean;
  txHash: string;
}

/**
 * Indexer event handlers
 */
export interface IndexerEventHandlers {
  onContractStateChange?: (event: ContractStateEvent) => void;
  onVerification?: (event: VerificationEvent) => void;
  onIdentityRegistration?: (event: TransactionEvent) => void;
  onNewBlock?: (block: { height: number; hash: string; timestamp: Date }) => void;
  onError?: (error: Error) => void;
}

/**
 * Midnight Indexer Client
 */
export class MidnightIndexer {
  private httpUrl: string;
  private wsUrl: string;
  private contractAddress: string;
  private wsClient: Client | null = null;
  private subscriptions: Map<string, () => void> = new Map();

  constructor(indexerUrl: string, contractAddress: string) {
    this.httpUrl = `${indexerUrl}/api/v1/graphql`;
    this.wsUrl = `${indexerUrl.replace('http', 'ws')}/api/v1/graphql/ws`;
    this.contractAddress = contractAddress;
  }

  /**
   * Query current contract state
   */
  async queryContractState(): Promise<ContractStateEvent> {
    const query = `
      query GetContractState($contractAddress: String!) {
        contractAction(address: $contractAddress) {
          address
          state
          chainState
        }
      }
    `;

    const result = await this.executeQuery(query, {
      contractAddress: this.contractAddress,
    });

    return {
      address: result.contractAction.address,
      state: result.contractAction.state,
      chainState: result.contractAction.chainState,
      blockHeight: 0, // Not provided in response
      timestamp: new Date(),
    };
  }

  /**
   * Query contract transactions
   */
  async queryContractTransactions(limit: number = 10): Promise<TransactionEvent[]> {
    const query = `
      query GetContractTransactions($contractAddress: String!, $limit: Int!) {
        transactions(
          where: { contractAddress: $contractAddress }
          limit: $limit
          orderBy: { timestamp: DESC }
        ) {
          hash
          from
          circuitName
          status
          timestamp
          blockHeight
        }
      }
    `;

    const result = await this.executeQuery(query, {
      contractAddress: this.contractAddress,
      limit,
    });

    return result.transactions.map((tx: any) => ({
      txHash: tx.hash,
      from: tx.from,
      circuitName: tx.circuitName,
      status: tx.status,
      blockHeight: tx.blockHeight,
      timestamp: new Date(tx.timestamp),
    }));
  }

  /**
   * Get specific transaction
   */
  async queryTransaction(txHash: string): Promise<TransactionEvent> {
    const query = `
      query GetTransaction($txHash: String!) {
        transaction(hash: $txHash) {
          hash
          from
          circuitName
          status
          blockHeight
          timestamp
        }
      }
    `;

    const result = await this.executeQuery(query, { txHash });

    return {
      txHash: result.transaction.hash,
      from: result.transaction.from,
      circuitName: result.transaction.circuitName,
      status: result.transaction.status,
      blockHeight: result.transaction.blockHeight,
      timestamp: new Date(result.transaction.timestamp),
    };
  }

  /**
   * Subscribe to contract state changes
   */
  subscribeToContractState(handlers: IndexerEventHandlers): void {
    const subscription = `
      subscription WatchContractState($contractAddress: String!) {
        contractActions(address: $contractAddress) {
          address
          state
          chainState
          blockHeight
          timestamp
        }
      }
    `;

    this.subscribe('contractState', subscription, { contractAddress: this.contractAddress }, {
      next: (data: any) => {
        const event: ContractStateEvent = {
          address: data.contractActions.address,
          state: data.contractActions.state,
          chainState: data.contractActions.chainState,
          blockHeight: data.contractActions.blockHeight,
          timestamp: new Date(data.contractActions.timestamp),
        };

        handlers.onContractStateChange?.(event);

        // Parse verification events from state
        if (event.state.verifications) {
          const verifications = event.state.verifications;
          const latestVerification = verifications[verifications.length - 1];

          if (latestVerification) {
            const verificationEvent: VerificationEvent = {
              requestId: latestVerification.requestId,
              userCommitment: latestVerification.userCommitment,
              verifiedAt: BigInt(latestVerification.verifiedAt),
              success: latestVerification.success,
              txHash: '', // Not available in state update
            };

            handlers.onVerification?.(verificationEvent);
          }
        }
      },
      error: (error: any) => {
        handlers.onError?.(new Error(error.message));
      },
      complete: () => {
        console.log('Contract state subscription completed');
      },
    });

    console.log('✓ Subscribed to contract state changes');
  }

  /**
   * Subscribe to verification events
   */
  subscribeToVerifications(handlers: IndexerEventHandlers): void {
    const subscription = `
      subscription WatchVerificationEvents($contractAddress: String!) {
        contractTransactions(
          address: $contractAddress
          where: { circuitName: "verifyIdentity" }
        ) {
          hash
          from
          status
          timestamp
          blockHeight
        }
      }
    `;

    this.subscribe('verifications', subscription, { contractAddress: this.contractAddress }, {
      next: (data: any) => {
        const event: TransactionEvent = {
          txHash: data.contractTransactions.hash,
          from: data.contractTransactions.from,
          circuitName: 'verifyIdentity',
          status: data.contractTransactions.status,
          blockHeight: data.contractTransactions.blockHeight,
          timestamp: new Date(data.contractTransactions.timestamp),
        };

        // Trigger handler (detailed verification data from state subscription)
        console.log('Verification transaction:', event);
      },
      error: (error: any) => {
        handlers.onError?.(new Error(error.message));
      },
      complete: () => {
        console.log('Verification subscription completed');
      },
    });

    console.log('✓ Subscribed to verification events');
  }

  /**
   * Subscribe to identity registrations
   */
  subscribeToRegistrations(handlers: IndexerEventHandlers): void {
    const subscription = `
      subscription WatchIdentityRegistrations($contractAddress: String!) {
        contractTransactions(
          address: $contractAddress
          where: { circuitName: "registerIdentity" }
        ) {
          hash
          from
          status
          timestamp
          blockHeight
        }
      }
    `;

    this.subscribe('registrations', subscription, { contractAddress: this.contractAddress }, {
      next: (data: any) => {
        const event: TransactionEvent = {
          txHash: data.contractTransactions.hash,
          from: data.contractTransactions.from,
          circuitName: 'registerIdentity',
          status: data.contractTransactions.status,
          blockHeight: data.contractTransactions.blockHeight,
          timestamp: new Date(data.contractTransactions.timestamp),
        };

        handlers.onIdentityRegistration?.(event);
      },
      error: (error: any) => {
        handlers.onError?.(new Error(error.message));
      },
      complete: () => {
        console.log('Registration subscription completed');
      },
    });

    console.log('✓ Subscribed to identity registrations');
  }

  /**
   * Subscribe to all events
   */
  subscribeToAll(handlers: IndexerEventHandlers): void {
    this.subscribeToContractState(handlers);
    this.subscribeToVerifications(handlers);
    this.subscribeToRegistrations(handlers);
  }

  /**
   * Unsubscribe from specific subscription
   */
  unsubscribe(subscriptionKey: string): void {
    const unsubscribe = this.subscriptions.get(subscriptionKey);
    if (unsubscribe) {
      unsubscribe();
      this.subscriptions.delete(subscriptionKey);
      console.log(`✓ Unsubscribed from ${subscriptionKey}`);
    }
  }

  /**
   * Unsubscribe from all subscriptions
   */
  unsubscribeAll(): void {
    this.subscriptions.forEach((unsubscribe, key) => {
      unsubscribe();
      console.log(`✓ Unsubscribed from ${key}`);
    });
    this.subscriptions.clear();
  }

  /**
   * Close WebSocket connection
   */
  async disconnect(): Promise<void> {
    this.unsubscribeAll();
    if (this.wsClient) {
      await this.wsClient.dispose();
      this.wsClient = null;
      console.log('✓ Disconnected from indexer');
    }
  }

  /**
   * Execute GraphQL query (HTTP)
   */
  private async executeQuery(query: string, variables: any): Promise<any> {
    const response = await fetch(this.httpUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query, variables }),
    });

    const result = await response.json();

    if (result.errors) {
      throw new Error(`GraphQL query failed: ${result.errors[0].message}`);
    }

    return result.data;
  }

  /**
   * Subscribe to GraphQL subscription (WebSocket)
   */
  private subscribe(
    key: string,
    subscription: string,
    variables: any,
    handlers: {
      next: (data: any) => void;
      error: (error: any) => void;
      complete: () => void;
    }
  ): void {
    if (!this.wsClient) {
      this.wsClient = createClient({
        url: this.wsUrl,
      });
    }

    const unsubscribe = this.wsClient.subscribe(
      { query: subscription, variables },
      {
        next: (result: any) => {
          if (result.data) {
            handlers.next(result.data);
          }
        },
        error: handlers.error,
        complete: handlers.complete,
      }
    );

    this.subscriptions.set(key, unsubscribe as () => void);
  }
}

/**
 * Create indexer instance
 */
export function createIndexer(
  indexerUrl: string,
  contractAddress: string
): MidnightIndexer {
  return new MidnightIndexer(indexerUrl, contractAddress);
}

/**
 * Example usage:
 *
 * const indexer = createIndexer('http://localhost:8080', '0x1234...');
 *
 * // Query current state
 * const state = await indexer.queryContractState();
 *
 * // Subscribe to events
 * indexer.subscribeToAll({
 *   onContractStateChange: (event) => console.log('State changed:', event),
 *   onVerification: (event) => console.log('Verification:', event),
 *   onIdentityRegistration: (event) => console.log('Registration:', event),
 *   onError: (error) => console.error('Error:', error),
 * });
 *
 * // Later: disconnect
 * await indexer.disconnect();
 */
