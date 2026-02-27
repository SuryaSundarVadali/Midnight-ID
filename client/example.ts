/**
 * Midnight-ID Example Application
 * Demonstrates complete flow: Registration → Verification Request → Verification
 */

import {
  createZKIDClient,
  createValidator,
  parseAadhaarXML,
  readAadhaarXMLFile,
  generateNonce,
  createIndexer,
  NetworkConfig,
  WalletConfig,
} from './src';
import * as fs from 'fs';
import * as path from 'path';

// ============================================================================
// CONFIGURATION
// ============================================================================

const networkConfig: NetworkConfig = {
  name: 'testnet',
  rpcUrl: 'https://rpc.testnet.midnight.network',
  zkConfigUrl: 'https://zkconfig.testnet.midnight.network',
  indexerUrl: 'https://indexer.testnet.midnight.network',
  contractAddress: '0x...', // Replace with deployed contract address
};

const userWalletConfig: WalletConfig = {
  seedPhrase: 'your twelve word seed phrase for user wallet here',
  providerType: 'node',
};

const verifierWalletConfig: WalletConfig = {
  seedPhrase: 'verifier twelve word seed phrase here different from user',
  providerType: 'node',
};

// ============================================================================
// SCENARIO 1: USER REGISTRATION
// ============================================================================

async function scenario1_RegisterUser(aadhaarXmlPath: string) {
  console.log('\n========================================');
  console.log('SCENARIO 1: User Identity Registration');
  console.log('========================================\n');

  try {
    // Step 1: Initialize client
    console.log('→ Initializing Midnight-ID client...');
    const client = await createZKIDClient(networkConfig, userWalletConfig);
    console.log('✓ Client initialized');
    console.log(`  Wallet: ${Buffer.from(client.getUserPublicKey()).toString('hex').slice(0, 16)}...\n`);

    // Step 2: Check if already registered
    const isRegistered = await client.isUserRegistered();
    if (isRegistered) {
      console.log('⚠️  User already registered. Skipping registration.\n');
      return;
    }

    // Step 3: Parse and validate Aadhaar XML
    console.log('→ Parsing Aadhaar XML...');
    const validator = createValidator(path.join(__dirname, '../config/uidai-cert.pem'));
    const xmlString = await readAadhaarXMLFile(aadhaarXmlPath);
    const aadhaarData = await parseAadhaarXML(xmlString, validator);

    console.log('✓ Aadhaar data validated');
    console.log(`  Name: ${aadhaarData.name}`);
    console.log(`  Age: ${aadhaarData.age}`);
    console.log(`  Gender: ${aadhaarData.gender}`);
    console.log(`  Citizen: ${aadhaarData.isCitizen ? 'Yes' : 'No'}`);
    console.log(`  XML Hash: ${aadhaarData.xmlHash.slice(0, 16)}...\n`);

    // Step 4: Generate commitment nonce
    const nonce = generateNonce();
    console.log(`→ Generated commitment nonce`);
    console.log(`  Nonce: ${Buffer.from(nonce).toString('hex').slice(0, 32)}...\n`);

    // Save nonce securely (in production, use encrypted storage)
    fs.writeFileSync('.zkid-nonce', Buffer.from(nonce).toString('hex'));
    console.log('✓ Nonce saved to .zkid-nonce (KEEP THIS SECURE!)\n');

    // Step 5: Register identity on-chain
    console.log('→ Registering identity on Midnight Network...');
    console.log('  (This will take ~15 seconds for proof generation)\n');

    const result = await client.registerIdentity(aadhaarData, nonce, (status) => {
      const progressBar = '█'.repeat(Math.floor(status.progress! / 5)).padEnd(20, '░');
      console.log(`  [${progressBar}] ${status.message}`);
    });

    if (result.success) {
      console.log('\n✓ Identity registered successfully!');
      console.log(`  TX Hash: ${result.txHash}`);
      console.log(`  Block Height: ${result.blockHeight}`);
      console.log(`  Timestamp: ${result.timestamp.toISOString()}\n`);

      // Save commitment for reference
      console.log('→ Registration complete. Your identity is now on-chain (privacy-preserved).\n');
    } else {
      console.error('\n✗ Registration failed:', result.error);
    }
  } catch (error) {
    console.error('\n✗ Error in registration:', error.message);
    throw error;
  }
}

// ============================================================================
// SCENARIO 2: VERIFIER CREATES REQUEST
// ============================================================================

