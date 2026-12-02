# Local End-to-End DF Pilot Acceptance

**1 December 2026 · Windows local · Sample data · 22/22 passed · VND 0 new spend.** One DF E2E test and 21 M0–M3 regression cases. The Founder approved direct outreach materials, a 115 USDT reference fee, and VND bank transfer. [Decision](../../product/2026-12-01_LARKLINK_DF_E2E_APPROVAL.md)

| Step | Verified outcome |
| --- | --- |
| CORE-01 and CORE-02 · Intake and readiness | Chrome loaded a sample request and recorded the signed order reference and staging window. Read-only access could not create requests. Missing policy, duplicate ID, and missing signed order were rejected. |
| INT-01 and PLT-02 · Key issuance and API | Request-scoped keys respected the staging window. Older client-scoped keys and early access were blocked. Repetition returned the same ID. Four new checks returned four IDs. |
| AC-23 and PLT-03 · Observations, report, appendix | The sample backend used a valid price and routed stale, timeout, and wrong decimals to review. The matrix rejected a mismatched run type. Approval blocked an incomplete draft. Chrome downloaded AC-23, PDF export worked, and the delivered appendix stayed byte-identical after revision. |
| AC-22 · Replay | Rebuilt the SHA-256 verified package and replayed evidence. The sample produced 2,345.67890123 USD/ETH, age 3,600 seconds, and Meets policy. |
| INT-03 · Separate reconciliation | One fee linked the report and four runs. Simulated transfers of VND 1,000,000 and 2,000,000 matched VND 3,000,000. Repeated receipt preserved the total. A reused reference with different data was rejected. |
| CORE-05 · Close, delete, restore | Revoked key returned 401. Technical request, report, and appendix were deleted at simulated day 90. Restore reapplied deletions. The separate ledger retained reconciliation. |

[E2E evidence](e2e-evidence.json) · [Historical Ops screenshot](operations.png) · [TAP log](acceptance-results.tap) · [Build manifest](build-manifest.json) · [Local rehearsal](../../../products/larklink/pilot/README.md)

Client application acceptance requires staging access, approved policy, and AC-23. Order opening and Finance treatment follow separate operational decisions.
