const hre = require("hardhat");

async function main() {
  const [user] = await hre.ethers.getSigners();
  console.log("Executing demo with:", user.address);

  const registryAddress = process.env.AUDIT_REGISTRY_ADDRESS;
  const badgeAddress = process.env.SECURITY_BADGE_NFT_ADDRESS;

  if (!registryAddress || !badgeAddress) {
    throw new Error("Set AUDIT_REGISTRY_ADDRESS and SECURITY_BADGE_NFT_ADDRESS in .env");
  }

  const registry = await hre.ethers.getContractAt("AuditRegistry", registryAddress);
  const badge = await hre.ethers.getContractAt("SecurityBadgeNFT", badgeAddress);

  const tx1 = await registry.submitAudit("ipfs://demo-audit-report", 85);
  const receipt1 = await tx1.wait();
  const auditEvent = receipt1.logs
    .map((log) => {
      try {
        return registry.interface.parseLog(log);
      } catch {
        return null;
      }
    })
    .find((event) => event && event.name === "AuditSubmitted");

  const auditId = auditEvent?.args?.auditId;
  if (!auditId) {
    throw new Error("Unable to parse auditId from AuditSubmitted event");
  }

  console.log("submitAudit tx:", receipt1.hash);
  console.log("auditId:", auditId);

  const tx2 = await badge.mintBadge(user.address, 85, "ipfs://demo-badge-metadata", auditId);
  const receipt2 = await tx2.wait();
  console.log("mintBadge tx:", receipt2.hash);

  console.log("Demo complete: 2 transactions executed.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