async function scenario2_CreateVerificationRequest() {
  console.log('\n========================================');
  console.log('SCENARIO 2: Verifier Creates Request');
  console.log('========================================\n');

  try {
    // Step 1: Initialize verifier client
    console.log('→ Initializing verifier client...');
    const verifierClient = await createZKIDClient(networkConfig, verifierWalletConfig);
    console.log('✓ Verifier client initialized');
    console.log(`  Verifier: ${Buffer.from(verifierClient.getUserPublicKey()).toString('hex').slice(0, 16)}...\n`);

    // Step 2: Define verification requirements
    const requirements = {
      minAge: 18,
      requireCitizenship: true,
      validityRounds: 10000, // ~7 days
    };

    console.log('→ Creating verification request with requirements:');
    console.log(`  Minimum Age: ${requirements.minAge}`);
    console.log(`  Citizenship Required: ${requirements.requireCitizenship ? 'Yes' : 'No'}`);
    console.log(`  Validity: ${requirements.validityRounds} rounds (~7 days)\n`);

    // Step 3: Submit request
    console.log('→ Submitting verification request...');
    const { result, requestId } = await verifierClient.createVerificationRequest(
      requirements.minAge,
      requirements.requireCitizenship,
      requirements.validityRounds,
      (status) => {
        console.log(`  [${status.status}] ${status.message}`);
      }
    );

    if (result.success) {
      const requestIdHex = Buffer.from(requestId).toString('hex');

      console.log('\n✓ Verification request created successfully!');
      console.log(`  Request ID: ${requestIdHex}`);
      console.log(`  TX Hash: ${result.txHash}`);
      console.log(`  Block Height: ${result.blockHeight}\n`);

      // Save request ID for next scenario
      fs.writeFileSync('.zkid-request', requestIdHex);
      console.log('✓ Request ID saved to .zkid-request\n');

      console.log('→ Share this Request ID with users to verify their identity.\n');

      return requestId;
    } else {
      console.error('\n✗ Request creation failed:', result.error);
    }
  } catch (error) {
    console.error('\n✗ Error creating request:', error.message);
    throw error;
  }
}

// ============================================================================
// SCENARIO 3: USER VERIFIES IDENTITY
// ============================================================================

async function scenario3_VerifyIdentity(requestIdHex: string, aadhaarXmlPath: string) {
  console.log('\n========================================');
  console.log('SCENARIO 3: User Verifies Identity');
  console.log('========================================\n');

  try {
    // Step 1: Initialize user client
    console.log('→ Initializing user client...');
    const userClient = await createZKIDClient(networkConfig, userWalletConfig);
    console.log('✓ User client initialized\n');

    // Step 2: Load stored nonce
    console.log('→ Loading stored nonce...');
    const nonceHex = fs.readFileSync('.zkid-nonce', 'utf8');
    const nonce = new Uint8Array(Buffer.from(nonceHex, 'hex'));
    console.log('✓ Nonce loaded\n');

    // Step 3: Parse Aadhaar data again (or load from cache)
    console.log('→ Loading Aadhaar data...');
    const validator = createValidator(path.join(__dirname, '../config/uidai-cert.pem'));
    const xmlString = await readAadhaarXMLFile(aadhaarXmlPath);
    const aadhaarData = await parseAadhaarXML(xmlString, validator);
    console.log('✓ Aadhaar data loaded\n');

    // Step 4: Convert request ID
    const requestId = new Uint8Array(Buffer.from(requestIdHex, 'hex'));
    console.log(`→ Responding to request: ${requestIdHex.slice(0, 16)}...\n`);

    // Step 5: Generate and submit verification proof
    console.log('→ Generating verification proof...');
    console.log('  (This will take ~20 seconds for proof generation)\n');

    const result = await userClient.verifyIdentity(
      requestId,
      aadhaarData,
      nonce,
      (status) => {
        const progressBar = '█'.repeat(Math.floor(status.progress! / 5)).padEnd(20, '░');
        console.log(`  [${progressBar}] ${status.message}`);
      }
    );

    if (result.success) {
      console.log('\n✓ Verification proof submitted successfully!');
      console.log(`  TX Hash: ${result.txHash}`);
      console.log(`  Block Height: ${result.blockHeight}`);
      console.log(`  Timestamp: ${result.timestamp.toISOString()}\n`);

      console.log('→ Verifier will receive notification with result.\n');
    } else {
      console.error('\n✗ Verification failed:', result.error);
    }
  } catch (error) {
    console.error('\n✗ Error in verification:', error.message);
    throw error;
  }
}

