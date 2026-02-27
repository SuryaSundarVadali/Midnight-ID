# ZK-ID on Midnight: WebAuthn + IPFS + Zero-Knowledge Architecture

## Overview

This enhanced implementation combines:
- **WebAuthn/Passkeys**: Secure, passwordless authentication
- **Signature-Based Encryption**: Wallet signatures derive encryption keys
- **IPFS**: Decentralized storage for encrypted credentials
- **Zero-Knowledge Proofs**: Privacy-preserving identity verification
- **Wallet Binding**: Proofs are cryptographically bound to wallet owners

## Architecture

### Complete User Flow

#### 1. First-Time User (Registration)

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Connect Wallet (Lace/MPC)                                │
│    → User clicks "Connect Wallet"                           │
│    → Wallet popup appears                                   │
│    → User approves connection                               │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. Request Encryption Signature                             │
│    → App requests: Sign("Encryption Key for ZK-ID")        │
│    → Wallet signs message                                   │
│    → Signature stored in session                            │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. Create Passkey (Optional, Recommended)                   │
│    → Trigger navigator.credentials.create()                 │
│    → User authenticates (Face ID, Touch ID, PIN)            │
│    → Passkey ID ↔ Wallet Address binding stored            │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. Upload Aadhaar XML                                       │
│    → Client validates UIDAI signature                       │
│    → Parse data (DOB, citizenship, etc.)                    │
│    → Encrypt: AES-GCM-256(data, HKDF(signature))           │
│    → Upload encrypted data to IPFS → CID                    │
│    → Store CID locally                                      │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 5. Generate ZK Proof                                        │
│    → Fetch encrypted data from IPFS                         │
│    → Decrypt using wallet signature                         │
│    → Generate ZK proof (inputs: data + wallet address)      │
│    → Circuit asserts: prover_address == session_address     │
│    → Upload proof to IPFS → Proof CID                       │
└─────────────────────────────────────────────────────────────┘
```

#### 2. Returning User (Login)

```
┌─────────────────────────────────────────────────────────────┐
│ Option A: Login with Passkey                                │
│    → Trigger navigator.credentials.get()                    │
│    → User authenticates (biometric/PIN)                     │
│    → Retrieve associated Wallet Address                     │
│    → Auto-connect to wallet                                 │
└─────────────────────────────────────────────────────────────┘
                    OR
┌─────────────────────────────────────────────────────────────┐
│ Option B: Login with Wallet                                 │
│    → Connect wallet manually                                │
│    → Request encryption signature                           │
│    → Proceed to dashboard                                   │
└─────────────────────────────────────────────────────────────┘
```

## Key Files

### 1. Authentication (`auth-context.tsx`)

Manages the complete auth flow:

```typescript
import { useAuth } from './contexts/auth-context';

// Auth states:
// 'disconnected' → 'wallet_connected' → 'signature_pending' 
// → 'signature_verified' → 'passkey_binding' → 'passkey_bound' 
// → 'authenticated'

const { 
  authState,
  walletAddress,
  encryptionSignature,
  connectWallet,
  requestEncryptionSignature,
  bindPasskey,
  loginWithPasskey,
  logout 
} = useAuth();
```

**Security**: 
- Passkeys are bound to wallet addresses
- Signatures are session-only (never persisted)
- Encryption keys derived deterministically from signatures

### 2. Encryption (`encryption-utils.ts`)

Implements "Sign-to-Encrypt" pattern:

```typescript
import { deriveKeyFromSignature, encryptData, decryptData } from './lib/encryption-utils';

// Encryption
const signature = await wallet.signMessage("Encryption Key for ZK-ID");
const { cipherText, iv } = await encryptData(credentialData, signature);

// Decryption (requires same signature)
const signature = await wallet.signMessage("Encryption Key for ZK-ID");
const data = await decryptData(cipherText, iv, signature);
```

**Security**:
- AES-256-GCM encryption
- Keys derived via HKDF from wallet signatures
- Deterministic: same signature = same key
- No key storage required

### 3. Passkey Management (`passkey-utils.ts`)

WebAuthn/Passkey operations:

```typescript
import { createPasskey, authenticateWithPasskey } from './lib/passkey-utils';

// Registration
const registrationResponse = await createPasskey(walletAddress, signature);
storePasskeyBinding(credentialId, walletAddress, publicKey);

// Authentication
const authResponse = await authenticateWithPasskey(challenge);
const associatedWallet = getWalletForPasskey(authResponse.id);
```

**Browser Support**:
- Chrome/Edge 108+
- Safari 16+
- Firefox 122+
- Requires HTTPS (or localhost)

### 4. IPFS Storage (`ipfs-service.ts`)

Encrypted credential storage:

```typescript
import { uploadToIPFS, downloadFromIPFS } from './lib/ipfs-service';

// Upload
const { cid, url } = await uploadToIPFS(cipherText, iv, walletAddress);
storeCredentialCID(walletAddress, cid);

// Download
const credential = await downloadFromIPFS(cid);
const data = await decryptData(credential.cipherText, credential.iv, signature);
```

**Configuration**:
- Set `VITE_IPFS_API` and `VITE_PINATA_JWT` in `.env`
- Supports Pinata, Infura, or custom IPFS nodes
- Encrypted data only - never plaintext

### 5. ZK Proof Service (`midnight-proof-service.ts`)

Proof generation with wallet binding:

```typescript
import { generateProof, verifyProof } from './lib/midnight-proof-service';

