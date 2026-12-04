# Larklink Deployment Plan

The first offer is **acceptance testing of one Data Feed with the client's engineer**, with a feed-policy endpoint the client can call again (QĐ-05). The client selects one staging flow and approves the source, unit, and freshness policy. Its staging application calls Larklink with a request ID and policy ID and receives a result with a run ID and evidence. Both parties agree on the application's behavior for a usable price, stale data, an RPC error, and a configuration mismatch. Larklink delivers the results matrix, evidence, and outstanding items for the client's launch decision. Public feed reads are used in rehearsal.

## Implementation sequence

The [Feed Policy Check pilot closeout plan](DF_PILOT_CLOSEOUT_IMPLEMENTATION_PLAN.md) prioritizes token checkout, wallet approvals, notifications for both parties, and an escrow rehearsal on testnet. New VND milestone work is deferred. The existing commercial prerequisites govern real payments.

| Step | Owner | Work and completion evidence |
| --- | --- | --- |
| 1. Agree on the request, configuration, and source | Founder and implementer | Use the [specification](../../Functions/Larklink%20Feed%20Policy%20Check/CORE-01_CORE-02_DF-01_SPEC.md) to set the lifecycle, metadata source, and freshness policy. The Founder approves the repository and source path, commit, and runtime. The engineer restores a clean build from that commit, verifies the package hash against the build record, and records the command. See the verified demo source in the [product record](../../products/larklink/README.md). |
| 2. Complete the core and rehearse DF | Engineer and operator | Implement CORE-03–06, DF-02–04, PLT-01–04 (feed runtime, run records, generated reports, and policy evaluation), INT-01 (API intake and idempotency), and INT-03 (manual reconciliation). Check retention and deletion rights, save original data, agree on application behavior for each scenario, and reproduce a report. The local system is the source of truth and the Site is used for demonstration (QĐ-09). Verify the exact version intended for delivery. |
| Before publication and paid orders | Founder, Finance, and legal counsel as needed | Review the conditions below and retain decision references. Accept DF orders only on Founder authorization after steps 1 and 2 and the applicable prerequisites are complete. Record the opening date and decision under Pilot evaluation. |
| 3. Rehearse VAL and RES internally | Operator and business reviewer | Run the [two sample configurations](../../Functions/Larklink%20Feed%20Policy%20Check/FUNCTIONAL_DECOMPOSITION.md). Review units, freshness, and reports. VAL is a DF add-on. Offer either service only after a documented rehearsal and Founder approval. |
| 4. Rehearse CRE | Engineer | Save the CLI and workflow versions plus sanitized logs for the valid and failure scenarios. Accept CRE orders only after the evidence is recorded and the Founder approves. |
| 5. Decide after the pilot | Founder | Compare actual revenue, cost, report replay, and failure evidence against the thresholds below. Record whether to continue, revise the offer, or stop, with the reason. |

## Legal and commercial prerequisites

