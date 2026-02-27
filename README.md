# Midnight-ID: Zero-Knowledge Identity Verification on Midnight Network

Privacy-preserving identity verification system that generates ZK proofs from Aadhaar XML data to verify attributes (Age, Citizenship, etc.) without revealing raw personal information.

## Architecture Overview

### Core Components

1. **Smart Contract (`contract/`)**: Compact language ZK circuits for identity verification
2. **Client SDK (`client/`)**: TypeScript libraries for XML parsing, proof generation, and transaction submission
3. **Indexer (`indexer/`)**: Event monitoring and state synchronization
4. **Configuration (`config/`)**: Network and deployment settings

### Privacy Model

- **Aadhaar XML** remains client-side only (never uploaded to servers or blockchain)
- **ZK Proofs** verify claims (e.g., "Age > 18") without revealing actual data
- **Wallet Binding** ensures proofs are non-transferable
- **Nullifiers** prevent replay attacks

## Project Structure

```
Midnight-ID/
├── contract/
│   ├── src/
│   │   └── zk_id.compact          # Main smart contract
│   ├── package.json
│   └── tsconfig.json
├── client/
│   ├── src/
│   │   ├── aadhaar/
│   │   │   ├── parser.ts          # XML parsing & validation
│   │   │   ├── validator.ts       # UIDAI signature verification
│   │   │   └── types.ts           # Aadhaar data structures
│   │   ├── midnight/
│   │   │   ├── client.ts          # Core Midnight.js integration
│   │   │   ├── contract.ts        # Contract interaction layer
│   │   │   └── zkConfig.ts        # ZK config provider setup
│   │   ├── types/
│   │   │   └── index.ts           # Shared TypeScript types
│   │   └── utils/
│   │       ├── crypto.ts          # Hashing & commitment utilities
│   │       └── dateUtils.ts       # Date parsing for proofs
│   ├── package.json
│   └── tsconfig.json
├── indexer/
│   ├── queries.graphql            # GraphQL queries/subscriptions
│   └── indexer.ts                 # Event listener implementation
├── config/
│   ├── network.json               # Network configurations
│   └── uidai-cert.pem             # UIDAI public certificate
├── docs/
│   ├── ARCHITECTURE.md
│   ├── SECURITY.md
│   └── USAGE.md
└── README.md
```

## Quick Start

### Prerequisites

```bash
# System requirements
Node.js >= 18.0.0
npm >= 9.0.0
8GB+ RAM (for ZK proof generation)

# Verify versions
node --version  # v18+
npm --version   # 9+
```

### Installation

**Step 1: Install Compact Compiler (NOT via npm)**

The Compact compiler is a standalone binary, not an npm package:

```bash
# Linux / macOS / WSL2
curl --proto '=https' --tlsv1.2 -LsSf \
  https://github.com/midnightntwrk/compact/releases/latest/download/compact-installer.sh | sh

# Verify installation
compact --version  # Should show: compact 0.4.0 or later
```

**Step 2: Install Project Dependencies**

```bash
# Clone repository
git clone <repo-url>
cd Midnight-ID

# Install contract dependencies
cd contract
npm install

# Install client dependencies
cd ../client
npm install
```

**For detailed installation instructions, troubleshooting, and alternative methods, see [INSTALL.md](INSTALL.md)**

### Compile Contract

```bash
cd contract
npm run compile
# Or directly: compact src/zk_id.compact -o build/
```

### Deploy Contract

```bash
# Deploy to testnet
npm run deploy:testnet

# Or create custom deployment script (see contract/scripts/deploy.js)
```

### Run Client

```bash
cd client
npm run build
npm start
```

## User Workflows

### First-Time User

1. **Connect Wallet** → Register DID on Midnight
2. **Upload Aadhaar XML** (offline/local only)
3. **Validate UIDAI Signature** → Parse XML
4. **Generate ZK Proof** → Bind to wallet address
5. **Submit Transaction** → Verify on-chain

### Verification Request

1. **Verifier Creates Request** (e.g., "Age >= 18")
2. **User Generates Proof** with private Aadhaar data
3. **Smart Contract Validates** proof logic
4. **State Update** → Verification logged (no PII stored)
5. **Indexer Notifies** verifier of result

## Key Security Features

### Proof Binding
The circuit verifies that the transaction signer owns the attributes being verified, preventing proof reuse by other parties.

### No PII Storage
Only cryptographic commitments and verification results are stored on-chain. Raw Aadhaar data never leaves the user's device.

### Replay Attack Prevention
Nullifiers ensure each proof can only be used once per verification request.

### UIDAI Signature Validation
All Aadhaar XML files are cryptographically verified against UIDAI's public certificate before use.

## Technology Stack

- **Blockchain**: Midnight Network
- **Smart Contract**: Compact Language
- **Client**: TypeScript, Node.js
- **ZK Proofs**: Midnight.js SDK
- **Indexer**: GraphQL subscriptions
- **Identity Standard**: DID/Verifiable Credentials (future)

## Development Status

- [x] Architecture design
- [x] Smart contract implementation
- [x] Client SDK scaffolding
- [ ] Aadhaar XML parser integration
- [ ] End-to-end testing
- [ ] UI/UX development
- [ ] Testnet deployment
- [ ] Security audit

## Contributing

Contributions welcome! Please read our contributing guidelines before submitting PRs.

## License

MIT License - see LICENSE file for details

## Disclaimer

This is experimental software. Do not use in production without proper security audits. Aadhaar data handling must comply with all applicable regulations and UIDAI guidelines.
