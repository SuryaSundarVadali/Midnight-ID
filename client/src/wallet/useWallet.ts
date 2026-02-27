import { createContext, useContext } from 'react';

export type WalletType = 'lace' | 'mpc';
export type TxHash = string;

export interface WalletInterface {
  isConnected: boolean;
  address: string;
  walletType: WalletType;

  connectLace(): Promise<void>;
  loginWithMPC(email: string): Promise<void>;

  submitTransaction(
    circuit: string,
    functionName: string,
    arguments: any
  ): Promise<TxHash>;
}

export interface WalletContextValue extends WalletInterface {
  isConnecting: boolean;
  error: string | null;
  disconnect: () => void;
}

export const WalletContext = createContext<WalletContextValue | null>(null);

export const useWallet = (): WalletContextValue => {
  const context = useContext(WalletContext);

  if (!context) {
    throw new Error('useWallet must be used within MidnightProvider');
  }

  return context;
};
