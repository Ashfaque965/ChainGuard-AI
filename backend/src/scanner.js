const RULES = [
  {
    id: "REENTRANCY",
    title: "Potential reentrancy pattern",
    severity: "high",
    weight: 22,
    pattern: /\.call\s*\{[^}]*\}\s*\(|\.call\s*\(/g,
    description: "Low-level external calls may enable reentrancy if state updates happen after the call.",
    fix: "Use checks-effects-interactions and add ReentrancyGuard where needed."
  },
  {
    id: "TX_ORIGIN",
    title: "Use of tx.origin for authorization",
    severity: "high",
    weight: 20,
    pattern: /tx\.origin/g,
    description: "Using tx.origin for auth is unsafe and vulnerable to phishing/proxy attacks.",
    fix: "Use msg.sender-based access control with Ownable or AccessControl."
  },
  {
    id: "DELEGATECALL",
    title: "Use of delegatecall",
    severity: "high",
    weight: 18,
    pattern: /delegatecall\s*\(/g,
    description: "delegatecall can execute untrusted code in caller context.",
    fix: "Avoid delegatecall unless absolutely required and restrict target contracts."
  },
  {
    id: "UNCHECKED_ARITH",
    title: "Unchecked arithmetic block",
    severity: "medium",
    weight: 12,
    pattern: /unchecked\s*\{/g,
    description: "Unchecked arithmetic bypasses overflow/underflow checks.",
    fix: "Use checked arithmetic unless optimization is proven safe."
  },
  {
    id: "TIMESTAMP_DEP",
    title: "Timestamp dependence",
    severity: "medium",
    weight: 10,
    pattern: /block\.timestamp/g,
    description: "Critical logic based on block.timestamp can be miner-influenced.",
    fix: "Avoid strict timestamp assumptions for critical protocol logic."
  },
  {
    id: "SELFDESTRUCT",
    title: "Use of selfdestruct",
    severity: "medium",
    weight: 14,
    pattern: /selfdestruct\s*\(/g,
    description: "selfdestruct can break assumptions and remove contract code/state.",
    fix: "Avoid selfdestruct or strictly gate it with robust governance controls."
  },
  {
    id: "MISSING_VISIBILITY",
    title: "Implicit function visibility",
    severity: "low",
    weight: 6,
    pattern: /function\s+\w+\s*\([^)]*\)\s*(?!public|private|internal|external)/g,
    description: "Explicit visibility improves safety and readability.",
    fix: "Declare explicit visibility for all functions."
  }
];

function getLineFromIndex(source, index) {
  return source.slice(0, index).split("\n").length;
}

function findMatches(source, pattern) {
  const matches = [];
  const regex = new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`);
  let match;

  while ((match = regex.exec(source)) !== null) {
    matches.push({
      line: getLineFromIndex(source, match.index),
      snippet: source.split("\n")[getLineFromIndex(source, match.index) - 1]?.trim() || ""
    });
  }

  return matches;
}

function versionPenalty(source) {
  const pragmaMatch = source.match(/pragma\s+solidity\s+([^;]+);/);
  if (!pragmaMatch) {
    return {
      penalty: 8,
      finding: {
        id: "NO_PRAGMA",
        title: "Missing Solidity pragma",
        severity: "low",
        description: "Contract does not specify a Solidity compiler version.",
        fix: "Pin compiler version (e.g., pragma solidity ^0.8.24;).",
        references: []
      }
    };
  }

  if (pragmaMatch[1].includes("0.7") || pragmaMatch[1].includes("0.6") || pragmaMatch[1].includes("0.5")) {
    return {
      penalty: 12,
      finding: {
        id: "OLD_SOLIDITY",
        title: "Older Solidity version detected",
        severity: "medium",
        description: "Older compiler versions have weaker safety defaults.",
        fix: "Upgrade to Solidity ^0.8.x and re-test behavior.",
        references: []
      }
    };
  }

  return { penalty: 0, finding: null };
}

export function scanSolidity(contractSource) {
  const findings = [];
  let penalty = 0;

  for (const rule of RULES) {
    const references = findMatches(contractSource, rule.pattern);
    if (references.length > 0) {
      findings.push({
        id: rule.id,
        title: rule.title,
        severity: rule.severity,
        description: rule.description,
        fix: rule.fix,
        references
      });
      penalty += Math.min(rule.weight + references.length * 2, rule.weight + 10);
    }
  }

  const pragmaResult = versionPenalty(contractSource);
  penalty += pragmaResult.penalty;
  if (pragmaResult.finding) {
    findings.push(pragmaResult.finding);
  }

  const score = Math.max(0, 100 - penalty);

  return {
    score,
    findings,
    riskLevel: score >= 85 ? "low" : score >= 65 ? "medium" : "high"
  };
}
