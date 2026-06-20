import { useMemo, useState } from "react";
import { ethers } from "ethers";
import { scanContract } from "./api";
import {
  AUDIT_REGISTRY_ABI,
  AUDIT_REGISTRY_ADDRESS,
  CHAIN_ID,
  CHAIN_PARAMS,
  SECURITY_BADGE_ABI,
  SECURITY_BADGE_NFT_ADDRESS
} from "./contracts";

function SeverityBadge({ severity }) {
  const style =
    severity === "high"
      ? "bg-red-500/20 text-red-300"
      : severity === "medium"
        ? "bg-amber-500/20 text-amber-300"
        : "bg-sky-500/20 text-sky-300";

  return <span className={`rounded px-2 py-0.5 text-xs font-medium ${style}`}>{severity}</span>;
}

export default function App() {
  const [wallet, setWallet] = useState("");
  const [source, setSource] = useState("");
  const [contractName, setContractName] = useState("SampleContract");
  const [scanResult, setScanResult] = useState(null);
  const [scanLoading, setScanLoading] = useState(false);
  const [onChainLoading, setOnChainLoading] = useState(false);
  const [auditTxHash, setAuditTxHash] = useState("");
  const [mintTxHash, setMintTxHash] = useState("");
  const [auditId, setAuditId] = useState("");
  const [error, setError] = useState("");

  const scoreColor = useMemo(() => {
    if (!scanResult) return "text-slate-200";
    if (scanResult.score >= 85) return "text-emerald-400";
    if (scanResult.score >= 65) return "text-amber-400";
    return "text-red-400";
  }, [scanResult]);

  async function connectWallet() {
    setError("");
    if (!window.ethereum) {
      setError("MetaMask not detected.");
      return;
    }

    const provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);

    const network = await provider.getNetwork();
    if (Number(network.chainId) !== CHAIN_ID) {
      try {
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: CHAIN_PARAMS.chainId }]
        });
      } catch {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [CHAIN_PARAMS]
        });
      }
    }

    const signer = await provider.getSigner();
    setWallet(await signer.getAddress());
  }

  function onFileUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setContractName(file.name.replace(/\.sol$/i, ""));
    file.text().then(setSource);
  }

  async function runScan() {
    setError("");
    setScanLoading(true);
    setAuditTxHash("");
    setMintTxHash("");
    setAuditId("");

    try {
      const result = await scanContract(contractName, source);
      setScanResult(result);
    } catch (err) {
      setError(err.message || "Scan failed");
    } finally {
      setScanLoading(false);
    }
  }

  async function submitAuditOnChain() {
    setError("");
    if (!scanResult) return;
    if (!window.ethereum) {
      setError("MetaMask not detected.");
      return;
    }
    if (!AUDIT_REGISTRY_ADDRESS || AUDIT_REGISTRY_ADDRESS.endsWith("0000000000000000000000000000000000000000")) {
      setError("Set VITE_AUDIT_REGISTRY_ADDRESS in frontend/.env");
      return;
    }

    setOnChainLoading(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const registry = new ethers.Contract(AUDIT_REGISTRY_ADDRESS, AUDIT_REGISTRY_ABI, signer);

      const tx = await registry.submitAudit(scanResult.ipfsHash, scanResult.score);
      const receipt = await tx.wait();
      setAuditTxHash(receipt.hash);

      const parsedLog = receipt.logs
        .map((log) => {
          try {
            return registry.interface.parseLog(log);
          } catch {
            return null;
          }
        })
        .find((event) => event && event.name === "AuditSubmitted");

      const id = parsedLog?.args?.auditId;
      if (id) {
        setAuditId(id);
      }
    } catch (err) {
      setError(err.reason || err.message || "On-chain submit failed");
    } finally {
      setOnChainLoading(false);
    }
  }

  async function mintBadge() {
    setError("");
    if (!scanResult || !auditId) {
      setError("Submit audit first to obtain auditId.");
      return;
    }
    if (!SECURITY_BADGE_NFT_ADDRESS || SECURITY_BADGE_NFT_ADDRESS.endsWith("0000000000000000000000000000000000000000")) {
      setError("Set VITE_SECURITY_BADGE_NFT_ADDRESS in frontend/.env");
      return;
    }
    if (!wallet) {
      setError("Connect wallet first.");
      return;
    }

    setOnChainLoading(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const badge = new ethers.Contract(SECURITY_BADGE_NFT_ADDRESS, SECURITY_BADGE_ABI, signer);
      const minScore = Number(await badge.minimumScore());

      if (scanResult.score < minScore) {
        setError(`Score must be >= ${minScore} to mint badge.`);
        setOnChainLoading(false);
        return;
      }

      const tx = await badge.mintBadge(wallet, scanResult.score, scanResult.ipfsHash, auditId);
      const receipt = await tx.wait();
      setMintTxHash(receipt.hash);
    } catch (err) {
      setError(err.reason || err.message || "Badge mint failed");
    } finally {
      setOnChainLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <header className="mb-8 rounded-lg border border-slate-800 bg-slate-900/60 p-5">
          <h1 className="text-3xl font-bold">ChainGuard AI</h1>
          <p className="mt-2 text-slate-300">AI-powered smart contract scanner + on-chain proof + Security Verified NFT</p>
          <button
            onClick={connectWallet}
            className="mt-4 rounded bg-emerald-500 px-4 py-2 font-semibold text-slate-950 hover:bg-emerald-400"
          >
            {wallet ? `Wallet: ${wallet.slice(0, 6)}...${wallet.slice(-4)}` : "Connect MetaMask"}
          </button>
        </header>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-5">
            <h2 className="text-xl font-semibold">Contract Input</h2>
            <label className="mt-4 block text-sm text-slate-300">Contract Name</label>
            <input
              value={contractName}
              onChange={(event) => setContractName(event.target.value)}
              className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-3 py-2"
            />

            <label className="mt-4 block text-sm text-slate-300">Upload .sol</label>
            <input type="file" accept=".sol" onChange={onFileUpload} className="mt-1 w-full text-sm" />

            <label className="mt-4 block text-sm text-slate-300">Or Paste Solidity Source</label>
            <textarea
              value={source}
              onChange={(event) => setSource(event.target.value)}
              className="mt-1 h-72 w-full rounded border border-slate-700 bg-slate-950 p-3 font-mono text-sm"
              placeholder="pragma solidity ^0.8.24;"
            />

            <button
              onClick={runScan}
              disabled={scanLoading || !source.trim()}
              className="mt-4 rounded bg-sky-500 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50"
            >
              {scanLoading ? "Scanning..." : "Scan Contract"}
            </button>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-5">
            <h2 className="text-xl font-semibold">Audit Dashboard</h2>

            {!scanResult && <p className="mt-3 text-slate-400">No scan result yet.</p>}

            {scanResult && (
              <>
                <p className={`mt-3 text-4xl font-bold ${scoreColor}`}>{scanResult.score}/100</p>
                <p className="mt-1 text-slate-300">Risk level: {scanResult.riskLevel}</p>
                <p className="mt-2 break-all text-sm text-slate-400">IPFS Report Link: {scanResult.ipfsHash}</p>

                <div className="mt-4 space-y-3">
                  {scanResult.findings.map((finding) => (
                    <div key={finding.id} className="rounded border border-slate-800 bg-slate-950/70 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="font-medium">{finding.title}</h3>
                        <SeverityBadge severity={finding.severity} />
                      </div>
                      <p className="mt-1 text-sm text-slate-300">{finding.description}</p>
                      <p className="mt-1 text-sm text-emerald-300">Fix: {finding.fix}</p>
                      {finding.references?.length > 0 && (
                        <p className="mt-1 text-xs text-slate-400">
                          Lines: {finding.references.map((ref) => ref.line).join(", ")}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    onClick={submitAuditOnChain}
                    disabled={onChainLoading || !wallet}
                    className="rounded bg-amber-400 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50"
                  >
                    Submit Audit On-Chain
                  </button>
                  <button
                    onClick={mintBadge}
                    disabled={onChainLoading || !wallet || !auditId}
                    className="rounded bg-emerald-500 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50"
                  >
                    Mint Security Verified NFT
                  </button>
                </div>

                {auditId && <p className="mt-3 break-all text-xs text-slate-400">Audit ID: {auditId}</p>}
                {auditTxHash && <p className="mt-2 break-all text-xs text-slate-400">submitAudit tx: {auditTxHash}</p>}
                {mintTxHash && <p className="mt-2 break-all text-xs text-slate-400">mintBadge tx: {mintTxHash}</p>}
              </>
            )}
          </div>
        </section>

        {error && <p className="mt-5 rounded border border-red-500/40 bg-red-500/10 p-3 text-red-300">{error}</p>}
      </div>
    </main>
  );
}
