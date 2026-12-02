# Larklink Functional Decomposition

**Version 0.3 · 27 November 2026 · Pilot v2 scope (QĐ-05)**

Clients select a Chainlink integration service, submit a request, and receive results. The operator confirms scope, runs or coordinates work, reviews results, and records delivery. The function IDs below tie the backlog, specifications, and acceptance evidence together.

Under the **VND 10,000,000** cap, pilot v2 uses one request lifecycle for all four services. Data Feed acceptance is the first paid offer. It delivers a **feed-policy endpoint the client can call again** (INT-01, PLT-04). VAL and RES share the feed runtime. CRE uses the same request and delivery workflow, with engineers running CLI simulations for suitable requests.

## Scope and prototype status

| Area | Prototype | Pilot work |
| --- | --- | --- |
| Workspace | Four services, data entry, JSON downloads, and browser-local history with state changes. | One durable request linking results and delivery evidence. |
| Chainlink reads | Windows prototype verified ETH/USD and WBTC Proof of Reserve on Ethereum. Prior Site testing returned RPC errors. | Local is authoritative and the Site is a demo (QĐ-09). Verify end-to-end reads and surface source errors. |
| CRE | Create and download engineer input records. | Record workflow version, CLI execution results, and failure scenarios. |
| Physical reserves | Coffee reconciliation demo with sample data, warehouse cutoffs, and token supply. | Keep as a business demonstration. Evaluate warehouse integration or inspections when a client and data source are available. |

Clients call INT-01 using the request and policy IDs. Ops tracks runs, handles exceptions, and exports reports through PLT-03. Separate decisions are required for multi-client accounts, background alerts, historical valuation, and CRE deployment.

## Roles and request lifecycle

| Role | Pilot responsibility |
| --- | --- |
| Client | Choose a service, supply inputs, confirm intended use, and respond to the deliverable. |
| Larklink operator | Validate input, agree on scope, assign work, review results, and choose the delivered version. |
| Engineer | Configure feed reads or prepare and simulate CRE, save evidence, and record failures. |

One person can cover operations and engineering. Record both the implementer and delivery confirmer. The expected sequence is **New → Ready → Processing → Awaiting review → Delivered → Closed**. Missing information produces **Needs input**. Client withdrawal produces **Cancelled**. Out-of-scope work can be **Rejected**. [CORE-02 transitions](CORE-01_CORE-02_DF-01_SPEC.md)

Execution status is Running, Completed, or System error. The DF observation result is separate and uses the five CORE-02 outcomes. A stale price is Completed and Stale. An RPC timeout is System error and Unreadable. Retries have new IDs linked to the previous run. Reports have separate versions.

## Shared functions

| ID | Function | Work before specification |
| --- | --- | --- |
| **CORE-01** | Service catalog and intake | Define required and conditional fields per service, missing-input handling, and the request form used to quote scope and accept work. |
| **CORE-02** | Request and progress management | Define request ID, service, assignee, delivery deadline, states and transition authority, and links between requests, runs, and reports. |
| **CORE-03** | Review and delivery | Define the common report with source, timestamp, result, exceptions, and assessment scope. Agree on delivery gates, revisions, and client feedback. |
| **CORE-04** | Feed configuration | Confirm one network, supported feed list, RPC, and verification of address, unit, precision, and update time. Define reference data for review. |
| **CORE-05** | Data and access | Define approved store, authorized users, deletion schedule, what is sent to RPC, and what appears in reports. QĐ-09 approves 90 days plus a 30-day backup cycle. |
| **CORE-06** | Exceptions and support | Define notices for RPC failure, configuration mismatch, missing inputs, and stale data. Distinguish retry and review conditions. |

Minimum records include request ID, service, agreed input, assignee, runs, source, observation time, result version, and delivery time. Verify separation and viewing rights before sharing a system between two clients. Keep local request records and exports indexed by request ID.

### CORE-05 · Pilot retention and deletion (QĐ-09)

Retain technical records and exports for **90 days** from closure, cancellation, or rejection. Agree on retention at intake. At expiry or on early deletion, verify authority, retention obligations, and backup scope. Delete from active storage, revoke links and access, and record request ID, date, actor, and deletion scope. Backups expire within the next **30 days**. Reapply the deletion list on restoration. Finance and legal confirm separate schedules for contracts, invoices, and payment records. Notify clients of exceptions and processing deadlines.

## Platform and integrations (pilot v2, QĐ-05)

Together these functions support a complete service transaction. The client calls the endpoint, Larklink evaluates approved policy, returns evidence-backed results, and reconciles the fee. Each order leaves a reusable component or connection. [Artifact lineage](../../governance/ARTIFACT_LINEAGE.md)

