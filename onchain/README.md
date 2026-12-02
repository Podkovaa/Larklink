# On-Chain DF Report Attestation

`ReportRecorder` stores a manifest SHA-256 by delivered report ID. DF reconciles VND in a separate ledger. `RewardEscrow` has its own suite in this Hardhat project.

## Build, test, and deploy locally

Run from `onchain`:

```text
npm ci
npx hardhat clean
npm run compile
npm test
npm run deploy
```

The default deployment creates only `ReportRecorder` on Hardhat. `artifacts/deployments/hardhat.json` records the network, chain ID, address, and transaction hash. From the repository root use `node onchain/scripts/deploy.js recorder`. It checks the provider chain ID against the selected network and optional `TARGET_CHAIN_ID`, then rebuilds before submission. Deployment to a live network requires a separate Founder decision.

## CRE format

The owner configures the authorized Forwarder and workflow ID and owner pair. The receiver reads 64-byte production CRE metadata. The payload uses `abi.encode(bytes32 reportId, bytes32 manifestHash)` with the DF version ID and backend-calculated manifest SHA-256. Repeating the same pair preserves the record. A report revision uses a distinct ID.

## DF end-to-end evidence

From the repository root, run `npm ci --prefix onchain` then `npm run test:attestation`. Use Python with ReportLab as described in the [root README](../README.md#install-the-cli). The test runs four AC-23 scenarios, generates reports and a manifest, verifies JSON-RPC/JWT requests through a simulated gateway, writes to the Hardhat recorder, and rehearses a lost response after a successful write.

With an attestation publisher configured, use Ops on loopback.

```text
larklink df attest <request-id> <report-version>
larklink df attestation <request-id> <report-version>
larklink df manifest <request-id> <report-version> <output.json>
```

Create manifests only for delivered versions. The backend records the random version ID and the SHA-256 of the PDF, JSON, and AC-23 appendix. The gateway receives the ID and manifest hash. Export the manifest byte-for-byte. Compare its SHA-256 to the recorder and each hash in `files` to the corresponding delivered file.

`attest` checks the recorder before submitting. A gateway acknowledgement or uncertain result leaves the request `pending`. Call `attest` again to reconcile the `ReportStored` event and receipt. Use `--retry` only after the previous attempt stopped or no transaction is pending. The backend requires at least 60 seconds between submissions. Confirmed records retain their original ID, hash, and transaction hash.

## Publisher configuration

`node onchain/scripts/df-ops.mjs <database> [port]` uses the same keys and configuration as `larklink ops`. Load settings from the approved deployment record.

| Mode | Configuration |
| --- | --- |
| Hardhat | `LARKLINK_ATTESTATION_MODE=hardhat`, HTTP loopback `LARKLINK_ATTESTATION_RPC` at 127.0.0.1, `LARKLINK_RECORDER_ADDRESS`, `LARKLINK_RECORDER_FORWARDER` as an authorized local signer, `LARKLINK_RECORDER_FROM_BLOCK`, `LARKLINK_CRE_WORKFLOW_ID`, and `LARKLINK_CRE_WORKFLOW_OWNER`. Chain ID is 31337. |
| CRE | `LARKLINK_ATTESTATION_MODE=cre`, HTTPS RPC, `LARKLINK_ATTESTATION_CHAIN_ID`, recorder and Forwarder addresses and deployment block as above. Load `LARKLINK_CRE_GATEWAY`, `LARKLINK_CRE_WORKFLOW_ID`, and `LARKLINK_CRE_TRIGGER_KEY` from the secret store. The workflow must authorize the trigger-key address. Set `LARKLINK_CRE_LIVE=1` only after Founder approval of network and cost. |

The [CRE workflow](cre/df-attestation/) sample uses zero addresses until approved settings are supplied. Build WASM using Bun and the SDK in that directory. The local end-to-end test simulates the gateway and Forwarder. Live CRE and Sepolia verification are tracked separately. [Integration checklist](INTEGRATION_CHECKLIST.md)
