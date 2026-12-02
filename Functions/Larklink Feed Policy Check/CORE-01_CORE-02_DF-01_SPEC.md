# Larklink Pilot Intake and Feed Acceptance Specification

**Version 0.2 · CORE-01 · CORE-02 · DF-01 · Pilot scope pending Founder approval**

Larklink receives an acceptance request, records the agreed scope, and traces the request through each read to the delivered report. The initial scenario uses **Chainlink ETH/USD on Ethereum Mainnet**. The operator records the request and reviews the deliverables. Engineers use these acceptance criteria to specify feed reads and reports.

Paid DF is guided acceptance with the client's engineer for one feed and one application flow. The client provides a test environment, application version, and engineer. Larklink designs the matrix, compares observed and expected behavior, and delivers evidence per scenario. Use the feed-only case for internal testing. When the client environment is unavailable, mark application acceptance **Not checked**, request the missing input, and keep it open.

## CORE 01 Request intake

### Roles

| Role | Responsibilities |
| --- | --- |
| Client requester | State the intended feed use, scope, desired date, and confirm business inputs. |
| Larklink operator | Create the request, validate information, request clarification, agree on scope, assign work, and confirm the delivered version. |
| Implementer | Read the feed within scope, save evidence, record errors, and submit results for review. |
| Founder | Approve pilot scope, scope expansion, and additional expense. The Founder may also act as operator or implementer during the pilot. |

### Intake fields and rules

| Field | At creation | Before Ready |
| --- | --- | --- |
| Client or client ID | Required | Identify who requests and receives the results. Use sample or anonymized IDs in Git. |
| Contact name or role and response channel | Required | Confirm where to send questions and scope for approval. Keep real contact information in approved storage. |
| Service and short request | Required | Select **Data Feed acceptance** and state the question to answer. |
| Intended use and report audience | May be added later | Record the decision the report supports and who uses the result. |
| Test scope | May be added later | Specify internal rehearsal or guided acceptance. For paid work, record the flow, application version, test environment, engineer, and expected behavior on feed failure. |
| Feed, network, pair, and freshness threshold | Sample configuration allowed | Confirm the DF-01 configuration version and the client or pilot owner who approved the threshold. |
| Output and recipient | May be added later | Confirm which report to deliver and who may receive it. |
| Desired date | Optional | Record the requested date and time zone separately from Larklink's commitment. |
| Documents and permission | When available | Record the source, authorized use, and permitted storage. Use a public feed for the sample. |

Treat whitespace-only input as missing. Assign a stable request ID after creation. If minimum data is missing, retain form entries and identify the fields to complete. For an existing request that lacks data to run, mark it **Needs input** and record specific questions.

Proposed for Founder approval before quoting the client, deliver within **three business days** after both parties confirm Ready. Record the committed date in the agreed calendar and time zone. When blocked by client input, record when work paused, notify the client, and reconfirm the date once the input arrives. [CORE-05 retention and deletion](FUNCTIONAL_DECOMPOSITION.md)

### Copyable intake template

```text
Client or client ID
Contact or role
Response channel
Service
Short request
Intended use and report audience
Test scope and exclusions
Network, data pair, and feed address
Heartbeat source, lookup date, heartbeat seconds, deviation, business limit, maxAgeSec, and approver
Environment and application version, client engineer, and expected behavior per scenario
Deliverable and recipient
Requested date, committed date, working calendar, and time zone
Retention and deletion agreement and deletion contact
Document and access references, where applicable
Operator, implementer, and reviewer
Scope approval reference
```

### Completed sample request

| Field | Sample value |
| --- | --- |
| Client and contact | PILOT-001, Product Lead, pilot@example.com |
| Service and purpose | Data Feed acceptance. Confirm one ETH/USD configuration before use in a reference price display. |
| Scope | Feed only for technical review before launch. Mark client application scenarios Not checked. |
| Feed and freshness | Ethereum Mainnet, ETH/USD, the configuration below, and fixture ETH-USD-TEST-7200. |
| Delivery | Report one observation, configuration, observation time, and tested scenarios to the Product Lead. |
| Confirmation | Scope approval from the pilot owner. The operator and reviewer may be the same person. Record both roles. |

