import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { checkBatch } from './check.mjs';
import { getFeed, getNetwork, listFeeds } from './catalog.mjs';

const now = 1796093500;
const eth = 'ETH-USD-ETHEREUM';
const btc = 'BTC-USD-ETHEREUM';
const link = 'LINK-USD-ETHEREUM';
const arb = 'ETH-USD-ARBITRUM';
const hash = '0x' + 'a'.repeat(64);
const uint = value => BigInt.asUintN(256, BigInt(value)).toString(16).padStart(64, '0');
const hex = value => '0x' + value.toString(16);

function fixture(options = {}) {
  const calls = [];
  const fetchRpc = async (input, request) => {
    assert.equal(request.redirect, 'error');
    const { id, method, params } = JSON.parse(request.body);
    calls.push({ method, params });
    const arbHost = new URL(input).hostname === 'arb1.arbitrum.io';
    const sequence = arbHost && params[0]?.to === getNetwork(42161).sequencerProxy;
    const blockTime = now - (options.blockAge ?? 1);
    let result;
    if (method === 'eth_chainId') result = hex(options.chainId ?? (arbHost ? 42161 : 1));
    else if (method === 'eth_getBlockByNumber') result = { number: '0x42', hash, timestamp: hex(blockTime) };
    else if (method === 'eth_call' && params[0].data === '0x313ce567') {
      if (options.numeric && typeof params[1] === 'object') {
        return Response.json({ jsonrpc: '2.0', id, error: { code: -32602 } });
      }
      result = '0x' + uint(options.decimals ?? 8);
    } else {
      assert.equal(method, 'eth_call');
      assert.equal(params[0].data, '0xfeaf968c');
      if (options.failedProxy === params[0].to) throw new DOMException('PRIVATE_RPC_DETAIL', 'TimeoutError');
      const priceUpdate = now - (options.age ?? 500);
      const start = options.sequenceStart ?? blockTime - (options.since ?? 3601);
      const parts = sequence ? [12, options.answer ?? 0, start, start, 12]
        : [42, options.price ?? 234567890123n, priceUpdate - 1, priceUpdate, 42];
      result = '0x' + parts.map(uint).join('');
    }
    return Response.json({ jsonrpc: '2.0', id, result });
  };
  return { calls, clock: () => now, fetchRpc };
}

function integrationRow(feedId = eth, overrides = {}) {
  const { chainId, proxy, decimals, unit } = getFeed(feedId);
  return { feedId, expected: {
    chainId, proxy: proxy.toLowerCase(), decimals, unit, maxAgeSec: 7200,
    minPrice: '1.0', maxPrice: '100000.0', ...overrides,
  }, ...(feedId === arb ? { sequencer: { gracePeriodSec: 3600, maxBlockAgeSec: 120 } } : {}) };
}

test('O01 / INT-02: catalog and per-feed health, with stale and RPC failures isolated', async () => {
  assert.deepEqual(listFeeds().map(feed => feed.feedId), [eth, btc, link, arb]);
  const rpc = fixture({ failedProxy: getFeed(btc).proxy });
  const result = await checkBatch('health', { feeds: [
    { feedId: eth, maxAgeSec: 500 }, { feedId: btc }, { feedId: link, maxAgeSec: 499 },
    { feedId: 'NOT-IN-REGISTRY' }, { feedId: arb },
  ] }, rpc);
  assert.deepEqual(result.results.map(row => [row.status, row.reasonCode]), [
    ['meets_policy', null], ['unreadable', 'rpc_timeout'], ['stale', 'max_age_exceeded'],
    ['invalid_input', 'unknown_feed'], ['meets_policy', null],
  ]);
  assert.deepEqual(result.summary, { total: 5, usable: 2, invalid: 1 });
  assert.equal(result.results[4].sequencer.status, 'passed');
  assert.doesNotMatch(JSON.stringify(result), /PRIVATE_RPC_DETAIL|attempts/);
});

