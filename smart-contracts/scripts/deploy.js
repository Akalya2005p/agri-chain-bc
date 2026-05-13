const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🌾 Deploying AgriChain contract to Ganache...");

  const AgriChain = await hre.ethers.getContractFactory("AgriChain");
  const agriChain = await AgriChain.deploy();
  await agriChain.waitForDeployment();

  const address = await agriChain.getAddress();
  console.log(`✅ AgriChain deployed at: ${address}`);

  // Save address to a JSON file for backend usage
  const deploymentInfo = {
    address,
    network: hre.network.name,
    deployedAt: new Date().toISOString(),
  };

  const outputPath = path.join(__dirname, "../../backend/config/contract.json");
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(deploymentInfo, null, 2));
  console.log(`📄 Deployment info saved to backend/config/contract.json`);

  // Also copy ABI
  const artifactPath = path.join(
    __dirname,
    "../artifacts/contracts/AgriChain.sol/AgriChain.json"
  );
  const abiOutputPath = path.join(__dirname, "../../backend/config/AgriChain.json");
  if (fs.existsSync(artifactPath)) {
    fs.copyFileSync(artifactPath, abiOutputPath);
    console.log(`📄 ABI copied to backend/config/AgriChain.json`);
  }

  // Copy ABI to frontend
  const frontendConfigPath = path.join(__dirname, "../../frontend/src/config");
  fs.mkdirSync(frontendConfigPath, { recursive: true });
  if (fs.existsSync(artifactPath)) {
    fs.copyFileSync(artifactPath, path.join(frontendConfigPath, "AgriChain.json"));
  }
  fs.writeFileSync(
    path.join(frontendConfigPath, "contract.json"),
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log(`📄 ABI and address copied to frontend/src/config`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