// Generate proof
const result = await generateProof({
  requestId,
  encryptedData: { cipherText, iv },
  walletAddress,
  signature,
  requirements: { minAge: 18, requireCitizenship: true }
}, (status, progress) => {
  console.log(`${status}: ${progress}%`);
});

// Verify proof
const { valid, details } = await verifyProof(proofCID, expectedWalletAddress);
```

**Anti-Spoofing**:
- ZK circuit verifies `hash(userSecret) == walletAddress`
- Proof cannot be replayed by other wallets
- Public input includes wallet address

## Environment Setup

Update your `.env`:

```bash
# Midnight Network
VITE_MIDNIGHT_NETWORK=preprod

# IPFS Configuration
VITE_IPFS_GATEWAY=https://gateway.pinata.cloud
VITE_IPFS_API=https://api.pinata.cloud
VITE_PINATA_JWT=your_jwt_token_here  # Get from pinata.cloud
```

## Usage Example

```tsx
import { AuthProvider, useAuth } from './contexts/auth-context';
import DashboardFlow from './components/DashboardFlow';

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

function AppContent() {
  const auth = useAuth();

  if (auth.authState === 'disconnected') {
    return (
      <div>
        <button onClick={auth.loginWithPasskey}>
          🔐 Login with Passkey
        </button>
        <button onClick={auth.loginWithWallet}>
          👛 Login with Wallet
        </button>
      </div>
    );
  }

  if (auth.authState === 'wallet_connected') {
    return (
      <button onClick={auth.requestEncryptionSignature}>
        ✍️ Sign Encryption Key
      </button>
    );
  }

  if (auth.authState === 'signature_verified' && !auth.hasPasskey) {
    return (
      <button onClick={auth.bindPasskey}>
        🔗 Bind Passkey (Recommended)
      </button>
    );
  }

  // Authenticated - show dashboard
  return <DashboardFlow />;
}
```

## Security Considerations

### ✅ What is Secure

1. **Wallet Binding**: Proofs are cryptographically bound to wallet owners
2. **No Key Storage**: Encryption keys derived on-demand from signatures
3. **IPFS Encryption**: Only ciphertext stored on IPFS, keys never leave device
4. **Passkey Protection**: Biometric authentication prevents unauthorized access
5. **ZK Privacy**: Verifiers learn nothing beyond pass/fail

### ⚠️ Limitations

1. **Signature Required**: User must sign for every encrypt/decrypt operation
2. **IPFS Availability**: Relies on IPFS gateway uptime (use pinning services)
3. **Browser Support**: Passkeys require modern browsers with WebAuthn
4. **Commitment Linkability**: Same commitment across verifications (trackable)

### 🔒 Best Practices

1. **Delete XML**: Remove Aadhaar XML file after encryption
2. **HTTPS Only**: Passkeys require secure context
3. **Backup Nonce**: Store commitment nonce securely (needed for proofs)
4. **Verify CIDs**: Always validate IPFS content matches expected format
5. **Rate Limiting**: Implement request limits on verification endpoints

## Next Steps

1. **Backend API**: Implement passkey registration/authentication backend
2. **Proof Verification Contract**: Deploy and integrate with Midnight smart contract
3. **Production IPFS**: Set up dedicated pinning service (Pinata, Infura, or self-hosted)
4. **Wallet Integration**: Complete wallet signature implementation for Lace/MPC
5. **Mobile Support**: Test and optimize for mobile browsers
6. **Recovery Flow**: Implement account recovery for lost passkeys

## Testing Checklist

- [ ] Connect wallet (Lace)
- [ ] Request encryption signature
- [ ] Create passkey (requires HTTPS)
- [ ] Upload Aadhaar XML
- [ ] Verify encryption/decryption with same signature
- [ ] Upload to IPFS (requires Pinata JWT)
- [ ] Generate ZK proof
- [ ] Verify proof from IPFS CID
- [ ] Login with passkey (new session)
- [ ] Verify wallet address retrieved correctly

## Troubleshooting

### "Passkeys not supported"
- Check browser version (Chrome 108+, Safari 16+, Firefox 122+)
- Verify HTTPS connection (or localhost for dev)
- Enable flags: chrome://flags/#enable-web-authentication-api

### "process is not defined"
- Fixed: Updated `tsconfig.json` to use `module: "ESNext"`
- Use `import.meta.env` instead of `process.env`

### "IPFS upload failed"
- Check `VITE_PINATA_JWT` in `.env`
- Verify Pinata account is active
- Check file size limits (100MB max for free tier)

### "Signature verification failed"
- Ensure `getEncryptionMessage()` returns identical string
- Check wallet is signing UTF-8 encoded message
- Verify signature format (hex string)

## Documentation

- [WebAuthn Guide](https://webauthn.guide/)
- [Midnight Network Docs](https://docs.midnight.network/)
- [IPFS Documentation](https://docs.ipfs.tech/)
- [ZK-SNARKs Explainer](https://z.cash/technology/zksnarks/)
