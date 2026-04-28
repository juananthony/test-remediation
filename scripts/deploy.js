const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying VulnerableBank contract...");

  // Get the ContractFactory and Signers here.
  const [deployer] = await ethers.getSigners();
  
  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await deployer.getBalance()).toString());

  // Deploy VulnerableBank
  const VulnerableBank = await ethers.getContractFactory("VulnerableBank");
  const vulnerableBank = await VulnerableBank.deploy();
  console.log("📝 Deployment transaction hash:", vulnerableBank.deployTransaction.hash);

  await vulnerableBank.deployed();

  console.log("VulnerableBank deployed to:", vulnerableBank.address);
  console.log("Owner address:", await vulnerableBank.owner());
  
  // Save deployment info
  const deploymentInfo = {
    network: "localhost",
    contractAddress: vulnerableBank.address,
    deployer: deployer.address,
    deploymentTime: new Date().toISOString(),
    gasUsed: vulnerableBank.deployTransaction.gasLimit.toString(),
    transactionHash: vulnerableBank.deployTransaction.hash
  };
  
  console.log("\n=== Deployment Summary ===");
  console.log(JSON.stringify(deploymentInfo, null, 2));
  
  // Optional: Make a test deposit to verify the contract works
  console.log("\n=== Testing Contract ===");
  console.log("Making test deposit of 0.1 ETH...");
  
  const depositTx = await vulnerableBank.deposit({ value: ethers.utils.parseEther("0.1") });
  console.log("📝 Test deposit transaction hash:", depositTx.hash);
  await depositTx.wait();
  
  const balance = await vulnerableBank.getBalance(deployer.address);
  console.log("Deposited balance:", ethers.utils.formatEther(balance), "ETH");
  
  console.log("\n✅ Contract deployed and tested successfully!");
  console.log("Contract Address:", vulnerableBank.address);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Deployment failed:", error);
    process.exit(1);
  });
