const { ethers } = require("hardhat");

async function main() {
  console.log("=== Deploying Attacker Contract ===\n");

  // Get signers
  const signers = await ethers.getSigners();
  const deployer = signers[0];
  const attacker = signers[1] || signers[0];
  
  console.log("Deploying with account:", deployer.address);
  console.log("Attacker account:", attacker.address);
  console.log("Deployer balance:", ethers.utils.formatEther(await deployer.getBalance()), "ETH");

  // VulnerableBank contract address (update this with your deployed address)
  const VULNERABLE_BANK_ADDRESS = "0x66Df73a035ea04f3FF7345D9C13D48FD53Bd32aE"; // Update this!
  
  console.log("Target VulnerableBank address:", VULNERABLE_BANK_ADDRESS);

  // Deploy Attacker contract
  console.log("\nDeploying Attacker contract...");
  const Attacker = await ethers.getContractFactory("Attacker");
  const attackerContract = await Attacker.deploy(VULNERABLE_BANK_ADDRESS);
  console.log("📝 Deployment transaction hash:", attackerContract.deployTransaction.hash);

  await attackerContract.deployed();

  console.log("✅ Attacker contract deployed to:", attackerContract.address);
  console.log("Target bank address:", await attackerContract.vulnerableBank());

  // Deployment summary
  const deploymentInfo = {
    network: "localhost",
    attackerAddress: attackerContract.address,
    targetBankAddress: VULNERABLE_BANK_ADDRESS,
    deployer: deployer.address,
    deploymentTime: new Date().toISOString(),
    gasUsed: attackerContract.deployTransaction.gasLimit.toString(),
    transactionHash: attackerContract.deployTransaction.hash
  };

  console.log("\n=== Deployment Summary ===");
  console.log(JSON.stringify(deploymentInfo, null, 2));

  // Test basic functionality
  console.log("\n=== Testing Attacker Contract ===");
  
  try {
    // Check initial balance
    console.log("Attacker contract balance:", ethers.utils.formatEther(await attackerContract.getBalance()), "ETH");
    
    // Connect to VulnerableBank to check its balance
    const VulnerableBank = await ethers.getContractFactory("VulnerableBank");
    const vulnerableBank = VulnerableBank.attach(VULNERABLE_BANK_ADDRESS);
    
    console.log("VulnerableBank balance:", ethers.utils.formatEther(await ethers.provider.getBalance(VULNERABLE_BANK_ADDRESS)), "ETH");
    console.log("VulnerableBank owner:", await vulnerableBank.owner());
    
    console.log("\n⚠️  Attacker contract ready for reentrancy attack!");
    console.log("Use 'npx hardhat run scripts/interact-attacker.js --network localhost' to execute attack");
    
  } catch (error) {
    console.error("❌ Error during testing:", error.message);
  }

  console.log("\n✅ Attacker deployment completed!");
  console.log("\n📝 Save this address for attack scripts:", attackerContract.address);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Deployment failed:", error);
    process.exit(1);
  });
