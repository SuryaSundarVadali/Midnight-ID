# Midnight-ID Architecture

## System Overview

Midnight-ID is a privacy-preserving identity verification system built on the Midnight Network. It allows users to prove attributes about their identity (age, citizenship) without revealing the underlying personal data from their Aadhaar credentials.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER DEVICE (Client-Side)                │
│                                                                 │
│  ┌──────────────┐       ┌──────────────┐      ┌─────────────┐ │
│  │  Aadhaar XML │──────▶│    Parser    │─────▶│  Validator  │ │
│  │  (Local Only)│       │ (xml2js)     │      │ (xml-crypto)│ │
│  └──────────────┘       └──────────────┘      └─────────────┘ │
│                                                       │         │
│                                                       ▼         │
│                                              ┌─────────────────┐│
│                                              │  ZK Witness Gen ││
│                                              │ (Private Inputs)││
│                                              └─────────────────┘│
│                                                       │         │
│                                                       ▼         │
│  ┌───────────────────────────────────────────────────────────┐ │
│  │              Midnight.js Client                           │ │
│  │  ┌─────────────┐  ┌──────────────┐  ┌─────────────────┐ │ │
│  │  │ Wallet Mgmt │  │ ZK Prover    │  │ TX Submission   │ │ │
│  │  │ (Signing)   │  │ (Heavy)      │  │                 │ │ │
│  │  └─────────────┘  └──────────────┘  └─────────────────┘ │ │
│  └───────────────────────────────────────────────────────────┘ │
└────────────────────────────────┬────────────────────────────────┘
                                 │
                                 │ Proven Transaction
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                    MIDNIGHT NETWORK (Blockchain)                │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                Midnight-ID Smart Contract (Compact)            │  │
│  │                                                          │  │
│  │  ┌────────────┐  ┌────────────┐  ┌──────────────────┐  │  │
│  │  │  Ledger    │  │  Circuits  │  │  Witness Hooks   │  │  │
│  │  │  (Public)  │  │  (ZK)      │  │  (Private)       │  │  │
│  │  └────────────┘  └────────────┘  └──────────────────┘  │  │
│  │                                                          │  │
│  │  State: Commitments, Verifications, Nullifiers          │  │
│  │  NO PII STORED                                           │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                 │                               │
│                                 │ State Changes                 │
│                                 ▼                               │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                 Midnight Indexer (GraphQL)               │  │
│  │  - Query contract state                                  │  │
│  │  - Subscribe to events                                   │  │
│  │  - Real-time notifications                               │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                                 │
                                 │ WebSocket Subscription
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                       VERIFIER APPLICATION                      │
│  - Receives verification results                                │
│  - No access to PII                                             │
│  - Only sees pass/fail + commitment                             │
└─────────────────────────────────────────────────────────────────┘
```

## Component Details

### 1. Client-Side Components

#### Aadhaar Parser (`client/src/aadhaar/parser.ts`)
- Parses UIDAI Aadhaar XML format
- Extracts identity attributes (name, DOB, address)
- Runs entirely client-side - XML never leaves device

#### Aadhaar Validator (`client/src/aadhaar/validator.ts`)
- Verifies UIDAI digital signature using xml-crypto
- Validates Aadhaar UID checksum (Verhoeff algorithm)
- Ensures data integrity and authenticity
- Uses official UIDAI public certificate

#### Midnight.js Client (`client/src/midnight/client.ts`)
- Main orchestration layer
- Manages wallet connection
- Coordinates ZK proof generation
- Submits transactions to network

#### Contract Manager (`client/src/midnight/contract.ts`)
- Handles circuit calls (registerIdentity, verifyIdentity)
- Creates unproven transactions
- Generates ZK proofs (computationally intensive)
- Submits proven transactions

#### ZK Config Manager (`client/src/midnight/zkConfig.ts`)
- Fetches proving/verification keys from network
- Manages ZK circuit configurations
- Optimizes proof generation

### 2. Smart Contract (`contract/src/zk_id.compact`)

#### Ledger State (Public, On-Chain)
```compact
authority: Bytes<32>                              // Contract owner
round: Uint<64>                                   // Anonymity counter
identities: Map<Bytes<32>, IdentityCommitment>   // User commitments
requests: Map<Bytes<32>, VerificationRequest>    // Verifier requests
verifications: List<Verification>                 // Results log
usedNullifiers: Set<Bytes<32>>                   // Replay prevention
```

**Key Point**: NO personal data is stored on-chain. Only cryptographic commitments.

#### Witness Functions (Private, Client-Provided)
```compact
getUserSecret(): Bytes<32>                        // Proves wallet ownership
getDateOfBirth(): AadhaarDate                     // Private DOB
getCitizenship(): Bool                            // Citizenship status
getAadhaarDataHash(): Bytes<32>                   // Hash of XML
getCommitmentNonce(): Bytes<32>                   // Commitment nonce
generateNullifier(requestId): Bytes<32>           // Replay prevention
```

**Key Point**: Witnesses are NOT trusted. All validation happens in ZK circuits.

#### Circuits (ZK-Verified Entry Points)

**registerIdentity**
- User registers identity commitment
- Proves knowledge of Aadhaar data + wallet ownership
- Stores commitment on-chain (no PII)

**verifyIdentity**
- User proves attributes meet requirements (e.g., age >= 18)
- Verifies commitment matches stored value
- Checks nullifier to prevent replay
- Records result (pass/fail) without revealing data

**createVerificationRequest**
- Verifier creates verification criteria
- Specifies required age, citizenship, etc.
- Sets expiry time

### 3. Indexer (`indexer/indexer.ts`)

#### Capabilities
- **Queries**: Fetch current contract state, transaction history
- **Subscriptions**: Real-time WebSocket updates for state changes
- **Event Filtering**: Subscribe to specific circuit calls (verifyIdentity, registerIdentity)

#### Use Cases
- Verifier monitors verification results
- User tracks registration status
- Analytics and auditing (without PII)

## Data Flow

### Identity Registration Flow

```
1. User uploads Aadhaar XML (local device)
2. Client validates UIDAI signature
3. Client parses attributes (DOB, citizenship, etc.)
4. Client generates commitment:
   commitment = commit(hash(XML) || userSecret, nonce)
