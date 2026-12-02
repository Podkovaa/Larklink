import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { setTimeout as delay } from 'node:timers/promises';
import { test } from 'node:test';
import { demoPolicy } from './demo-policy.mjs';
import { evaluate, preparePolicy } from './policy.mjs';
import { readFeed } from './rpc.mjs';
import { recoverFeedCheck, runFeedCheck } from './run.mjs';

const observedAt = Date.parse('2026-11-27T03:30:00Z') / 1000;
const fixture = { ...demoPolicy, policyId: 'ETH-USD-TEST-7200' };
const policy = preparePolicy(fixture);
const valid = {
  chainId: 1, proxy: policy.proxy, decimals: 8, roundId: '42',
  answer: '234567890123', updatedAt: observedAt - 3_600,
};
const resultOf = (changes, snapshot = policy) => evaluate(snapshot, { ...valid, ...changes }, observedAt);
const block = { number: '0x42', hash: '0x' + 'a'.repeat(64) };
const uint = value => BigInt.asUintN(256, BigInt(value)).toString(16).padStart(64, '0');
const round = (answer = valid.answer, updatedAt = valid.updatedAt) =>
  '0x' + [42, answer, updatedAt - 1, updatedAt, 42].map(uint).join('');

function rpcFixture(overrides = {}) {
  const values = {
    eth_chainId: '0x1',
    eth_getBlockByNumber: block,
    '0x313ce567': '0x' + uint(8),
    '0xfeaf968c': round(),
    ...overrides,
  };
  return async (_url, request) => {
    const { id, method, params } = JSON.parse(request.body);
    const key = method === 'eth_call' ? params[0].data : method;
    const value = typeof values[key] === 'function' ? values[key](params) : values[key];
    if (value instanceof Error) throw value;
    const body = value?.error ? value : { result: value };
    return Response.json({ jsonrpc: '2.0', id, ...body });
  };
}

test('T1 / AC-06, AC-07, AC-10, AC-21: exact price, boundary, case and policy snapshot', async () => {
  const source = await readFeed(policy, { fetchRpc: rpcFixture() });
  assert.equal(source.block.pinning, 'hash');
  assert.equal(source.attempts.filter(call => call.method === 'eth_call').length, 2);
  for (const attempt of source.attempts.filter(call => call.method === 'eth_call')) {
    assert.deepEqual(attempt.params[1], { blockHash: block.hash, requireCanonical: true });
  }
  const result = evaluate(policy, source, observedAt);
  assert.equal(result.observationResult, 'meets_policy');
  assert.equal(result.observation.price, '2345.67890123');
  assert.equal(result.observation.answer, valid.answer);
  assert.equal(result.observation.updatedAt, '2026-11-27T02:30:00.000Z');
  assert.equal(result.observation.observedAt, '2026-11-27T03:30:00.000Z');
  assert.equal(resultOf({ updatedAt: observedAt - 7_200 }).observationResult, 'meets_policy');
  const lower = preparePolicy({ ...fixture, proxy: fixture.proxy.toLowerCase() });
  assert.equal(evaluate(lower, valid, observedAt).observationResult, 'meets_policy');
  for (const [limit, expected] of [[600, 'stale'], [900, 'meets_policy']]) {
    const snapshot = preparePolicy({ ...fixture, businessMaxSec: limit });
    assert.equal(resultOf({ updatedAt: observedAt - 601 }, snapshot).observationResult, expected);
  }
  assert.throws(() => preparePolicy(null), /unapproved/);
  assert.throws(() => preparePolicy({ ...fixture, approvedBy: '' }), /unapproved/);
});

test('T2 / AC-08: 7201 seconds is stale with the observation preserved', () => {
  const result = resultOf({ updatedAt: observedAt - 7_201 });
  assert.equal(result.observationResult, 'stale');
  assert.equal(result.reasonCode, 'max_age_exceeded');
  assert.equal(result.observation.ageSec, 7_201);
  assert.equal(result.observation.price, '2345.67890123');
});

test('T3 / AC-09, AC-10: chain, proxy and decimals produce distinct mismatch reasons', async () => {
  const wrongChain = await readFeed(policy, { fetchRpc: rpcFixture({ eth_chainId: '0x2' }) });
  assert.equal(wrongChain.attempts.length, 1);
  const wrongDecimals = await readFeed(policy, { fetchRpc: rpcFixture({ '0x313ce567': '0x' + uint(6) }) });
  for (const [source, reason] of [
    [wrongChain, 'chain_mismatch'],
    [{ ...valid, proxy: '0x' + 'a'.repeat(40) }, 'proxy_mismatch'],
    [wrongDecimals, 'decimals_mismatch'],
  ]) {
    const result = evaluate(policy, source, observedAt);
    assert.equal(result.observationResult, 'config_mismatch');
    assert.equal(result.reasonCode, reason);
    assert.equal(result.observation, null);
  }
});

