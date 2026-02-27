# Midnight-ID Security Model

## Overview

This document details the security architecture, threat model, and cryptographic guarantees of the Midnight-ID system.

## Cryptographic Foundations

### 1. Zero-Knowledge Proofs (ZK-SNARKs)

**Properties:**
- **Completeness**: Valid proofs always verify
- **Soundness**: Invalid proofs never verify (except with negligible probability)
- **Zero-Knowledge**: Verifier learns nothing beyond the claim's validity

**Implementation:**
- Midnight Network uses zk-SNARKs via Compact language
- Circuits compiled to R1CS constraints
- Proving keys fetched from trusted setup

### 2. Commitment Scheme

**Construction:**
```
commitment = persistentCommit(aadhaarHash || userSecret, nonce)
```

**Properties:**
- **Hiding**: Cannot derive original data from commitment
- **Binding**: Cannot find different data with same commitment
- **Deterministic**: Same inputs always produce same output

**Security Parameter:**
- SHA-256 (256-bit security)
- Nonce: 256 bits (prevents rainbow table attacks)

### 3. Nullifiers

**Construction:**
```
nullifier = SHA-256(userSecret || requestId)
```

**Purpose:**
- Prevent replay attacks
- One proof per request per user
- Cannot link nullifiers across requests (requestId varies)

**Storage:**
- On-chain set (O(1) lookup)
- Grows with verification count
- Cannot be pruned (security requirement)

## Threat Model

### Assumptions

**We Trust:**
1. **UIDAI**: Aadhaar XML signatures are authentic
2. **Midnight Network**: ZK proof verification is correct
3. **User's Device**: Not compromised (client-side execution)
4. **Cryptography**: SHA-256, zk-SNARKs are secure

**We Do NOT Trust:**
1. **Client Code**: Witness functions validated in circuits
2. **Network**: All communication encrypted (HTTPS/WSS)
3. **Verifiers**: Cannot access PII, only see results
4. **Other Users**: Cannot steal or replay proofs

### Threat Scenarios

#### 1. Proof Theft Attack

**Attack:** Eve steals Alice's ZK proof and submits it herself.

**Defense:**
- Proof is bound to wallet via `userSecret`
- Circuit verifies: `hash(userSecret) == userPublicKey`
- Transaction must be signed by `userPublicKey` owner
- Eve cannot sign without Alice's private key

**Result:** ✓ Mitigated

#### 2. Replay Attack

**Attack:** Alice uses the same proof for multiple verification requests.

**Defense:**
- Nullifier is unique per request: `nullifier = hash(userSecret || requestId)`
- Contract stores used nullifiers in set
- Circuit checks: `usedNullifiers.contains(nullifier) == false`

**Result:** ✓ Mitigated

#### 3. Fake Aadhaar Attack

**Attack:** Mallory creates a fake Aadhaar XML with false data.

**Defense:**
- Client validates UIDAI digital signature using xml-crypto
- Signature verification uses UIDAI's public certificate
- Invalid signatures rejected before proof generation

**Result:** ✓ Mitigated (assuming UIDAI private key secure)

#### 4. Data Leakage via Commitment

**Attack:** Attacker tries to derive PII from on-chain commitment.

**Defense:**
- Commitment uses cryptographic hash (SHA-256)
- Pre-image resistance: computationally infeasible to reverse
- Includes randomness (nonce): prevents rainbow tables

**Result:** ✓ Mitigated

#### 5. Timing Attack on Age

**Attack:** Verifier tries to narrow down birth year by timing analysis.

**Defense:**
- Age calculation happens inside ZK circuit
- Circuit execution time is constant (ZK property)
- No side channels leak information

**Result:** ✓ Mitigated

#### 6. Collusion Attack

**Attack:** Verifiers collude to track a user across requests.