## CORE 02 Request lifecycle

A request records the stage of the work. A run records what happened on one attempt. A request may have several runs and report versions. Retain each result for review.

### Request transitions

| From | To | Actor and condition |
| --- | --- | --- |
| No request | **New** | The operator creates the request with the CORE-01 minimum fields. |
| New, Ready, or Awaiting review | **Needs input** | The operator records what is missing, who should respond, and why. |
| New or Needs input | **Ready** | The operator confirms inputs, configuration, scope, and assignee. Save the input version used by the run. |
| Ready | **Processing** | The implementer starts with the approved configuration and records the run ID. |
| Processing | **Awaiting review** | The implementer finalizes the run and saves either the result or failure evidence. This includes stale and RPC failure cases. |
| Awaiting review | **Ready** | The operator approves another run and records why. Confirm updated scope or configuration before running. |
| Awaiting review | **Delivered** | The operator approves the report version and scope of conclusions, then records recipient, time, and delivery channel or reference. |
| New, Needs input, Ready, Processing, or Awaiting review | **Cancelled** | The client withdraws. The operator records who requested cancellation, when, why, and contractual handling. Block new runs and finalize any active run or record its failure before cancellation. |
| New, Needs input, or Ready | **Rejected** | The operator records the scope or prerequisites that prevent service and the client response reference. |
| Delivered | **Closed** | The operator records client confirmation or the contract basis for the response period having elapsed. |
| Delivered | **Awaiting review** | The operator records why the request is reopening and creates a new draft linked to the delivered report. Return to Ready if a new run is needed. |

Cancelled, Rejected, and Closed are terminal. Create a linked request for new work. Record the actor, UTC time, and reason for each transition and retain the history under the retention policy. Allow only the transitions above. If conditions are unmet, show the reason and retain the current data. Reject stale revisions and ask the operator to reload. The pilot permits one active run per request. Repeating a start operation creates a single record. A new check gets a new run ID after the operator marks the request Ready. [INT-01 and PLT-02](INT-01_PLT-04_SPEC.md)

### Run results and evidence

| Record | Required data |
| --- | --- |
| Request | Request ID, client or client ID, service, status, input version, and owner |
| Run | Run and request IDs, configuration, actor, start and end times, execution status, optional observation result, and reason. Link retries to the previous run. |
| Report | Request ID, report version, runs, evidence, scope, conclusions, and unchecked scenarios |
| Review and delivery | Implementer, reviewer, recipient, UTC time, delivery channel, and any revision reason |

Store `runStatus` for execution and `observationResult` for the DF outcome. A run starts as Running and is finalized once.

| Execution status | Observation result | Condition |
| --- | --- | --- |
| Running | Empty | Evidence has yet to be finalized. |
| Completed | Meets policy | Readable, correctly configured, and fresh. |
| Completed | Stale | Valid observation exceeds the threshold. |
| Completed | Configuration mismatch | Wrong chain, proxy, or decimals. |
| Completed | Invalid data | The source responded but the data violated a rule. |
| System error | Unreadable | RPC timeout or source failure prevents a read. Store sanitized logs. |
| System error | Empty | The process stopped or evidence storage failed before finalization. Reconcile logs on recovery and record the error by run ID. |

Operators may approve a report documenting an error or undetermined result within the agreed scope. Delivery leaves the run result intact. Retain the delivered report version and issue revisions as new versions.

## DF 01 Feed configuration and acceptance criteria

### Proposed pilot configuration

