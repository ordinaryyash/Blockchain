// scripts/deploy.js
// ─────────────────────────────────────────────────────────────────────────────
//  Deployment script for the LandRegistry smart contract
//  Run with:  npx hardhat run scripts/deploy.js --network <networkName>
// ─────────────────────────────────────────────────────────────────────────────

const { ethers } = require("hardhat");

async function main() {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  🏛️  LandRegistry Deployment Script");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  // Get the deployer account (first account from Hardhat's list)
  const [deployer] = await ethers.getSigners();

  console.log(`📋 Deployer address  : ${deployer.address}`);
  console.log(
    `💰 Account balance   : ${ethers.formatEther(
      await ethers.provider.getBalance(deployer.address)
    )} ETH\n`
  );

  // Compile and deploy the contract
  console.log("🔨 Compiling and deploying LandRegistry...");
  const LandRegistry = await ethers.getContractFactory("LandRegistry");
  const landRegistry = await LandRegistry.deploy();

  // Wait for deployment confirmation
  await landRegistry.waitForDeployment();

  const contractAddress = await landRegistry.getAddress();

  console.log(`✅ LandRegistry deployed successfully!`);
  console.log(`📍 Contract address  : ${contractAddress}`);
  console.log(`👑 Government authority: ${deployer.address}`);
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  Next steps:");
  console.log("  1. Copy the contract address above");
  console.log("  2. Paste it into frontend/src/config.js");
  console.log("  3. Start the frontend: cd frontend && npm start");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
