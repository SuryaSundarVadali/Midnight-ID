# Installation Guide - Midnight-ID

This guide will help you set up the Midnight-ID development environment with the correct Midnight Network tooling.

## Prerequisites

### System Requirements
- **Operating System**: Linux, macOS, or WSL2 on Windows
- **Node.js**: >= 18.0.0
- **npm**: >= 9.0.0
- **RAM**: 8GB+ (for ZK proof generation)
- **Disk Space**: 2GB+ for dependencies

### Check Prerequisites

```bash
node --version   # Should be v18.0.0 or higher
npm --version    # Should be 9.0.0 or higher
```

## Step 1: Install Compact Compiler

The Compact compiler is **NOT available via npm**. Install it using the official shell script:

### Linux / macOS / WSL2

```bash
curl --proto '=https' --tlsv1.2 -LsSf \
  https://github.com/midnightntwrk/compact/releases/latest/download/compact-installer.sh | sh
```

### Verify Installation

```bash
compact --version
# Expected output: compact 0.4.0 (or later)
```

### Manual Installation (Alternative)

If the shell script doesn't work, download the binary manually:

```bash
# For Linux x86_64
wget https://github.com/midnightntwrk/compact/releases/download/v0.4.0/compact-x86_64-unknown-linux-gnu.tar.gz
tar -xzf compact-x86_64-unknown-linux-gnu.tar.gz
sudo mv compact /usr/local/bin/

# For macOS (ARM)
wget https://github.com/midnightntwrk/compact/releases/download/v0.4.0/compact-aarch64-apple-darwin.tar.gz
tar -xzf compact-aarch64-apple-darwin.tar.gz
sudo mv compact /usr/local/bin/

# For macOS (Intel)
wget https://github.com/midnightntwrk/compact/releases/download/v0.4.0/compact-x86_64-apple-darwin.tar.gz
tar -xzf compact-x86_64-apple-darwin.tar.gz
sudo mv compact /usr/local/bin/
```

## Step 2: Clone Repository

```bash
git clone <your-repo-url> Midnight-ID
cd Midnight-ID
```

## Step 3: Install Contract Dependencies

```bash
cd contract
npm install
```

**Expected packages installed:**
- `@midnight-ntwrk/compact-runtime@0.14.0`
- `@midnight-ntwrk/midnight-js-contracts@3.1.0`
- `@midnight-ntwrk/midnight-js-types@3.1.0`
- `@midnight-ntwrk/ledger@4.0.0`
- `@midnight-ntwrk/compact-js@2.4.0` (dev)
- `@midnight-ntwrk/compact-js-command@2.4.0` (dev)

## Step 4: Install Client Dependencies

```bash
cd ../client
npm install
```

**Expected packages installed:**
- All `@midnight-ntwrk/midnight-js-*@3.1.0` packages
- All `@midnight-ntwrk/wallet-sdk-*` packages
- `@midnight-ntwrk/wallet@5.0.0`
- `@midnight-ntwrk/ledger@4.0.0`
- `xml2js`, `xml-crypto`, `graphql-ws`, and TypeScript tooling

## Step 5: Compile Smart Contract

```bash
cd ../contract
npm run compile
```

**Expected output:**
```
Compiling src/zk_id.compact...
✓ Circuit: initialize
✓ Circuit: registerIdentity
✓ Circuit: verifyIdentity
✓ Circuit: createVerificationRequest
✓ Circuit: isUserRegistered
✓ Compilation complete: build/zk_id.compact
```

## Step 6: Build Client SDK

```bash
cd ../client
npm run build
```

**Expected output:**
```
Compiling TypeScript...
✓ src/aadhaar/parser.ts
✓ src/aadhaar/validator.ts
✓ src/midnight/client.ts
✓ src/midnight/contract.ts
✓ Build complete: dist/
```

## Troubleshooting

### Issue: `compact: command not found`

**Solution 1**: Compact binary not in PATH

```bash
# Add to ~/.bashrc or ~/.zshrc
export PATH="$HOME/.cargo/bin:$PATH"

# Reload shell
source ~/.bashrc  # or source ~/.zshrc
```

**Solution 2**: Install using cargo (if you have Rust)

```bash
cargo install --git https://github.com/midnightntwrk/compact compact
```

### Issue: `npm ERR! 404 Not Found - @midnight-ntwrk/...`

**Cause**: You're using old package names or npm cache is stale

**Solution**:

