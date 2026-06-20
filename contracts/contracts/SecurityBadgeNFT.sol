// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

interface IAuditRegistry {
    function verifyAudit(bytes32 auditId) external view returns (bool);
}

contract SecurityBadgeNFT is ERC721URIStorage, Ownable {
    uint256 public nextTokenId;
    uint256 public minimumScore;
    address public auditRegistry;

    event BadgeMinted(
        address indexed owner,
        uint256 indexed tokenId,
        bytes32 indexed auditId,
        uint256 score,
        string tokenURI
    );

    constructor(address _auditRegistry, uint256 _minimumScore)
        ERC721("ChainGuard Security Verified", "CGSV")
        Ownable(msg.sender)
    {
        require(_auditRegistry != address(0), "Invalid registry address");
        auditRegistry = _auditRegistry;
        minimumScore = _minimumScore;
    }

    function setMinimumScore(uint256 _minimumScore) external onlyOwner {
        require(_minimumScore <= 100, "Minimum must be <= 100");
        minimumScore = _minimumScore;
    }

    function setAuditRegistry(address _auditRegistry) external onlyOwner {
        require(_auditRegistry != address(0), "Invalid registry address");
        auditRegistry = _auditRegistry;
    }

    function mintBadge(
        address to,
        uint256 score,
        string memory badgeMetadataURI,
        bytes32 auditId
    ) external returns (uint256) {
        require(msg.sender == to, "Only self mint supported in MVP");
        require(score >= minimumScore, "Score below threshold");
        require(IAuditRegistry(auditRegistry).verifyAudit(auditId), "Audit proof not found");

        uint256 tokenId = ++nextTokenId;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, badgeMetadataURI);

        emit BadgeMinted(to, tokenId, auditId, score, badgeMetadataURI);
        return tokenId;
    }
}
