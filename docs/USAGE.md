# Midnight-ID Usage Guide

## Quick Start

### Prerequisites

```bash
# System requirements
Node.js >= 18.0.0
npm >= 9.0.0
8GB+ RAM (for ZK proof generation)

# Install Midnight CLI tools
npm install -g @midnight-ntwrk/midnight-cli
```

### Installation

```bash
# Clone repository
git clone <repository-url>
cd Midnight-ID

# Install contract dependencies
cd contract
npm install

# Install client dependencies
cd ../client
npm install
```

## Contract Deployment

### 1. Compile Contract

```bash
cd contract
npx @midnight-ntwrk/compact-compiler src/zk_id.compact -o build/
```

Expected output:
```
✓ Compiled successfully
✓ Generated circuit: initialize
✓ Generated circuit: registerIdentity
✓ Generated circuit: verifyIdentity
✓ Generated circuit: createVerificationRequest
✓ Output: build/zk_id.compact
```

### 2. Deploy to Testnet

```bash
# Set network
export MIDNIGHT_NETWORK=testnet

# Deploy contract
npx midnight-deploy --contract build/zk_id.compact --args 0x<authority_public_key>
```

**Save the contract address from output!**

### 3. Update Configuration

Edit `config/network.json`:
```json
{
  "networks": {
    "testnet": {
      "contractAddress": "0x<deployed_contract_address>"
    }
  }
}
```

## Client Usage

### Example 1: Complete Registration Flow

```typescript
import { createZKIDClient } from './src/midnight/client';
import { createValidator, parseAadhaarXML, generateNonce } from './src/aadhaar';
import { readFileSync } from 'fs';

async function registerUser() {
  // 1. Initialize client
  const client = await createZKIDClient(
    {
      name: 'testnet',
      rpcUrl: 'https://rpc.testnet.midnight.network',
      zkConfigUrl: 'https://zkconfig.testnet.midnight.network',
      indexerUrl: 'https://indexer.testnet.midnight.network',
      contractAddress: '0x...',
    },
    {
      seedPhrase: 'your twelve word seed phrase here',
      providerType: 'node',
    }
  );

  console.log('✓ Client initialized');

  // 2. Parse Aadhaar XML
  const validator = createValidator('./config/uidai-cert.pem');
  const xmlString = readFileSync('./path/to/aadhaar.xml', 'utf8');

  console.log('→ Parsing Aadhaar XML...');
  const aadhaarData = await parseAadhaarXML(xmlString, validator);

  console.log('✓ Aadhaar validated');
  console.log(`  Name: ${aadhaarData.name}`);
  console.log(`  Age: ${aadhaarData.age}`);
  console.log(`  Citizen: ${aadhaarData.isCitizen}`);

  // 3. Generate commitment nonce (STORE THIS SECURELY!)
  const nonce = generateNonce();
  console.log(`  Nonce: ${Buffer.from(nonce).toString('hex')}`);

  // 4. Register identity on-chain
  console.log('→ Registering identity...');
  const result = await client.registerIdentity(
    aadhaarData,
    nonce,
    (status) => {
      console.log(`  [${status.status}] ${status.message} (${status.progress}%)`);
    }
  );

  if (result.success) {
    console.log('✓ Identity registered successfully!');
    console.log(`  TX Hash: ${result.txHash}`);
    console.log(`  Block: ${result.blockHeight}`);
  } else {
    console.error('✗ Registration failed:', result.error);
  }

  return { aadhaarData, nonce };
}

// Run
registerUser().catch(console.error);
```

**Output:**
```
✓ Client initialized
→ Parsing Aadhaar XML...
→ Verifying UIDAI digital signature...
✓ Signature verified
✓ XML parsed
✓ Data validated
✓ Aadhaar validated
  Name: John Doe
  Age: 25
  Citizen: true
  Nonce: a3f2...1b4c
→ Registering identity...
  [preparing] Preparing transaction... (0%)
  [proving] Generating zero-knowledge proof... (10%)
  [proving] Proving circuit (45%)... (41%)
  [proving] Proving circuit (85%)... (69%)
  [proving] Proof generated successfully (85%)
  [submitting] Submitting transaction to network... (90%)
  [completed] Transaction confirmed (100%)
✓ Identity registered successfully!
  TX Hash: 0x8f3a...
  Block: 12345
```

### Example 2: Verifier Creates Request

```typescript
import { createZKIDClient } from './src/midnight/client';

async function createRequest() {
  // Initialize client (verifier's wallet)
  const verifierClient = await createZKIDClient(
    networkConfig,
    { seedPhrase: 'verifier seed phrase', providerType: 'node' }
  );

  // Create verification request
  const { result, requestId } = await verifierClient.createVerificationRequest(
    18,           // Minimum age
    true,         // Require citizenship
    10000,        // Valid for 10,000 rounds (~7 days)
    (status) => {
      console.log(`[${status.status}] ${status.message}`);
    }
  );

  if (result.success) {
    console.log('✓ Verification request created');
    console.log(`  Request ID: ${Buffer.from(requestId).toString('hex')}`);
    console.log(`  Requirements: Age >= 18, Citizen = true`);

    // Share requestId with users (QR code, link, etc.)
    return requestId;
  }
}

createRequest().catch(console.error);
```

