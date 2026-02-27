#!/bin/bash

echo "🔍 Midnight-ID Setup Verification"
echo "============================"
echo ""

# Check Node.js
echo "→ Checking Node.js..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo "✅ Node.js: $NODE_VERSION"
else
    echo "❌ Node.js not found"
    exit 1
fi

# Check npm
echo "→ Checking npm..."
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    echo "✅ npm: v$NPM_VERSION"
else
    echo "❌ npm not found"
    exit 1
fi

# Check Compact compiler
echo "→ Checking Compact compiler..."
if command -v compact &> /dev/null; then
    COMPACT_VERSION=$(compact --version 2>&1 | head -1)
    echo "✅ Compact: $COMPACT_VERSION"
else
    echo "⚠️  Compact compiler not found"
    echo "   Install with:"
    echo "   curl --proto '=https' --tlsv1.2 -LsSf \\"
    echo "     https://github.com/midnightntwrk/compact/releases/latest/download/compact-installer.sh | sh"
fi

# Check contract dependencies
echo ""
echo "→ Checking contract dependencies..."
if [ -d "contract/node_modules/@midnight-ntwrk" ]; then
    COUNT=$(ls -1 contract/node_modules/@midnight-ntwrk | wc -l)
    echo "✅ Contract dependencies installed ($COUNT Midnight packages)"
else
    echo "❌ Contract dependencies not installed"
    echo "   Run: cd contract && npm install"
    exit 1
fi

# Check client dependencies
echo "→ Checking client dependencies..."
if [ -d "client/node_modules/@midnight-ntwrk" ]; then
    COUNT=$(ls -1 client/node_modules/@midnight-ntwrk | wc -l)
    echo "✅ Client dependencies installed ($COUNT Midnight packages)"
else
    echo "❌ Client dependencies not installed"
    echo "   Run: cd client && npm install"
    exit 1
fi

# Check xml-crypto version (security)
echo "→ Checking xml-crypto security..."
XML_CRYPTO_VERSION=$(npm list xml-crypto --depth=0 2>/dev/null | grep xml-crypto | grep -oP '\d+\.\d+\.\d+')
if [ ! -z "$XML_CRYPTO_VERSION" ]; then
    MAJOR=$(echo $XML_CRYPTO_VERSION | cut -d. -f1)
    if [ "$MAJOR" -ge 6 ]; then
        echo "✅ xml-crypto: v$XML_CRYPTO_VERSION (secure)"
    else
        echo "⚠️  xml-crypto: v$XML_CRYPTO_VERSION (vulnerable - upgrade to 6.1.2+)"
    fi
fi

# Check npm audit
echo ""
echo "→ Running security audit..."
cd client
VULNS=$(npm audit --json 2>/dev/null | grep -oP '"total":\s*\K\d+' | tail -1)
if [ "$VULNS" = "0" ]; then
    echo "✅ No vulnerabilities found"
else
    echo "⚠️  $VULNS vulnerabilities found"
    echo "   Run: npm audit fix"
fi
cd ..

# Summary
echo ""
echo "============================"
echo "✅ Setup verification complete!"
echo ""
echo "Next steps:"
echo "1. Install Compact compiler (if not installed)"
echo "2. Obtain UIDAI certificate → config/uidai-cert.pem"
echo "3. Compile contract: cd contract && npm run compile"
echo "4. Build client: cd client && npm run build"
echo "5. Deploy to testnet: cd contract && npm run deploy:testnet"
echo ""
echo "See INSTALL.md for detailed instructions."