| Field | Value |
| --- | --- |
| Sample configuration ID | ETH-USD-ETHEREUM v0.2 |
| Network and chain ID | Ethereum Mainnet, **1** |
| Base and quote currency | ETH as the base asset and USD as quote. Unit is **USD per ETH**. |
| Chainlink proxy address | `0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419` |
| Expected precision | **8 decimals**, verified against `decimals()`. |
| Freshness policy | Each request has a positive integer `maxAgeSec`, policy source and version, approver, and UTC timestamp. Fixture **ETH-USD-TEST-7200** uses 7,200 seconds for tests. |
| Evidence | Chain ID, proxy, round ID, raw integer answer, decimals, scaled price, unit, update and observation times, block number and hash, sanitized RPC endpoint, build ID, commit and package SHA-256, runtime version, `runStatus`, `observationResult`, and raw response reference. Leave unavailable fields empty and record why. |
| Pilot environment | Windows build or web environment with a verified feed read. Ethereum reads use public data. |

Verify the proxy and chain in the official directory before marking a client request Ready. Record heartbeat in seconds, deviation, source, and lookup time. Set `maxAgeSec = min(heartbeatSec + graceSec, businessMaxSec)` with a nonnegative grace period and client-approved business limit. If the business limit is shorter than heartbeat, agree on application behavior for the interval when the feed may be on schedule but too old for the client. Mark the request **Needs input** if the supporting data or approval is missing. The 120-minute threshold is for boundary testing. VAL and RES have individual feed policies. [Price Feed addresses and parameters](https://docs.chain.link/data-feeds/price-feeds/addresses) · [Heartbeat and deviation](https://docs.chain.link/architecture-overview/architecture-decentralized-model)

### Evaluation rules

1. Verify the configured chain and proxy. Compare validated addresses by hex value regardless of case. An incorrect chain or proxy is **Configuration mismatch**. An RPC failure that prevents chain or feed reads is **Unreadable**.
2. Validate decimals. A mismatch is **Configuration mismatch**. Missing fields, a nonpositive raw answer, a zero update time, or an update time after observation are **Invalid data**. Record the reason and exclude the value from valid observations.
3. For valid data, scale the price using `answer / 10^decimals`. Keep the raw answer and decimals. Compute age in **seconds** as `observedAt − updatedAt`, where the runtime records `observedAt` after receiving the data. Store both times in UTC. An age **greater than `maxAgeSec`** for the approved version is **Stale**. At or below the threshold, the result is **Meets policy**.
4. Record the result for the specific observation, configuration and threshold, observation and update times, and application outcome per scenario. Mark missing application evidence **Not checked**. On source failure, record that the run lacks a valid observation. A stale value may be retained as evidence with the **Stale** label.

[Chainlink Data Feeds API](https://docs.chain.link/data-feeds/api-reference) · [Read Data Feeds off-chain](https://docs.chain.link/data-feeds/using-data-feeds)

### Acceptance cases

Use `observedAt = 2026-11-27T03:30:00Z` for the ETH-USD-TEST-7200 freshness fixtures. A valid `answer = 234567890123` with `decimals = 8` scales to **2,345.67890123 USD/ETH**.

| Case | Action or test data | Expected result |
| --- | --- | --- |
| **AC-01** | Create a request with client, contact role, response channel, service, and short request. | A new ID and New status. Other fields can be added. |
| **AC-02** | Omit the service or submit whitespace as the request. | Identify missing fields and retain form input. No request ID is assigned. |
| **AC-03** | Try to move a New request without an approved threshold or scope. | Ready is blocked. The operator may mark Needs input and record questions. |
| **AC-04** | Supply missing information, confirm scope, and approve the ETH/USD configuration. | Mark Ready and save the input version for the run. |
| **AC-05** | Start a Ready request and repeat the same operation. | Processing with exactly one run. |
| **AC-06** | Use the sample proxy, chain ID 1, valid price and decimals, and `updatedAt = 2026-11-27T02:30:00Z`. | Meets policy. Keep the raw and scaled price and both timestamps. |
| **AC-07** | Use `updatedAt = 2026-11-27T01:30:00Z`. | Age 7,200 seconds. Meets policy. |
| **AC-08** | Use `updatedAt = 2026-11-27T01:29:59Z`. | Age 7,201 seconds. Stale, with the observation retained and labeled. |
| **AC-09** | RPC returns a chain ID other than 1 or a valid address different from the approved proxy. | Configuration mismatch. Identify the field and withhold the price conclusion. |
| **AC-10** | Enter the sample address in lowercase or return decimals other than 8. | Lowercase address matches. Unexpected decimals produce Configuration mismatch. |
| **AC-11** | Independently test a zero price, negative price, missing field, zero timestamp, and future timestamp. | Each is Invalid data. Include the reason and exclude it from valid observations. |
| **AC-12** | The selected RPC times out or returns an error. | Unreadable. Retain the error and move to Awaiting review. Leave price empty. |
| **AC-13** | Operator approves retry after a failed run. | New run links to the failed run. The original result remains available. |
| **AC-14** | Attempt delivery from Awaiting review before a report version is approved. | Keep Awaiting review and show what is missing for delivery. |
| **AC-15** | Approve and deliver a Meets policy, Stale, or Unreadable report. | Record conclusion, scope, recipient, and time. Internal rehearsals mark client scenarios Not checked. |
| **AC-16** | Reopen a delivered report to revise it. | Keep the delivered version and time. Create a linked draft with a reason. |
| **AC-17** | Update status from an obsolete request revision. | Require reload and preserve the latest update. |
| **AC-18** | Read the live proxy in the selected pilot environment. | Record chain ID, proxy, decimals, round ID, and both UTC times. Evaluate freshness at the read time. Record unsuccessful environment validation if the read fails. |
| **AC-19** | Client withdraws, including during processing. | Record reason, requester, and UTC time. Finalize the active run before marking Cancelled and prevent new runs. |
| **AC-20** | Reject out-of-scope work or close a delivered request. | Validate the previous state and grounds. Link subsequent work to a new request. |
| **AC-21** | Evaluate a 601-second observation against approved limits of 600 and 900 seconds. | Both runs complete. The first is Stale and the second Meets policy. Missing policy blocks Ready. |
| **AC-22** | Reviewer retrieves the exact read package and replays saved evidence by request ID. | Verify hash, configuration version, block, and original observation time. Price, age, and outcome match. Record what cannot be replayed if inputs are missing. |
| **AC-23** | On client staging, run valid price, stale price, RPC error, and configuration mismatch with the client's engineer. | Each row records application version, input, approved expectation, actual behavior, log or screenshot, result, and confirmer. Record the application result separately from the feed result. Mark missing staging evidence Not checked. |
| **AC-24** | Test RPC timeout separately from process interruption before data is available. | Both produce System error. RPC timeout is Unreadable. Process interruption has an empty observation result and recovery record. |

Run AC-06 through AC-11 with fixed input, then use AC-18 to verify live connectivity. Run AC-18 on the traceable delivery build. If the pilot operator uses a Windows build, save evidence from that build. Client staging ingress needs its own evidence before INT-01 delivery. [Prototype status](../../products/larklink/README.md)

## Decisions before implementation

| Decision | Proposed value or required evidence |
| --- | --- |
| Acceptance scope and threshold | Founder approves guided acceptance for one flow. The client and engineer approve the feed-specific threshold, application version, and expected behavior before the run. |
| Runtime and storage | Confirm source and build under deployment step 1. Use a verified read environment and access-controlled storage. Identify who may view, edit, and approve. |
| Report template | Approve a template with conclusions, evidence, unchecked scenarios, and delivery details. |
| Downstream input | DF-02 uses configuration and observation fixtures. DF-03 uses the scenario matrix. DF-04 uses the report template and delivery version. |

The cases above define implementation acceptance. Record observed evidence for each case. [Artifact lineage](../../governance/ARTIFACT_LINEAGE.md) · [Functional decomposition](FUNCTIONAL_DECOMPOSITION.md) · [Deployment plan](../../products/DEPLOYMENT_PLAN.md)
