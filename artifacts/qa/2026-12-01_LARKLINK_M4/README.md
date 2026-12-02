# Local M4 CLI Acceptance

**1 December 2026 · Windows local · Node.js v24.15.0 · 26/26 passed · VND 0 new spend.** Four M4 checks and 22 DF regressions from M0 through E2E. [M4 approval](../../product/2026-12-01_LARKLINK_M4_LOCAL_APPROVAL.md)

| Area | Evidence |
| --- | --- |
| INT-02 catalog | ETH/USD, BTC/USD, and LINK/USD on Ethereum Mainnet plus ETH/USD on Arbitrum One. Checked proxy, heartbeat, deviation, and decimals against the directory. |
| O01 health check | The standalone ZIP verified all four feeds over live RPC at the recorded time. Fixtures confirmed that timeout or staleness on one row did not discard other results. |
| O02 integration check | The ZIP passed two live samples on Ethereum and Arbitrum One. Fixtures covered metadata, chain and decimals mismatches, price bounds and precision, down sequencer, recovery grace, stale blocks, and uninitialized data. |
| DF regression | Local E2E covered requests, keys, four scenarios, reports, AC-22 replay, reconciliation, and retention. |

[Live RPC checks](public-rpc-checks.json) · [Test log](acceptance-results.tap) · [DF regression evidence](df-regression.json)

## Download and rebuild

The [local CLI ZIP](larklink-m4-local.zip) contains M4, instructions, sample settings, test fixtures, and the shared reader and evaluator. The manifest records the commit and SHA-256. The rebuilt ZIP matched the original hash. From the extracted root, run `node products/larklink/m4/main.mjs --help`. [ZIP manifest](build-manifest.json) · [Regression manifest](regression-manifest.json) · [CLI guide](../../../products/larklink/m4/README.md)

Client-side M3 awaits an order and staging AC-23. L2 release requires a real order, client-data separation and security review, and Founder approval. [M4 release conditions](../../../Functions/Larklink%20Feed%20Policy%20Check/BUILD_PLAN_FEED_POLICY_CHECK.md)
