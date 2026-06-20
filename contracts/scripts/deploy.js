const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with:", deployer.address);

  const registryFactory = await hre.ethers.getContractFactory("AuditRegistry");
  const registry = await registryFactory.deploy();
  await registry.waitForDeployment();

  const registryAddress = await registry.getAddress();
  console.log("AuditRegistry deployed:", registryAddress);

  const badgeFactory = await hre.ethers.getContractFactory("SecurityBadgeNFT");
  const badge = await badgeFactory.deploy(registryAddress, 70);
  await badge.waitForDeployment();

  const badgeAddress = await badge.getAddress();
  console.log("SecurityBadgeNFT deployed:", badgeAddress);

  console.log("\nCopy these into frontend/.env:");
  console.log(`VITE_AUDIT_REGISTRY_ADDRESS=${registryAddress}`);
  console.log(`VITE_SECURITY_BADGE_NFT_ADDRESS=${badgeAddress}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
