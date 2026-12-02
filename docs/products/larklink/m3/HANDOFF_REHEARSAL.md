# Handoff Rehearsal Checklist

**Status** · Not started. Decided approach: two rounds on the current runtime (Round 1 on the exact handoff Docker image over HTTPS; Round 2 in an isolated environment with the existing sample adapter for all four cases). The results feed the order-opening decision, and the AC‑23 application-behavior acceptance runs later with the client's backend.

[Docker guide](../../../README.md#quick-start-with-docker) · [Staging handoff](STAGING_HANDOFF.md) · [AC-23 matrix](AC-23_MATRIX.md) · [CLI guide](../../../plugins/larklink/README.md) · [Internal M3 rehearsal evidence](../../../artifacts/qa/2026-12-01_LARKLINK_M3_PREP/README.md)

## Preconditions

| # | Item | Evidence to keep |
| --- | --- | --- |
| P1 | Docker Engine and Compose v2 on the handoff host | Approved: this Windows host, Docker Desktop engine 29.10.1 in Linux containers mode, Compose v5.8.1 |
| P2 | Handoff image built from the intended commit | Commit SHA and `docker inspect larklink:local --format '{{.Id}}'` (image digest); the image embeds `/opt/larklink-build.json` and `/opt/larklink-source.zip` for replay |
| P3 | Ops configured with four key-bound identities | `docker/ops.env` keys loaded; actor names recorded (no env values in Git) |
| P4 | Reverse proxy approved per the [nginx rules](STAGING_HANDOFF.md#staging-environment-checklist): both method/path pairs reachable, other routes denied, headers preserved | Curl results for the check list |
| P5 | Sample DF service request opened through Ops per the role-ordered flow (operator intake → Founder sign → operator ready and key) | `larklink df status` revision, key list metadata |
| P6 | Backup of a clean SQLite state **taken while a staging key is active** | SHA-256 of the backup file; the active key's `keyId` |
| P7 | Rollback steps written down | `docker compose down`, restore the volume from the backup, reopen with the recorded digest |

**Approved decisions** · The Founder approved this Windows Desktop machine as the internal rehearsal host (no rented server or extra staff for the first run). The Founder doubles as Operator with two separate role keys: the Founder key records the sample signed order, and the operator key opens the profile, makes it Ready, and runs the process. The agent performs the technical steps and compiles the evidence for Founder review. The host choice is re-evaluated when a real client-staging network path and access schedule are known.

## Round 1 — Handoff image over HTTPS

Purpose: exercise the closed package, not the code. Sample profile, normal case only, through the approved HTTPS path.

1. Open the sample service request through Ops (`larklink df apply` intake) and complete the Founder sign step.
2. Make the request Ready and issue one request-scoped key inside the approved window.
3. Run the **normal** case as a plan row with `feed.check` (`idempotencyKey`, `readyReason`) and confirm `meets_policy`.
4. Resend the same request with the same idempotency key and payload; confirm the **same run ID**. Change the payload with that key; confirm a conflict.
5. `draft` → `approve` → `deliver`, then `larklink df export`: inspect the English PDF, JSON, and AC-23 appendix; repeat the export and confirm it preserves files with the same SHA-256.
6. Rotate the key (new key verifies GET for a known run), revoke the old key, and confirm **401**.
7. `access-revoke` the request; confirm any otherwise valid key receives **404**.
8. From the P6 backup (taken while a key was active): restore, then confirm **that same active key now returns 401**. This proves the restore truly revokes the old keys. Reissue only after the operator approves a new window.

## Round 2 — Isolated environment, all four cases

Purpose: verify the error-handling logic. Use the existing sample adapter (`readFeed` with the controlled `fetchRpc` fixture from the CLI tests) in an isolated environment so each scenario is controlled.

| # | Code | Controlled input | Required result |
| --- | --- | --- | --- |
| S1 | `normal` | Valid feed within freshness | `meets_policy` |
| S2 | `stale` | Observation older than `maxAgeSec` | `stale` |
| S3 | `rpc` | RPC time out or return an error | `unreadable`; sanitized failure evidence, no substitute price |
| S4 | `configuration` | Wrong decimals or syntactically valid wrong proxy | `config_mismatch` with the affected field |

Acceptance for the round:

- [ ] Four distinct run IDs recorded through `feed.check` rows; each row records `artifactRef`, `confirmedBy`, and `origin`.
- [ ] AC-22 replay for at least one case: a reviewer reconstructs the report from run records with the same build, inputs, block, observation time, and policy, and reaches the same value and conclusion.

## Record per round

| Field | Round 1 | Round 2 |
| --- | --- | --- |
| Environment (host, image / adapter) | | |
| Data source (RPC, fixture) | | |
| Commit SHA and image digest or adapter reference | | |
| Date and operator | | |
| Evidence directory | | |

Client application behavior (AC-23 on the client's staging backend) is a separate, later acceptance step once the signed order and client environment are ready.

## Evidence pack

Store under `artifacts/qa/<date>_LARKLINK_HANDOFF_REHEARSAL/` (restricted inputs stay out of Git):

1. Commit SHA, image digest, `docker compose ps` snapshot, and the approved proxy check results.
2. Round 1 results: normal case run ID, idempotency resend, export files with SHA-256, key rotation, revocation, and the restore test with the 401 confirmation.
3. Round 2 results: the four scenario rows with run IDs and evidence references, and the AC-22 replay.
4. Rollback steps as executed and the confirmed backup path.
