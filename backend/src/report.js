import crypto from "crypto";

export function buildAuditReport({ contractName, contractSource, score, findings }) {
  const createdAt = new Date().toISOString();

  const report = {
    contractName: contractName || "UnknownContract",
    score,
    findings,
    createdAt,
    sourceHash: crypto.createHash("sha256").update(contractSource).digest("hex")
  };

  const reportJson = JSON.stringify(report);
  const auditHash = crypto.createHash("sha256").update(reportJson).digest("hex");
  const ipfsHash = `ipfs://${auditHash}`;

  return {
    report,
    reportJson,
    auditHash,
    ipfsHash
  };
}
