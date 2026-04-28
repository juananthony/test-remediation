# Smart Contract Interaction Scripts

This directory contains comprehensive scripts for deploying and interacting with the VulnerableBank and Attacker contracts.

## Scripts Overview

All scripts now include **transaction hash logging** 📝 after every setter function call for better traceability and debugging.

### 1. `deploy.js` - VulnerableBank Deployment
Deploys the VulnerableBank contract and performs basic testing.

```bash
npx hardhat run scripts/deploy.js --network localhost
```

### 2. `interact-vulnerable-bank.js` - VulnerableBank Management
Comprehensive script that demonstrates all setter functions and admin capabilities of VulnerableBank:

**Setter Functions:**
- `setWithdrawalLimit()` - Set per-call withdrawal limits
- `setFeeBps()` - Set fee in basis points (0-1000 = 0-10%)
- `setFeeCollector()` - Set address to receive fees
- `setBlacklist()` - Add/remove addresses from blacklist
- `pause()/unpause()` - Emergency pause functionality
- `adminSensitiveOperation()` - Generic admin operation with logging

**Ownership Functions:**
- `transferOwnership()` - Initiate 2-step ownership transfer
- `acceptOwnership()` - Complete ownership transfer

**Emergency Functions:**
- `emergencyWithdraw()` - Emergency ETH withdrawal (when paused)
- `sweepETH()` - Sweep all ETH to specified address

```bash
# Update the contract address in the script first
npx hardhat run scripts/interact-vulnerable-bank.js --network localhost
```

### 3. `deploy-attacker.js` - Attacker Contract Deployment
Deploys the Attacker contract targeting a specific VulnerableBank instance.

```bash
# Update VULNERABLE_BANK_ADDRESS in the script first
npx hardhat run scripts/deploy-attacker.js --network localhost
```

### 4. `interact-attacker.js` - Reentrancy Attack Execution
Demonstrates the reentrancy attack against VulnerableBank:

**Attack Functions:**
- `attack()` - Execute reentrancy attack with specified ETH amount
- `getBalance()` - Check attacker contract's ETH balance
- Fallback function - Automatically called during reentrancy

```bash
# Update contract addresses in the script first
npx hardhat run scripts/interact-attacker.js --network localhost
```

### 5. `complete-demo.js` - Full Attack Scenario
Comprehensive demonstration that:
1. Deploys both contracts
2. Sets up victims with deposits
3. Configures bank settings
4. Executes the reentrancy attack
5. Analyzes results and demonstrates admin responses

```bash
npx hardhat run scripts/complete-demo.js --network localhost
```

### 6. `cli-vulnerable-bank.js` - CLI Tool ✨ **NEW**
Command-line interface for invoking individual setter functions and contract operations:

**Quick Usage with Wrapper:**
```bash
./scripts/bank-cli.sh <command> [arguments]
./scripts/bank-cli.sh --address <contract_address> <command> [arguments]
```

**Direct Usage:**
```bash
export CLI_ARGS="<command> [arguments]"
npx hardhat run scripts/cli-vulnerable-bank.js --network localhost
```

**Available Commands:**
- **Setter Functions:** `setWithdrawalLimit`, `setFeeBps`, `setFeeCollector`, `setBlacklist`, `pause`, `unpause`, `adminOp`, `transferOwnership`, `acceptOwnership`, `emergencyWithdraw`, `sweepETH`
- **User Functions:** `deposit`, `withdraw`
- **View Functions:** `state`, `balance`, `accounts`

## Usage Instructions

### Prerequisites
1. Start a local blockchain:
```bash
npx hardhat node
```

2. Ensure you have the localhost network configured in `hardhat.config.js`:
```javascript
networks: {
  localhost: {
    url: "http://127.0.0.1:8545",
    accounts: ["0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"]
  }
}
```

### CLI Tool Usage Examples

