import React, { useCallback, useMemo, useState } from 'react';
import { WalletContext, WalletContextValue, WalletType, TxHash } from './useWallet';
import { LaceAdapter } from './adapters/LaceAdapter';
import { MPCAdapter } from './adapters/MPCAdapter';

interface MidnightProviderProps {
  children: React.ReactNode;
}

const DEFAULT_WALLET_TYPE: WalletType = 'lace';

const buildErrorMessage = (error: unknown) => {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
};

export const MidnightProvider: React.FC<MidnightProviderProps> = ({ children }) => {
  const [walletType, setWalletType] = useState<WalletType>(DEFAULT_WALLET_TYPE);
  const [address, setAddress] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const laceAdapter = useMemo(() => new LaceAdapter(), []);
  const mpcAdapter = useMemo(() => new MPCAdapter(), []);

  const resetConnection = useCallback(() => {
    setAddress('');
    setIsConnected(false);
  }, []);

  const connectLace = useCallback(async () => {
    setIsConnecting(true);
    setError(null);
    setWalletType('lace');

    try {
      const laceAddress = await laceAdapter.connect();
      setAddress(laceAddress);
      setIsConnected(true);
    } catch (err) {
      resetConnection();
      const message = buildErrorMessage(err);
      setError(message);
      throw new Error(message);
    } finally {
      setIsConnecting(false);
    }
  }, [laceAdapter, resetConnection]);

  const loginWithMPC = useCallback(
    async (email: string) => {
      setIsConnecting(true);
      setError(null);
      setWalletType('mpc');

      try {
        const mpcAddress = await mpcAdapter.loginWithEmail(email);
        setAddress(mpcAddress);
        setIsConnected(true);
      } catch (err) {
        resetConnection();
        const message = buildErrorMessage(err);
        setError(message);
        throw new Error(message);
      } finally {
        setIsConnecting(false);
      }
    },
    [mpcAdapter, resetConnection]
  );

  const submitTransaction = useCallback(
    async (circuit: string, functionName: string, args: any): Promise<TxHash> => {
      if (!isConnected) {
        throw new Error('Wallet not connected');
      }

      const adapter = walletType === 'lace' ? laceAdapter : mpcAdapter;
      return adapter.submitTransaction(circuit, functionName, args);
    },
    [isConnected, laceAdapter, mpcAdapter, walletType]
  );

  const disconnect = useCallback(() => {
    setError(null);
    resetConnection();
  }, [resetConnection]);

  const value: WalletContextValue = {
    isConnected,
    address,
    walletType,
    connectLace,
    loginWithMPC,
    submitTransaction,
    isConnecting,
    error,
    disconnect,
  };

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
};