```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and lock files
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

### Issue: `Cannot find module '@midnight-ntwrk/midnight-js'`

**Cause**: No umbrella package exists. Use specific packages instead.

**Solution**: Our `package.json` files are already updated. Just run:

```bash
npm install
```

### Issue: npm authentication errors

**Cause**: The error message about "Access token expired" is a false positive - these packages are public.

**Solution**:

```bash
# Log out and clear any stale auth
npm logout

# Clean install
npm cache clean --force
npm install
```

### Issue: Out of memory during proof generation

**Cause**: ZK proof generation requires significant RAM (4-8GB)

**Solution**:

```bash
# Increase Node.js memory limit
export NODE_OPTIONS="--max-old-space-size=8192"

# Then run your zkID operations
node example.js
```

## Verification Checklist

After installation, verify everything works:

### ✅ Compact Compiler
```bash
compact --version
# Should output: compact 0.4.0 or later
```

### ✅ Contract Dependencies
```bash
cd contract
npm list @midnight-ntwrk/compact-runtime
# Should show: @midnight-ntwrk/compact-runtime@0.14.0
```

### ✅ Client Dependencies
```bash
cd client
npm list @midnight-ntwrk/midnight-js-contracts
# Should show: @midnight-ntwrk/midnight-js-contracts@3.1.0
```

### ✅ Compilation
```bash
cd contract
npm run compile
ls build/
# Should see: zk_id.compact
```

### ✅ TypeScript Build
```bash
cd client
npm run build
ls dist/
# Should see: index.js, index.d.ts, and other compiled files
```

## Alternative: Use Official Scaffolding Tool

If you want to start from scratch with guaranteed correct setup:

```bash
# Create new Midnight app with scaffolding
npx create-mn-app@latest my-midnight-app

# Choose template (select "counter" for reference)
cd my-midnight-app

# Install dependencies (this will use correct package names)
npm run setup

# Check the generated package.json for reference
cat package.json
```

Then copy the dependency versions from the scaffolded project to match yours.

## Reference: Working Example

The official Midnight counter example has all correct dependencies:

```bash
# Clone for reference
git clone https://github.com/midnightntwrk/example-counter.git
cd example-counter

# Check their package.json
cat package.json

# This project uses the exact same packages we've configured
```

## Network Configuration

Before deploying, configure your network settings:

```bash
# Edit config/network.json
nano config/network.json

# Set the correct URLs for your target network (testnet/mainnet)
```

**Testnet Configuration:**
```json
{
  "networks": {
    "testnet": {
      "name": "Midnight Testnet",
      "rpcUrl": "https://rpc.testnet.midnight.network",
      "zkConfigUrl": "https://zkconfig.testnet.midnight.network",
      "indexerUrl": "https://indexer.testnet.midnight.network"
    }
  }
}
```

## Docker Infrastructure (Optional)

If you need local development infrastructure:

### Proof Server
```bash
docker run -p 6300:6300 midnightnetwork/proof-server -- \
  midnight-proof-server --network testnet
```

### Midnight Indexer
```bash
docker run -p 8080:8080 midnightntwrk/indexer-standalone
```

### Midnight Node (Full)
```bash
# Coming soon - check Midnight documentation
```

## Next Steps

Once installation is complete:

1. ✅ Obtain UIDAI certificate → [See docs/USAGE.md](docs/USAGE.md#uidai-certificate)
2. ✅ Configure wallet credentials → [See docs/USAGE.md](docs/USAGE.md#wallet-setup)
3. ✅ Deploy contract to testnet → `npm run deploy:testnet`
4. ✅ Run example flow → `node client/example.js`

## Support

- **Installation Issues**: Check [GitHub Issues](https://github.com/midnightntwrk/compact/issues)
- **Package Questions**: [Midnight Discord](https://discord.gg/midnight)
- **Documentation**: [docs.midnight.network](https://docs.midnight.network)

## Package Version Matrix

| Package | Version | Purpose |
|---------|---------|---------|
| `compact` (binary) | 0.4.0+ | Compile Compact contracts |
| `@midnight-ntwrk/compact-runtime` | 0.14.0 | Runtime for compiled contracts |
| `@midnight-ntwrk/midnight-js-contracts` | 3.1.0 | Contract interaction SDK |
| `@midnight-ntwrk/wallet-sdk-*` | 1.0.0-5.0.0 | Wallet functionality |
| `@midnight-ntwrk/ledger` | 4.0.0 | Ledger operations |

All packages are **publicly available** on npm registry under the `@midnight-ntwrk` scope.