**Defense:**
- Commitments are consistent (same user = same commitment)
- **LIMITATION**: Same commitment across verifications
- Mitigation: Round counter increases, adds noise
- Future: Use per-verifier commitments

**Result:** ⚠️ Partial (linkability exists)

#### 7. Malicious Contract Deployment

**Attack:** Attacker deploys fake Midnight-ID contract to steal data.

**Defense:**
- Users must verify contract address
- Official deployments published with signatures
- Client SDK includes known contract addresses

**Result:** ✓ Mitigated (requires user vigilance)

#### 8. Quantum Computing Attack

**Attack:** Quantum computer breaks SHA-256 or zk-SNARKs.

**Defense:**
- SHA-256: Grover's algorithm reduces security to 128-bit (still secure)
- zk-SNARKs: Vulnerable to Shor's algorithm (future risk)
- Mitigation: Upgrade to post-quantum ZK systems when available

**Result:** ⚠️ Future Risk

#### 9. Front-Running Attack

**Attack:** Attacker sees pending verification TX and submits first.

**Defense:**
- Proof is wallet-bound (attacker cannot replay)
- Even if front-run, original user can resubmit
- No financial incentive (gas fees are low)

**Result:** ✓ Mitigated

#### 10. Aadhaar XML Theft

**Attack:** Malware steals Aadhaar XML from user's device.

**Defense:**
- Midnight-ID does NOT store XML persistently (optional encrypted cache)
- Users should delete XML after registration
- Local storage encrypted with device credentials
- Client warns users to use secure devices

**Result:** ⚠️ User Responsibility

## Security Analysis by Component

### Smart Contract (`zk_id.compact`)

**Audited Properties:**
1. ✓ No PII in ledger state
2. ✓ Nullifier enforced before state update
3. ✓ Commitment verification in circuit
4. ✓ User-verifier segregation (`userPubKey != verifierAddress`)
5. ✓ Request expiry checked
6. ✓ Round counter increments (anonymity)

**Potential Issues:**
- ⚠️ Round counter overflow (after 2^64 transactions)
- ⚠️ Nullifier set unbounded growth (gas costs increase over time)

**Recommendations:**
- Implement round counter wrapping
- Consider nullifier expiry mechanism

### Client SDK

**Security Measures:**
1. ✓ XML signature verification before use
2. ✓ UID checksum validation (Verhoeff algorithm)
3. ✓ Local-only XML processing (never uploaded)
4. ✓ Encrypted local storage (optional caching)
5. ✓ Secure random nonce generation
6. ✓ HTTPS for network communication

**Potential Issues:**
- ⚠️ Dependency vulnerabilities (xml2js, xml-crypto)
- ⚠️ User device compromised (keylogger, malware)

**Recommendations:**
- Regular dependency updates
- Code signing for client distribution
- Anti-tampering checks

### Indexer

**Security Measures:**
1. ✓ Read-only access (cannot modify state)
2. ✓ No PII in query results
3. ✓ WebSocket authentication (optional)
4. ✓ Rate limiting on queries

**Potential Issues:**
- ⚠️ Denial of Service (spam queries)
- ⚠️ Timing analysis (monitor verification patterns)

**Recommendations:**
- Implement query quotas per IP
- Randomize event emission timing

## Attack Surface Analysis

### External Attack Surface

| Component | Exposure | Risk | Mitigation |
|-----------|----------|------|------------|
| Smart Contract | Public (blockchain) | LOW | Formal verification, audits |
| Indexer GraphQL | Public (API) | MEDIUM | Rate limiting, auth |
| ZK Config Provider | Public (CDN) | LOW | HTTPS, integrity checks |
| Midnight RPC | Public (node) | LOW | Network-level security |

### Internal Attack Surface

| Component | Exposure | Risk | Mitigation |
|-----------|----------|------|------------|
| Aadhaar XML | User device | HIGH | Local-only, delete after use |
| User Secret | Client memory | MEDIUM | Never persisted, cleared on exit |
| Nonce | Client memory | MEDIUM | Encrypted in local storage |
| Witnesses | Circuit inputs | LOW | Validated in ZK circuit |

