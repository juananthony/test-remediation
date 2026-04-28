const { ethers } = require("hardhat");

async function main() {
  console.log("=== VulnerableBank Interaction Script ===\n");

  // Get signers
  const signers = await ethers.getSigners();
  const owner = signers[0];
  const user1 = signers[1] || signers[0];
  const user2 = signers[2] || signers[0];
  const attacker = signers[3] || signers[0];
  
  console.log("Owner address:", owner.address);
  console.log("User1 address:", user1.address);
  console.log("User2 address:", user2.address);
  console.log("Attacker address:", attacker.address);

  // Connect to deployed contract (replace with your deployed address)
  const VULNERABLE_BANK_ADDRESS = "0x66Df73a035ea04f3FF7345D9C13D48FD53Bd32aE"; // Update this!
  const VulnerableBank = await ethers.getContractFactory("VulnerableBank");
  const vulnerableBank = VulnerableBank.attach(VULNERABLE_BANK_ADDRESS);

  console.log("\n=== Initial Contract State ===");
  console.log("Contract address:", vulnerableBank.address);
  console.log("Owner:", await vulnerableBank.owner());
  console.log("Is paused:", await vulnerableBank.isPaused());
  console.log("Withdrawal limit:", (await vulnerableBank.withdrawalLimit()).toString());
  console.log("Fee BPS:", (await vulnerableBank.feeBps()).toString());
  console.log("Fee collector:", await vulnerableBank.feeCollector());

  console.log("\n=== Testing Setter Functions ===");

  try {
    // 1. Set withdrawal limit
    console.log("\n1. Setting withdrawal limit to 1 ETH...");
    const setLimitTx = await vulnerableBank.setWithdrawalLimit(ethers.utils.parseEther("1"));
    console.log("📝 Transaction hash:", setLimitTx.hash);
    await setLimitTx.wait();
    console.log("✅ Withdrawal limit set to:", ethers.utils.formatEther(await vulnerableBank.withdrawalLimit()), "ETH");

    // 2. Set fee BPS (basis points)
    console.log("\n2. Setting fee to 100 BPS (1%)...");
    const setFeeTx = await vulnerableBank.setFeeBps(100);
    console.log("📝 Transaction hash:", setFeeTx.hash);
    await setFeeTx.wait();
    console.log("✅ Fee BPS set to:", (await vulnerableBank.feeBps()).toString());

    // 3. Set fee collector
    console.log("\n3. Setting fee collector to user1...");
    const setCollectorTx = await vulnerableBank.setFeeCollector(user1.address);
    console.log("📝 Transaction hash:", setCollectorTx.hash);
    await setCollectorTx.wait();
    console.log("✅ Fee collector set to:", await vulnerableBank.feeCollector());

    // 4. Blacklist user2
    console.log("\n4. Blacklisting user2...");
    const blacklistTx = await vulnerableBank.setBlacklist(user2.address, true);
    console.log("📝 Transaction hash:", blacklistTx.hash);
    await blacklistTx.wait();
    console.log("✅ User2 blacklisted:", await vulnerableBank.blacklisted(user2.address));

    // 5. Pause contract
    console.log("\n5. Pausing contract...");
    const pauseTx = await vulnerableBank.pause();
    console.log("📝 Transaction hash:", pauseTx.hash);
    await pauseTx.wait();
    console.log("✅ Contract paused:", await vulnerableBank.isPaused());

    // 6. Unpause contract
    console.log("\n6. Unpausing contract...");
    const unpauseTx = await vulnerableBank.unpause();
    console.log("📝 Transaction hash:", unpauseTx.hash);
    await unpauseTx.wait();
    console.log("✅ Contract unpaused:", await vulnerableBank.isPaused());

    // 7. Admin sensitive operation
    console.log("\n7. Performing admin sensitive operation...");
    const noteBytes = ethers.utils.formatBytes32String("SECURITY_AUDIT_2023");
    const adminOpTx = await vulnerableBank.adminSensitiveOperation(noteBytes);
    console.log("📝 Transaction hash:", adminOpTx.hash);
    await adminOpTx.wait();
    console.log("✅ Admin operation completed with note:", ethers.utils.parseBytes32String(noteBytes));

    // 8. Transfer ownership (2-step process)
    console.log("\n8. Initiating ownership transfer to user1...");
    const transferTx = await vulnerableBank.transferOwnership(user1.address);
    console.log("📝 Transaction hash:", transferTx.hash);
    await transferTx.wait();
    console.log("✅ Ownership transfer requested. Pending owner:", await vulnerableBank.pendingOwner());

    // Accept ownership from user1
    console.log("\n9. Accepting ownership from user1...");
    const acceptTx = await vulnerableBank.connect(user1).acceptOwnership();
    console.log("📝 Transaction hash:", acceptTx.hash);
    await acceptTx.wait();
    console.log("✅ Ownership transferred. New owner:", await vulnerableBank.owner());

    // Transfer back to original owner
    console.log("\n10. Transferring ownership back to original owner...");
    const transferBackTx = await vulnerableBank.connect(user1).transferOwnership(owner.address);
    console.log("📝 Transfer back transaction hash:", transferBackTx.hash);
    await transferBackTx.wait();
    const acceptBackTx = await vulnerableBank.acceptOwnership();
    console.log("📝 Accept back transaction hash:", acceptBackTx.hash);
    await acceptBackTx.wait();
    console.log("✅ Ownership restored to:", await vulnerableBank.owner());

  } catch (error) {
    console.error("❌ Error during interaction:", error.message);
  }

  console.log("\n=== Testing User Functions ===");

  try {
    // Make deposits
    console.log("\n1. Making deposits...");
    const deposit1 = await vulnerableBank.connect(user1).deposit({ value: ethers.utils.parseEther("2") });
    console.log("📝 User1 deposit transaction hash:", deposit1.hash);
    await deposit1.wait();
    console.log("✅ User1 deposited 2 ETH. Balance:", ethers.utils.formatEther(await vulnerableBank.getBalance(user1.address)), "ETH");

    const deposit2 = await vulnerableBank.deposit({ value: ethers.utils.parseEther("1") });
    console.log("📝 Owner deposit transaction hash:", deposit2.hash);
    await deposit2.wait();
    console.log("✅ Owner deposited 1 ETH. Balance:", ethers.utils.formatEther(await vulnerableBank.getBalance(owner.address)), "ETH");

    // Test withdrawal
    console.log("\n2. Testing withdrawal...");
    const withdrawTx = await vulnerableBank.withdrawCtmBalance();
    console.log("📝 Withdrawal transaction hash:", withdrawTx.hash);
    await withdrawTx.wait();
    console.log("✅ Owner withdrew funds. New balance:", ethers.utils.formatEther(await vulnerableBank.getBalance(owner.address)), "ETH");

  } catch (error) {
    console.error("❌ Error during user functions:", error.message);
  }

  console.log("\n=== Emergency Functions Demo ===");

  try {
    // Pause for emergency functions
    console.log("\n1. Pausing for emergency functions...");
    const pauseForEmergency = await vulnerableBank.pause();
    console.log("📝 Pause transaction hash:", pauseForEmergency.hash);
    await pauseForEmergency.wait();

    // Emergency withdraw
    console.log("\n2. Emergency withdraw 0.5 ETH...");
    const emergencyTx = await vulnerableBank.emergencyWithdraw(ethers.utils.parseEther("0.5"));
    console.log("📝 Emergency withdrawal transaction hash:", emergencyTx.hash);
    await emergencyTx.wait();
    console.log("✅ Emergency withdrawal completed");

    // Unpause
    const unpauseAfterEmergency = await vulnerableBank.unpause();
    console.log("📝 Unpause transaction hash:", unpauseAfterEmergency.hash);
    await unpauseAfterEmergency.wait();

    // Sweep ETH (be careful with this!)
    console.log("\n3. Sweeping remaining ETH to user1...");
    const sweepTx = await vulnerableBank.sweepETH(user1.address);
    console.log("📝 Sweep transaction hash:", sweepTx.hash);
    await sweepTx.wait();
    console.log("✅ ETH swept to user1");

  } catch (error) {
    console.error("❌ Error during emergency functions:", error.message);
  }

  console.log("\n=== Final Contract State ===");
  console.log("Contract ETH balance:", ethers.utils.formatEther(await ethers.provider.getBalance(vulnerableBank.address)), "ETH");
  console.log("Owner:", await vulnerableBank.owner());
  console.log("Is paused:", await vulnerableBank.isPaused());
  console.log("Withdrawal limit:", ethers.utils.formatEther(await vulnerableBank.withdrawalLimit()), "ETH");
  console.log("Fee BPS:", (await vulnerableBank.feeBps()).toString());
  console.log("Fee collector:", await vulnerableBank.feeCollector());
  
  console.log("\n✅ VulnerableBank interaction script completed!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Script failed:", error);
    process.exit(1);
  });
