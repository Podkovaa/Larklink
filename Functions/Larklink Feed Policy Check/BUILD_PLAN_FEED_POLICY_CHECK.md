# Larklink Feed Policy Check Build Plan

**Draft 0.2 · 30 November 2026 · QĐ-11, QĐ-05, and GR-08 · Founder approval required before M0**

## 1. Scope and deliverables

Larklink checks a feed against a client-approved policy version. The DF pilot covers ETH/USD on Ethereum Mainnet, one staging flow, four scenarios with the client's engineer, an evidence-backed report, and an endpoint the client can call again. A shared core serves the L1 pilot API and two post-pilot L2 CLI modes. [API, PLT-04, and PLT-02 specification](INT-01_PLT-04_SPEC.md)

| Surface | Deliverable | Milestone |
| --- | --- | --- |
| Feed policy API | Create and retrieve results with request ID, policy version, run ID, and evidence ID. | M0–M3, L1 |
| CLI health check, O01 | Check a feed list and export results by feed. | M4, L2 |
| CLI integration check, O02 | Validate supplied freshness, decimals, price bounds, and sequencer uptime where applicable. M4 defines the input scope. | M4, L2 |

## 2. Development timeline

One lead engineer is assumed, with an operator for review and rehearsal. Workdays start on day 1 after Founder approval of the specification, scope, source, and intended runtime. Approval, environment provisioning, and client scheduling delays are outside the estimate. Advance each milestone when its evidence passes.

| Milestone | Estimated workdays | Work | Exit evidence |
| --- | --- | --- | --- |
| Before M0 | Before day 1 | Founder approves INT-01, PLT-04, PLT-02, scope, source, and runtime. Record baseline SHA-256, expected technical store, and owner. | Approval and restorable source reference. |
| M0 · Runtime and configuration | Days 1–2 | Rebuild PLT-01 from baseline. Create DF-01 registry, RPC adapter, and fixtures. Verify chain and proxy, read decimals and round at the same block. | Fixture logs, source manifest, and block selection evidence. |
| M0 · Policy and evidence | Days 3–5 | Implement PLT-04, timestamp rules, and error classification. Save raw observation or sanitized error, block, policy snapshot, and build version. Run AC-18. | T1–T6 pass, with a live read and build details for the intended runtime. |
| M1 · Run store and API | Days 6–8 | Store request and run lifecycle, transactional idempotency, and queued work. Add POST and GET, client access, and structured results. | Accept and retrieve through the local API. Repetition returns the same run ID, a new check returns a distinct ID. |
| M1 · Errors and recovery | Days 9–10 | Test concurrency, retries, storage and runtime interruption, out-of-scope access, and three errors through the API. | T7–T8 pass. Observe stale, RPC failure, and configuration mismatch through the local API. |
| M2 · Reports and Ops | Days 11–13 | Generate JSON and PDF by request ID, display runs and exceptions, approve and retain delivered versions. | Reviewer replays the report with original data under AC-22. Mark missing application evidence Not checked. |
| M2 · Reconciliation and data | Days 14–15 | Build INT-03 ledger, rehearse one fee per order and CORE-05 retention, deletion, and restoration. Rehearse four-scenario delivery. | Link order → request → run → sample receipt. Verify permissions, retention, and deletion and identify rehearsal data. |
| M3 · Handoff preparation | Days 16–17 | Prepare API guide, staging configuration, key issuance and revocation, and four-scenario matrix. | Approved environment defaults and connection conditions, operator, endpoint and key dates for client confirmation. |
| M3 · Contract, integration, acceptance | After orders open, on client schedule | Sign, approve actual policy, connect staging, and run four scenarios. Allow two technical workdays when inputs are complete. | Signed order, AC-23 evidence, a new check on the same connection, delivered report, and receipt when available. |
| M4 · CLI L2 | After pilot, estimated 5–7 workdays if approved | Allow 1–2 days for adapters/configuration, 2–3 for O01/O02, and two for tests, guidance, and release preparation. | Stable core after a real order, data separation and security review, and Founder approval for open-source release. |

**QĐ-05 commercial milestone.** Day 0 is when the Founder authorizes taking orders under the [deployment plan](../../products/DEPLOYMENT_PLAN.md). Record the date and decision there. The 30-day window applies to core completion and signing the first order. Use M0–M2 evidence for work completed before Day 0. M3 integration and acceptance follow the client's schedule. An order signed in the window stays in the pilot if integration finishes later. Record actual VND bank receipts as they arrive.

## 3. Feature breakdown

