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
    // hash of the manifest (PDF + JSON + AC‑23 evidence) – 32‑byte value
    bytes32 public manifestHash;
    address public owner;
    mapping(address => bool) public allowedForwarders; // e.g., CRE forwarder address

    event ManifestStored(bytes32 indexed hash, address indexed by);
    event ForwarderUpdated(address indexed forwarder, bool allowed);

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    /**
     * @dev Owner can whitelist a forwarder (e.g., the CRE address) that is
     *      allowed to call `storeHash`.
     */
    function setForwarder(address forwarder, bool allowed) external onlyOwner {
        allowedForwarders[forwarder] = allowed;
        emit ForwarderUpdated(forwarder, allowed);
    }

    /**
     * @dev Store the manifest hash. Can only be called by a whitelisted forwarder.
     */
    function storeHash(bytes32 _hash) external {
        require(allowedForwarders[msg.sender], "Forwarder not allowed");
        manifestHash = _hash;
        emit ManifestStored(_hash, msg.sender);
    }
}