## Cryptographic Parameters

### Key Sizes
- **User Secret**: 256 bits
- **Commitment Nonce**: 256 bits
- **Request ID**: 256 bits
- **Nullifier**: 256 bits

### Hash Functions
- **Commitment**: SHA-256 (via `persistentCommit`)
- **Public Key Derivation**: SHA-256
- **Nullifier**: SHA-256
- **XML Hash**: SHA-256

### ZK Circuit Constraints
- **registerIdentity**: ~50,000 constraints
- **verifyIdentity**: ~100,000 constraints (age calculation + commitment)

## Privacy Guarantees

### What is Provably Private?

1. **Aadhaar Data**: Never on blockchain, never in proofs
2. **Date of Birth**: Only age comparison exposed (in ZK)
3. **Personal Details**: Name, address, UID never revealed

### What is Publicly Visible?

1. **Commitment**: Hash binding user to Aadhaar (not reversible)
2. **User Public Key**: Wallet address (pseudonymous)
3. **Verification Result**: Pass/fail (not the underlying values)
4. **Request Parameters**: What verifier asked for (age >= 18, etc.)

### Linkability Analysis

**Across Verifications:**
- ✓ Same commitment used (linkable)
- ✓ Different nullifiers (not linkable via nullifier)
- ⚠️ Can track user by commitment

**Mitigation:**
- User can register multiple identities (different commitments)
- Use different wallets for different contexts

**Future Improvement:**
- One-time credentials (unlinkable)
- Anonymous credentials (e.g., CL signatures)

## Compliance & Auditing

### Recommended Audits

1. **Smart Contract Audit**
   - Formal verification of Compact circuits
   - Manual code review by ZK experts
   - Fuzzing and property testing

2. **Cryptography Audit**
   - Review commitment scheme
   - Verify nonce generation (CSPRNG)
   - Check for side channels

3. **Client Security Audit**
   - Penetration testing
   - Dependency vulnerability scanning
   - Code signing validation

### Responsible Disclosure

**Security Issues:**
- Email: security@[project-domain]
- Encrypted: Use PGP key (published separately)
- Response: Within 48 hours

**Scope:**
- Smart contract vulnerabilities
- Client-side exploits
- Cryptographic weaknesses
- Privacy leaks

**Out of Scope:**
- Social engineering attacks
- Physical device theft
- UIDAI infrastructure issues

## Security Checklist for Deployment

### Before Testnet Deployment
- [ ] Smart contract code review
- [ ] Unit tests for all circuits
- [ ] Client security audit
- [ ] Dependency vulnerability scan
- [ ] UIDAI certificate validation

### Before Mainnet Deployment
- [ ] External security audit (professional firm)
- [ ] Formal verification of critical circuits
- [ ] Bug bounty program launched
- [ ] Incident response plan documented
- [ ] User security guidelines published

### Ongoing Security
- [ ] Monitor for dependency CVEs (monthly)
- [ ] Update ZK proving keys (if needed)
- [ ] Review contract state growth (quarterly)
- [ ] Penetration testing (annually)
- [ ] Security training for developers

## Known Limitations

1. **Aadhaar Revocation**: No mechanism to revoke compromised Aadhaar
2. **Commitment Linkability**: Same commitment across verifications
3. **Nonce Loss**: If nonce lost, cannot prove identity (must re-register)
4. **Device Trust**: Assumes user device is not compromised
5. **UIDAI Dependency**: System breaks if UIDAI certificates expire

## Disclaimer

This system is experimental software. Do not use in production without:
1. Professional security audit
2. Legal compliance review (Aadhaar Act, GDPR)
3. Comprehensive testing
4. User security training
5. Incident response plan

The developers make no warranties about security. Use at your own risk.
