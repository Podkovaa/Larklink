// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/utils/introspection/ERC165.sol";

interface IReportReceiver {
    function onReport(bytes calldata metadata, bytes calldata report) external;
}

/// @notice Records a SHA-256 manifest digest per delivered report version.
contract ReportRecorder is ERC165, IReportReceiver {
    struct Report {
        bytes32 manifestHash;
        address sender;
        uint256 timestamp;
    }

    address public immutable owner;
    mapping(bytes32 => bool) public allowedWorkflows;
    mapping(bytes32 => address) public workflowOwners;
    mapping(address => bool) public allowedForwarders;
    mapping(bytes32 => Report) public reports;
    bytes32 public latestManifestHash;

    event ReportStored(bytes32 indexed reportId, bytes32 manifestHash, address indexed sender);
    event ForwarderUpdated(address indexed forwarder, bool allowed);
    event WorkflowUpdated(bytes32 indexed workflowId, address indexed workflowOwner, bool allowed);
    event LatestHashUpdated(bytes32 indexed hash, address indexed by);

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    function setForwarder(address forwarder, bool allowed) external onlyOwner {
        require(forwarder != address(0), "Invalid forwarder");
        allowedForwarders[forwarder] = allowed;
        emit ForwarderUpdated(forwarder, allowed);
    }

    function setWorkflow(bytes32 workflowId, address workflowOwner, bool allowed) external onlyOwner {
        require(workflowId != bytes32(0), "Invalid workflow ID");
        require(!allowed || workflowOwner != address(0), "Invalid workflow owner");
        allowedWorkflows[workflowId] = allowed;
        workflowOwners[workflowId] = allowed ? workflowOwner : address(0);
        emit WorkflowUpdated(workflowId, workflowOwners[workflowId], allowed);
    }

    /// @notice Records an explicitly identified report from the recorder owner.
    function storeReport(bytes32 reportId, bytes32 manifestHash) external onlyOwner {
        _storeReport(reportId, manifestHash);
    }

    /// @notice Legacy owner entry point with a stable ID derived from the hash.
    function storeHash(bytes32 manifestHash) external onlyOwner {
        _storeReport(keccak256(abi.encode("Larklink legacy manifest v1", manifestHash)), manifestHash);
    }

    /// @dev Production metadata is packed: workflow ID (32), name (10), owner (20), CRE report ID (2).
    /// The payload is abi.encode(bytes32 reportId, bytes32 manifestHash) using a DF version ID and SHA-256 digest.
    function onReport(bytes calldata metadata, bytes calldata report) external override {
        require(allowedForwarders[msg.sender], "Forwarder not allowed");
        require(metadata.length == 64, "Invalid metadata length");
        require(report.length == 64, "Invalid report payload length");

        bytes32 workflowId = bytes32(metadata[:32]);
        address workflowOwner = address(bytes20(metadata[42:62]));
        require(allowedWorkflows[workflowId], "Workflow not whitelisted");
        require(workflowOwners[workflowId] == workflowOwner, "Workflow owner mismatch");

        (bytes32 reportId, bytes32 manifestHash) = abi.decode(report, (bytes32, bytes32));
        _storeReport(reportId, manifestHash);
    }

    function getReport(bytes32 reportId) external view returns (bytes32, address, uint256) {
        Report storage record = reports[reportId];
        return (record.manifestHash, record.sender, record.timestamp);
    }

    function supportsInterface(bytes4 interfaceId) public view override returns (bool) {
        return interfaceId == type(IReportReceiver).interfaceId || super.supportsInterface(interfaceId);
    }

    function _storeReport(bytes32 reportId, bytes32 manifestHash) private {
        require(reportId != bytes32(0), "Invalid report ID");
        require(manifestHash != bytes32(0), "Invalid manifest hash");
        bytes32 storedHash = reports[reportId].manifestHash;
        if (storedHash != bytes32(0)) {
            require(storedHash == manifestHash, "Hash mismatch for existing report");
            return;
        }

        reports[reportId] = Report(manifestHash, msg.sender, block.timestamp);
        latestManifestHash = manifestHash;
        emit ReportStored(reportId, manifestHash, msg.sender);
        emit LatestHashUpdated(manifestHash, msg.sender);
    }
}
