# Staging Connection Handoff

**Status** · Configuration examples and a local rehearsal are ready. Both parties confirm the client environment values before testing. Store the completed handoff in the access-controlled request store.

## Configuration to confirm

| Requirement | Preparation | Approved value |
| --- | --- | --- |
| Staging flow and application build | Identify one staging backend and business flow. Record the application version, collaborating engineer, and test window. | Pending confirmation |
| Endpoint and TLS | Route the client backend over a private approved HTTPS path. Forward the two INT-01 routes to Larklink at `127.0.0.1:4311`. Verify hostname, certificate chain, and staging backend access. | Infrastructure, hostname, and access limits pending |
| Client routes | Allow `POST /v1/feed-checks` and `GET /v1/feed-checks/<runId>`. Preserve `Authorization`, `Idempotency-Key`, `Location`, status, and JSON. Disable automatic POST retries at the proxy. Keep M2 Ops on port 4322 internal. | Connection approval pending |
| Runtime and data | Use a build with a commit and SHA-256. Keep SQLite and the request store in the Larklink-operated local environment. Approve backup storage and authorized identities. | Runtime and operator approval pending |
| DF-01 policy | ETH/USD on Ethereum Mainnet, chain ID 1, with the verified proxy and decimals. Agree on metadata source, versions, heartbeat, grace period, business limit, and approver. | Client flow policy pending |
| Endpoint and key access periods | Record opening and closing times in UTC. Each key must expire within the endpoint window. Schedule ingress shutdown at the end of the window and assign an owner. | Times and owner pending |
| Polling and support | Wait at least two seconds between GET requests. Proposed timeouts are eight seconds per HTTP request and 45 seconds per operation. Agree on technical contacts and the three-business-day response SLA. | Pending joint confirmation |
| Evidence and retention | Agree on data scope, evidence references, authorized users, CORE-05 retention, and the AC-23 confirmer. | Pending confirmation |

Before testing, verify that the staging backend can use the approved HTTPS path, that out-of-scope routes are blocked, and that HTTP statuses and `Location` pass through unchanged. Match request and policy IDs and versions in both configurations. [Backend example](staging-client.example.json) · [Staging request example](staging-request.example.json)

## Load the staging request

Copy `staging-request.example.json` into restricted storage and fill in the intake and approved policy. The runtime validates required fields and computes `maxAgeSec = min(heartbeatSec + graceSec, businessMaxSec)`. The example deliberately leaves unconfirmed values blank. Use the private file path in the local CLI.

```powershell
$entry = 'products/larklink/m1/main.mjs'
$db = '../runs.sqlite'
$request = 'HS-STAGING-EXAMPLE'
$customer = 'CUSTOMER-EXAMPLE'
node $entry $db request-add-staging ../restricted/staging-request.json operator
node $entry $db status $request
node $entry $db ready $request 0 operator 'Confirmed staging scope and policy'
```

Pass the revision returned by `status` to `ready`. For an approved retry, append the failed run ID to `ready` and submit the same run ID in `retryOfRunId` from the application.

## Issue, rotate, and revoke keys

1. **Issue.** Verify the client ID, request ID, authorized recipient, and UTC expiry. Set `$expiresUtc` to an approved time and capture the command output in a local variable. Transfer the token once through the agreed secret channel for loading into the backend. Record `keyId`, client and request IDs, issuer, UTC expiry, and transfer reference. The key list displays metadata. SQLite stores the token hash.
2. **Rotate.** Issue a new key for the same client and request. Load it in the backend and verify GET for a known run or resend POST with the same idempotency key and payload. Confirm the run ID is unchanged. Revoke the old key and verify it returns **401**.
3. **Revoke.** Revoke by `keyId` at the end of the window, when the recipient changes, or after an incident. The runtime enforces key expiry. To end access to the entire request, use `access-revoke`. Any otherwise valid key then receives **404** for that request. Record the time, reason, actor, and verification result, and disable ingress at the agreed time.
4. **Restore.** A CORE-05 restore revokes all staging keys in the backup before exporting the database. Verify access, reconcile the records, and reissue keys only after the operator approves a new window.

```powershell
$issued = node $entry $db key-add-staging $customer $request $expiresUtc | ConvertFrom-Json
node $entry $db key-list $customer
node $entry $db key-revoke $oldKeyId
node $entry $db access-revoke $request operator 'End of staged access window'
```

Load `$issued.token` directly through the approved channel. Keep tokens out of Git, logs, chat, and the frontend. `key-add` is the legacy client-scoped rehearsal command. For staging, use `key-add-staging` to enforce request scope and expiry.

[API guide](API_GUIDE.md) · [AC-23 matrix](AC-23_MATRIX.md)
