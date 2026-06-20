// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract AuditRegistry {
    struct Audit {
        address developer;
        string ipfsHash;
        uint256 score;
        uint256 timestamp;
    }

    mapping(bytes32 => Audit) private audits;
    mapping(address => bytes32[]) private developerAudits;

    event AuditSubmitted(
        bytes32 indexed auditId,
        address indexed developer,
        string ipfsHash,
        uint256 score,
        uint256 timestamp
    );

    function submitAudit(string memory ipfsHash, uint256 score) external returns (bytes32) {
        require(bytes(ipfsHash).length > 0, "IPFS hash required");
        require(score <= 100, "Score must be <= 100");

        uint256 timestamp = block.timestamp;
        bytes32 auditId = keccak256(
            abi.encodePacked(msg.sender, ipfsHash, score, timestamp, developerAudits[msg.sender].length)
        );

        audits[auditId] = Audit({
            developer: msg.sender,
            ipfsHash: ipfsHash,
            score: score,
            timestamp: timestamp
        });

        developerAudits[msg.sender].push(auditId);

        emit AuditSubmitted(auditId, msg.sender, ipfsHash, score, timestamp);
        return auditId;
    }

    function getAudit(bytes32 auditId) external view returns (Audit memory) {
        require(audits[auditId].developer != address(0), "Audit not found");
        return audits[auditId];
    }

    function verifyAudit(bytes32 auditId) external view returns (bool) {
        return audits[auditId].developer != address(0);
    }

    function getDeveloperAuditIds(address developer) external view returns (bytes32[] memory) {
        return developerAudits[developer];
    }
}
