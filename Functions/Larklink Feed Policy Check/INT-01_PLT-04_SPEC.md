# Feed Check API and Policy Engine Specification

**Draft 0.1 · 30 November 2026 · GR-08 · INT-01, PLT-04, PLT-02 · Founder approval required before M0**

The DF pilot checks one ETH/USD feed on Ethereum Mainnet for one staging flow. The client requests a check against an approved policy version, reads the outcome via API, and uses the run ID to trace evidence. DF includes four acceptance scenarios with the client's engineer. [CORE-01, CORE-02, and DF-01](CORE-01_CORE-02_DF-01_SPEC.md)

## 1. INT-01 · API v1 contract

| Call | Input | Result |
| --- | --- | --- |
| `POST /v1/feed-checks` | `Authorization: Bearer <key>`, `Idempotency-Key` of 1–128 ASCII letters, digits, dots, hyphens, or underscores, and JSON fields `requestId`, `policyId`, and `policyVersion`. Include `retryOfRunId` for an operator-approved failed-run retry. | `202 Accepted` after durable storage, with `Location: /v1/feed-checks/{runId}` and the run record. |
| `GET /v1/feed-checks/{runId}` | API key with access to the request. | `200 OK` with current run status. |

All IDs and versions in JSON are strings from the agreed request. Accept only listed fields. The approved policy supplies the chain, proxy, unit, decimals, RPC, and threshold. Before a new client run, the operator creates the request, confirms purpose, environment, and recipient, and marks it Ready under CORE-01.

```json
{
  "requestId": "HS-2026-0042",
  "policyId": "ETH-USD-ETHEREUM",
  "policyVersion": "0.2",
  "runId": "LC-2026-0087",
  "retryOfRunId": null,
  "runStatus": "completed",
  "observationResult": "meets_policy",
  "reasonCode": null,
  "observation": {
    "chainId": 1,
    "proxy": "0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419",
    "unit": "USD/ETH",
    "answer": "234567890123",
    "decimals": 8,
    "price": "2345.67890123",
    "updatedAt": "2026-11-27T02:30:00Z",
    "observedAt": "2026-11-27T03:30:00Z",
    "ageSec": 3600,
    "maxAgeSec": 7200
  },
  "evidenceId": "EV-2026-0087"
}
```

The example uses a fixture. While `running`, the outcome, observation, and evidence ID are `null`. At completion, `observation` is present for `meets_policy` and `stale`. A client application proceeds with the price only on `meets_policy`. Use the access-controlled `evidenceId` to cross-reference the operator's evidence and report. The response excludes raw RPC data and internal URLs. Both raw and scaled price values are decimal strings.

| HTTP | `error.code` | Application handling |
| --- | --- | --- |
| 400 | `invalid_input` | Fix the request body or idempotency key. |
| 401 | `invalid_credentials` | Check the key with the agreed contact. |
| 404 | `not_found` | Same response for missing and out-of-scope requests or runs. |
| 409 | `idempotency_conflict`, `run_in_progress`, `request_not_ready`, `policy_not_approved`, `retry_not_allowed` | Apply handling by code. For `run_in_progress`, wait for the current run and verify Ready before resubmitting. |
| 503 | `service_unavailable` | If acceptance is uncertain, resend the same key and payload. |

An RPC error after acceptance is a run outcome returned by GET with HTTP 200. Poll the URL in `Location` at least two seconds apart and stop at a terminal status or the agreed staging timeout.

## 2. PLT-02 · Idempotency, new checks, and recovery

| Situation | Required result |
| --- | --- |
| Same client, key, and payload | One run. A repeated POST returns the same `runId` and `Location` even after finalization. GET shows current status. |
| Same client and key with a different payload | HTTP 409 `idempotency_conflict`. Retain the original run. |
| New key with Ready request and approved policy | A new check under the same request, with its own run ID and observation time. |
| New key while the request has an active run | HTTP 409 `run_in_progress`. Keep one active run. |
| New key with valid `retryOfRunId` | The operator has recorded a reason, approved the retry, and returned the request to Ready. Create a new run linked to the failed run within the same request. |

- The idempotency scope is authenticated client ID, v1 POST, and idempotency key. Rotating an API key for the same client preserves scope. Canonicalize validated fields, preserving string values and ignoring JSON field order.
- Verify access and revocation before key lookup. For authorized requests, look up accepted keys before reevaluating Ready or the current policy version. Repetition still resolves after the request enters review.
- In one transaction, save key binding, run, policy snapshot, Processing transition, and queued work. Enforce unique keys and one active run per request under concurrency. Failure before acceptance leaves the key unbound. Retain accepted keys until CORE-05 deletion.
- Finalize status and evidence together. On recovery, resume saved work that had yet to start. Finalize interrupted work as System error with an empty observation result, log recovery evidence, and route it to review. An operator approves any retry under a new run ID. Preserve finalized runs.
- INT-03 records one fee due per DF order. Repetition, new checks, and retries within that order do not create a fee. The ledger records order ID, request ID, related runs, reference price, VND amount, and receipt reference. Verify in M2.

