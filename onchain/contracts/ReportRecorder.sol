// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title ReportRecorder
 * @dev Very simple contract that stores a single SHA‑256 hash (the manifest
 *      generated after the pilot). The contract can be called by a Chainlink
 *      External Adapter (CRE) that has been whitelisted. The stored hash is
 *      immutable – a new hash must be stored in a new transaction (or a new
 *      contract instance) to keep a full audit trail.
 */
contract ReportRecorder {
    // Owner of the contract (typically the Founder)
    address public owner;
    // Mapping of allowed workflow origins (EOAs) → bool
    mapping(address => bool) public allowedWorkflows;
    // Mapping of allowed forwarder addresses (e.g., Chainlink External Adapter) → bool
    mapping(address => bool) public allowedForwarders;
    // Nonce per forwarder to generate unique pseudo IDs for storeHash
    mapping(address => uint256) private senderNonce;

    // -----------------------------------------------------------------
    // 1️⃣ Storage for reports (hash per unique report ID)
    // -----------------------------------------------------------------
    struct Report {
        bytes32 manifestHash; // SHA‑256 hash of the manifest (PDF+JSON+evidence)
        address sender;      // forwarder that stored the report
        uint256 timestamp;   // block.timestamp when stored
    }
    // reportId (bytes32) → Report
    mapping(bytes32 => Report) public reports;

    // Keep the latest manifest hash for backward compatibility (optional)
    bytes32 public latestManifestHash;

    // -----------------------------------------------------------------
    // 2️⃣ Events
    // -----------------------------------------------------------------
    event ReportStored(bytes32 indexed reportId, bytes32 manifestHash, address indexed sender);
    event ForwarderUpdated(address indexed forwarder, bool allowed);
    event WorkflowUpdated(address indexed workflow, bool allowed);
    event LatestHashUpdated(bytes32 indexed hash, address indexed by);

    // -----------------------------------------------------------------
    // 3️⃣ Constructor & modifiers
    // -----------------------------------------------------------------
    constructor() {
        owner = msg.sender;
    }
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    /**
     * @dev Owner can whitelist a forwarder (e.g., the CRE address) that is
     *      allowed to store reports.
     */
    function setForwarder(address forwarder, bool allowed) external onlyOwner {
        allowedForwarders[forwarder] = allowed;
        emit ForwarderUpdated(forwarder, allowed);
    }

    /**
     * @dev Store a manifest hash **with a unique report identifier**.
     *      Only addresses that have been whitelisted as forwarders may call.
     *      The function also updates `latestManifestHash` for legacy reads.
     */
    function storeReport(bytes32 reportId, bytes32 manifestHash) external {
        require(reports[reportId].manifestHash == bytes32(0), "Report ID already used");
        require(allowedForwarders[msg.sender], "Forwarder not allowed");
        reports[reportId] = Report({
            manifestHash: manifestHash,
            sender: msg.sender,
            timestamp: block.timestamp
        });
        latestManifestHash = manifestHash;
        emit ReportStored(reportId, manifestHash, msg.sender);
        emit LatestHashUpdated(manifestHash, msg.sender);
    }

    /**
     * @dev Backward‑compatible function that stores a hash without an explicit
     *      ID. The hash is saved as `latestManifestHash` and also recorded under
     *      a pseudo‑ID derived from the block number and sender, so it remains
     *      queryable via the `reports` mapping.
     */
    function storeHash(bytes32 _hash) external {
        require(allowedForwarders[msg.sender], "Forwarder not allowed");
        // Generate a unique pseudo‑ID using a per‑forwarder nonce
        uint256 nonce = senderNonce[msg.sender];
        bytes32 pseudoId = keccak256(abi.encodePacked(block.number, msg.sender, nonce));
        senderNonce[msg.sender] = nonce + 1;
        reports[pseudoId] = Report({manifestHash: _hash, sender: msg.sender, timestamp: block.timestamp});
        latestManifestHash = _hash;
        emit ReportStored(pseudoId, _hash, msg.sender);
        emit LatestHashUpdated(_hash, msg.sender);
    }

    /**
     * @dev Retrieve a stored report. Returns (manifestHash, sender, timestamp).
     */
    function getReport(bytes32 reportId) external view returns (bytes32, address, uint256) {
        Report memory r = reports[reportId];
        return (r.manifestHash, r.sender, r.timestamp);
    }

    // Set workflow permissions (owner only)
    function setWorkflow(address workflow, bool allowed) external onlyOwner {
        allowedWorkflows[workflow] = allowed;
        emit WorkflowUpdated(workflow, allowed);
    }

    // Receiver for CRE Forwarder calls – validates forwarder and workflow origin
    function onReport(bytes calldata metadata, bytes calldata report) external {
        require(allowedForwarders[msg.sender], "Forwarder not allowed");
        require(allowedWorkflows[tx.origin], "Workflow not allowed");
        // Derive reportId: if metadata encodes a bytes32, use it; otherwise hash metadata+report
        bytes32 reportId;
        if (metadata.length == 32) {
            reportId = bytes32(metadata);
        } else {
            reportId = keccak256(abi.encodePacked(metadata, report));
        }
        bytes32 manifestHash = keccak256(report);
        require(reports[reportId].manifestHash == bytes32(0), "Report ID already used");
        reports[reportId] = Report({manifestHash: manifestHash, sender: msg.sender, timestamp: block.timestamp});
        latestManifestHash = manifestHash;
        emit ReportStored(reportId, manifestHash, msg.sender);
        emit LatestHashUpdated(manifestHash, msg.sender);
    }
}
