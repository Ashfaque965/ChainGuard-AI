export const CHAIN_ID = Number(import.meta.env.VITE_CHAIN_ID || 5611);
export const CHAIN_PARAMS = {
  chainId: `0x${CHAIN_ID.toString(16)}`,
  chainName: import.meta.env.VITE_CHAIN_NAME || "opBNB Testnet",
  nativeCurrency: {
    name: "tBNB",
    symbol: "tBNB",
    decimals: 18
  },
  rpcUrls: [import.meta.env.VITE_RPC_URL || "https://opbnb-testnet-rpc.bnbchain.org"],
  blockExplorerUrls: [import.meta.env.VITE_BLOCK_EXPLORER || "https://opbnb-testnet.bscscan.com"]
};

export const AUDIT_REGISTRY_ADDRESS = import.meta.env.VITE_AUDIT_REGISTRY_ADDRESS;
export const SECURITY_BADGE_NFT_ADDRESS = import.meta.env.VITE_SECURITY_BADGE_NFT_ADDRESS;

export const AUDIT_REGISTRY_ABI = [
  "function submitAudit(string ipfsHash, uint256 score) external returns (bytes32)",
  "function verifyAudit(bytes32 auditId) external view returns (bool)",
  "function getAudit(bytes32 auditId) external view returns (tuple(address developer, string ipfsHash, uint256 score, uint256 timestamp))",
  "event AuditSubmitted(bytes32 indexed auditId, address indexed developer, string ipfsHash, uint256 score, uint256 timestamp)"
];

export const SECURITY_BADGE_ABI = [
  "function minimumScore() external view returns (uint256)",
  "function mintBadge(address to, uint256 score, string badgeMetadataURI, bytes32 auditId) external returns (uint256)",
  "event BadgeMinted(address indexed owner, uint256 indexed tokenId, bytes32 indexed auditId, uint256 score, string tokenURI)"
];