// ============================================================================
// SCENARIO 4: VERIFIER MONITORS RESULTS
// ============================================================================

async function scenario4_MonitorVerifications() {
  console.log('\n========================================');
  console.log('SCENARIO 4: Monitor Verifications');
  console.log('========================================\n');

  try {
    const indexer = createIndexer(
      networkConfig.indexerUrl,
      networkConfig.contractAddress!
    );

    console.log('→ Connecting to Midnight Indexer...');
    console.log('✓ Connected\n');

    console.log('→ Subscribing to verification events...');

    indexer.subscribeToAll({
      onVerification: (event) => {
        console.log('\n🎉 NEW VERIFICATION RESULT:');
        console.log('=====================================');
        console.log(`  Request ID: ${event.requestId.slice(0, 16)}...`);
        console.log(`  User Commitment: ${event.userCommitment.slice(0, 16)}...`);
        console.log(`  Result: ${event.success ? '✓ PASSED' : '✗ FAILED'}`);
        console.log(`  Verified At: Round ${event.verifiedAt}`);
        console.log(`  TX Hash: ${event.txHash}`);
        console.log('=====================================\n');

        // In production: Update database, send notifications, etc.
      },

      onIdentityRegistration: (event) => {
        console.log('\n👤 NEW IDENTITY REGISTERED:');
        console.log('=====================================');
        console.log(`  User: ${event.from.slice(0, 16)}...`);
        console.log(`  TX Hash: ${event.txHash}`);
        console.log(`  Block: ${event.blockHeight}`);
        console.log('=====================================\n');
      },

      onContractStateChange: (event) => {
        console.log(`\n📊 Contract State Updated (Round ${event.blockHeight})`);
      },

      onError: (error) => {
        console.error('\n❌ Indexer Error:', error.message);
      },
    });

    console.log('✓ Monitoring verifications (press Ctrl+C to stop)...\n');

    // Keep running
    await new Promise(() => {});
  } catch (error) {
    console.error('\n✗ Error monitoring:', error.message);
    throw error;
  }
}

// ============================================================================
// MAIN EXECUTION
// ============================================================================

async function main() {
  console.log('\n╔════════════════════════════════════════════════╗');
  console.log('║   Midnight-ID: Zero-Knowledge Identity Verification  ║');
  console.log('║        Powered by Midnight Network             ║');
  console.log('╚════════════════════════════════════════════════╝\n');

  // Check for Aadhaar XML file
  const aadhaarXmlPath = process.argv[2] || './sample-aadhaar.xml';

  if (!fs.existsSync(aadhaarXmlPath)) {
    console.error('❌ Error: Aadhaar XML file not found');
    console.error(`   Please provide path to Aadhaar XML file:`);
    console.error(`   node example.js <path-to-aadhaar.xml>\n`);
    process.exit(1);
  }

  try {
    // Scenario 1: User registers identity
    await scenario1_RegisterUser(aadhaarXmlPath);

    // Wait a bit for transaction confirmation
    console.log('⏳ Waiting for transaction confirmation...\n');
    await sleep(5000);

    // Scenario 2: Verifier creates request
    const requestId = await scenario2_CreateVerificationRequest();

    // Wait a bit for transaction confirmation
    console.log('⏳ Waiting for transaction confirmation...\n');
    await sleep(5000);

    // Scenario 3: User verifies identity
    if (requestId) {
      const requestIdHex = Buffer.from(requestId).toString('hex');
      await scenario3_VerifyIdentity(requestIdHex, aadhaarXmlPath);
    } else {
      // Load from file if scenario 2 was skipped
      const requestIdHex = fs.readFileSync('.zkid-request', 'utf8');
      await scenario3_VerifyIdentity(requestIdHex, aadhaarXmlPath);
    }

    // Scenario 4: Monitor results (optional, runs indefinitely)
    // Uncomment to run:
    // await scenario4_MonitorVerifications();

    console.log('\n✅ All scenarios completed successfully!\n');
    console.log('To monitor verifications in real-time, uncomment scenario 4.\n');
  } catch (error) {
    console.error('\n❌ Example failed:', error.message);
    process.exit(1);
  }
}

// Utility: Sleep
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Run if executed directly
if (require.main === module) {
  main().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}