| ID | Feature | Milestone | Scope |
| --- | --- | --- | --- |
| PLT-01 | Feed read runtime | M0 · Rebuild | [Baseline](../../products/larklink/baseline/larklink-local.mjs), SHA-256 `b75269ed…0550d`. Add block-pinned reads and observation/error records. |
| DF-01 | Registry and policy | M0 · Rebuild | ETH-USD-ETHEREUM v0.2, chain 1, eight decimals, one feed, and a verified RPC. Compute threshold from the approved snapshot. |
| PLT-04 | Policy engine | M0 · Build | Source, data, freshness, and CORE-02 status rules. |
| PLT-02 | Run store and idempotency | M1 · Build | One run per accepted operation. New checks and approved retries may create new IDs in the same request. |
| INT-01 | Intake and results API | M1 · Build | POST and GET with client keys and request-scoped access. Verify three failure scenarios. |
| PLT-03 | Evidence and generated reports | M0 collect, M2 export | Capture original data. Generate JSON and PDF by request, replay, and retain versions. |
| PLT-03 | Ops workspace | M2 · Build | Internal request, run, exception, and report export views. This specification supports work from a clean checkout. |
| CORE-03 | Review and delivery | M2 · Build | Conclusion scope, evidence, reviewer, recipient, and revision history. |
| INT-03 | Manual fee reconciliation | M2 · Build | One fee per DF order. Reference price about 115 USDT. Record actual VND bank transfer and receipt. |
| CORE-05 | Retention, deletion, restoration | M2 · Build | Keep technical records and exports for 90 days after closure, cancellation, or rejection. Backups age out in the next 30 days. Reapply deletions on restore. Contract and finance records have separate schedules. |
| INT-02 | Feed catalog | M0 minimal, M4 expansion | One verified feed for pilot. Expand the list in M4. |
| O04 | Alert engine | Queued | Pilot runs on client request. |
| Deviation monitor | Independent source comparison | Post-pilot | Separate estimate and decision. |
| O03 | Dependency scanner | Queued | Outside DF acceptance scope. |
| L3 hosted API and H2/L4 retainer | Managed operations | Post-pilot | Six measures and Founder approval before L3. H2/L4 require separate scope, budget, and SLA. |
| CCIP C01/C03 | Community contribution | After core completion | Separate from M4 and limited to a few sessions under R-11. Founder approves scope and timing. |
| Stablecoin S01–S04 | Reconciliation | Queued | Consider only under R-10-B1. Record R-02 status and secure Founder approval for commercial conditions. |

## 4. Operating boundaries and expansion

Pilot scope is one feed, one staging flow, on-demand API calls, and internal Ops. Multi-client and multi-feed dashboards, portals, always-on alerts, a CCIP tracker, stablecoin matching, on-chain writes, wallet key custody, asset transfers, and paid sources require separate decisions. Keep client and technical storage within the [security boundary](../../governance/SECURITY_BOUNDARY.md). Collect VND bank transfers under QĐ-06. R-02 governs USDT/LINK terms.

L2 CLI, L3 hosting, H2/L4, CCIP, and Stablecoin follow their own conditions in the table. M4 estimates require approval. Record new ideas in R-10 or R-11 for the Founder. Track milestone costs, including connectivity, within VND 10,000,000.

## 5. Tests and evidence

Fixture `ETH-USD-TEST-7200` uses `observedAt = 2026-11-27T03:30:00Z`, `answer = 234567890123`, `decimals = 8`, and a 7,200-second limit. Client cases use the approved policy snapshot threshold.

| Case | Input or action | Required result |
| --- | --- | --- |
| T1 · Valid | Ages 3,600 and 7,200 seconds, lowercase correct proxy, same 601-second observation under 600- and 900-second policies. | 3,600 and 7,200 pass at 2,345.67890123 USD/ETH. The 601-second sample fails at 600 and passes at 900. Missing policy blocks Ready. |
| T2 · Stale | Age 7,201 seconds. | Completed and Stale. Keep the labeled result. |
| T3 · Configuration mismatch | Test wrong chain, syntactically valid wrong proxy, and wrong decimals separately. | Completed and Configuration mismatch with the affected field. |
| T4 · Source failure | RPC times out or returns an error. | System error and Unreadable. Sanitized failure evidence and no substitute price. |
| T5 · Invalid data | Independently test zero and negative answers, zero and future timestamps, and a missing feed field. | Completed and Invalid data. Exclude from valid price output. |
| T6 · Missing input and interruption | Separately omit proxy, omit runtime `observedAt`, and stop the process before finalization. | Missing proxy blocks Ready. Missing clock or interruption produces System error with empty outcome, reason, and recovery evidence. |
| T7 · Repetition | Same client, key, and payload sequentially and concurrently. Then change the payload with the same key. | Same run ID for repetitions. Different payload conflicts. One run only. |
| T8 · New checks, retry, access | Try a new key during an active run, after Ready, for an approved failed-run retry, and GET using an out-of-scope key. | Block concurrent runs. New check receives a distinct ID. Retry links its new ID to the failed run. Withhold out-of-scope data. |

M0 runs T1–T6 and AC-18. M1 runs T7–T8 and T2/T4/T3 through the API. M2 replays original evidence under AC-22 and reconciles one fee per order. M3 saves observed application behavior per AC-23 scenario. Record evidence under [artifact lineage](../../governance/ARTIFACT_LINEAGE.md). Correct status and evidence remain required for stale data and RPC failures even when price or block is unavailable.

## 6. Six measures and when to record them

| Measure | Evidence |
| --- | --- |
| 1 · Client use | M3 sanitized staging log or screenshot showing use, application version, and run ID. |
| 2 · Reuse | M1 establishes idempotency. M3 shows a new run on the same connection and the same ID for the repeated operation. |
| 3 · Client payment | M2 rehearses the ledger. Passes with a paid order at the plan threshold, VND bank receipt, and INT-03 reconciliation. |
| 4 · Replay | M2 reviewer reproduces a report using request ID, build, input, block, time, and policy. |
| 5 · Three failure cases | M1 verifies the local contract. Passes with execution of all three through the staging or approved API and application version and observed behavior. |
| 6 · Capital | Track cost per milestone and confirm the VND 10,000,000 cap. |

[Deployment plan](../../products/DEPLOYMENT_PLAN.md) · [INT-01, PLT-04, and PLT-02](INT-01_PLT-04_SPEC.md) · [CORE-01, CORE-02, and DF-01](CORE-01_CORE-02_DF-01_SPEC.md) · [Functional decomposition](FUNCTIONAL_DECOMPOSITION.md) · [QĐ-11](../../products/GROWTH_DIRECTION.md) · [R-10](../../products/research/R-10_NGACH_SAN_PHAM.md) · [R-11](../../products/research/R-11_KIEM_CHUNG_TRUONG_SAN_PHAM.md)
