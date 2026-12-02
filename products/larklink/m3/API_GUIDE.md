# Call the Feed Check API from a Staging Backend

An operator must mark the request **Ready** before Larklink accepts a check. The staging backend submits the agreed request ID and policy version. Each check returns a run ID and, after completion, an evidence ID for review.

## Configure the backend

Copy the [application configuration example](staging-client.example.json) and enter the private HTTPS endpoint and the agreed `requestId`, `policyId`, and `policyVersion`. Load `LARKLINK_FEED_API_KEY` from your backend secret store. The [reference client](client.mjs) uses Node.js with `fetch`.

```js
import { readFile } from 'node:fs/promises';
import { createFeedCheckClient, decideFeedUse } from './client.mjs';

const config = JSON.parse(await readFile('./staging-client.json', 'utf8'));
const client = createFeedCheckClient(config, { apiKey: process.env.LARKLINK_FEED_API_KEY });

export async function checkForOperation(operation, saveRunId) {
  // idempotencyKey was persisted when this business operation was created.
  const result = await client.check(operation.idempotencyKey, {
    onAccepted: runId => saveRunId(operation.id, runId),
  });
  return { runId: result.runId, evidenceId: result.evidenceId, ...decideFeedUse(result) };
}
```

Persist one idempotency key per operation before the first POST. If the backend restarts with a known `runId`, call `client.wait(runId)`. If the POST outcome is unknown, resend **the same key and payload**. Use a new key for a new check after the operator marks the request Ready again.

## HTTP contract

| Call | Request | Response |
| --- | --- | --- |
| `POST /v1/feed-checks` | `Authorization: Bearer <key>`, `Idempotency-Key` of 1–128 characters using letters, digits, dots, hyphens, or underscores, and `Content-Type: application/json`. The body must contain string fields `requestId`, `policyId`, and `policyVersion`. | `202 Accepted` and `Location: /v1/feed-checks/<runId>`. The same client, key, and payload return the same run ID and `Location`, even after the run has ended. |
| `GET /v1/feed-checks/<runId>` | A Bearer key with access to the request. | `200 OK`. Status is `running`, `completed`, or `system_error`. The outcome, observation, and evidence ID are empty while the run is in progress. |

For an operator-approved retry, submit a new idempotency key and set `retryOfRunId` to the approved failed run ID. The API returns a new run ID linked to the previous run.

Wait at least **two seconds** between GET requests. Stop at a terminal status or after the agreed timeout. The example uses eight seconds per HTTP request, 45 seconds per operation, and at most three POST attempts for transport errors or HTTP 503. Agree on those values with the client engineer before use.

| HTTP code or condition | Handling |
| --- | --- |
| `400 invalid_input` | Correct the request body or idempotency key. |
| `401 invalid_credentials` | Ask your Larklink contact to verify the key, expiry, and revocation status. |
| `404 not_found` | Verify the request or run ID and the access granted. |
| `409 idempotency_conflict` | Check the stored key and original payload for the operation. |
| `409 run_in_progress` | Follow the current run. A new check requires Ready status. |
| `409 request_not_ready`, `policy_not_approved`, `retry_not_allowed` | Ask the operator to review the request status, policy version, or retry approval. |
| `503 service_unavailable` or transport failure | If the POST outcome is unknown, resend the same key and payload within the time budget. If you have the run ID, continue with GET. |
| Polling timeout | Keep the run ID, route the case to review, and resume GET for that run when appropriate. |

## Use the result

Send the price to the next business step only when the run is `completed` and `observationResult` is `meets_policy`. Price and raw value use decimal strings. Preserve their precision when storing them. A `stale` result may include an observation for comparison. Route `unreadable`, `config_mismatch`, `invalid_data`, or a missing outcome to the operator. An accepted run with an RPC failure normally returns GET **200** with `system_error / unreadable`.

Include the run ID, evidence ID, application version, status, and observed behavior in acceptance logs. Remove Bearer tokens, sensitive headers, private data, and internal addresses before sharing them.

[Staging connection and key procedures](STAGING_HANDOFF.md) · [Four-scenario acceptance matrix](AC-23_MATRIX.md)