test('O02: exact decimal bounds, supplied metadata and observed decimals have separate checks', async () => {
  const good = integrationRow(eth, { minPrice: '2345.678901230', maxPrice: '2345.67890123' });
  const outside = integrationRow(eth, { minPrice: '2345.678901230000000001' });
  const mismatch = integrationRow(eth, { chainId: 42161, unit: 'EUR/ETH', decimals: 6 });
  const invalid = integrationRow(eth, { minPrice: '1e-1' });
  const rpc = fixture();
  const result = await checkBatch('integration', { checks: [good, outside, mismatch, invalid] }, rpc);
  assert.deepEqual(result.results.map(row => row.reasonCode),
    [null, 'price_out_of_bounds', 'integration_metadata_mismatch', 'invalid_expected_policy']);
  assert.deepEqual(result.results[2].differences, ['chainId','decimals','unit']);
  assert.equal(result.results[1].observation.price, '2345.67890123');
  assert.equal(result.results[1].usable, false);
  assert.equal(rpc.calls.filter(row => row.method === 'eth_chainId').length, 2);
  const liveDecimals = await checkBatch('integration', { checks: [good] }, fixture({ decimals: 6 }));
  assert.equal(liveDecimals.results[0].reasonCode, 'decimals_mismatch');
  assert.equal(liveDecimals.results[0].observedDecimals, 6);
  const chain = await checkBatch('integration', { checks: [good] }, fixture({ chainId: 2 }));
  assert.equal(chain.results[0].reasonCode, 'chain_mismatch');
});

test('O02: sequencer down, grace boundary, uninitialized, stale block, RPC error and pinned fallback', async () => {
  const row = integrationRow(arb);
  for (const [options, code] of [
    [{ answer: 1 }, 'sequencer_down'], [{ since: 3600 }, 'sequencer_grace_period'],
    [{ since: 3601 }, null], [{ sequenceStart: 0 }, 'sequencer_data_invalid'],
    [{ sequenceStart: now }, 'sequencer_data_invalid'], [{ blockAge: 121 }, 'sequencer_block_stale'],
    [{ failedProxy: getNetwork(42161).sequencerProxy }, 'rpc_timeout'],
  ]) {
    const rpc = fixture(options);
    const result = (await checkBatch('integration', { checks: [row] }, rpc)).results[0];
    assert.equal(result.reasonCode, code);
    assert.equal(result.usable, code === null);
    const calls = rpc.calls.filter(call => call.method === 'eth_call');
    assert.equal(calls.length, 3);
    assert.ok(calls.every(call => call.params[1].blockHash === hash));
  }
  const numeric = fixture({ numeric: true });
  const result = (await checkBatch('integration', { checks: [row] }, numeric)).results[0];
  assert.equal(result.block.pinning, 'number_with_hash_check');
  assert.equal(result.usable, true);
  const actualCalls = numeric.calls.filter(call => call.method === 'eth_call');
  assert.deepEqual(actualCalls.slice(1).map(call => call.params[1]), ['0x42', '0x42', '0x42']);
  const noPolicy = { ...row, sequencer: undefined };
  assert.equal((await checkBatch('integration', { checks: [noPolicy] }, fixture())).results[0].reasonCode,
    'invalid_sequencer_policy');
});

test('CLI entry point: help, catalog, JSON output and exit codes', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'larklink-m4-'));
  const main = fileURLToPath(new URL('./main.mjs', import.meta.url));
  const run = (...args) => spawnSync(process.execPath, [main, ...args], { encoding: 'utf8', windowsHide: true });
  try {
    assert.match(run('--help').stdout, /Larklink Feed Policy Check/);
    assert.equal(run('list').status, 0);
    assert.equal(JSON.parse(run('list').stdout).feeds.length, 4);
    const config = join(dir, 'integration.json');
    await writeFile(config, JSON.stringify({ checks: [integrationRow(eth, { unit: 'EUR/ETH' })] }));
    const mismatch = run('integration', config);
    assert.equal(mismatch.status, 1);
    assert.equal(JSON.parse(mismatch.stdout).results[0].usable, false);
    await writeFile(config, '{"feeds":[{"feedId":"not-known","rpcUrl":"SECRET_DO_NOT_ECHO"}]}');
    const invalid = run('health', config);
    assert.equal(invalid.status, 2);
    assert.equal(JSON.parse(invalid.stdout).results[0].status, 'invalid_input');
    assert.doesNotMatch(invalid.stdout + invalid.stderr, /SECRET_DO_NOT_ECHO/);
    await writeFile(config, '{broken');
    assert.equal(run('health', config).status, 2);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
