const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

let contract;

const getContract = () => {
  if (contract) return contract;
  try {
    const contractInfo = JSON.parse(fs.readFileSync(path.join(__dirname, "contract.json"), "utf8"));
    const abi = JSON.parse(fs.readFileSync(path.join(__dirname, "AgriChain.json"), "utf8")).abi;
    const provider = new ethers.JsonRpcProvider(process.env.BLOCKCHAIN_RPC_URL || "http://127.0.0.1:7545");
    const signer = new ethers.Wallet(process.env.DEPLOYER_PRIVATE_KEY, provider);
    contract = new ethers.Contract(contractInfo.address, abi, signer);
    console.log("✅ Blockchain contract connected at:", contractInfo.address);
    return contract;
  } catch (err) {
    console.warn("⚠️  Blockchain not connected:", err.message);
    return null;
  }
};

const getReadContract = () => {
  try {
    const contractInfo = JSON.parse(fs.readFileSync(path.join(__dirname, "contract.json"), "utf8"));
    const abi = JSON.parse(fs.readFileSync(path.join(__dirname, "AgriChain.json"), "utf8")).abi;
    const provider = new ethers.JsonRpcProvider(process.env.BLOCKCHAIN_RPC_URL || "http://127.0.0.1:7545");
    return new ethers.Contract(contractInfo.address, abi, provider);
  } catch {
    return null;
  }
};

module.exports = { getContract, getReadContract };
