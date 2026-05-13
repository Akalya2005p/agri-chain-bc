const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Deploying AgriChain smart contract...");
  
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  console.log("Account balance:", (await deployer.provider.getBalance(deployer.address)).toString());

  const AgriChain = await hre.ethers.getContractFactory("AgriChain");
  const agriChain = await AgriChain.deploy();
  await agriChain.waitForDeployment();

  const contractAddress = await agriChain.getAddress();
  console.log("✅ AgriChain deployed to:", contractAddress);

  // Save contract address and ABI to backend
  const deploymentInfo = {
    contractAddress,
    network: hre.network.name,
    deployedAt: new Date().toISOString(),
    deployer: deployer.address
  };

  // Save to backend config
  const backendConfigPath = path.join(__dirname, "../backend/blockchain-config.json");
  fs.writeFileSync(backendConfigPath, JSON.stringify(deploymentInfo, null, 2));
  console.log("📄 Deployment info saved to backend/blockchain-config.json");
  console.log("\n👉 Update your .env file:");
  console.log(`CONTRACT_ADDRESS=${contractAddress}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
