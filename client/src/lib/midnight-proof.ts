export type MidnightProver = {
  prove: (circuit: string, inputs: Record<string, any>) => Promise<any>;
};

export async function generateProof(
  midnight: MidnightProver,
  decryptedCreds: any,
  challenge: string
): Promise<any> {
  const inputs = {
    birthYear: decryptedCreds.dob,
    currentYear: new Date().getFullYear(),
    verifierParams: challenge, // Bind proof to this session to prevent replay attacks.
  };

  return midnight.prove('age_check_circuit', inputs);
}

// SECURITY NOTE: Removing the challenge yields reusable proofs, which enables replay attacks.
