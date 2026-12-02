# Operate the DF Service with larklink

[Install the CLI from the repository tarball](../../README.md#install-the-cli). Keep the database, build manifest, and input files in restricted technical storage. Keep the receipts ledger in a separate directory that Finance can access. Use sample or anonymized data in Git.

## Start the services

```text
larklink ops <technical.sqlite> serve
larklink api <technical.sqlite> serve <build-manifest.json>
```

Ops uses loopback by default. Load distinct `LARKLINK_M2_OPERATOR_KEY`, `LARKLINK_M2_VIEWER_KEY`, and `LARKLINK_M2_FOUNDER_KEY` values from the secret store. Set `LARKLINK_M2_OPERATOR_ACTOR` and `LARKLINK_M2_FOUNDER_ACTOR` to the corresponding actor names. The backend identifies the actor from the authenticated key for service orders. The Founder key records signed orders and closes requests. The assigned operator reviews and delivers reports. Set `LARKLINK_SETTLEMENT_KEY` to 32 random bytes encoded as base64url and grant it only to Ops and authorized settlement sessions. Keep the receipts ledger and bank records in the separate finance store.

In the CLI session, use the printed Ops origin for `LARKLINK_OPS_URL` and load `LARKLINK_OPS_KEY` for the required role. To request a feed check from the CLI, load the request-scoped API key into `LARKLINK_FEED_KEY`. Issue or revoke keys from the operator machine with database access.

```text
larklink api <technical.sqlite> key-add-staging <customer> <request-id> <expires-at-utc>
larklink api <technical.sqlite> key-revoke <key-id>
```

Issuance prints the token once. Transfer it through the approved secret channel and keep it out of shared transcripts. If an older build used real keys, check `plugins/larklink/state.json`, old profile directories, and Git history and revoke any saved or shared tokens.

## Request plan and AC-23

`larklink df apply <plan.json>` reads backend state before each step. A plan has `requestId` and supports these repeatable parts.

| Field | Content |
| --- | --- |
| `intake` | `mode` is `sample` or `service`. The `profile` ID matches `requestId`. Include a top-level `actor` in rehearsal if Ops has no key-bound identity. [Sample profile](../../products/larklink/pilot/staging-local.sample.json) |
| `sign` | Enter the agreed `orderId`, `signedRef`, `connectionRef`, `opensAt`, and `expiresAt`. Use ISO UTC with milliseconds. |
| `cases` | Codes are `normal`, `stale`, `rpc`, and `configuration`. A checked row has `runId`, `status`, `expected`, `actual`, `artifactRef`, `confirmedBy`, and `origin`. `not_checked` requires `expected`, `confirmedBy`, and `note`. `needs_action` also requires `note`. |
| `feed` | To have the CLI call the API for a row, use `check: {idempotencyKey, readyReason}` in place of `runId`. Set `environment`, `apiBaseUrl`, `pollIntervalMs`, `requestTimeoutMs`, `operationTimeoutMs`, and `maxPostAttempts`. The CLI reads the request ID and policy from the backend. For an approved retry, include `check.retryOfRunId`. [M3 client configuration](../../products/larklink/m3/staging-client.example.json) |
| `report` | `draft` and `approve` take `reason`. `deliver` takes `reason`, `recipient`, and `reference`. Include only authorized steps. The command records delivery. The operator transfers the files through the agreed channel. |

Split a plan by approval or apply several approved steps together. Reuse a stable idempotency key for an interrupted run. If the backend reports a concurrent update, reload state before retrying. To revise or refresh a report, use `larklink df action <request-id> report/refresh <input.json>` or `report/reopen`, then approve and deliver the new draft.

Use loopback for `local-rehearsal` and HTTPS for service orders. Coordinate controlled scenarios with approved connections and fixtures. For the client's application, read the current revision with `larklink df status` and call `larklink df action <request-id> ready <ready.json>` with `reason` and `expectedRevision`. Record the returned `runId` and sanitized evidence after the client calls. Use `not_checked` when application behavior has yet to be observed. Write narrative fields in English for customer exports.

```text
larklink df status <request-id>
larklink df export <request-id> <report-version> <restricted-output-dir>
```

Status applies backend permissions. Export writes PDF, JSON, and the AC-23 appendix to the existing directory. Repeating an export preserves any file with the same SHA-256.

## Reconciliation and closeout

```text
larklink finance <ledger.sqlite> open <technical.sqlite> <request-id> <fee.json>
larklink finance <ledger.sqlite> receive <order-id> <receipt.json>
larklink finance <ledger.sqlite> link-report <technical.sqlite> <request-id> <report-version>
larklink finance <ledger.sqlite> show <order-id>
larklink df close <request-id> <ledger.sqlite> <close.json>
```

The reference fee is **115 USDT**. Collect **VND by bank transfer**. The [pilot guide](../../products/larklink/pilot/README.md#separate-receipts-ledger) defines fee and receipt inputs. `close.json` contains `reason`. The CLI checks the amount received and latest delivered SHA-256. Ops verifies Founder access and matches the confirmation to request, order, revision, and report version. Closing blocks API access to the request. Revoke individual keys by key ID as well. [Invoicing worksheet](INVOICE_TEMPLATE.md)

## Acceptance

On Windows and macOS, install the tarball, verify `larklink --help`, and run `npm test` and `npm run test:cli` from a checkout with test dependencies. Inspect the English PDF, JSON, and AC-23 appendix for the correct version. Repeat the plan and verify no duplicate request or run. If the client uses iPhone or iPad, verify its staging HTTPS browser flow separately and record AC-23 evidence. Ops remains internal.