## 3. PLT-04 · Inputs, evaluation order, and outcomes

The engine takes the approved policy snapshot, raw observation or classified read error, and a runtime UTC observation time. The same inputs reproduce the same result. The runtime owns RPC reads, clock, evidence storage, and lifecycle.

1. Validate DF-01 configuration, metadata source, heartbeat, grace period, business limit, approver, and version before running. Store `maxAgeSec = min(heartbeatSec + graceSec, businessMaxSec)` in the snapshot. Missing configuration or approval blocks Ready. Fixture `ETH-USD-TEST-7200` uses 7,200 seconds.
2. Compare chain ID and the valid proxy address by hex value. A confirmed source mismatch gives `config_mismatch`. If RPC prevents obtaining required data, use `unreadable`.
3. Verify decimals after a successful read. Missing required feed fields, a nonpositive answer, a zero `updatedAt`, or `updatedAt` after `observedAt` produces `invalid_data`. Preserve the exact raw integer and scale it to a string without floating-point rounding.
4. Record `observedAt` after receiving the data. Use integer Unix seconds for both times and retain UTC timestamps. Age `observedAt - updatedAt` above the limit is `stale`. At or below the limit it is `meets_policy`.

| `runStatus` | `observationResult` | Example `reasonCode` |
| --- | --- | --- |
| `running` | `null` | `null` |
| `completed` | `meets_policy` | `null` |
| `completed` | `stale` | `max_age_exceeded` |
| `completed` | `config_mismatch` | `chain_mismatch`, `proxy_mismatch`, `decimals_mismatch` |
| `completed` | `invalid_data` | `missing_feed_field`, `non_positive_answer`, `invalid_updated_at` |
| `system_error` | `unreadable` | `rpc_timeout`, `rpc_error`, `block_changed` |
| `system_error` | `null` | `run_interrupted`, `observation_clock_unavailable`, `evidence_write_failed` |

If several problems apply, use the first in evaluation order. Connection, HTTP, and JSON-RPC failures are read errors. A successful RPC response with missing or undecodable feed data is invalid data. Retain available evidence fields. An RPC timeout provides no substitute price. Store the feed outcome and staging application outcome separately. Mark application scenarios with missing execution or evidence **Not checked**.

## 4. Traceable reads, recovery, and staging handoff

- **M0** verifies the chain, obtains block number and hash, and calls `decimals()` and `latestRoundData()` at the same block. Prefer the block hash when supported. For number-based reads, verify the hash before and after and record a source error if it changes. Retain traceable raw evidence, policy snapshot, attempts, timestamps, build manifest, and evidence ID and hash. Leave unavailable fields empty with reasons.
- **M2** replays M0 records at the original `observedAt` and generates a versioned report by request ID. Record evidence storage failures after recovery. Exclude runs without evidence from successful replay measures.
- **M3 connection proposal.** The staging backend calls an approved private HTTPS route to a runtime operated by Larklink. Keep the primary store local and use the Site for demos. The operator issues and revokes client keys through a secret channel. Store them in the staging backend. Keep Ops internal.
- Before signing, agree on runtime, operator, connection, endpoint and key periods, rotation and revocation, staging timeouts, and SLA support contact. Use engineer-controlled configurations for failure scenarios. Record controlled or observed failures, app version, observed behavior, and confirmer in the matrix.

## 5. Acceptance criteria

| Milestone | Minimum verification |
| --- | --- |
| M0 | T1–T6 in the [build plan](BUILD_PLAN_FEED_POLICY_CHECK.md#5-tests-and-evidence), corresponding to AC-06–12, AC-21, and AC-24. One live AC-18 read in the intended environment and build manifest. |
| M1 | T7–T8, request-scoped access, recovery of accepted work, and stale, RPC, and configuration cases through the API. |
| M2 | AC-22 replay, AC-14–16 review and versioned delivery, one fee per order, and CORE-05 access and retention. |
| M3 | All four AC-23 staging scenarios, a new check on the same connection, correct replay semantics, and receipt evidence when available. |

The Founder approves technical scope, source, and intended runtime before M0. Agree on the client policy version, staging connection, and endpoint period before signing. The [build plan](BUILD_PLAN_FEED_POLICY_CHECK.md) records sequencing and client scheduling dependencies.
