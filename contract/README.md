# Midnight-ID Contract (Compact)

This document explains the smart contract in `src/zk_id.compact` block by block.

## Overview

The contract lets a user register a privacy-preserving identity commitment and later prove they meet a verifier's requirements (minimum age and optional citizenship). The contract stores commitments and verification results without exposing private data.

## Language Version and Imports

- `pragma language_version 0.21;` sets the Compact language version used for compilation.
- `import CompactStandardLibrary;` brings in standard library helpers such as hashing, commitment, and ledger utilities.

## Types

### `IdentityCommitment`

Stores a registration record tied to a user public key.

- `commitment`: commitment hash of the user's identity data.
- `userPublicKey`: binds the identity to a wallet/public key.
- `registrationRound`: the round when the user registered.

### `VerificationRequest`

Defines the verifier's requirements for a proof.

- `requestId`: unique ID for a request.
- `requiredAgeMin`: minimum age, or 0 if no age requirement.
- `requireCitizenship`: flag (0/1) indicating whether citizenship is required.
- `verifierAddress`: verifier's public key (derived from its secret).
- `expiryRound`: the last round where the request is valid.

### `Verification`

The on-chain record of a verification result.

- `requestId`: links to the request.
- `userCommitment`: links to the user's commitment (not PII).
- `verifiedAt`: round number when verification happened.
- `success`: flag (0/1) for pass/fail.

### `AadhaarDate`

Represents a date of birth.

- `year`, `month`, `day`: used for age calculation and validation.

## Ledger State

These are stored on-chain.

- `authority`: contract authority key, set once at initialization.
- `round`: `Counter` used as a monotonically increasing round number.
- `identities`: map of user public key to identity commitment.
- `requests`: map of request ID to verification request.
- `verificationCount`: counter to index verification records.
- `verifications`: map of index to `Verification` (append-only log).
- `usedNullifiers`: set of nullifiers to prevent replay.

## Witnesses

Witnesses are private inputs supplied by the client.

- `getUserSecret`: proves ownership of a public key.
- `getDateOfBirth`: private date of birth.
- `getCitizenship`: private citizenship flag (0/1).
- `getAadhaarDataHash`: hash of identity data.
- `getCommitmentNonce`: commitment nonce used at registration.
- `generateNullifier`: generates a unique nullifier per request.

## Helpers

### `currentRound`

Returns the current round as `Uint<64>` by casting the `Counter`.

### `currentVerificationCount`

Returns the number of stored verifications.

### `calculateAge`

Computes a year-based age estimate from date of birth and the current year. It asserts the date is not in the future.

### `isValidDate`

Validates that month/day/year are within expected ranges. Returns `1` when valid, `0` otherwise.

## Initialization

### `initialize(authorityKey)`

One-time initializer. It checks the authority is unset and then stores the provided authority key.

## Identity Registration

### `registerIdentity(userPublicKey)`

Registers a user once.

Steps:

1. Ensure the public key is not already registered.
2. Read private inputs (secret, hash, nonce).
3. Derive the public key from the secret and verify it matches `userPublicKey`.
4. Build a commitment from `[aadhaarHash, userSecret]` and the nonce.
5. Store the `IdentityCommitment` in the ledger.
6. Increment the round counter.

## Verification Request Management

### `createVerificationRequest(requestId, requiredAgeMin, requireCitizenship, validityRounds)`

Creates a verification request on-chain.

Steps:

1. Ensure the `requestId` is unique.
2. Derive the verifier address from its secret key witness.
3. Set `expiryRound` as `currentRound + validityRounds`.
4. Store the request and increment the round.

## Core Verification

### `verifyIdentity(userPublicKey, requestId)`

Produces a proof and stores a verification result.

Steps:

1. Load the request and ensure it exists and is not expired.
2. Ensure the user is registered and load their commitment.
3. Generate and check a nullifier to block replay.
4. Read private inputs (secret, hash, nonce, dob, citizenship).
5. Verify the user secret matches the public key.
6. Recompute the commitment and match it to the stored one.
7. Ensure the verifier is not the same as the user (no self-verification).
8. Validate the date of birth.
9. Check age and citizenship requirements from the request.
10. Build a `Verification` record with the result.
11. Store it in the `verifications` map and increment `verificationCount`.
12. Insert the nullifier and increment the round.
13. Return the disclosed `success` flag.

## Queries

### `isUserRegistered(userPublicKey)`

Returns `1` if a user is registered, otherwise `0`.

### `getVerificationCount()`

Returns the number of verification records stored.

### `isRequestValid(requestId)`

Returns `1` if the request exists and is not expired, otherwise `0`.
