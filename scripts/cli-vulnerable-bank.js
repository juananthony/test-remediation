#!/usr/bin/env node

const { ethers } = require("hardhat");

// Default contract address (can be overridden via --address flag)
let VULNERABLE_BANK_ADDRESS = "0x66Df73a035ea04f3FF7345D9C13D48FD53Bd32aE";

// Global variables for contract and signers
let vulnerableBank;
let owner, user1, user2, attacker;

// Initialize contract connection
async function initializeContract() {
  const signers = await ethers.getSigners();
  owner = signers[0];
  user1 = signers[1] || signers[0];
  user2 = signers[2] || signers[0];
  attacker = signers[3] || signers[0];
  
  const VulnerableBank = await ethers.getContractFactory("VulnerableBank");
  vulnerableBank = VulnerableBank.attach(VULNERABLE_BANK_ADDRESS);
  
  console.log("🔗 Connected to VulnerableBank at:", vulnerableBank.address);
  console.log("👤 Using owner account:", owner.address);
}

// Utility function to log transaction hash
function logTxHash(action, hash) {
  console.log(`📝 ${action} transaction hash:`, hash);
}

// ================================
// SETTER FUNCTIONS
// ================================

async function setWithdrawalLimit(limitEth) {
  console.log(`\n💰 Setting withdrawal limit to ${limitEth} ETH...`);
  const tx = await vulnerableBank.setWithdrawalLimit(ethers.utils.parseEther(limitEth));
  logTxHash("Set withdrawal limit", tx.hash);
  await tx.wait();
  const newLimit = await vulnerableBank.withdrawalLimit();
  console.log("✅ Withdrawal limit set to:", ethers.utils.formatEther(newLimit), "ETH");
}

async function setFeeBps(feeBps) {
  console.log(`\n💸 Setting fee to ${feeBps} BPS (${feeBps/100}%)...`);
  const tx = await vulnerableBank.setFeeBps(feeBps);
  logTxHash("Set fee BPS", tx.hash);
  await tx.wait();
  const newFee = await vulnerableBank.feeBps();
  console.log("✅ Fee BPS set to:", newFee.toString());
}

async function setFeeCollector(collectorAddress) {
  console.log(`\n🏦 Setting fee collector to ${collectorAddress}...`);
  const tx = await vulnerableBank.setFeeCollector(collectorAddress);
  logTxHash("Set fee collector", tx.hash);
  await tx.wait();
  const newCollector = await vulnerableBank.feeCollector();
  console.log("✅ Fee collector set to:", newCollector);
}

async function setBlacklist(userAddress, isBlacklisted) {
  const action = isBlacklisted ? "Blacklisting" : "Removing from blacklist";
  console.log(`\n🚫 ${action} user ${userAddress}...`);
  const tx = await vulnerableBank.setBlacklist(userAddress, isBlacklisted);
  logTxHash("Set blacklist", tx.hash);
  await tx.wait();
  const status = await vulnerableBank.blacklisted(userAddress);
  console.log(`✅ User ${isBlacklisted ? 'blacklisted' : 'removed from blacklist'}:`, status);
}

async function pauseContract() {
  console.log("\n⏸️  Pausing contract...");
  const tx = await vulnerableBank.pause();
  logTxHash("Pause contract", tx.hash);
  await tx.wait();
  const isPaused = await vulnerableBank.isPaused();
  console.log("✅ Contract paused:", isPaused);
}

async function unpauseContract() {
  console.log("\n▶️  Unpausing contract...");
  const tx = await vulnerableBank.unpause();
  logTxHash("Unpause contract", tx.hash);
  await tx.wait();
  const isPaused = await vulnerableBank.isPaused();
  console.log("✅ Contract unpaused (paused =", isPaused + ")");
}

async function adminSensitiveOperation(note) {
  console.log(`\n🔐 Performing admin sensitive operation with note: ${note}...`);
  const noteBytes = ethers.utils.formatBytes32String(note);
  const tx = await vulnerableBank.adminSensitiveOperation(noteBytes);
  logTxHash("Admin sensitive operation", tx.hash);
  await tx.wait();
  console.log("✅ Admin operation completed with note:", note);
}

async function transferOwnership(newOwnerAddress) {
  console.log(`\n👑 Initiating ownership transfer to ${newOwnerAddress}...`);
  const tx = await vulnerableBank.transferOwnership(newOwnerAddress);
  logTxHash("Transfer ownership", tx.hash);
  await tx.wait();
  const pendingOwner = await vulnerableBank.pendingOwner();
  console.log("✅ Ownership transfer requested. Pending owner:", pendingOwner);
}

