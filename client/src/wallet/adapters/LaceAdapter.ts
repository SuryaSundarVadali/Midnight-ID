import type { TxHash } from '../useWallet';

interface LaceExtension {
  enable?: () => Promise<void>;
  connect?: () => Promise<void>;
  getAddress?: () => Promise<string>;
  getUnusedAddress?: () => Promise<string>;
  submitTransaction?: (circuit: string, functionName: string, args: any) => Promise<TxHash>;
  networkId?: string;
}

declare global {
  interface Window {
    midnight?: {
      mnLace?: LaceExtension;
    };
  }
}

export class LaceAdapter {
  private address = '';

  isAvailable(): boolean {
    return Boolean(window?.midnight?.mnLace);
  }

  async connect(): Promise<string> {
    const lace = window?.midnight?.mnLace;

    if (!lace) {
      throw new Error('Lace wallet extension not detected');
    }

    setNetworkId(resolveNetworkId());

    if (lace.enable) {
      await lace.enable();
    } else if (lace.connect) {
      await lace.connect();
    }

    const address =
      (lace.getAddress ? await lace.getAddress() : '') ||
      (lace.getUnusedAddress ? await lace.getUnusedAddress() : '');

    if (!address) {
      throw new Error('Unable to read Lace address');
    }

    this.address = address;
    return address;
  }

  getAddress(): string {
    return this.address;
  }

  async submitTransaction(circuit: string, functionName: string, args: any): Promise<TxHash> {
    const lace = window?.midnight?.mnLace;

    if (!lace) {
      throw new Error('Lace wallet extension not detected');
    }

    if (lace.submitTransaction) {
      return lace.submitTransaction(circuit, functionName, args);
    }

    // TODO: Replace with Midnight JS call wired to Lace provider.
    return 'lace-placeholder-tx-hash';
  }
}

const resolveNetworkId = (): string => {
  const raw = String(import.meta.env?.VITE_MIDNIGHT_NETWORK ?? '').trim().toLowerCase();
  const normalized = raw === 'testnet' ? 'preprod' : raw;

  const allowed = new Set(['mainnet', 'preprod', 'preview', 'qanet', 'undeployed']);
  const networkId = normalized || 'preprod';

  if (!allowed.has(networkId)) {
    throw new Error(
      `Unsupported network ID: ${networkId}. ` +
        'Set VITE_MIDNIGHT_NETWORK to mainnet, preprod, preview, qanet, or undeployed.'
    );
  }

  return networkId;
};

export {};
  function setNetworkId(networkId: string): void {
    window.midnight = window.midnight || {};
    if (window.midnight.mnLace) {
      window.midnight.mnLace.networkId = networkId;
    }
  }

