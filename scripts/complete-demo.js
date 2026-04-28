const { ethers } = require("hardhat");

async function main() {
  console.log("=== Complete Reentrancy Attack Demo ===\n");
  console.log("This script demonstrates the full attack scenario from deployment to exploitation\n");

  // Get signers
  const signers = await ethers.getSigners();
  console.log("Available signers:", signers.length);
  
  const deployer = signers[0];
  const victim1 = signers[1] || signers[0]; // Fallback to deployer if not enough signers
  const victim2 = signers[2] || signers[0]; // Fallback to deployer if not enough signers
  const attacker = signers[3] || signers[0]; // Fallback to deployer if not enough signers
  
  console.log("👤 Participants:");
  console.log("Deployer (Bank Owner):", deployer.address);
  console.log("Victim 1:", victim1.address);
  console.log("Victim 2:", victim2.address);
  console.log("Attacker:", attacker.address);

  console.log("\n💰 Initial ETH Balances:");
  console.log("Deployer:", ethers.utils.formatEther(await deployer.getBalance()), "ETH");
  console.log("Victim 1:", ethers.utils.formatEther(await victim1.getBalance()), "ETH");
  console.log("Victim 2:", ethers.utils.formatEther(await victim2.getBalance()), "ETH");
  console.log("Attacker:", ethers.utils.formatEther(await attacker.getBalance()), "ETH");

  console.log("\n" + "=".repeat(60));
  console.log("STEP 1: DEPLOY VULNERABLE BANK");
  console.log("=".repeat(60));

  // Deploy VulnerableBank
  const VulnerableBank = await ethers.getContractFactory("VulnerableBank");
  const vulnerableBank = await VulnerableBank.deploy();
  console.log("📝 VulnerableBank deployment transaction hash:", vulnerableBank.deployTransaction.hash);
  await vulnerableBank.deployed();

  console.log("✅ VulnerableBank deployed to:", vulnerableBank.address);
  console.log("Bank owner:", await vulnerableBank.owner());

  console.log("\n" + "=".repeat(60));
  console.log("STEP 2: CONFIGURE BANK SETTINGS");
  console.log("=".repeat(60));

  // Configure bank settings
  const setLimitTx = await vulnerableBank.setWithdrawalLimit(ethers.utils.parseEther("10"));
  console.log("📝 Set withdrawal limit transaction hash:", setLimitTx.hash);
  await setLimitTx.wait();
  
  const setFeeTx = await vulnerableBank.setFeeBps(50); // 0.5% fee
  console.log("📝 Set fee transaction hash:", setFeeTx.hash);
  await setFeeTx.wait();
  
  const setCollectorTx = await vulnerableBank.setFeeCollector(deployer.address);
  console.log("📝 Set fee collector transaction hash:", setCollectorTx.hash);
  await setCollectorTx.wait();

  console.log("✅ Bank configured:");
  console.log("- Withdrawal limit:", ethers.utils.formatEther(await vulnerableBank.withdrawalLimit()), "ETH");
  console.log("- Fee:", (await vulnerableBank.feeBps()).toString(), "BPS (0.5%)");
  console.log("- Fee collector:", await vulnerableBank.feeCollector());

  console.log("\n" + "=".repeat(60));
  console.log("STEP 3: VICTIMS DEPOSIT FUNDS");
  console.log("=".repeat(60));

  // Victims deposit funds
  const victim1Deposit = ethers.utils.parseEther("5");
  const victim2Deposit = ethers.utils.parseEther("3");

  const victim1DepositTx = await vulnerableBank.connect(victim1).deposit({ value: victim1Deposit });
  console.log("📝 Victim1 deposit transaction hash:", victim1DepositTx.hash);
  await victim1DepositTx.wait();
  
  const victim2DepositTx = await vulnerableBank.connect(victim2).deposit({ value: victim2Deposit });
  console.log("📝 Victim2 deposit transaction hash:", victim2DepositTx.hash);
  await victim2DepositTx.wait();

  console.log("✅ Victim deposits completed:");
  console.log("- Victim 1 deposited:", ethers.utils.formatEther(victim1Deposit), "ETH");
  console.log("- Victim 2 deposited:", ethers.utils.formatEther(victim2Deposit), "ETH");
  console.log("- Total bank balance:", ethers.utils.formatEther(await ethers.provider.getBalance(vulnerableBank.address)), "ETH");

  console.log("\n" + "=".repeat(60));
  console.log("STEP 4: DEPLOY ATTACKER CONTRACT");
  console.log("=".repeat(60));

  // Deploy Attacker
  const Attacker = await ethers.getContractFactory("Attacker");
  const attackerContract = await Attacker.deploy(vulnerableBank.address);
  console.log("📝 Attacker deployment transaction hash:", attackerContract.deployTransaction.hash);
  await attackerContract.deployed();

  console.log("✅ Attacker contract deployed to:", attackerContract.address);
  console.log("Target bank:", await attackerContract.vulnerableBank());

  console.log("\n" + "=".repeat(60));
  console.log("STEP 5: PRE-ATTACK STATE");
  console.log("=".repeat(60));

  console.log("🏦 Bank state:");
  console.log("- Total ETH in bank:", ethers.utils.formatEther(await ethers.provider.getBalance(vulnerableBank.address)), "ETH");
  console.log("- Victim 1 balance:", ethers.utils.formatEther(await vulnerableBank.getBalance(victim1.address)), "ETH");
  console.log("- Victim 2 balance:", ethers.utils.formatEther(await vulnerableBank.getBalance(victim2.address)), "ETH");
  console.log("- Bank is paused:", await vulnerableBank.isPaused());

  console.log("\n🎯 Attacker state:");
  console.log("- Attacker ETH balance:", ethers.utils.formatEther(await attacker.getBalance()), "ETH");
  console.log("- Attacker contract balance:", ethers.utils.formatEther(await attackerContract.getBalance()), "ETH");

  console.log("\n" + "=".repeat(60));
  console.log("STEP 6: EXECUTE REENTRANCY ATTACK");
  console.log("=".repeat(60));

  const attackAmount = ethers.utils.parseEther("1");
  console.log("🚨 Launching attack with:", ethers.utils.formatEther(attackAmount), "ETH");

  try {
    // Record pre-attack balances
    const bankBalanceBefore = await ethers.provider.getBalance(vulnerableBank.address);
    const attackerBalanceBefore = await attacker.getBalance();

    // Execute attack
    const attackTx = await attackerContract.connect(attacker).attack({ 
      value: attackAmount,
      gasLimit: 1000000 
    });
    
    console.log("📝 Attack transaction hash:", attackTx.hash);
    const receipt = await attackTx.wait();
    console.log("✅ Attack executed in transaction:", attackTx.hash);
    console.log("Gas used:", receipt.gasUsed.toString());

    // Record post-attack balances
    const bankBalanceAfter = await ethers.provider.getBalance(vulnerableBank.address);
    const attackerContractBalanceAfter = await attackerContract.getBalance();
    const attackerBalanceAfter = await attacker.getBalance();

    console.log("\n💥 ATTACK RESULTS:");
    console.log("- Bank balance before:", ethers.utils.formatEther(bankBalanceBefore), "ETH");
    console.log("- Bank balance after:", ethers.utils.formatEther(bankBalanceAfter), "ETH");
    console.log("- ETH drained from bank:", ethers.utils.formatEther(bankBalanceBefore.sub(bankBalanceAfter)), "ETH");
    console.log("- Attacker contract gained:", ethers.utils.formatEther(attackerContractBalanceAfter), "ETH");
    
    const profit = attackerContractBalanceAfter.sub(attackAmount);
    console.log("- Net profit (beyond initial deposit):", ethers.utils.formatEther(profit), "ETH");

    if (profit.gt(0)) {
      console.log("🚨 REENTRANCY ATTACK SUCCESSFUL! Profit:", ethers.utils.formatEther(profit), "ETH");
    } else {
      console.log("ℹ️  Attack was contained or failed");
    }

  } catch (error) {
    console.error("❌ Attack failed:", error.message);
  }

  console.log("\n" + "=".repeat(60));
  console.log("STEP 7: POST-ATTACK ANALYSIS");
  console.log("=".repeat(60));

  console.log("🏦 Final bank state:");
  console.log("- Total ETH remaining:", ethers.utils.formatEther(await ethers.provider.getBalance(vulnerableBank.address)), "ETH");
  console.log("- Victim 1 balance:", ethers.utils.formatEther(await vulnerableBank.getBalance(victim1.address)), "ETH");
  console.log("- Victim 2 balance:", ethers.utils.formatEther(await vulnerableBank.getBalance(victim2.address)), "ETH");

  console.log("\n🎯 Final attacker state:");
  console.log("- Attacker ETH balance:", ethers.utils.formatEther(await attacker.getBalance()), "ETH");
  console.log("- Attacker contract balance:", ethers.utils.formatEther(await attackerContract.getBalance()), "ETH");

  console.log("\n" + "=".repeat(60));
  console.log("STEP 8: DEMONSTRATE ADMIN FUNCTIONS");
  console.log("=".repeat(60));

  try {
    // Pause the contract
    console.log("🛑 Pausing contract to prevent further attacks...");
    const pauseTx = await vulnerableBank.pause();
    console.log("📝 Pause transaction hash:", pauseTx.hash);
    await pauseTx.wait();
    console.log("✅ Contract paused");

    // Try emergency withdrawal
    const remainingBalance = await ethers.provider.getBalance(vulnerableBank.address);
    if (remainingBalance.gt(0)) {
      console.log("🚨 Emergency withdrawal of remaining funds...");
      const emergencyTx = await vulnerableBank.emergencyWithdraw(remainingBalance);
      console.log("📝 Emergency withdrawal transaction hash:", emergencyTx.hash);
      await emergencyTx.wait();
      console.log("✅ Emergency withdrawal completed");
    }

    // Blacklist the attacker
    console.log("🚫 Blacklisting attacker address...");
    const blacklistTx = await vulnerableBank.setBlacklist(attacker.address, true);
    console.log("📝 Blacklist transaction hash:", blacklistTx.hash);
    await blacklistTx.wait();
    console.log("✅ Attacker blacklisted");

  } catch (error) {
    console.error("❌ Error during admin actions:", error.message);
  }

  console.log("\n" + "=".repeat(60));
  console.log("DEMO COMPLETE - VULNERABILITY ANALYSIS");
  console.log("=".repeat(60));

  console.log("🔍 The reentrancy vulnerability exists because:");
  console.log("1. withdrawCtmBalance() makes external call before updating state");
  console.log("2. The external call (to attacker) can call back into withdrawCtmBalance()");
  console.log("3. Since balance isn't zeroed until after the call, multiple withdrawals occur");
  console.log("4. This allows draining more funds than originally deposited");

  console.log("\n🛡️  Mitigation strategies:");
  console.log("1. Use checks-effects-interactions pattern");
  console.log("2. Update state before external calls");
  console.log("3. Use reentrancy guards (nonReentrant modifier)");
  console.log("4. Use pull payment patterns instead of push");

  console.log("\n📊 Contract addresses for further testing:");
  console.log("VulnerableBank:", vulnerableBank.address);
  console.log("Attacker:", attackerContract.address);

  console.log("\n✅ Complete demo finished!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Demo failed:", error);
    process.exit(1);
  });
