# AC-23 Acceptance Matrix for One Staging Flow

Before the session, record the request ID, policy version, environment and flow, backend version, Larklink build, UTC window, client engineer, and Larklink confirmer. Both parties agree on the expected behavior for the selected flow. Store the completed matrix in the approved request store.

| Scenario | Test setup | Expected API result | Application behavior to verify | Client application result |
| --- | --- | --- | --- | --- |
| AC-23.1 · Valid price | Correct ETH/USD source and 8 decimals, with age at or below the approved threshold | POST 202, GET 200 · `completed / meets_policy` | The backend uses the price at a real step in the selected flow and records the run ID there | **Not checked** |
| AC-23.2 · Stale | Correct source. Set the age to one second above the threshold or use confirmed stale data | POST 202, GET 200 · `completed / stale` · `max_age_exceeded` | The flow stops or moves to review as agreed. The stale price is retained for comparison | **Not checked** |
| AC-23.3 · RPC error | Controlled timeout or RPC error, or an observed source failure with the cause recorded | POST 202, GET 200 · `system_error / unreadable` · record the actual reason code | The flow records source disruption and moves to review. A retry follows the agreed conditions | **Not checked** |
| AC-23.4 · Configuration mismatch | Return 6 decimals against an expected 8, or use an approved chain or proxy mismatch for the test | POST 202, GET 200 · `completed / config_mismatch` · reason code identifies the mismatch | The flow blocks use of the price and routes the configuration to an engineer for review | **Not checked** |

Run controlled failures in an isolated environment or session approved by both parties. Keep the agreed policy version fixed. Change fixture data or the test adapter on the operations side, then restore the approved source. A POST with an unapproved policy ID tests the separate HTTP contract and returns 409.

## Record for each scenario

| Field | What to record |
| --- | --- |
| Scenario and source | Scenario code, whether the error was controlled or observed, input, and how the error was reproduced or observed |
| Run scope | Request and policy version, application version, environment and flow, Larklink build, and UTC time |
| API | HTTP status, run ID, evidence ID, feed outcome, and reason code |
| Application | Approved expectation, observed behavior, and result of Passed, Needs action, or Not checked |
| Evidence | Sanitized screenshot or log reference, confirmer, and confirmation time |

## Verify connection reuse

- Repeat an operation with the same idempotency key and payload. Record the run ID and `Location` of both responses and confirm they match.
- Have the operator mark the same request Ready again. Use the same connection to submit a new check with a new key. Record both distinct run IDs and the corresponding application behavior.

Local results are rehearsal data. Mark any application scenario without staging evidence **Not checked**. [M3 build plan](../../../Functions/Larklink%20Feed%20Policy%20Check/BUILD_PLAN_FEED_POLICY_CHECK.md)
