# Larklink Feed Policy Check M2 Acceptance

**1 December 2026 · Internal acceptance completed · VND 0 new spend.** Windows local with Node.js v24.15.0, SQLite, and Python ReportLab. **17/17** passed, four M2 tests and 13 M0–M1 regressions. [M2 approval](../../product/2026-12-01_LARKLINK_M2_APPROVAL.md) · [TAP log](acceptance-results.tap)

## PLT-03 and CORE-03 · Ops and reports

Ops displayed requests, status, runs, exceptions, report versions, and sample reconciliation. Read-only keys could view status and runs. Operator keys could export, record reconciliation, and change status. HTTP permissions and Chrome PDF download were verified.

Sample `HS-M2-20261201-001` covered valid price, stale, RPC error, and configuration mismatch. AC-14 blocked delivery without approval. AC-15 delivered v1 with reviewer, recipient, UTC time, and reference. AC-16 reopened as v2 while preserving the exact v1 JSON and PDF bytes. All client application results were Not checked. The links below are original historical exports. [JSON v1](delivered-report.json) · [PDF v1](delivered-report.pdf)

## AC-22 · Replay original evidence

Using request and run ID, verify the package SHA-256 and replay the approved policy snapshot and source data at the original block and time. The sample reproduced **2,345.67890123 USD/ETH**, **3,600 seconds**, and `meets_policy`. Missing observation time was detected and a mismatched package was rejected.

Replay of the original M0 AC-18 with the matching M0 package reproduced **1,658.34313338 USD/ETH**, **1,668 seconds**, and `meets_policy`. Both replays used stored responses. [AC-22](AC-22-replay.json) · [Original four-run data](report-run-evidence.json) · [M0 replay](AC-22-M0-replay.json)

## INT-03 · Sample reconciliation

Order `DF-M2-SAMPLE-001` recorded one fee with reference **115 USDT** and sample receipt **VND 3,000,000**. Repetition preserved one run. New checks and retries had distinct IDs under the same fee. Duplicate obligations and receipts and mismatched amounts were blocked. [Sample ledger](INT-03-sample.json)

## CORE-05 · Retention, deletion, and restore

With a simulated clock, closing revoked request API access. On day 89 the record remained. At day 90 maintenance removed the technical request, runs, idempotency keys, and stored exports and wrote an independent deletion log. Restoration kept eligible records and reapplied prior deletions. Sample bank receipts survived technical deletion and restore. Backups expired 30 days after creation and were removed from the restore catalog. The rehearsal rejected a retention ledger from another store and logged early-deletion approval. [Rehearsal log](CORE-05-drill.json)

## Run the build

Run `archiveCommand`, verify the package SHA-256, and extract into `source` with the manifest in its parent. Use Node with `node:sqlite` and Python with ReportLab. Set `LARKLINK_M2_PYTHON` to override Python. The historical Windows build used Arial. `LARKLINK_M2_FONT` and `LARKLINK_M2_FONT_BOLD` can override the TrueType fonts to cover its original text. [Build manifest](build-manifest.json)

From `source`, follow the [M1 sample and API setup](../2026-12-01_LARKLINK_M1/README.md#rebuild-and-run-locally) with the M2 manifest. Start Ops separately with `node products/larklink/m2/main.mjs ../runs.sqlite serve 4322` and the same SQLite file. Load `LARKLINK_M2_OPERATOR_KEY` and `LARKLINK_M2_VIEWER_KEY` with distinct keys of at least 32 ASCII letters, digits, underscores, or hyphens. Open [local Ops](http://127.0.0.1:4322).

Replay a run with the ZIP matching that run's manifest.

```powershell
node products/larklink/m2/main.mjs ../runs.sqlite replay <request-id> <run-id> <build-zip>
```

### Retention operations

Use an access-controlled backup folder outside Git and a deletion ledger separate from the backed-up database. Verify OS permissions before storing actual records. Technical exports follow request retention. Record and handle downloaded or forwarded copies according to the agreed permissions. Financial records follow a separate schedule.

Use the same database and directory for the commands below. Stop processes holding the technical store before daily `maintain`. For early deletion, document authority, retention obligations, backup scope, and approval reference. `restore` writes a new file for operator review before use.

```powershell
$entry = 'products/larklink/m2/main.mjs'
$db = '../runs.sqlite'
$restricted = '../restricted-retention'
node $entry $db retention $restricted backup
node $entry $db retention $restricted maintain operator
node $entry $db retention $restricted log
node $entry $db retention $restricted restore <backup-id> ../restored.sqlite
```
