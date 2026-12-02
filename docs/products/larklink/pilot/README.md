# Run the DF Service Locally

The workflow covers intake, signed order and staging window, scoped key issuance, API checks, four AC-23 scenarios, report approval and delivery, VND reconciliation, closeout, and retention. The sample uses ETH/USD on Ethereum Mainnet. [Founder decision](../../../artifacts/product/2026-12-01_LARKLINK_DF_E2E_APPROVAL.md)

## Run the full rehearsal

From the repository or extracted build root, run:

```powershell
node --test products/larklink/pilot/e2e.test.mjs
```

Use Node.js with `node:sqlite` and Python with ReportLab. Set `LARKLINK_M2_PYTHON` to override the interpreter. To exercise the UI, set `LARKLINK_M2_PLAYWRIGHT` to Playwright's `index.mjs` and `LARKLINK_M2_CHROME` to a Chrome or Chromium executable. The test creates a technical database, separate finance ledger, and sample staging flow in a temporary directory. Controlled RPC responses reproduce all four cases.

## Open Ops and the local API

Use one SQLite file in both processes. Prepare separate operator and read-only keys as described in the [M2 runbook](../../../artifacts/qa/2026-12-01_LARKLINK_M2/README.md#run-the-build). Run the commands in separate terminals from the build root.

```powershell
node products/larklink/m1/main.mjs ../runs.sqlite serve ../build-manifest.json 4311
node products/larklink/m2/main.mjs ../runs.sqlite serve 4322
```

Open [Ops](http://127.0.0.1:4322). Use **New DF request** to load the [sample profile](staging-local.sample.json) or a copy of the [staging template](../m3/staging-request.example.json) completed in restricted storage. Select **Sample data** for rehearsals. Enter the order ID, signed order and connection references, and UTC opening and closing times as `yyyy-MM-ddTHH:mm:ss.fffZ`. Confirm the order, then mark the request Ready.

Use `key-add-staging` to issue a key that expires inside the request window. Follow the [key procedures](../m3/STAGING_HANDOFF.md#issue-rotate-and-revoke-keys) and the [INT-01 guide](../m3/API_GUIDE.md). Return the request to Ready after a finalized check to run a new case. For an approved retry, give the operator the failed run ID when setting Ready and send the same ID from the backend.

In the **AC-23 matrix**, choose **Passed**, **Needs action**, or **Not checked**. Passed and Needs action rows link the correct run with observed behavior, sanitized evidence, and a confirmer. Not checked rows need a reason or next step. Record the narrative in English. Complete all four rows, create or refresh the draft, approve it, then record delivery. Export the correct PDF, JSON, and AC-23 appendix versions. A revision retains the original delivered version.

## Separate receipts ledger

Store the ledger outside Git with OS permissions limited to authorized Finance users. Keep it separate from technical SQLite and its backups. The API and Ops use the technical store. The older M2 reconciliation sample is rehearsal data.

```powershell
$ledger = 'C:/path-to-restricted-finance/receipts.sqlite'
$technical = '../runs.sqlite'
$request = 'HS-DF-E2E-SAMPLE'
$order = 'DF-E2E-SAMPLE'
$entry = 'products/larklink/pilot/main.mjs'
node $entry $ledger open $technical $request 'C:/path-to-restricted-finance/fee.json'
node $entry $ledger link-report $technical $request 1
node $entry $ledger receive $order 'C:/path-to-restricted-finance/receipt.json'
node $entry $ledger show $order
```

`fee.json` uses `baseVnd`, `taxVnd`, `quoteRef`, `invoiceRef`, and `actor`. `invoiceRef` identifies the invoice or invoicing record for the milestone confirmed by Finance. `receipt.json` uses `bankRef`, `creditedVnd`, `creditedAt` (ISO UTC with milliseconds), and `actor`. Record the actual VND credited from the bank receipt. The ledger tracks pending, partial, matched, or overpaid. Submitting the same receipt preserves the total. Link the delivered report version.

Revoke keys and close the request after delivery under the agreement. Maintain, back up, and restore technical data under [CORE-05](../../../artifacts/qa/2026-12-01_LARKLINK_M2/README.md#retention-operations). Finance confirms the separate finance retention schedule.

## Before a real service order

The Founder authorizes opening orders. Confirm the contracting entities, VND quote, invoicing terms, policy version, private HTTPS connection, and access window. Rerun AC-23 on the client's staging flow and retain evidence from that flow.