### Example 3: User Responds to Verification Request

```typescript
async function respondToVerification(requestId: Uint8Array) {
  // Initialize client (user's wallet)
  const userClient = await createZKIDClient(networkConfig, userWalletConfig);

  // Load cached Aadhaar data and nonce (from registration)
  const aadhaarData = loadCachedAadhaarData();
  const nonce = loadCachedNonce();

  // Generate and submit proof
  console.log(`→ Verifying identity for request: ${Buffer.from(requestId).toString('hex')}`);

  const result = await userClient.verifyIdentity(
    requestId,
    aadhaarData,
    nonce,
    (status) => {
      console.log(`  [${status.status}] ${status.message} (${status.progress}%)`);
    }
  );

  if (result.success) {
    console.log('✓ Verification submitted successfully!');
    console.log('  Verifier will receive notification.');
  } else {
    console.error('✗ Verification failed:', result.error);
  }
}
```

### Example 4: Monitor Verifications (Verifier Side)

```typescript
import { createIndexer } from './indexer/indexer';

async function monitorVerifications(contractAddress: string) {
  const indexer = createIndexer(
    'https://indexer.testnet.midnight.network',
    contractAddress
  );

  // Subscribe to all events
  indexer.subscribeToAll({
    onVerification: (event) => {
      console.log('🎉 New Verification:');
      console.log(`  Request ID: ${event.requestId}`);
      console.log(`  User Commitment: ${event.userCommitment}`);
      console.log(`  Success: ${event.success ? '✓ PASSED' : '✗ FAILED'}`);
      console.log(`  Verified At: Round ${event.verifiedAt}`);
      console.log(`  TX Hash: ${event.txHash}`);

      // Update your application state
      updateDatabaseWithVerificationResult(event);
    },

    onIdentityRegistration: (event) => {
      console.log('👤 New Registration:');
      console.log(`  User: ${event.from}`);
      console.log(`  TX Hash: ${event.txHash}`);
    },

    onError: (error) => {
      console.error('❌ Indexer Error:', error.message);
    },
  });

  console.log('✓ Monitoring verifications...');

  // Keep running
  await new Promise(() => {});
}

monitorVerifications('0x...').catch(console.error);
```

## Common Patterns

### Pattern 1: Encrypted Local Storage

Store Aadhaar data and nonce encrypted on device:

```typescript
import * as crypto from 'crypto';
import * as fs from 'fs';

class SecureStorage {
  private encryptionKey: Buffer;

  constructor(password: string) {
    // Derive key from password (in production, use PBKDF2)
    this.encryptionKey = crypto.createHash('sha256').update(password).digest();
  }

  encrypt(data: any): string {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc', this.encryptionKey, iv);

    let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'hex');
    encrypted += cipher.final('hex');

    return iv.toString('hex') + ':' + encrypted;
  }

  decrypt(encryptedData: string): any {
    const [ivHex, encrypted] = encryptedData.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const decipher = crypto.createDecipheriv('aes-256-cbc', this.encryptionKey, iv);

    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return JSON.parse(decrypted);
  }

  save(filename: string, data: any): void {
    const encrypted = this.encrypt(data);
    fs.writeFileSync(filename, encrypted, 'utf8');
  }

  load(filename: string): any {
    const encrypted = fs.readFileSync(filename, 'utf8');
    return this.decrypt(encrypted);
  }
}

// Usage
const storage = new SecureStorage('user-password');

// After registration
storage.save('.zkid-cache', {
  aadhaarData: validatedAadhaarData,
  nonce: Array.from(nonce),
  timestamp: Date.now(),
});

// Later, for verification
const cached = storage.load('.zkid-cache');
const aadhaarData = cached.aadhaarData;
const nonce = new Uint8Array(cached.nonce);
```

### Pattern 2: QR Code Verification Requests

Share verification requests via QR codes:

```typescript
import QRCode from 'qrcode';

async function generateVerificationQR(requestId: Uint8Array) {
  const payload = {
    type: 'Midnight-ID-verification',
    version: '1.0',
    contractAddress: '0x...',
    requestId: Buffer.from(requestId).toString('hex'),
    requirements: {
      minAge: 18,
      citizenship: true,
    },
    expiryRound: 12345,
  };

  const qrCode = await QRCode.toDataURL(JSON.stringify(payload));

  // Display QR code or save as image
  return qrCode;
}

// User scans QR and parses
function parseVerificationQR(qrData: string) {
  const payload = JSON.parse(qrData);

  if (payload.type !== 'Midnight-ID-verification') {
    throw new Error('Invalid QR code');
  }

  return {
    requestId: new Uint8Array(Buffer.from(payload.requestId, 'hex')),
    requirements: payload.requirements,
  };
}
```

