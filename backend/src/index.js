import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import { scanSolidity } from "./scanner.js";
import { buildAuditReport } from "./report.js";

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

const PORT = Number(process.env.PORT || 4000);
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:5173";

app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "chainguard-backend" });
});

app.post("/api/scan", (req, res) => {
  const { contractName, contractSource } = req.body || {};

  if (!contractSource || typeof contractSource !== "string") {
    return res.status(400).json({ error: "contractSource is required" });
  }

  const result = scanSolidity(contractSource);
  const reportData = buildAuditReport({
    contractName,
    contractSource,
    score: result.score,
    findings: result.findings
  });

  return res.json({
    contractName: contractName || "UnknownContract",
    score: result.score,
    riskLevel: result.riskLevel,
    findings: result.findings,
    auditHash: reportData.auditHash,
    ipfsHash: reportData.ipfsHash,
    report: reportData.report
  });
});

app.post("/api/scan-file", upload.single("contract"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "contract file is required" });
  }

  const contractSource = req.file.buffer.toString("utf8");
  const contractName = req.file.originalname.replace(/\.sol$/i, "") || "UploadedContract";

  const result = scanSolidity(contractSource);
  const reportData = buildAuditReport({
    contractName,
    contractSource,
    score: result.score,
    findings: result.findings
  });

  return res.json({
    contractName,
    score: result.score,
    riskLevel: result.riskLevel,
    findings: result.findings,
    auditHash: reportData.auditHash,
    ipfsHash: reportData.ipfsHash,
    report: reportData.report
  });
});

app.listen(PORT, () => {
  console.log(`ChainGuard backend running at http://localhost:${PORT}`);
});
