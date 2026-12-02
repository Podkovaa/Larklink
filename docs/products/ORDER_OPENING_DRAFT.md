# Order Opening Decision — Draft for Founder Authorization

**Status** · Draft. Nothing here is decided. The [deployment plan](DEPLOYMENT_PLAN.md) records the actual opening decision in the line **“Actual order opening date”** when the Founder signs off. This draft lists the conditions the Founder needs to approve so the decision can be recorded in one pass.

Reference decisions: QĐ‑05 (commercial milestone), QĐ‑06 (VND bank transfer), [build plan timeline](../Functions/Larklink%20Feed%20Policy%20Check/BUILD_PLAN_FEED_POLICY_CHECK.md).

## Decision fields (Founder fills and approves)

| Field | Value | Notes |
| --- | --- | --- |
| Order opening date and time | Awaiting decision | Record in UTC and the local equivalent |
| Time zone for the record | | Time zone must be unambiguous |
| 30‑day deadline (QĐ‑05) | Derived | Opening date plus 30 days for core completion and the first signed order |
| Decision reference | | An approval ID or written authorization reference |

## Operational conditions to approve

| # | Condition | Proposed default | Source |
| --- | --- | --- | --- |
| C1 | Responsible operator for the pilot | The assigned operator reviews and delivers requests | [Founder authority](../governance/FOUNDER_AUTHORITY.md) |
| C2 | Legal entity that signs DF orders | | Confirm before the first signed order |
| C3 | Document and voucher process | Fee reconciliation from order → request → run → receipt via INT‑03; one fee per order at **115 USDT** reference | Build plan, INT‑03 |
| C4 | VND reconciliation procedure | VND by bank transfer under QĐ‑06; VND amount recorded per order from the documented exchange rate | DEPLOYMENT_PLAN.md, measure 3 |
| C5 | Budget ceiling | VND 10,000,000 including connectivity; a separate decision is required before paid data, production CRE, or assessment | Build plan operating boundaries |
| C6 | Data use scope | One feed (ETH/USD, Ethereum Mainnet), one staging flow, sample or anonymized data in Git | [Security boundary](../governance/SECURITY_BOUNDARY.md) |

## Evidence references before the opening decision

The Founder approves the opening date after reviewing this evidence. Fill the references as they become available; leave them blank until verified.

| # | Evidence | Reference | Status |
| --- | --- | --- | --- |
| E1 | Verified handoff build (commit SHA + image digest) | | Pending rehearsal |
| E2 | Round 1 rehearsal on the handoff image (normal case, idempotency, report export, keys, restore test) | | Pending rehearsal |
| E3 | Round 2 rehearsal in the isolated environment (four AC-23 scenarios via the sample adapter) | | Pending rehearsal |
| E4 | Approved reverse-proxy/HTTPS check results | | Pending host confirmation |

Evidence locations come from the [rehearsal checklist](larklink/m3/HANDOFF_REHEARSAL.md) evidence pack (`artifacts/qa/<date>_LARKLINK_HANDOFF_REHEARSAL/`).

## Sign-off

When the Founder authorizes, record in [DEPLOYMENT_PLAN.md](DEPLOYMENT_PLAN.md) under **“Actual order opening date”**: the date, time zone, 30‑day deadline, decision reference, and who approved each condition above.

**Blocked item** · The deployment plan currently states the order opening date is **awaiting Founder authorization**. This draft does not change that status.