async function acceptOwnership() {
  console.log("\n✋ Accepting ownership...");
  const tx = await vulnerableBank.acceptOwnership();
  logTxHash("Accept ownership", tx.hash);
  await tx.wait();
  const newOwner = await vulnerableBank.owner();
  console.log("✅ Ownership accepted. New owner:", newOwner);
}

async function emergencyWithdraw(amountEth) {
  console.log(`\n🚨 Emergency withdrawing ${amountEth} ETH...`);
  const tx = await vulnerableBank.emergencyWithdraw(ethers.utils.parseEther(amountEth));
  logTxHash("Emergency withdraw", tx.hash);
  await tx.wait();
  console.log("✅ Emergency withdrawal completed");
}

async function sweepETH(toAddress) {
  console.log(`\n🧹 Sweeping all ETH to ${toAddress}...`);
  const tx = await vulnerableBank.sweepETH(toAddress);
  logTxHash("Sweep ETH", tx.hash);
  await tx.wait();
  console.log("✅ ETH swept successfully");
}

// ================================
// USER FUNCTIONS
// ================================

async function deposit(amountEth, signerIndex = 0) {
  const signer = [owner, user1, user2, attacker][signerIndex] || owner;
  console.log(`\n💰 Depositing ${amountEth} ETH from ${signer.address}...`);
  const tx = await vulnerableBank.connect(signer).deposit({ value: ethers.utils.parseEther(amountEth) });
  logTxHash("Deposit", tx.hash);
  await tx.wait();
  const balance = await vulnerableBank.getBalance(signer.address);
  console.log("✅ Deposit successful. Balance:", ethers.utils.formatEther(balance), "ETH");
}

async function withdraw(signerIndex = 0) {
  const signer = [owner, user1, user2, attacker][signerIndex] || owner;
  console.log(`\n💸 Withdrawing funds for ${signer.address}...`);
  const balanceBefore = await vulnerableBank.getBalance(signer.address);
  console.log("Balance before withdrawal:", ethers.utils.formatEther(balanceBefore), "ETH");
  
  const tx = await vulnerableBank.connect(signer).withdrawCtmBalance();
  logTxHash("Withdraw", tx.hash);
  await tx.wait();
  
  const balanceAfter = await vulnerableBank.getBalance(signer.address);
  console.log("✅ Withdrawal successful. New balance:", ethers.utils.formatEther(balanceAfter), "ETH");
}

// ================================
// VIEW FUNCTIONS
// ================================

async function getContractState() {
  console.log("\n📊 Current Contract State:");
  console.log("Contract address:", vulnerableBank.address);
  console.log("Owner:", await vulnerableBank.owner());
  console.log("Pending owner:", await vulnerableBank.pendingOwner());
  console.log("Is paused:", await vulnerableBank.isPaused());
  console.log("Withdrawal limit:", ethers.utils.formatEther(await vulnerableBank.withdrawalLimit()), "ETH");
  console.log("Fee BPS:", (await vulnerableBank.feeBps()).toString());
  console.log("Fee collector:", await vulnerableBank.feeCollector());
  console.log("Contract ETH balance:", ethers.utils.formatEther(await ethers.provider.getBalance(vulnerableBank.address)), "ETH");
}

async function getBalance(userAddress) {
  const balance = await vulnerableBank.getBalance(userAddress);
  console.log(`\n💰 Balance for ${userAddress}:`, ethers.utils.formatEther(balance), "ETH");
}

async function getAccountInfo() {
  console.log("\n👥 Available Accounts:");
  console.log("Owner (index 0):", owner.address);
  console.log("User1 (index 1):", user1.address);
  console.log("User2 (index 2):", user2.address);
  console.log("Attacker (index 3):", attacker.address);
}

// ================================
// CLI HELP AND ROUTING
// ================================

