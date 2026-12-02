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

## Staging environment checklist

Docker Compose publishes both services on the host loopback only. Keep it that way: the API faces the client through an approved TLS reverse proxy on a dedicated host, and Ops plus the SQLite store stay internal. [Docker guide](../../../README.md#quick-start-with-docker)

| Item | Requirement | Owner | Status |
| --- | --- | --- | --- |
| Host machine | A dedicated Docker host reachable from the client staging network. Record hostname, OS, Docker Engine version, and operator. | Infrastructure | Approved for this internal rehearsal (Windows host with Docker Desktop, engine 29.10.1 Linux mode); re-evaluate when the client network path is known |
| Dedicated hostname | A DNS name for the API that the client can reach, e.g. `larklink-<env>.<internal-domain>`. One hostname per environment. | Infrastructure | Pending client-staging network confirmation |
| TLS certificate | A certificate for the hostname with a chain the client trusts. Deploy at the reverse proxy only; the container keeps loopback. Set a renewal owner before expiry. | Infrastructure | Pending client-staging network confirmation |
| Reverse proxy | Forward only `POST /v1/feed-checks` and `GET /v1/feed-checks/<runId>` to `127.0.0.1:4311`. Preserve `Authorization`, `Idempotency-Key`, `Location`, status, and JSON. Disable automatic POST retries. Deny all other routes. Keep `4322` (Ops) internal. | Infrastructure | Rules approved; live HTTPS check happens in rehearsal Round 1 |
| Operator | A named operator with Ops access, authorized to open and close the endpoint window and to issue or revoke keys. | Operations | Approved for the internal rehearsal: the Founder acts as Operator with two separate role keys |
| Endpoint window | Opening and closing times in UTC; each key expires within the window; ingress shutdown at the end. | Operations | Pending |
| Backups | CORE-05 backup destination, authorized identities, and a rehearsed restore. | Operations | Pending |

Example reverse-proxy rules (nginx, for review by the infrastructure owner). Only the two INT‑01 method/path pairs pass through; Ops (`4322`) never leaves the host:

```nginx
location = /v1/feed-checks {
    limit_except POST { deny all; }   # pair 1: POST /v1/feed-checks
    proxy_pass http://127.0.0.1:4311;
    proxy_set_header Authorization $http_authorization;
    proxy_set_header Idempotency-Key $http_idempotency_key;
    proxy_next_upstream off;          # no automatic POST retries
}
location ~ ^/v1/feed-checks/[^/]+$ {
    limit_except GET { deny all; }    # pair 2: GET /v1/feed-checks/<runId>
    proxy_pass http://127.0.0.1:4311;
    proxy_next_upstream off;
}
location / { deny all; }
```

Before approving the proxy, check from the staging backend:

1. `POST /v1/feed-checks` and `GET /v1/feed-checks/<runId>` reach the API through the HTTPS path.
2. Other routes are denied, including `GET /v1/feed-checks`, `POST /v1/feed-checks/<runId>`, Ops, and unknown paths.
3. `Authorization`, `Idempotency-Key`, `Location`, HTTP status, and JSON bodies pass through unchanged.

Record the approved values in the table above and in the access-controlled request store when confirmed.

## Open the DF service request

**Do not use `request-add-staging` for a paid pilot case.** The M1 command is for local sample rehearsal only: it creates the request without the `pilot_cases` record, so Ops cannot record the signed order or the AC‑23 matrix, and staging keys cannot be issued for the signed window. Use the Ops service intake instead — `POST /ops/requests` through `larklink df apply` creates the request and its `pilot_cases` record in one step. [CLI guide](../../plugins/larklink/README.md)

Prerequisites:

- Ops runs with the operator key and `LARKLINK_M2_OPERATOR_ACTOR` set, so service intake records a key‑bound actor.
- The CLI session loads `LARKLINK_OPS_URL` (the `http://127.0.0.1` origin printed by `larklink ops`) and the operator `LARKLINK_OPS_KEY`.
- One API worker serves the same SQLite store with `/opt/larklink-build.json`.
- `staging-request.example.json` is copied into restricted storage and filled with the intake and approved policy. The runtime validates required fields and computes `maxAgeSec = min(heartbeatSec + graceSec, businessMaxSec)`. The example deliberately leaves unconfirmed values blank.

1. **Intake — operator.** Apply a plan whose `intake.mode` is `service` and whose `profile` ID matches `requestId`, using the operator `LARKLINK_OPS_KEY`. Fill the profile from `staging-request.example.json` in restricted storage:

   ```json
   { "requestId": "DF-ORDER-001",
     "intake": { "mode": "service", "profile": { "id": "DF-ORDER-001", "...staging request profile...": "" } } }
   ```

   ```text
   larklink df apply <intake-plan.json>
   ```

2. **Sign — Founder.** When the order is countersigned, apply the `sign` part with the **Founder key** (Ops rejects `pilot/sign` with any other role):

   ```json
   { "requestId": "DF-ORDER-001",
     "sign": { "orderId": "DF-ORDER-001", "signedRef": "<signed order reference>",
               "connectionRef": "<connection approval reference>",
               "opensAt": "2026-12-05T09:00:00.000Z", "expiresAt": "2026-12-08T18:00:00.000Z" } }
   ```

   ```text
   larklink df apply <sign-plan.json>
   ```

   The fee reconciliation in Finance is separate and follows the [closeout guide](../../plugins/larklink/README.md).

3. **Ready — operator.** Reload the revision with `larklink df status`, then call `df action ready`:

   ```json
   { "reason": "Staging scope and policy confirmed", "expectedRevision": 1 }
   ```

   ```text
   larklink df action <request-id> ready <ready.json>
   ```

   For an approved retry, include the failed run ID in `retryOfRunId`.

4. **Keys — operator.** Issue a request-scoped key with `key-add-staging` after the signed order, with an expiry inside the approved window. Transfer the token once through the agreed secret channel.

5. **Cases, report, export — operator.** The `feed` part of a plan sends checked rows through the API (`check.idempotencyKey`, `check.readyReason`); `draft`, `approve`, and `deliver` run inside the same plan. Verify the export with `larklink df export <request-id> <report-version> <restricted-output-dir>` (PDF, JSON, AC-23 appendix). Plan field details are in the [CLI guide](../../plugins/larklink/README.md).

## Issue, rotate, and revoke keys

1. **Issue.** Verify the client ID, request ID, authorized recipient, and UTC expiry. Set `$expiresUtc` to an approved time and capture the command output in a local variable. Transfer the token once through the agreed secret channel for loading into the backend. Record `keyId`, client and request IDs, issuer, UTC expiry, and transfer reference. The key list displays metadata. SQLite stores the token hash.
2. **Rotate.** Issue a new key for the same client and request. Load it in the backend and verify GET for a known run or resend POST with the same idempotency key and payload. Confirm the run ID is unchanged. Revoke the old key and verify it returns **401**.
3. **Revoke.** Revoke by `keyId` at the end of the window, when the recipient changes, or after an incident. The runtime enforces key expiry. To end access to the entire request, use `access-revoke`. Any otherwise valid key then receives **404** for that request. Record the time, reason, actor, and verification result, and disable ingress at the agreed time.
4. **Restore.** A CORE-05 restore revokes all staging keys in the backup before exporting the database. Verify access, reconcile the records, and reissue keys only after the operator approves a new window.

```powershell
$entry = 'products/larklink/m1/main.mjs'
$db = '../runs.sqlite'
$request = 'HS-STAGING-EXAMPLE'
$customer = 'CUSTOMER-EXAMPLE'
$issued = node $entry $db key-add-staging $customer $request $expiresUtc | ConvertFrom-Json
node $entry $db key-list $customer
node $entry $db key-revoke $oldKeyId
node $entry $db access-revoke $request operator 'End of staged access window'
```

On the handoff image, run the same commands inside the container instead: `docker compose exec api larklink api /data/technical.sqlite key-add-staging <customer> <request-id> <expires-at-utc>`, and use `larklink api /data/technical.sqlite key-revoke <key-id>`.

Load `$issued.token` directly through the approved channel. Keep tokens out of Git, logs, chat, and the frontend. `key-add` is the legacy client-scoped rehearsal command. For staging, use `key-add-staging` to enforce request scope and expiry.

[API guide](API_GUIDE.md) · [AC-23 matrix](AC-23_MATRIX.md)