| ID | Function | Scope |
| --- | --- | --- |
| **PLT-01** | Reliable feed runtime | Use the hash-verified `larklink-local.mjs` baseline, separate versioned modules, run reproducibly on local, and surface source failures. |
| **PLT-02** | Run records | Link run and request IDs. Same client, key, and payload return the same ID. Same key with different input conflicts. A new key allows a new check when Ready. Approved retries link new runs to the original. Fees attach to the order in INT-03. |
| **PLT-03** | Evidence, generated reports, and Ops | Capture chain ID, feed address, round, block, update and read times, and evidence hash. Generate reports by request and provide Ops views for runs, exceptions, and export. |
| **PLT-04** | Feed policy engine | Apply the approved source, unit and decimals, and freshness (heartbeat plus grace). Return one of the five CORE-02 outcomes. |
| **INT-01** | Intake and results API | Create a run from request ID and policy ID/version, then retrieve its structured result. Resolve feed settings from approved policy. Scope keys per client. [Security boundary](../../governance/SECURITY_BOUNDARY.md) |
| **INT-02** | Chainlink connectivity | Use official catalog metadata for address, decimals, and heartbeat. Use one verified RPC in pilot. Consider multiple RPCs afterward. |
| **INT-03** | Fee reconciliation | Link order, client, scope, fee, and payment state. Trace request → run → receipt. Reconcile manually during pilot. |

Required tests cover idempotency, `maxAgeSec = min(heartbeat + grace, business limit)`, and stale, RPC error, and configuration mismatch responses through INT-01.

## Service functions

### DF · Chainlink Data Feed acceptance

Help a team preparing to launch validate its selected feed and identify cases its application must handle.

| ID | Work | Deliverable or decision |
| --- | --- | --- |
| **DF-01** | Collect chain, feed address, pair, use case, and latency threshold. | Confirm configuration. Clarify feed-only validation or acceptance of the client application flow. |
| **DF-02** | Read feed and compare address, value, precision, and age to approved configuration. | Observation with value, feed update time, and Larklink read time. |
| **DF-03** | Design cases for correct source, stale data, invalid data, and RPC failure. | Test matrix and expectations. Mark client application Not checked and reschedule when access is missing. |
| **DF-04** | Summarize findings and impact and deliver. | Per-scenario pass, follow-up, or unchecked result, with evidence and client actions. |

