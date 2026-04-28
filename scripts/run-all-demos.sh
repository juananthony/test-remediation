#!/bin/bash

# Complete Reentrancy Attack Demo Runner
# This script demonstrates all the deployment and interaction scripts

echo "🚀 Starting Complete Reentrancy Attack Demo Suite"
echo "=================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo ""
echo -e "${BLUE}📋 Available Demo Scripts:${NC}"
echo "1. deploy.js - Deploy VulnerableBank contract"
echo "2. interact-vulnerable-bank.js - Test all VulnerableBank setter functions"
echo "3. deploy-attacker.js - Deploy Attacker contract"
echo "4. interact-attacker.js - Execute reentrancy attack"
echo "5. complete-demo.js - Full end-to-end demonstration"

echo ""
echo -e "${YELLOW}⚠️  Make sure your local blockchain is running on localhost:8545${NC}"
echo "   Start with: npx hardhat node"

echo ""
echo -e "${GREEN}🎯 Running Complete Demo (Option 5)${NC}"
echo "This will demonstrate the full attack scenario..."
echo ""

# Run the complete demo
npx hardhat run scripts/complete-demo.js --network localhost

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✅ Complete demo finished successfully!${NC}"
    echo ""
    echo -e "${BLUE}📚 To run individual scripts:${NC}"
    echo ""
    echo "# Deploy VulnerableBank only:"
    echo "npx hardhat run scripts/deploy.js --network localhost"
    echo ""
    echo "# Test VulnerableBank setter functions (update address first):"
    echo "npx hardhat run scripts/interact-vulnerable-bank.js --network localhost"
    echo ""
    echo "# Deploy Attacker contract (update bank address first):"
    echo "npx hardhat run scripts/deploy-attacker.js --network localhost"
    echo ""
    echo "# Execute attack (update both addresses first):"
    echo "npx hardhat run scripts/interact-attacker.js --network localhost"
    echo ""
    echo -e "${YELLOW}📝 Note: For individual scripts, you need to update contract addresses${NC}"
    echo "   in the script files after deployment."
else
    echo ""
    echo -e "${RED}❌ Demo failed. Check the error messages above.${NC}"
    echo ""
    echo -e "${YELLOW}💡 Troubleshooting:${NC}"
    echo "1. Make sure hardhat node is running: npx hardhat node"
    echo "2. Check that localhost network is configured in hardhat.config.js"
    echo "3. Ensure contracts compile successfully: npx hardhat compile"
fi

echo ""
echo -e "${BLUE}🔍 Vulnerability Summary:${NC}"
echo "The reentrancy attack works because:"
echo "1. withdrawCtmBalance() makes external call before updating state"
echo "2. Attacker's fallback function calls back into withdrawCtmBalance()"
echo "3. Since balance isn't zeroed until after the call, multiple withdrawals occur"
echo "4. This drains more funds than originally deposited"

echo ""
echo -e "${GREEN}🛡️  Mitigation strategies:${NC}"
echo "1. Use checks-effects-interactions pattern (update state first)"
echo "2. Use reentrancy guards (nonReentrant modifier)"
echo "3. Use pull payment patterns instead of push"
echo "4. Limit gas forwarded to external calls"

echo ""
echo "=================================================="
echo "🎉 Demo suite complete!"
