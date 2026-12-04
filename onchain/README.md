# On-Chain DF Report Attestation

`ReportRecorder` stores a manifest SHA-256 by delivered report ID. DF reconciles VND in a separate ledger. `RewardEscrow` has its own suite in this Hardhat project.

## DF token checkout rehearsal

Use separate payer and operator accounts with a browser wallet. The operator opens the order against the signed scope hash. The payer approves the exact deposit and funds it. The operator records start, then submits a payout proposal referencing the delivered manifest. Both parties verify the evidence file and sign the current proposal. The operator submits both signatures and verifies the confirmed payout. For cancellation after start, record a cancellation request, propose a split against the agreed statement, and collect new approvals. Before start the payer can reclaim the entire deposit directly.

From the repository root, install the locked on-chain dependencies and start a local chain in a dedicated terminal.

```powershell
npm ci --prefix onchain
Push-Location onchain
npx hardhat node --hostname 127.0.0.1
```

In a second terminal, choose a new configuration path and deploy using the local test accounts.

```powershell
$env:LARKLINK_TOKEN_CHAIN_ID = '31337'
$env:LARKLINK_TOKEN_CONFIG = Join-Path $env:TEMP ('larklink-token-' + [guid]::NewGuid() + '.json')
Push-Location onchain
npx hardhat run scripts/deploy-df-token.js --network localhost
Pop-Location
if ($LASTEXITCODE -ne 0) { throw 'Local deployment failed' }
node onchain/scripts/serve-df-checkout.mjs $env:LARKLINK_TOKEN_CONFIG
```

Open localhost port 4330 in the browser with the wallet extension. Use the printed local account addresses with chain ID 31337. For an approved mobile rehearsal, serve behind the approved HTTPS ingress and open the checkout in the wallet's browser. Use Sepolia and dedicated test wallets only after the Founder approves the network, addresses, and gas budget. The checkout accepts injected EVM wallets and sends no transactions from the server.

Use sample scope and delivered manifest SHA-256 values. Exchange the payer's approval signature through the agreed private channel. The prototype reads state directly from the rehearsal chain, uses one local confirmation and three Sepolia confirmations for newly submitted transactions, and leaves test tokens pending when a signer is unavailable after work starts. It does not send Telegram messages or post receipts to the DF operator store. Use the order ID and recorded transaction hashes to inspect a pending or replaced transaction before retrying.

Verify a completed payout from the repository root and retain the resulting JSON in the rehearsal evidence store.

```powershell
node onchain/scripts/verify-df-payout.mjs <deployment.json> <order-id> <tx-hash> <evidence.json>
```

Provide the exact delivered manifest for a full payout and the agreed statement for a cancellation split. A full refund before start has no evidence-file argument. The verifier checks the configured chain, canonical receipt, order state, proposal hash and token transfers. Use `LARKLINK_TOKEN_RPC` to select the approved Sepolia RPC during a public rehearsal.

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
