# Larklink Pilot Kickoff

The first analysis session covers **CORE-01, CORE-02, and DF-01**. Agree on enough information for an engineer to estimate a feed acceptance request and write the next specification. [Intake and acceptance specification](CORE-01_CORE-02_DF-01_SPEC.md)

## Prepare the analysis session

| ID | Preparation | Session output |
| --- | --- | --- |
| CORE-01 | Choose a team integrating a feed and a question to answer before launch. Identify required and conditional fields. | Intake template with contact, intended use, scope, and desired deliverable. |
| CORE-02 | Walk through intake to delivery. Identify missing input, assignee, and report approval conditions. | Request lifecycle, stable IDs, and rules linking runs and retries to a delivered report. |
| DF-01 | Use ETH/USD on Ethereum as the sample candidate. Verify feed address, unit, update time, audience, and business threshold. | Sample configuration separating feed scope and application scope, with an agreed freshness threshold. |

Demo thresholds are illustrative. Set the actual threshold for the client's use and the selected feed's update behavior.

## Record decisions

| Decision | Starting approach | Evidence |
| --- | --- | --- |
| Intake channel | Operator manually records pilot requests. | A sample request completes the flow. |
| Source code | Founder approves the repository path. Engineer links commit, package hash, and run command. | Clean checkout identifies the exact executable source. [Artifact lineage](../../governance/ARTIFACT_LINEAGE.md) |
| Read environment | Operator Windows build, or the Site if web RPC has been verified. | One live observation with source, value, update time, and observation time. |
| Request storage | Approve one store and the access the assignee needs. | Retrieve input, result, and delivered version by request ID. |
| Acceptance scope | Internal feed rehearsal. Paid DF requires a staging environment, client engineer, and matrix for the selected flow. | Executed scenarios and status of outstanding checks. |
| Spend | Founder reviews work and estimate before approval. | Estimate stays within the [deployment plan](../../products/DEPLOYMENT_PLAN.md) cap. |

## Sample scenarios for the next session

| Scenario | Expected result |
| --- | --- |
| Valid configuration and fresh feed | Save the result, source, and both timestamps. |
| Readable but stale feed | Mark Stale, route to review, and apply the service's calculation or threshold rules. |
| Unreadable RPC | Record a source error and link any retry to it. |
| Feed or unit differs from agreed configuration | Mark Configuration mismatch and wait for correction or reconfirmation. |
| Delivered report needs correction | Issue a new version, record why, and link the previous version. |

Use the [functional decomposition](FUNCTIONAL_DECOMPOSITION.md#specification-outline-for-the-next-analysis) to specify DF-02 through DF-04 once these outputs are agreed.
