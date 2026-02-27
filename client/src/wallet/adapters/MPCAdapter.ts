import type { TxHash } from '../useWallet';

interface MpcUser {
  id: string;
  email: string;
  localShare: Uint8Array;
}

interface UnsignedTransaction {
  serialize: () => Uint8Array;
  addSignature: (signature: Uint8Array) => SignedTransaction;
}

interface SignedTransaction {
  hash: () => TxHash;
}

export class MPCAdapter {
  private user: MpcUser | null = null;
  private address = '';

  async loginWithEmail(email: string): Promise<string> {
    if (!email) {
      throw new Error('Email is required for MPC login');
    }

    const session = await this.authenticate(email);
    this.user = session.user;
    this.address = session.address;

    return this.address;
  }

  getAddress(): string {
    return this.address;
  }

  async submitTransaction(circuit: string, functionName: string, args: any): Promise<TxHash> {
    if (!this.user) {
      throw new Error('MPC user not authenticated');
    }

    const unsignedTx = await this.generateUnsignedTransaction(circuit, functionName, args);
    const signedTx = await this.signViaMPC(unsignedTx, this.user);

    return this.broadcastTransaction(signedTx);
  }

  private async authenticate(email: string): Promise<{ user: MpcUser; address: string }> {
    const localShare = globalThis.crypto?.getRandomValues
      ? globalThis.crypto.getRandomValues(new Uint8Array(32))
      : new Uint8Array(32);

    const user: MpcUser = {
      id: `mpc-${Date.now()}`,
      email,
      localShare,
    };

    const address = `midnight:mpc:${user.id}`;
    return { user, address };
  }

  private async generateUnsignedTransaction(
    circuit: string,
    functionName: string,
    args: any
  ): Promise<UnsignedTransaction> {
    // TODO: Use @midnight-ntwrk/midnight-js to load the circuit and generate a proof.
    // The result should be an unsigned transaction ready for external signing.
    void circuit;
    void functionName;
    void args;

    return {
      serialize: () => new Uint8Array([0]),
      addSignature: (signature: Uint8Array) => ({
        hash: () => {
          void signature;
          return 'mpc-placeholder-tx-hash';
        },
      }),
    };
  }

  private async signViaMPC(
    unsignedTx: UnsignedTransaction,
    user: MpcUser
  ): Promise<SignedTransaction> {
    // TODO: Call MPC/TSS service (Ed25519) with user's local share and unsigned tx hash.
    const messageToSign = unsignedTx.serialize();
    void messageToSign;
    void user;

    const signature = new Uint8Array(64);
    return unsignedTx.addSignature(signature);
  }

  private async broadcastTransaction(signedTx: SignedTransaction): Promise<TxHash> {
    // TODO: Submit to a Midnight node or relayer.
    return signedTx.hash();
  }
}
