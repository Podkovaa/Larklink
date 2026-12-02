# Larklink Feed Policy Check M0 Acceptance

**1 December 2026 · T1–T6 and AC-18 passed · VND 0 new spend.** Windows local, Node.js v24.15.0. Request `HS-M0-20261201-001`, policy `ETH-USD-M0-INTERNAL` v1. [M0 decision](../../product/2026-12-01_LARKLINK_M0_APPROVAL.md)

## T1–T6 fixtures

| Test | Acceptance IDs | Evidence |
| --- | --- | --- |
| T1 | AC-06, AC-07, AC-10, AC-21 | Exact scaled price. Ages 3,600 and 7,200 pass. Lowercase proxy matches. Age 601 gives different outcomes under 600- and 900-second policies. Missing policy blocks Ready. |
| T2 | AC-08 | Age 7,201 is Stale with price and age retained. |
| T3 | AC-09, AC-10 | Chain, proxy, and decimals mismatches use separate reason codes. |
| T4 | AC-12, AC-24 | RPC timeout and error produce Unreadable, sanitized evidence, and review. |
| T5 | AC-11 | Zero and negative prices, zero and future timestamps, and incomplete ABI yield Invalid data. |
| T6 | AC-24 | Missing proxy blocks the run. Missing observation time gives an empty outcome. Interrupting a child process after recording queued work is recovered as `run_interrupted` with an empty result and recovery evidence. |

Additional PLT-01 testing verified that when RPC rejects a hash argument, both calls use the same block number and a changed hash is detected. **7/7** cases passed on the archived package. [TAP log](fixture-results.tap)

## AC-18 live read

| Field | Observed result |
| --- | --- |
| Run | `LC-M0-174f3aee-a920-4d86-9cf0-45c80ce9f6c4` |
| Evidence | `EV-M0-174f3aee-a920-4d86-9cf0-45c80ce9f6c4` |
| Source | `ethereum-rpc.publicnode.com`, Ethereum Mainnet, chain 1 |
| Proxy | `0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419` |
| Block | 26,532,012 · `0x9586ebefe62a98ec348e228f5afbd9ea80f628c10c10efa3424bb34dd1a32b39` |
| Round and decimals | `129127208515966897910` · 8 |
| Update and observation | 01:07:11 UTC and 01:34:59 UTC on 1 December 2026 |
| Price | 1,658.34313338 USD/ETH |
| Outcome | `meets_policy` · age 1,668 seconds, limit 7,200 seconds |

`decimals()` and `latestRoundData()` shared a block hash with `requireCanonical: true`. Replaying four stored responses at the original observation time reproduced decoded data, price, age, and outcome. Client application status was Not checked. [Original evidence](AC-18-evidence.json)

## Rebuild the package

Run `archiveCommand` in the manifest from the repository and verify the ZIP SHA-256. Extract into `source`, put the manifest in its parent, and run `command` from `source` for a new observation. To run fixtures, use `node --test products/larklink/m0/acceptance.test.mjs`. To recover an interrupted process, use `node products/larklink/m0/main.mjs recover ../evidence <run-id>`.

| Record | SHA-256 |
| --- | --- |
| ZIP from `fc834527b2438727fdf70642d8daba7b8e1a112d` | `038eb901e445f864c064fe624805aa33bd25fbfdf675711657a82a33397a960c` |
| `AC-18-evidence.json` | `53065495daa07ddff23f9fbfdb8274edc681ab319a01a6fbe7c8dca95a63bfd2` |

Rebuilding the ZIP from that commit reproduced the tested hash. [Build manifest](build-manifest.json)
