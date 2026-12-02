# Larklink Feed Policy Check CLI

M4 uses Larklink's feed reader and policy engine over public read-only RPC. It runs independently of the pilot API and Ops workspace. The local build includes **O01 Health check**, **O02 Integration check**, and the **INT-02 feed catalog**.

## Run locally

Use Node.js 24 from the repository or extracted CLI package root.

```powershell
node products/larklink/m4/main.mjs list
node products/larklink/m4/main.mjs health products/larklink/m4/health.sample.json
node products/larklink/m4/main.mjs integration products/larklink/m4/integration.sample.json
node --test products/larklink/m4/acceptance.test.mjs
```

The first three commands print JSON. `list` reads the local catalog. Both checks use public RPC. The tests use fixtures.

## O01 · Health check

Use `{ "feeds": [ ... ] }` with 1–50 items, each containing a catalog `feedId`. `maxAgeSec` defaults to the feed heartbeat and is inclusive. For Arbitrum One, optional `sequencer.gracePeriodSec` and `sequencer.maxBlockAgeSec` default to 3,600 and 120 seconds. Output includes each result and input index. One row failing does not discard other rows. [O01 example](health.sample.json)

## O02 · Integration check

Use `{ "checks": [ ... ] }` with 1–50 items. Each has `feedId` and `expected` containing `chainId`, `proxy`, `decimals`, `unit`, `maxAgeSec`, `minPrice`, and `maxPrice`. Use the application's configuration. The CLI checks chain, proxy, decimals, and unit against the catalog, then verifies chain and decimals over RPC.

Price bounds are inclusive decimal strings, compared exactly as scaled integers. On Arbitrum One, supply `sequencer.gracePeriodSec` and `sequencer.maxBlockAgeSec`. Price and sequencer data share a block. The check blocks a down sequencer, stale block, or active recovery grace period. At exactly the recovery grace threshold the result still indicates waiting. An uninitialized time or one later than the block is invalid sequencer data. [O02 example](integration.sample.json) · [Chainlink sequencer feeds](https://docs.chain.link/data-feeds/l2-sequencer-feeds)

## Results and exit codes

| Code | Meaning |
| --- | --- |
| `0` | All rows pass or `list` completes. |
| `1` | At least one row requires review, such as stale, RPC error, configuration mismatch, out-of-range price, or blocked sequencer. |
| `2` | Invalid syntax or configuration. A row-level error still produces per-row JSON. |

`usable: true` means the check passed. `usable: false` may still include an observation for comparison. Read `status`, `reasonCode`, `feedStatus`, and `sequencer` where present. Price and round ID are strings. Available observations include a block and UTC timestamps. Prefer a block hash when supported. If using a block number, verify the hash before and after reading.

## Feeds and data boundary

The catalog includes ETH/USD, BTC/USD, and LINK/USD on Ethereum Mainnet, plus ETH/USD on Arbitrum One. It pins the source, proxy, heartbeat, deviation, and lookup time per feed. Sample ages, bounds, and sequencer settings are rehearsal inputs. [Ethereum catalog](https://reference-data-directory.vercel.app/feeds-mainnet.json) · [Arbitrum catalog](https://reference-data-directory.vercel.app/feeds-ethereum-mainnet-arbitrum-1.json) · [Arbitrum RPC](https://docs.arbitrum.io/chain-info)

The CLI needs only M4 and the shared read and evaluation modules. It sends public read parameters to the configured network RPCs and returns observations and reason codes. Client requests, run storage, keys, and receipts stay in the pilot workflow.
