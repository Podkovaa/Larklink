# Larklink Feed Policy Check M3 Handoff Preparation

**1 December 2026 · Local handoff rehearsal verified · VND 0 new spend.** Windows/Node, SQLite, and four controlled RPC responses. [M3 decision](../../product/2026-12-01_LARKLINK_M3_PREP_APPROVAL.md)

## Handoff material

| Item | File |
| --- | --- |
| INT-01 backend integration | [API guide](../../../products/larklink/m3/API_GUIDE.md) · [Node client](../../../products/larklink/m3/client.mjs) |
| Staging connection and configuration | [Handoff](../../../products/larklink/m3/STAGING_HANDOFF.md) · [Backend example](../../../products/larklink/m3/staging-client.example.json) · [Request and policy example](../../../products/larklink/m3/staging-request.example.json) |
| Key lifecycle | [Issue, rotate, and revoke keys](../../../products/larklink/m3/STAGING_HANDOFF.md#issue-rotate-and-revoke-keys) |
| Four scenarios | [AC-23 matrix](../../../products/larklink/m3/AC-23_MATRIX.md) |

## Local rehearsal

| Case | API result | Sample backend |
| --- | --- | --- |
| Valid price | `meets_policy` | Continue with the decimal-string price. |
| Stale at 7,201 seconds | `stale / max_age_exceeded` | Route to review. |
| RPC timeout | `unreadable / rpc_timeout` | Route to review. |
| Six decimals instead of eight | `config_mismatch / decimals_mismatch` | Route to review. |

All cases used POST/GET. After a simulated lost POST response, the same key and payload returned the same run ID and `Location`. A new check on the same connection produced a new ID. [HTTP evidence](local-rehearsal.json)

Verified client and request scope, expiry, rotation, and revocation. A different request returned 404 and revoked or expired keys returned 401. Restore revoked staging keys in the backup before use. CORE-05 deletion removed request-scoped keys. The upgraded store read M2 keys and requests. [21/21 test log](acceptance-results.tap)

## Rebuild and pending client confirmation

Use `archiveCommand` to recreate the ZIP and verify SHA-256. The rebuilt hash matched the tested package. From the extracted folder, run `node --test products/larklink/m3/acceptance.test.mjs` for the local rehearsal. [Build manifest](build-manifest.json)

Confirm the private HTTPS route, staging flow and backend version, policy, operator, endpoint and key window, polling timeouts, and support contact with the client. Client AC-23 remains Not checked. Signing and staging follow Founder authorization and client scheduling. [M3 build plan](../../../Functions/Larklink%20Feed%20Policy%20Check/BUILD_PLAN_FEED_POLICY_CHECK.md)