### Pattern 3: Batch Verification Checking

Check multiple verifications efficiently:

```typescript
async function checkVerificationBatch(requestIds: Uint8Array[]) {
  const indexer = createIndexer(indexerUrl, contractAddress);

  // Query contract state
  const state = await indexer.queryContractState();

  const results = requestIds.map((requestId) => {
    const reqIdHex = Buffer.from(requestId).toString('hex');

    // Find verification in state
    const verification = state.state.verifications.find(
      (v: any) => v.requestId === reqIdHex
    );

    return {
      requestId: reqIdHex,
      found: !!verification,
      success: verification?.success ?? null,
      verifiedAt: verification?.verifiedAt ?? null,
    };
  });

  return results;
}
```

## Troubleshooting

### Issue: "UIDAI signature verification failed"

**Cause:** Invalid or expired UIDAI certificate

**Solution:**
1. Download fresh certificate from UIDAI website
2. Verify certificate fingerprint
3. Ensure certificate is in PEM format
4. Check certificate validity dates

### Issue: "Proof generation takes too long"

**Cause:** Insufficient compute resources

**Solution:**
1. Increase RAM allocation (proof generation needs 4-8GB)
2. Close other applications
3. Use dedicated machine (not shared server)
4. Consider pre-computing proofs for known requests

### Issue: "Transaction failed: assertion error"

**Cause:** Circuit assertion failed (invalid proof)

**Possible Reasons:**
1. Commitment mismatch (wrong nonce)
2. Age requirement not met
3. Citizenship requirement not met
4. Request expired
5. Nullifier already used

**Solution:**
- Check logs for specific assertion message
- Verify stored nonce matches original
- Ensure Aadhaar data is fresh

### Issue: "Cannot connect to indexer"

**Cause:** Network connectivity or indexer down

**Solution:**
1. Check network configuration
2. Verify indexer URL is correct
3. Test with `curl <indexer-url>/api/v1/graphql`
4. Check firewall rules (WebSocket port 443)

## Best Practices

### Security
1. **Never** commit Aadhaar XML to version control
2. **Always** delete XML after registration (or encrypt in local storage)
3. **Use** HTTPS for all network communication
4. **Verify** contract addresses before transactions
5. **Backup** nonce securely (cannot recover if lost)

### Performance
1. **Cache** parsed Aadhaar data (encrypted)
2. **Preload** ZK circuit configs on startup
3. **Batch** verifications when possible
4. **Use** indexer subscriptions (not polling)

### User Experience
1. **Show** progress during proof generation (15-20s)
2. **Explain** why verification takes time (ZK computation)
3. **Provide** clear error messages
4. **Cache** user state (avoid re-registration)

### Privacy
1. **Minimize** on-chain transactions (linkability)
2. **Use** different wallets for different contexts
3. **Notify** users about data usage
4. **Delete** Aadhaar data after use

## Advanced Usage

### Custom Verification Circuits

Extend the contract to verify additional attributes:

```compact
// In zk_id.compact
witness getGender(): Gender;

export circuit verifyGender(
  userPublicKey: Bytes<32>,
  requestId: Bytes<32>,
  requiredGender: Gender
): Bool {
  // Witness
  const gender = getGender();

  // Verify commitment (same as verifyIdentity)
  // ...

  // Check gender requirement
  const meetsRequirement = (gender == requiredGender);

  return meetsRequirement;
}
```

### Multi-Attribute Proofs

Verify multiple attributes in one proof:

```typescript
// Create request with multiple requirements
const { requestId } = await verifierClient.createVerificationRequest({
  minAge: 21,
  citizenship: true,
  state: 'Karnataka',  // Custom attribute
  validityRounds: 10000,
});
```

## Testing

### Unit Tests

```bash
cd client
npm run test
```

### Integration Tests

```bash
# Start local Midnight devnet
midnight-devnet start

# Deploy test contract
cd contract
npm run deploy:local

# Run integration tests
cd ../client
npm run test:integration
```

### Manual Testing Checklist

- [ ] Register identity with valid Aadhaar
- [ ] Register identity with invalid signature (should fail)
- [ ] Create verification request
- [ ] Verify identity (should pass)
- [ ] Verify with wrong nonce (should fail)
- [ ] Replay verification (should fail - nullifier)
- [ ] Check indexer receives events
- [ ] Query contract state via indexer
- [ ] Test with expired request
- [ ] Test with insufficient age

## Support

- **Documentation**: See `docs/` folder
- **Issues**: GitHub Issues
- **Community**: Discord / Telegram
- **Security**: security@[project-domain]