- **Before publication**, the Founder reviews the Larklink name in the target market, use of the Chainlink name and logo, independent service positioning, and the full sales page. Record review evidence and granted permissions. Use agent or partner designations only with written permission. [Chainlink brand guidelines](https://chain.link/brand-assets)
- **Before receiving payment**, identify the entity that signs and invoices. Vietnamese Finance checks applicable registration, invoicing, tax, export-service documentation, and payment requirements for the entity, market, and transaction date. A client request to pay in USDT or LINK requires a separate determination of payment and recording treatment before offering those terms. Until then, pilot fees are collected by **VND bank transfer** (QĐ-06). Keep review results and supporting document templates in restricted storage. [Vietnamese electronic invoice and records guidance](https://xaydungchinhsach.chinhphu.vn/toan-van-nghi-dinh-so-254-2026-nd-cp-ve-hoa-don-dien-tu-chung-tu-dien-tu-119260713164251972.htm)
- **Before signing**, both parties agree on the feed, staging flow, access, schedule, fees and tax, acceptance criteria, handling of unchecked scenarios, payment, cancellation, confidentiality, feed policy, API keys, CORE-05 retention, operator, endpoint and key access periods, three-business-day response SLA (QĐ-09), and liability limits. The Founder approves the contract template and CORE-03 scope statement. The operator retains the version agreed by both parties.

> Larklink records the behavior of [application version] with [feed and network] in [environment and UTC window]. Conclusions apply to scenarios with attached evidence. Mark scenarios without sufficient evidence as Not checked. The client decides whether to release and is responsible for operational use of the data. The agreement [reference] defines each party's responsibilities.

## Pilot pricing and revenue

The Founder decided on 27 November 2026 to quote the pilot reference prices in **USDT** (QĐ-10). Keep **DF at approximately 115 USDT** (about VND 3,000,000) to test demand. Convert into VND using the exchange rate at document issuance. Under QĐ-07, the **USD 300 minimum** for DF applies to international quotes and post-pilot work. The pilot DF fee remains 115 USDT. Integration work has a **USD 3,000 minimum** at all times.

| Offer | Priced scope | Proposed pilot fee |
| --- | --- | ---: |
| DF | One feed, one staging flow, one session with the engineer, four scenarios, a report, and a feed-policy endpoint | **115 USDT** (about VND 3,000,000) |
| VAL | One self-reported ETH balance, one current observation, and a valuation appendix to DF | 20 USDT (about VND 500,000) |
| RES | One check of one reserve feed against an approved threshold | 40 USDT (about VND 1,000,000) |
| CRE | One sample workflow, one source, and two CLI simulation scenarios | 75 USDT (about VND 2,000,000) |

## Pilot budget

| Item | Cap |
| --- | ---: |
| Completion and testing for the first client scope | VND 6,000,000 |
| Infrastructure and RPC in the first month | VND 500,000 |
| Revisions based on pilot feedback | VND 1,500,000 |
| Contingency | VND 2,000,000 |
| **Total** | **VND 10,000,000** |

The budget assumes the Founder handles Product and business analysis. Use verified public read sources or approved infrastructure within budget. Quote separately and obtain a Founder decision before accepting work requiring paid data, production CRE deployment, or third-party assessment. Pilot revenue is based on client fees.

## Pilot evaluation

The operator records the following **six measures** approved under QĐ-05. They cover the three signals of a complete transaction, reproducibility, error handling, and capital. The **30-day window** begins when the Founder authorizes taking orders and applies to completion of the core and order signing. The M0–M2 evidence records core work completed before opening. Follow the client's schedule for API integration and acceptance. An order signed during the window remains in the pilot if integration finishes later.

**Actual order opening date** · Awaiting Founder authorization. Record the date, time zone, 30-day deadline, and decision reference when orders open. See the [build timeline](../../Functions/Larklink%20Feed%20Policy%20Check/BUILD_PLAN_FEED_POLICY_CHECK.md).

| # | Measure | Proposed continuation threshold | Evidence |
| --- | --- | --- | --- |
| 1 | Client uses the result in its own flow | The client system calls the API in staging and uses at least one result in its actual flow | Sanitized client staging log or screenshot with run ID |
| 2 | Reuse | The same connection submits a new check for the same request after it is Ready. Repeating the same operation preserves the accepted result | Distinct run IDs for two checks, the same ID for a retry with the same key and payload, and one fee obligation per order |
| 3 | Demand and revenue | At least one independent paying client. Receive at least the equivalent of **115 USDT** (about VND 3,000,000) by **VND bank transfer** and reconcile from request to payment at the documented exchange rate | Service order, receipt, and INT-03 ledger in access-controlled storage |
| 4 | Reproducibility | A reviewer reconstructs at least one report **generated from run records** using the request ID | Same build, inputs, block, observation time, and policy produce the same value and conclusion |
| 5 | Error handling | Separate stale, RPC error, and configuration mismatch cases go through the API with execution evidence | Sanitized staging or approved environment logs or screenshots, application version, and observed behavior. Record whether the failure was controlled or observed. Expectations and manually entered mock results alone are insufficient. |
| 6 | Capital | Actual expenditure stays within VND 10,000,000 | Spending ledger and separately logged Founder time |

If all six pass, the Founder considers repeating DF and offering it more broadly. If no paying client signs by the end of the window, review pricing, scope, and feedback before investing further. If measures 1 and 2 are missing, complete the client integration before accepting another order. Address and retest any evidence gaps. If projected cost exceeds the cap, stop new spend pending a Founder decision. Revenue measures willingness to pay. Break-even depends on actual costs.

## Post-pilot direction

After reviewing the six measures, the Founder chooses what to expand. The [growth direction](GROWTH_DIRECTION.md) covers international USD/USDT pricing for DF and integrations, monitoring retainers, and recognition channels such as CRE competitions and case studies after real integrations. Budget zero Chainlink reward, grant, and commission revenue. Collect USDT or LINK only after the accounting determination described above.