5. Client builds ZK witnesses (private)
6. Client creates unproven TX: registerIdentity(userPublicKey)
7. Client generates ZK proof (proves: userSecret ↔ userPublicKey)
8. Client submits proven TX to Midnight Network
9. Contract verifies proof and stores commitment
10. Indexer emits registration event
```

### Verification Flow

```
1. Verifier creates request: age >= 18, citizenship = true
2. User receives request (via indexer or direct)
3. User loads Aadhaar data (local)
4. User builds ZK witnesses:
   - dob: { year, month, day }
   - isCitizen: true
   - aadhaarHash: hash(XML)
   - nonce: original nonce
5. Circuit verifies:
   a. Commitment matches (proves ownership)
   b. Age calculation: 2026 - dob.year >= 18
   c. Citizenship: isCitizen == true
   d. Nullifier not used (prevents replay)
6. Circuit outputs: success/failure
7. Result stored on-chain (no PII)
8. Verifier receives notification via indexer
```

## Privacy Guarantees

### What is Private?
- **Aadhaar XML**: Never leaves user device
- **Personal data**: Name, address, UID, DOB values
- **User secret**: Proves wallet ownership
- **Commitment nonce**: Binds commitment to user

### What is Public?
- **Commitment**: Hash of (aadhaarHash || userSecret)
- **Verification results**: Pass/fail (not the actual values)
- **Request parameters**: Required age, citizenship (chosen by verifier)
- **User public key**: Links commitment to wallet (but not to identity)

### Zero-Knowledge Properties
1. **Completeness**: Honest user with valid Aadhaar can prove attributes
2. **Soundness**: User cannot fake attributes (enforced by ZK circuit)
3. **Zero-Knowledge**: Verifier learns nothing beyond pass/fail

### Trust Model
- **Trust in UIDAI**: Aadhaar XML signatures are authentic
- **Trust in Midnight**: ZK circuits are correctly verified
- **NO trust in client**: Witnesses are validated in circuits
- **NO trust in verifier**: They see only commitments + results

## Security Features

### 1. Proof Binding
ZK circuit proves that `msg.sender` (transaction signer) owns the Aadhaar data being verified. This prevents:
- Proof theft: Eve cannot use Alice's proof
- Proof replay: Must be signed by original user

### 2. Replay Attack Prevention
Nullifiers ensure each proof can only be used once per verification request:
```
nullifier = hash(userSecret || requestId)
```
Contract stores used nullifiers in a set.

### 3. UIDAI Signature Validation
All Aadhaar XML files are cryptographically verified against UIDAI's public certificate before use.

### 4. Segregation of Duty
Circuit enforces: `userPublicKey != verifierAddress`
Users cannot verify their own requests (self-dealing prevention).

### 5. Round-Based Anonymity
Contract increments a round counter on each transaction, making it harder to link multiple transactions from the same user.

## Scalability Considerations

### Proof Generation Time
- **registerIdentity**: ~15 seconds (commitment verification)
- **verifyIdentity**: ~20 seconds (age calculation + commitment)

### On-Chain Storage
- **Per user**: 64 bytes (commitment) + 8 bytes (round) = 72 bytes
- **Per verification**: 104 bytes (requestId + commitment + timestamp + result)
- **Nullifiers**: 32 bytes per verification

### Optimizations
1. **Client-side caching**: Store encrypted Aadhaar data locally
2. **Batch proofs**: Verify multiple attributes in one proof
3. **Historic Merkle Trees**: Archive old verifications off-chain

## Future Enhancements

1. **DID Integration**: Issue decentralized identifiers on registration
2. **Verifiable Credentials**: Generate W3C-compliant VCs from proofs
3. **Attribute Disclosure**: Selective disclosure (reveal only age, not DOB)
4. **Multi-Document Support**: Support PAN, driving license, etc.
5. **Cross-Chain Bridges**: Port commitments to other blockchains
6. **Recursive Proofs**: Aggregate multiple proofs for efficiency

## Technology Stack

- **Smart Contract**: Compact (Midnight's ZK language)
- **Client SDK**: TypeScript, Node.js
- **ZK System**: Midnight.js (based on zk-SNARKs)
- **Identity Standard**: UIDAI Aadhaar XML
- **Blockchain**: Midnight Network (privacy-focused Layer 1)
- **Indexer**: GraphQL (queries + subscriptions)
- **Crypto**: xml-crypto (signature verification), SHA-256 (hashing)

## Compliance & Regulations

### Aadhaar Regulations (India)
- **UIDAI Guidelines**: XML signature validation mandatory
- **Aadhaar Act 2016**: Data minimization, consent requirements
- **Privacy**: Offline verification preferred (no central repository)

### GDPR Considerations (International)
- **Data Minimization**: Only store commitments, not PII
- **Right to be Forgotten**: User can stop using system (no deletion needed, no PII stored)
- **Consent**: User explicitly submits proofs
- **Purpose Limitation**: Verifiers specify exact requirements

### Best Practices
1. Never store Aadhaar XML on servers
2. Use HTTPS for all network communication
3. Encrypt local storage (if caching Aadhaar data)
4. Audit all verification requests
5. Implement rate limiting on verification requests
