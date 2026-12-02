# Larklink Feed Policy Check M1 Acceptance

**1 December 2026 · T7–T8 and three local API scenarios passed · VND 0 new spend.** Windows, Node.js v24.15.0, built-in SQLite. [M1 approval](../../product/2026-12-01_LARKLINK_M1_APPROVAL.md)

## T7–T8 · INT-01 and PLT-02

| Case | Outcome |
| --- | --- |
| T7 · Idempotency | Twelve concurrent POSTs and a subsequent request with reordered fields returned one run ID and `Location`. Changed payload returned `409 idempotency_conflict`. Key rotation for the same client preserved lookup. Another client had distinct scope. |
| T8 · New check and retry | New key during a run returned `409 run_in_progress`. After Ready, a new check got a separate ID. An approved retry got a new ID linked to the failed run. |
| T8 · Access | Missing or out-of-scope runs returned `404 not_found`. Revoked keys returned 401. Revoked request access blocked both GET and repeated POST. |
| PLT-02 · Interruption | Transaction failure returned 503 and permitted resubmission with the same key. Started work was finalized as `run_interrupted` after process termination. Queued work resumed once. An evidence write failure finalized as `evidence_write_failed` once the store could write again. |

**13/13** tests passed on the Git package, six M1 and seven M0 regression cases. [TAP log](acceptance-results.tap)

## Three local HTTP scenarios

Controlled JSON-RPC fixtures exercised POST/GET with the M0 reader and policy engine. Each record includes HTTP responses, run ID, and internal evidence.

| Case | POST → GET | Status and outcome |
| --- | --- | --- |
| T2 · Stale at 7,201 seconds | 202 → 200 | `completed / stale`, `max_age_exceeded`. Labeled observation retained. |
| T4 · RPC timeout | 202 → 200 | `system_error / unreadable`, `rpc_timeout`. Empty observation. |
| T3 · Wrong decimals | 202 → 200 | `completed / config_mismatch`, `decimals_mismatch`. Empty observation. |

[HTTP evidence](local-http-evidence.json)

A separate CLI run used public Ethereum RPC. POST returned 202 and GET 200 with `meets_policy`. Both feed calls used the same block and API and database evidence IDs matched. Client application acceptance was Not checked. [Live smoke log](cli-live-smoke.json)

## Rebuild and run locally

Run `archiveCommand`, verify the SHA-256, and extract to `source` with the manifest in its parent. The ZIP was reproduced with the original hash. Run `node --test products/larklink/m0/acceptance.test.mjs products/larklink/m1/acceptance.test.mjs` from `source`. [Build manifest](build-manifest.json)

In PowerShell in `source`, create a sample request and retain the token in a local variable. SQLite stores evidence and token hashes. Use an appropriately restricted directory for the database and companion files.

```powershell
$entry = 'products/larklink/m1/main.mjs'
$db = '../runs.sqlite'
$id = 'HS-M1-DEMO'
$key = node $entry $db key-add SAMPLE-LOCAL | ConvertFrom-Json
node $entry $db request-demo $id SAMPLE-LOCAL operator
node $entry $db ready $id 0 operator 'Approved internal feed check'
```

In another terminal in `source`, run `node products/larklink/m1/main.mjs ../runs.sqlite serve ../build-manifest.json 4311`. From the session with `$key`, submit and retrieve the check.

```powershell
$base = 'http://127.0.0.1:4311'
$headers = @{ Authorization = "Bearer $($key.token)" }
$postHeaders = $headers + @{ 'Idempotency-Key' = 'demo-1' }
$body = @{ requestId = $id; policyId = 'ETH-USD-M0-INTERNAL'; policyVersion = '1' } | ConvertTo-Json
$accepted = Invoke-WebRequest -Method Post -Uri "$base/v1/feed-checks" -Headers $postHeaders -ContentType 'application/json' -Body $body
$location = @($accepted.Headers.Location)[0]
Start-Sleep -Seconds 2
$result = Invoke-RestMethod -Uri ($base + $location) -Headers $headers
$result
```

While `running`, poll at least two seconds apart. Use `status <request-id>` and `evidence <run-id>` to inspect the store. For a new check or approved retry, retrieve the current revision and run `ready <request-id> <revision> <operator> <reason> [retry-of-run-id]`. Use the same entry point and SQLite database.