function showHelp() {
  console.log(`
🏦 VulnerableBank CLI Tool

USAGE:
  npx hardhat run scripts/cli-vulnerable-bank.js --network localhost -- <command> [arguments]

CONTRACT ADDRESS:
  Default: ${VULNERABLE_BANK_ADDRESS}
  Override with: --address <contract_address>

SETTER FUNCTIONS (Admin only):
  setWithdrawalLimit <amount_eth>     Set withdrawal limit in ETH
  setFeeBps <fee_bps>                 Set fee in basis points (0-1000)
  setFeeCollector <address>           Set fee collector address
  setBlacklist <address> <true/false> Add/remove from blacklist
  pause                               Pause the contract
  unpause                             Unpause the contract
  adminOp <note>                      Perform admin sensitive operation
  transferOwnership <new_owner>       Initiate ownership transfer
  acceptOwnership                     Accept pending ownership
  emergencyWithdraw <amount_eth>      Emergency withdraw (when paused)
  sweepETH <to_address>               Sweep all ETH to address

USER FUNCTIONS:
  deposit <amount_eth> [signer_index] Deposit ETH (default: owner)
  withdraw [signer_index]             Withdraw funds (default: owner)

VIEW FUNCTIONS:
  state                               Show contract state
  balance <address>                   Show user balance
  accounts                            Show available accounts

EXAMPLES:
  npx hardhat run scripts/cli-vulnerable-bank.js --network localhost -- setWithdrawalLimit 5
  npx hardhat run scripts/cli-vulnerable-bank.js --network localhost -- setFeeBps 100
  npx hardhat run scripts/cli-vulnerable-bank.js --network localhost -- deposit 2 1
  npx hardhat run scripts/cli-vulnerable-bank.js --network localhost -- state
  npx hardhat run scripts/cli-vulnerable-bank.js --network localhost -- --address 0x123... pause

SIGNER INDICES:
  0 = Owner, 1 = User1, 2 = User2, 3 = Attacker
  `);
}

// ================================
// MAIN CLI ROUTER
// ================================

async function main() {
  // Get arguments from environment variable set by Hardhat or from process.argv
  const args = process.env.CLI_ARGS ? process.env.CLI_ARGS.split(' ') : process.argv.slice(2);
  
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    showHelp();
    return;
  }

  // Parse address override
  const addressIndex = args.indexOf('--address');
  if (addressIndex !== -1 && args[addressIndex + 1]) {
    VULNERABLE_BANK_ADDRESS = args[addressIndex + 1];
    args.splice(addressIndex, 2); // Remove --address and its value
  }

  const command = args[0];
  const params = args.slice(1);

  try {
    await initializeContract();

    switch (command) {
      // Setter functions
      case 'setWithdrawalLimit':
        if (!params[0]) throw new Error("Missing amount_eth parameter");
        await setWithdrawalLimit(params[0]);
        break;

      case 'setFeeBps':
        if (!params[0]) throw new Error("Missing fee_bps parameter");
        await setFeeBps(parseInt(params[0]));
        break;

      case 'setFeeCollector':
        if (!params[0]) throw new Error("Missing address parameter");
        await setFeeCollector(params[0]);
        break;

      case 'setBlacklist':
        if (!params[0] || !params[1]) throw new Error("Missing address or boolean parameter");
        await setBlacklist(params[0], params[1] === 'true');
        break;

      case 'pause':
        await pauseContract();
        break;

      case 'unpause':
        await unpauseContract();
        break;

      case 'adminOp':
        if (!params[0]) throw new Error("Missing note parameter");
        await adminSensitiveOperation(params[0]);
        break;

      case 'transferOwnership':
        if (!params[0]) throw new Error("Missing new_owner address parameter");
        await transferOwnership(params[0]);
        break;

      case 'acceptOwnership':
        await acceptOwnership();
        break;

      case 'emergencyWithdraw':
        if (!params[0]) throw new Error("Missing amount_eth parameter");
        await emergencyWithdraw(params[0]);
        break;

      case 'sweepETH':
        if (!params[0]) throw new Error("Missing to_address parameter");
        await sweepETH(params[0]);
        break;

      // User functions
      case 'deposit':
        if (!params[0]) throw new Error("Missing amount_eth parameter");
        await deposit(params[0], params[1] ? parseInt(params[1]) : 0);
        break;

      case 'withdraw':
        await withdraw(params[0] ? parseInt(params[0]) : 0);
        break;

      // View functions
      case 'state':
        await getContractState();
        break;

      case 'balance':
        if (!params[0]) throw new Error("Missing address parameter");
        await getBalance(params[0]);
        break;

      case 'accounts':
        await getAccountInfo();
        break;

      case 'help':
      case '--help':
      case '-h':
        showHelp();
        return;

      default:
        console.error("❌ Unknown command:", command);
        console.log("Use 'help' to see available commands");
        process.exit(1);
    }

    console.log("\n✅ Command completed successfully!");

  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("CLI failed:", error);
    process.exit(1);
  });
