# ChainGuard AI

AI-powered smart contract security scanner with an on-chain proof layer on opBNB.

## What this MVP includes

- Solidity vulnerability scanner (rule-based, fast MVP)
- Security score generation and remediation suggestions
- Backend API for scanning and report hash generation
- `AuditRegistry` contract to store audit proof on-chain
- `SecurityBadgeNFT` contract to mint "Security Verified" badges
- React + Tailwind frontend for upload, scan, submit, and mint flow

## Project structure

```text
backend/    # Express scanner API
contracts/  # Hardhat + Solidity contracts
frontend/   # React + Tailwind dApp UI
samples/    # Demo vulnerable and secure Solidity examples
```

## Quick start

### 1) Contracts

```bash
cd contracts
npm install
copy .env.example .env
```

Fill `.env`:

- `PRIVATE_KEY` = deployer wallet private key
- `OPBNB_RPC_URL` = opBNB testnet RPC

Deploy:

```bash
npx hardhat run scripts/deploy.js --network opbnbTestnet
```

### 2) Backend

```bash
cd ../backend
npm install
copy .env.example .env
npm run dev
```

Default API: `http://localhost:4000`

### 3) Frontend

```bash
cd ../frontend
npm install
copy .env.example .env
npm run dev
```

Open the shown localhost URL.

### 4) Optional root scripts

```bash
cd ..
cd "ChainGuard AI project"
npm install
```

Use root helpers:

```bash
npm run dev:backend
npm run dev:frontend
npm run build:contracts
npm run build:frontend
```

## Required hackathon checklist alignment

- Smart contracts deployable on opBNB testnet ✅
- 2+ transactions possible in demo flow (`submitAudit` + `mintBadge`) ✅
- Open-source repo friendly structure ✅

## Demo flow

1. Connect wallet
2. Upload Solidity contract
3. Run scan and inspect findings + score
4. Submit audit hash on-chain (`AuditRegistry.submitAudit`)
5. Mint badge if score is above threshold (`SecurityBadgeNFT.mintBadge`)

## Demo samples

- Vulnerable sample: `samples/VulnerableVault.sol`
- Safer sample: `samples/SaferVault.sol`