[Read Chainlink Data Feeds on EVM](https://docs.chain.link/data-feeds/using-data-feeds)

### VAL · On-chain asset valuation

Give Finance a traceable valuation of one client-provided ETH balance using one current ETH/USD observation.

| ID | Work | Deliverable or decision |
| --- | --- | --- |
| **VAL-01** | Identify asset, quantity, balance source, reporting unit, and required time. | Intake form. Pilot values the balance at the current observation. Queue historical valuation for later. |
| **VAL-02** | Reuse feed reads and verify freshness, calculation, and rounding. | Finance-approved arithmetic, decimal example, and error and stale tests. |
| **VAL-03** | Export and review. | Report balance, price, value, unit, and observation time. Leave valuation empty and explain if a suitable price is missing. |

**VAL-ETH-01 fixture (DF add-on).** Finance supplies a nonnegative ETH decimal up to 18 fractional digits, UTC confirmation time, and source. Read ETH/USD under [DF-01](CORE-01_CORE-02_DF-01_SPEC.md). Finance approves maximum price age and balance validity. Retain source precision, multiply as decimals, and round USD to cents half-up once. Example **1.25 ETH × 2,000.004 USD/ETH = 2,500.005 USD**, reported as **2,500.01 USD**. Mark the balance self-reported. For stale prices or balances missing a timestamp or outside policy, leave valuation blank and explain. Deliver the rule, reconciliation example, and both source references to Finance for approval.

### RES · RWA reserve feed monitoring

Report what an existing reserve feed says on demand, when it updated, and its status against a monitoring threshold.

| ID | Work | Deliverable or decision |
| --- | --- | --- |
| **RES-01** | Confirm feed, underlying asset, unit, data provider, and coverage. | Identify what the feed represents, who supplies it, and its intended use. |
| **RES-02** | Read the feed and check freshness and threshold. | Separate within threshold, below threshold, stale, and unreadable. A stale feed has no threshold conclusion. |
| **RES-03** | Deliver the observation and record follow-up monitoring needs. | Include source, update time, and threshold. Collateral sufficiency requires corresponding supply at the same time and scope. |

**RES-WBTC-01 fixture.** Ethereum Mainnet (1), demo WBTC PoR proxy `0xa81FE04086865e63E12dD3776978E49DEEa2ea4e`, expected unit BTC reserves. Before a live case, verify feed support, wallet coverage, unit, decimals, and update schedule against the directory and record a UTC source reference. [SmartData directory](https://docs.chain.link/data-feeds/smartdata/addresses)

The fixture uses eight decimals, a 100 BTC alert threshold, and 3,600 seconds maximum age. A fresh 99.99 BTC is Below threshold and 100 BTC meets the threshold. Age 3,601 is Stale with no threshold result. Negative or wrong-unit values require review. Clients approve their own quantity and freshness policies. The 100 BTC value is a fixture threshold.

After pilot, consider reading WBTC `totalSupply()` with PoR at the same block, normalizing decimals and recording both source times. Prove that reserves and liabilities cover the same scope, including supply on other chains, and account for lag between BTC data and Ethereum publication. If coverage cannot be reconciled, report both figures and the limitations. Physical goods require warehouse documents and authorized confirmation. [WBTC supply coverage](https://docs.wbtc.network/overview/proof-of-reserve-and-transparency-dashboard) · [Chainlink SmartData](https://docs.chain.link/data-feeds/smartdata)

### CRE · On-demand workflow simulation

Help a client verify that data from an API can move through the desired workflow rules and deliver simulation evidence.

| ID | Work | Deliverable or decision |
| --- | --- | --- |
| **CRE-01** | Collect API description, sample data, trigger, evaluation rule, and desired output. | Simulation record, permission to use the source, approved environment and access, and credential handling. |
| **CRE-02** | Prepare tests and identify engineer configuration. | Inputs for success, invalid or stale data, and unresponsive source. Prioritize one API and workflow. |
| **CRE-03** | Run CRE CLI simulation and record outcomes. | Sanitized logs, workflow version, scenario evidence, and open issues. |
| **CRE-04** | Deliver and assess deployment readiness. | Distinguish preparation, simulation results, and prerequisites for deployment. |

The prototype covers CRE-01 and part of CRE-02 at the record level. Complete CRE-03 with a sample source before accepting simulation work. Oracle-network deployment requires deployment access. [CRE setup and simulation](https://docs.chain.link/cre/getting-started/part-1-project-setup) · [CRE deployment access](https://docs.chain.link/cre/guides/operations/deploy-access)

## Sequence and budget review

| Step | Scope | Exit condition |
| --- | --- | --- |
| **1** | Agree on CORE-01 through CORE-03 and exercise sample intake, processing, review, and delivery. | Operator retrieves inputs, results, and delivery version by request ID. |
| **2** | Analyze DF-01–04, CORE-04 and CORE-06, PLT-01–04, INT-01, and INT-03. Set CORE-05 storage. | Verify a local feed read in the delivery environment and reports for healthy, stale, and unreadable cases. Test API idempotency. |
| **3** | Analyze VAL and RES on shared reads. | One valuation and one reserve report identify source, time, and missing-data handling. |
| **4** | Finish CRE analysis and rehearse intake through CLI. | Verifiable success and failure logs support client scoping. |
| **5** | Decide whether to provide a client portal or recurring operations based on validated demand. | Identify users, frequency, access, operating cost, and budget. |

The whole pilot cap is **VND 10,000,000**, with VND 6,000,000 for completion and acceptance, VND 500,000 for first-month infrastructure, VND 1,500,000 for feedback revisions, and VND 2,000,000 contingency. The Founder handles Product and business analysis. Estimate additional work within remaining budget before accepting scope. Quote production Chainlink and paid sources separately.

## Specification outline for the next analysis

1. **User and purpose.** Identify who starts the work, why they need the result, and how completion is determined.
2. **Inputs and source.** List required fields, samples, units, timestamps, permissions, and confirmer.
3. **Workflow.** Define start conditions, rules, approver, missing input and error flows, and retry handling.
4. **Output and status.** Specify UI, report, evidence store, and post-delivery status. Write project copy and customer outputs in English. [Repository instructions](../../AGENTS.md)
5. **Acceptance.** Define success, invalid input, source failure, and stale cases where applicable, with sample inputs and expected results. Verify generated English deliverables and their layout.
6. **Dependencies and decisions.** Identify approval authority, runtime, and effort before commitment.

Before M0, the Founder approves [INT-01, PLT-04, and PLT-02](INT-01_PLT-04_SPEC.md) based on CORE-01, CORE-02, and DF-01. Agree on complete intake, API contract, lifecycle, and a sample Ethereum feed with freshness parameters. M0 captures evidence. M1 implements the API and run store. M2 adds reports, replay, and reconciliation. [Build plan](BUILD_PLAN_FEED_POLICY_CHECK.md)