test('T4 / AC-12, AC-24: timeout and RPC errors are unreadable and redacted', async () => {
  const timeout = new DOMException('seeded private URL', 'TimeoutError');
  for (const [failure, reason] of [
    [timeout, 'rpc_timeout'],
    [{ error: { code: -32000, message: 'seeded private URL' } }, 'rpc_error'],
  ]) {
    const source = await readFeed(policy, { fetchRpc: rpcFixture({ '0xfeaf968c': failure }) });
    const result = evaluate(policy, source, observedAt);
    assert.equal(result.runStatus, 'system_error');
    assert.equal(result.observationResult, 'unreadable');
    assert.equal(result.reasonCode, reason);
    assert.equal(result.observation, null);
    assert.equal(result.reviewStatus, 'pending_review');
    assert.doesNotMatch(JSON.stringify(source), /seeded private URL/);
  }
});

test('T5 / AC-11: zero, negative, zero timestamp, future and partial ABI data are invalid', async () => {
  for (const [data, reason] of [
    [round(0), 'non_positive_answer'],
    [round(-1), 'non_positive_answer'],
    [round(valid.answer, 0), 'invalid_updated_at'],
    [round(valid.answer, observedAt + 1), 'invalid_updated_at'],
    ['0x' + uint(42), 'missing_feed_field'],
  ]) {
    const source = await readFeed(policy, { fetchRpc: rpcFixture({ '0xfeaf968c': data }) });
    const result = evaluate(policy, source, observedAt);
    assert.equal(result.observationResult, 'invalid_data');
    assert.equal(result.reasonCode, reason);
    assert.equal(result.observation, null);
  }
});

test('T6 / AC-24: missing proxy, missing clock and process kill before finalization', async () => {
  assert.throws(() => preparePolicy({ ...fixture, proxy: undefined }), /needs input/);
  const root = await mkdtemp(join(tmpdir(), 'larklink-m0-'));
  try {
    const noClock = await runFeedCheck(root, fixture, { fixture: true }, {
      read: async () => valid, clock: () => null,
    });
    assert.equal(noClock.evidence.runStatus, 'system_error');
    assert.equal(noClock.evidence.observationResult, null);
    assert.equal(noClock.evidence.reasonCode, 'observation_clock_unavailable');
    const script = [
      'import { runFeedCheck } from ' + JSON.stringify(new URL('./run.mjs', import.meta.url).href),
      'await runFeedCheck(process.argv[1], ' + JSON.stringify(fixture) +
        ', {fixture:true}, {read: () => new Promise(() => setInterval(() => {}, 1000))})',
    ].join('\n');
    const child = spawn(process.execPath, ['--input-type=module', '-e', script, root]);
    const exited = once(child, 'close');
    let interrupted;
    try {
      for (let retries = 0; retries < 200 && !interrupted; retries++) {
        const names = (await readdir(root)).filter(name => name !== noClock.evidence.runId);
        if (names.length && (await readdir(join(root, names[0]))).includes('pending.json')) {
          interrupted = names[0];
        }
        if (!interrupted) await delay(25);
      }
      assert.ok(interrupted, 'child persisted its pending record');
      await assert.rejects(recoverFeedCheck(root, interrupted), /still active/);
    } finally {
      child.kill();
      await exited;
    }
    const recovered = await recoverFeedCheck(root, interrupted);
    assert.equal(recovered.evidence.runStatus, 'system_error');
    assert.equal(recovered.evidence.observationResult, null);
    assert.equal(recovered.evidence.reasonCode, 'run_interrupted');
    assert.equal(recovered.evidence.recovery.observationSaved, false);
    await assert.rejects(recoverFeedCheck(root, interrupted), /already finalized/);
    const saved = JSON.parse(await readFile(join(root, interrupted, 'evidence.json'), 'utf8'));
    assert.deepEqual(saved, recovered.evidence);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('PLT-01: number fallback pins both calls and detects a changed block hash', async () => {
  for (const changes of [false, true]) {
    let blockReads = 0;
    const source = await readFeed(policy, { fetchRpc: rpcFixture({
      eth_getBlockByNumber: () => {
        blockReads++;
        return changes && blockReads === 3 ? { ...block, hash: '0x' + 'b'.repeat(64) } : block;
      },
      '0x313ce567': ([, tag]) => typeof tag === 'object'
        ? { error: { code: -32602, message: 'unsupported block tag' } }
        : '0x' + uint(8),
    }) });
    assert.equal(source.block.pinning, 'number_with_hash_check');
    assert.equal(blockReads, 3);
    assert.deepEqual(source.attempts.filter(call => call.method === 'eth_call').slice(1)
      .map(call => call.params[1]), [block.number, block.number]);
    assert.equal(source.error, changes ? 'block_changed' : undefined);
  }
});
