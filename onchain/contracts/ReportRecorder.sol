// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title ReportRecorder
 * @dev Stores SHA‑256 manifest hashes indexed by a deterministic report ID.
 *      The contract can be called by a Chainlink External Adapter (CRE) that
 *      forwards a 64‑byte metadata payload and a 32‑byte SHA‑256 hash.
 *      It implements ERC‑165 and exposes the IReportReceiver interface.
 */

import "@openzeppelin/contracts/utils/introspection/ERC165.sol";

interface IReportReceiver {
    function onReport(bytes calldata metadata, bytes calldata report) external;
}

contract ReportRecorder is ERC165, IReportReceiver {
    // Owner of the contract (typically the Founder)
    address public owner;

    // Mapping of allowed workflow IDs (bytes32) → bool
    mapping(bytes32 => bool) public allowedWorkflows;
    // Mapping of workflow owners (workflowId => owner address)
    mapping(bytes32 => address) public workflowOwners;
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

    // -----------------------------------------------------------------
    // 4️⃣ Owner functions
    // -----------------------------------------------------------------
    /**
     * @dev Owner can whitelist a forwarder (e.g., the CRE address) that is
     *      allowed to store reports.
     */
    function setForwarder(address forwarder, bool allowed) external onlyOwner {
        allowedForwarders[forwarder] = allowed;
        emit ForwarderUpdated(forwarder, allowed);
    }

    /**
     * @dev Owner can whitelist a workflow address and record its owner.
     *      The caller becomes the recorded owner of the workflow.
     */
    function setWorkflow(bytes32 workflowId, bool allowed) external onlyOwner {
        allowedWorkflows[workflowId] = allowed;
        workflowOwners[workflowId] = msg.sender;
        emit WorkflowUpdated(workflowId, allowed);
    }

    // -----------------------------------------------------------------
    // 5️⃣ Store functions (idempotent)
    // -----------------------------------------------------------------
    /**
     * @dev Store a manifest hash with a unique report identifier.
     *      If the ID already exists, the hash must match; otherwise the call reverts.
     *      The function is idempotent for identical ID+hash pairs.
     */
    function storeReport(bytes32 reportId, bytes32 manifestHash) external {
        require(allowedForwarders[msg.sender], "Forwarder not allowed");
        Report storage existing = reports[reportId];
        if (existing.manifestHash != bytes32(0)) {
            require(existing.manifestHash == manifestHash, "Hash mismatch for existing report");
            // Idempotent case – hash matches, do nothing
            return;
        }
        reports[reportId] = Report({manifestHash: manifestHash, sender: msg.sender, timestamp: block.timestamp});
        latestManifestHash = manifestHash;
        emit ReportStored(reportId, manifestHash, msg.sender);
        emit LatestHashUpdated(manifestHash, msg.sender);
    }

    /**
     * @dev Backward‑compatible function that stores a hash without an explicit ID.
     *      Generates a pseudo‑ID using a per‑forwarder nonce to guarantee uniqueness.
     */
    function storeHash(bytes32 _hash) external {
        require(allowedForwarders[msg.sender], "Forwarder not allowed");
        uint256 nonce = senderNonce[msg.sender];
        bytes32 pseudoId = keccak256(abi.encodePacked(block.number, msg.sender, nonce));
        senderNonce[msg.sender] = nonce + 1;
        reports[pseudoId] = Report({manifestHash: _hash, sender: msg.sender, timestamp: block.timestamp});
        latestManifestHash = _hash;
        emit ReportStored(pseudoId, _hash, msg.sender);
        emit LatestHashUpdated(_hash, msg.sender);
    }

    // -----------------------------------------------------------------
    // 6️⃣ Receiver for CRE Forwarder calls – validates forwarder and workflow
    // -----------------------------------------------------------------
    /**
     * @dev Expected metadata layout (64 bytes):
     *      - bytes32 workflowId (32 bytes)
     *      - bytes10 workflowName (10 bytes, ignored for auth)
     *      - address workflowOwner (20 bytes)
     *      - uint16 reportId (2 bytes)
     *
     *      The `report` payload must be exactly 32 bytes: the SHA‑256 hash of the manifest.
     */
    function onReport(bytes calldata metadata, bytes calldata report) external override {
        require(allowedForwarders[msg.sender], "Forwarder not allowed");
        require(metadata.length == 64, "Invalid metadata length");
        require(report.length == 32, "Invalid manifest hash length");

        // Decode metadata (packed 64‑byte layout)
        bytes32 workflowId;
        // bytes10 workflowName is ignored; we will skip the 10 bytes after workflowId
        address workflowOwner;
        uint16 reportIdFromMeta;
        assembly {
            // `metadata` is a calldata bytes array. Its data starts after a 32‑byte length slot.
            let ptr := add(metadata.offset, 32) // start of data
            // workflowId occupies the first 32 bytes
            workflowId := calldataload(ptr)
            // workflowOwner starts after 32 + 10 = 42 bytes
            let ownerPtr := add(ptr, 42)
            // Load 32 bytes, then shift right to get the lower 20 bytes (address)
            workflowOwner := shr(96, calldataload(ownerPtr))
            // reportId (uint16) starts after 32 + 10 + 20 = 62 bytes
            let reportPtr := add(ptr, 62)
            reportIdFromMeta := and(calldataload(reportPtr), 0xffff)
        }


        require(allowedWorkflows[workflowId], "Workflow not whitelisted");
        require(workflowOwners[workflowId] == workflowOwner, "Workflow owner mismatch");

        // Derive a 32‑byte reportId (zero‑padded)
        bytes32 reportId = bytes32(uint256(reportIdFromMeta));
        bytes32 manifestHash = bytes32(report); // store the SHA‑256 hash directly

        Report storage existing = reports[reportId];
        if (existing.manifestHash != bytes32(0)) {
            require(existing.manifestHash == manifestHash, "Hash mismatch for existing report");
            // Idempotent case – hash matches, do nothing
            return;
        }
        // New report
        reports[reportId] = Report({manifestHash: manifestHash, sender: msg.sender, timestamp: block.timestamp});
        latestManifestHash = manifestHash;
        emit ReportStored(reportId, manifestHash, msg.sender);
        emit LatestHashUpdated(manifestHash, msg.sender);
    }

    /**
     * @dev Retrieve a stored report. Returns (manifestHash, sender, timestamp).
     */
    function getReport(bytes32 reportId) external view returns (bytes32, address, uint256) {
        Report memory r = reports[reportId];
        return (r.manifestHash, r.sender, r.timestamp);
    }

    // -----------------------------------------------------------------
    // 7️⃣ ERC‑165 support
    // -----------------------------------------------------------------
    function supportsInterface(bytes4 interfaceId) public view virtual override returns (bool) {
        return interfaceId == type(IReportReceiver).interfaceId || super.supportsInterface(interfaceId);
    }
}