```bash
# Show help
./scripts/bank-cli.sh help

# View contract state
./scripts/bank-cli.sh --address 0x66Df73a035ea04f3FF7345D9C13D48FD53Bd32aE state

# Set withdrawal limit to 5 ETH
./scripts/bank-cli.sh --address 0x66Df73a035ea04f3FF7345D9C13D48FD53Bd32aE setWithdrawalLimit 5

# Set fee collector to 0x830A1Fb6D672e723E1834FA0F4F2e9d2F5C36563
./scripts/bank-cli.sh --address 0x66Df73a035ea04f3FF7345D9C13D48FD53Bd32aE setFeeCollector 0x830A1Fb6D672e723E1834FA0F4F2e9d2F5C36563

# Set blacklist to 0x830A1Fb6D672e723E1834FA0F4F2e9d2F5C36563
./scripts/bank-cli.sh --address 0x66Df73a035ea04f3FF7345D9C13D48FD53Bd32aE setBlacklist 0x17c970814416dD3510E15878BaE37c29cb643dbc true

# Set fee to 1.5% (150 basis points)
./scripts/bank-cli.sh --address 0x66Df73a035ea04f3FF7345D9C13D48FD53Bd32aE setFeeBps 150

# Set adminOp to some text
./scripts/bank-cli.sh --address 0x66Df73a035ea04f3FF7345D9C13D48FD53Bd32aE adminOp "Emergency"

# Transfer ownership to 0x830A1Fb6D672e723E1834FA0F4F2e9d2F5C36563
./scripts/bank-cli.sh --address 0x66Df73a035ea04f3FF7345D9C13D48FD53Bd32aE transferOwnership 0x830A1Fb6D672e723E1834FA0F4F2e9d2F5C36563

# Accept ownership
./scripts/bank-cli.sh --address 0x66Df73a035ea04f3FF7345D9C13D48FD53Bd32aE acceptOwnership

# Emergency withdraw 1 ETH
./scripts/bank-cli.sh --address 0x66Df73a035ea04f3FF7345D9C13D48FD53Bd32aE emergencyWithdraw 1

# Sweep ETH to 0x830A1Fb6D672e723E1834FA0F4F2e9d2F5C36563
./scripts/bank-cli.sh --address 0x66Df73a035ea04f3FF7345D9C13D48FD53Bd32aE sweepETH 0x830A1Fb6D672e723E1834FA0F4F2e9d2F5C36563

# Deposit 2 ETH from user1 (signer index 1)
./scripts/bank-cli.sh --address 0x66Df73a035ea04f3FF7345D9C13D48FD53Bd32aE deposit 2 1

# Pause contract
./scripts/bank-cli.sh --address 0x66Df73a035ea04f3FF7345D9C13D48FD53Bd32aE pause
./scripts/bank-cli.sh --address 0x66Df73a035ea04f3FF7345D9C13D48FD53Bd32aE unpause

# Check user balance
./scripts/bank-cli.sh --address 0x66Df73a035ea04f3FF7345D9C13D48FD53Bd32aE balance 0x830A1Fb6D672e723E1834FA0F4F2e9d2F5C36563

# Show available accounts
./scripts/bank-cli.sh --address 0x66Df73a035ea04f3FF7345D9C13D48FD53Bd32aE accounts
```

### Step-by-Step Attack Demo

1. **Deploy VulnerableBank:**
```bash
npx hardhat run scripts/deploy.js --network localhost
```
Note the deployed contract address.

2. **Test Bank Functions:**
```bash
# Update contract address in the script
npx hardhat run scripts/interact-vulnerable-bank.js --network localhost
```

3. **Deploy Attacker:**
```bash
# Update VULNERABLE_BANK_ADDRESS in the script
npx hardhat run scripts/deploy-attacker.js --network localhost
```
Note the attacker contract address.

4. **Execute Attack:**
```bash
# Update both contract addresses in the script
npx hardhat run scripts/interact-attacker.js --network besuPrivateNetwork
```

5. **Or run complete demo:**
```bash
npx hardhat run scripts/complete-demo.js --network localhost
```

## Contract Addresses

After deployment, update these addresses in the relevant scripts:

- **VulnerableBank:** `0x66Df73a035ea04f3FF7345D9C13D48FD53Bd32aE` (example)
- **Attacker:** `0xE3F224933748E26d5BD4A6DA27B3706ADf96CD47` (example)

## VulnerableBank Functions Reference

### User Functions
- `deposit()` - Deposit ETH (payable)
- `withdrawCtmBalance()` - **VULNERABLE** withdrawal function
- `getBalance(address)` - Check user's balance
- `isPaused()` - Check if contract is paused

### Admin Functions (onlyOwner)
- `pause()/unpause()` - Emergency controls
- `setWithdrawalLimit(uint256)` - Set withdrawal limits
- `setFeeBps(uint16)` - Set fee percentage (max 1000 = 10%)
- `setFeeCollector(address)` - Set fee recipient
- `setBlacklist(address, bool)` - Manage blacklist
- `transferOwnership(address)` - Initiate ownership transfer
- `acceptOwnership()` - Complete ownership transfer
- `emergencyWithdraw(uint256)` - Emergency ETH withdrawal (when paused)
- `sweepETH(address)` - Sweep all ETH to address
- `adminSensitiveOperation(bytes32)` - Generic admin operation

### Attacker Functions
- `attack()` - Execute reentrancy attack (payable)
- `getBalance()` - Check contract's ETH balance
- `vulnerableBank()` - Get target bank address
- Fallback function - Handles reentrancy callback

## Security Analysis

The vulnerability exists in `withdrawCtmBalance()`:
1. Checks balance
2. **Zeros balance** 
3. **Makes external call** ← Vulnerability point
4. External call can re-enter before state change

**Fix:** Move balance update before external call or use reentrancy guards.

## Transaction Hash Logging

All scripts now include comprehensive transaction hash logging:
- 📝 **Deployment transactions**: Contract deployment hashes
- 📝 **Setter function calls**: All admin and configuration changes
- 📝 **User interactions**: Deposits, withdrawals, and attacks
- 📝 **Emergency functions**: Pause, emergency withdrawals, blacklisting

This provides complete traceability for:
- Debugging failed transactions
- Monitoring contract interactions
- Auditing admin actions
- Analyzing attack vectors

## Gas Considerations

- Attack transactions may require higher gas limits (500,000 - 1,000,000)
- Reentrancy depth is limited by gas, not just by contract logic
- Monitor gas usage during attacks to understand exploitation limits
