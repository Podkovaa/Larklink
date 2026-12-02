# DF Attestation Integration Checklist

## Local Hardhat

- [x] Build from a clean checkout and run the full suite.
- [x] Verify ERC-165 and CRE metadata, including Forwarder, workflow ID, and owner authorization.
- [x] Store and retrieve a sample manifest SHA-256. Preserve older versions and avoid duplicate events on retry.
- [x] Deploy one recorder on chain 31337 and confirm the address and transaction hash against the receipt. Verify a chain mismatch is rejected before sending and Sepolia configuration is preserved.

## Connect to the DF workflow

- [x] Build a manifest from the delivered PDF, JSON, and AC-23 appendix version. Store a stable random ID for the report version and manifest SHA-256.
- [x] Prepare the workflow to send version ID and SHA-256 to the receiver. Check the payload and Forwarder permissions on Hardhat with samples.
- [x] Store network, contract address, transaction hash, and confirmation status in the backend. Rehearse lost responses, retry, and report revisions before VND closeout.
- [ ] Register the real Forwarder, workflow ID, and owner on the approved network. Verify the live CRE path.

## Sepolia and production

- [ ] Confirm Founder approval of network, deployment access, spending cap, and approved recipient addresses before submitting a transaction.
- [ ] Once approved, deploy the recorder separately on Sepolia. Run a sample with four AC-23 scenarios and verify the delivered version hashes. Save the receipt and actual gas measurement.
- [ ] Accept on client staging within the agreed scope. Identify the incident owner, authority to pause writes, and rollback plan before production approval.

DF collects VND by bank transfer with a separate receipts ledger. Token transfers and escrow deployment require separate decisions.
