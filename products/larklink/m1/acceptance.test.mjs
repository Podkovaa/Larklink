import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { demoPolicy } from '../m0/demo-policy.mjs';
import { readFeed } from '../m0/rpc.mjs';
import { startLocalApi } from './server.mjs';
import { openStore } from './store.mjs';

const build = process.env.LARKLINK_M1_TEST_MANIFEST
  ? JSON.parse(await readFile(process.env.LARKLINK_M1_TEST_MANIFEST, 'utf8'))
  : { buildId: 'fixture', environment: 'Windows local (Node.js)' };
const path = '/v1/feed-checks';
const clock = () => Date.parse('2026-11-27T03:30:00Z') / 1000;
const source = {
  chainId: 1, proxy: demoPolicy.proxy, roundId: '42', decimals: 8,
  answer: '234567890123', updatedAt: clock() - 3600,
};
const input = requestId => ({ requestId, policyId: demoPolicy.policyId, policyVersion: demoPolicy.policyVersion });
const payload = (token, key, body) => ({
  method: 'POST',
  headers: { authorization: 'Bearer ' + token, 'idempotency-key': key, 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

async function http(url, route, options) {
  const response = await fetch(url + route, { ...options, signal: AbortSignal.timeout(7_000) });
  return { status: response.status, location: response.headers.get('location'), body: await response.json() };
}
const post = (url, token, key, body) => http(url, path, payload(token, key, body));
const get = (url, token, location) => http(url, location, { headers: { authorization: 'Bearer ' + token } });

async function waitForResult(url, token, location) {
  for (let attempt = 0; attempt < 100; attempt++) {
    const result = await get(url, token, location);
    assert.equal(result.status, 200);
    if (result.body.runStatus !== 'running') return result;
    await delay(25);
  }
  assert.fail('Run did not reach a terminal state');
}

function addRequest(store, id, customer = 'SAMPLE-A', ready = true) {
  store.createRequest({
    id, customer, policy: demoPolicy, operator: 'fixture-operator',
    intake: {
      contactRole: 'Product Lead', contactChannel: 'pilot@example.com', purpose: 'Internal check',
      scope: 'Feed only', deliverable: 'Evidence', recipient: 'Product Lead', assignee: 'Fixture',
      approvalRef: 'fixture-ref',
    },
  });
  if (ready) markReady(store, id);
}

function markReady(store, id, retry = null) {
  store.ready(id, store.requestStatus(id).revision, 'fixture-operator', 'fixture readiness approval', retry);
}

function fault(database, sql) {
  const db = new DatabaseSync(database);
  try {
    db.exec(sql);
  } finally {
    db.close();
  }
}

function runCount(database) {
  const db = new DatabaseSync(database);
  try {
    return db.prepare('SELECT COUNT(*) AS count FROM runs').get().count;
  } finally {
    db.close();
  }
}

async function setup(t, read, observedClock = clock) {
  const dir = await mkdtemp(join(tmpdir(), 'larklink-m1-'));
  const database = join(dir, 'runs.sqlite');
  const store = openStore(database);
  let api;
  t.after(async () => {
    await api?.close();
    store.close();
    await rm(dir, { recursive: true, force: true });
  });
  const { token } = store.issueKey('SAMPLE-A');
  const other = store.issueKey('SAMPLE-B').token;
  if (read) api = await startLocalApi({ database, read, build, clock: observedClock, reportError: () => {} });
  return { database, store, api, token, other };
}

test('T7: concurrent and sequential idempotency, conflict and scoped key rotation', async t => {
  const gate = Promise.withResolvers();
  const { database, store, api: { url }, token, other } = await setup(t, async () => {
    await gate.promise;
    return source;
  });
  const id = 'HS-M1-T7';
  addRequest(store, id);
  addRequest(store, 'HS-M1-T7-B', 'SAMPLE-B');
  let calls;
  try {
    calls = await Promise.all(Array.from({ length: 12 }, () => post(url, token, 'repeat', input(id))));
  } finally {
    gate.resolve();
  }
  const first = calls[0];
  for (const response of calls) {
    assert.equal(response.status, 202);
    assert.equal(response.body.runId, first.body.runId);
    assert.equal(response.location, first.location);
  }
  assert.equal(first.body.runStatus, 'running');
  assert.equal(first.body.evidenceId, null);
  assert.equal(first.body.observation, null);
  await waitForResult(url, token, first.location);
  assert.equal(store.requestStatus(id).state, 'review');
  const reordered = { policyVersion: demoPolicy.policyVersion, policyId: demoPolicy.policyId, requestId: id };
  const sequential = await post(url, token, 'repeat', reordered);
  assert.equal(sequential.status, 202);
  assert.equal(sequential.body.runId, first.body.runId);
  assert.equal(sequential.location, first.location);
  assert.equal(sequential.body.runStatus, 'completed');
  const conflict = await post(url, token, 'repeat', { ...input(id), policyVersion: 'another-version' });
  assert.equal(conflict.status, 409);
  assert.equal(conflict.body.error.code, 'idempotency_conflict');
  assert.equal(runCount(database), 1);
  const rotated = store.issueKey('SAMPLE-A');
  const afterRotation = await post(url, rotated.token, 'repeat', input(id));
  assert.equal(afterRotation.body.runId, first.body.runId);
  const separate = await post(url, other, 'repeat', input('HS-M1-T7-B'));
  assert.equal(separate.status, 202);
  assert.notEqual(separate.body.runId, first.body.runId);
  assert.equal(runCount(database), 2);
});

test('T8: new run, operator-approved retry, request access and key revocation', async t => {
  const gate = Promise.withResolvers();
  let count = 0;
  const { store, database, api: { url }, token, other } = await setup(t, async () => {
    count++;
    if (count === 1) await gate.promise;
    return count === 2 ? { ...source, error: 'rpc_timeout' } : source;
  }, () => clock() + count);
  const id = 'HS-M1-T8';
  addRequest(store, id, 'SAMPLE-A', false);
  let first;
  try {
    const beforeReady = await post(url, token, 'first', input(id));
    assert.equal(beforeReady.body.error.code, 'request_not_ready');
    markReady(store, id);
    const unapproved = await post(url, token, 'first', { ...input(id), policyVersion: 'missing' });
    assert.equal(unapproved.body.error.code, 'policy_not_approved');
    first = await post(url, token, 'first', input(id));
    assert.equal(first.status, 202);
    const busy = await post(url, token, 'next', input(id));
    assert.equal(busy.status, 409);
    assert.equal(busy.body.error.code, 'run_in_progress');
    assert.equal(runCount(database), 1);
  } finally {
    gate.resolve();
  }
  const firstResult = await waitForResult(url, token, first.location);
  markReady(store, id);
  const deniedRetry = await post(url, token, 'next', { ...input(id), retryOfRunId: first.body.runId });
  assert.equal(deniedRetry.body.error.code, 'retry_not_allowed');
  const next = await post(url, token, 'next', input(id));
  assert.equal(next.status, 202);
  assert.notEqual(next.body.runId, first.body.runId);
  const failed = await waitForResult(url, token, next.location);
  assert.equal(failed.body.observationResult, 'unreadable');
  assert.equal(failed.body.runStatus, 'system_error');
  markReady(store, id, next.body.runId);
  const retry = await post(url, token, 'retry', { ...input(id), retryOfRunId: next.body.runId });
  assert.equal(retry.status, 202);
  assert.equal(retry.body.retryOfRunId, next.body.runId);
  assert.notEqual(retry.body.runId, next.body.runId);
  const restored = await waitForResult(url, token, retry.location);
  assert.equal(restored.body.observationResult, 'meets_policy');
  assert.notEqual(restored.body.observation.observedAt, firstResult.body.observation.observedAt);
  assert.deepEqual(await get(url, token, next.location), failed);
  assert.equal(runCount(database), 3);
  const missing = await get(url, other, path + '/LC-00000000-0000-4000-8000-000000000000');
  assert.equal(missing.status, 404);
  assert.deepEqual(await get(url, other, retry.location), missing);
  assert.deepEqual(await post(url, other, 'retry', input(id)), missing);
  const revokedKey = store.issueKey('SAMPLE-A');
  assert.equal(store.revokeKey(revokedKey.keyId), true);
  const denied = await get(url, revokedKey.token, retry.location);
  assert.equal(denied.status, 401);
  assert.deepEqual(denied.body, { error: { code: 'invalid_credentials' } });
  store.revokeRequest(id, 'fixture-operator', 'fixture access withdrawn');
  assert.deepEqual(await get(url, token, retry.location), missing);
  assert.deepEqual(await post(url, token, 'retry', { ...input(id), retryOfRunId: next.body.runId }), missing);
});

test('PLT-02: transactional rollback on acceptance and retry after evidence-write failure', async t => {
  const { database, store, api: { url }, token } = await setup(t, async () => source);
  const id = 'HS-M1-WRITE';
  addRequest(store, id);
  fault(database, `CREATE TRIGGER fail_accept BEFORE INSERT ON request_history
    WHEN NEW.reason='run_accepted' BEGIN SELECT RAISE(ABORT, 'fixture storage fault'); END;`);
  const failed = await post(url, token, 'accept', input(id));
  assert.equal(failed.status, 503);
  assert.equal(failed.body.error.code, 'service_unavailable');
  assert.equal(store.requestStatus(id).state, 'ready');
  assert.equal(runCount(database), 0);
  fault(database, `DROP TRIGGER fail_accept;
    CREATE TRIGGER fail_evidence BEFORE UPDATE OF evidence ON runs
    WHEN NEW.state = 'completed' BEGIN SELECT RAISE(ABORT, 'fixture evidence fault'); END;`);
  const accepted = await post(url, token, 'accept', input(id));
  assert.equal(accepted.status, 202);
  const result = await waitForResult(url, token, accepted.location);
  assert.equal(result.body.runStatus, 'system_error');
  assert.equal(result.body.reasonCode, 'evidence_write_failed');
  assert.equal(result.body.observationResult, null);
  const stored = store.evidence(result.body.runId);
  assert.equal(stored.evidence.evidenceId, result.body.evidenceId);
  assert.deepEqual(stored.evidence.source, source);
  assert.equal(stored.sha256, createHash('sha256').update(JSON.stringify(stored.evidence)).digest('hex'));
  assert.equal(store.requestStatus(id).state, 'review');
  assert.equal(runCount(database), 1);
});

test('PLT-02: killed worker, queued job resumes, started job finalizes once on restart', { timeout: 15_000 }, async t => {
  const { database, store, token } = await setup(t);
  addRequest(store, 'HS-M1-STARTED');
  addRequest(store, 'HS-M1-QUEUED');
  const script = [
    'import { startLocalApi } from ' + JSON.stringify(new URL('./server.mjs', import.meta.url).href),
    "const api = await startLocalApi({ database: process.argv[1], build: {buildId:'crash-fixture'},",
    "  read: async () => { process.send({claimed:true}); return new Promise(() => {}); } });",
    'process.send({url:api.url});',
  ].join('\n');
  const child = spawn(process.execPath, ['--input-type=module', '-e', script, database],
    { stdio: ['ignore', 'ignore', 'inherit', 'ipc'] });
  const exited = once(child, 'close');
  let first;
  let second;
  try {
    const [{ url }] = await once(child, 'message');
    const started = once(child, 'message');
    first = await post(url, token, 'start', input('HS-M1-STARTED'));
    assert.equal(first.status, 202);
    assert.deepEqual((await started)[0], { claimed: true });
    second = await post(url, token, 'queue', input('HS-M1-QUEUED'));
    assert.equal(second.status, 202);
    await assert.rejects(startLocalApi({ database, build }), /worker already owns/i);
  } finally {
    child.kill();
    await exited;
  }
  let reads = 0;
  const resumed = await startLocalApi({ database, build, clock, read: async () => { reads++; return source; } });
  try {
    const interrupted = await waitForResult(resumed.url, token, first.location);
    assert.equal(interrupted.body.runStatus, 'system_error');
    assert.equal(interrupted.body.observationResult, null);
    assert.equal(interrupted.body.reasonCode, 'run_interrupted');
    const stored = store.evidence(first.body.runId);
    assert.ok(stored.evidence.recoveredAt);
    assert.equal(store.requestStatus('HS-M1-STARTED').state, 'review');
    const finished = await waitForResult(resumed.url, token, second.location);
    assert.equal(finished.body.observationResult, 'meets_policy');
    assert.equal(reads, 1);
    assert.equal(runCount(database), 2);
    const replay = await post(resumed.url, token, 'queue', input('HS-M1-QUEUED'));
    assert.equal(replay.body.runId, second.body.runId);
    assert.equal(replay.body.evidenceId, finished.body.evidenceId);
  } finally {
    await resumed.close();
  }
});

test('INT-01: HTTP input validation and stable errors', async t => {
  const { token, store, api: { url } } = await setup(t, async () => source);
  const id = 'HS-M1-INPUT';
  addRequest(store, id);
  for (const [key, body] of [['bad key', input(id)], ['valid', { ...input(id), rpc: 'rejected' }],
    ['valid', { ...input(id), policyVersion: 1 }], ['valid', { ...input(id), retryOfRunId: null }],
    ['valid', { ...input(id), policyVersion: 'x'.repeat(5000) }]]) {
    const result = await post(url, token, key, body);
    assert.equal(result.status, 400);
    assert.equal(result.body.error.code, 'invalid_input');
  }
  const forged = await post(url, 'x'.repeat(43), 'valid', input(id));
  assert.equal(forged.status, 401);
  const valid = await post(url, token, 'valid', input(id));
  assert.equal(valid.status, 202);
});

test('INT-01 / T2, T4, T3: observed stale, RPC timeout and wrong decimals over local HTTP', async t => {
  const block = { number: '0x42', hash: '0x' + 'a'.repeat(64) };
  const word = number => BigInt(number).toString(16).padStart(64, '0');
  let mode;
  const rpc = createServer(async (request, response) => {
    let body = '';
    for await (const chunk of request) body += chunk;
    const { id, method, params } = JSON.parse(body);
    if (mode === 'rpc_timeout' && method === 'eth_call') return;
    const decimals = mode === 'decimals_mismatch' ? 6 : 8;
    const round = [42, source.answer, clock() - 7202, clock() - 7201, 42].map(word).join('');
    const result = method === 'eth_chainId' ? '0x1' : method === 'eth_getBlockByNumber' ? block
      : '0x' + (params[0].data === '0x313ce567' ? word(decimals) : round);
    response.setHeader('content-type', 'application/json');
    response.end(JSON.stringify({ jsonrpc: '2.0', id, result }));
  });
  rpc.listen(0, '127.0.0.1');
  await once(rpc, 'listening');
  t.after(() => new Promise(resolve => {
    rpc.close(resolve);
    rpc.closeAllConnections();
  }));
  const fixtureUrl = 'http://127.0.0.1:' + rpc.address().port;
  const { store, token, api: { url } } = await setup(t, policy => readFeed(policy, {
    fetchRpc: (_url, options) => fetch(fixtureUrl, options), timeoutMs: 250,
  }));
  const results = [];
  for (const [testId, reason, expected, status] of [
    ['T2', 'max_age_exceeded', 'stale', 'completed'],
    ['T4', 'rpc_timeout', 'unreadable', 'system_error'],
    ['T3', 'decimals_mismatch', 'config_mismatch', 'completed'],
  ]) {
    mode = reason;
    const requestId = 'HS-M1-API-' + testId;
    addRequest(store, requestId);
    const accepted = await post(url, token, 'fixture-' + testId, input(requestId));
    assert.equal(accepted.status, 202);
    assert.equal(accepted.body.runStatus, 'running');
    const result = await waitForResult(url, token, accepted.location);
    assert.equal(result.body.runStatus, status);
    assert.equal(result.body.observationResult, expected);
    assert.equal(result.body.reasonCode, reason);
    assert.ok(result.body.evidenceId);
    assert.equal(store.requestStatus(requestId).state, 'review');
    if (expected === 'stale') {
      assert.equal(result.body.observation.ageSec, 7201);
      assert.equal(result.body.observation.price, '2345.67890123');
    } else {
      assert.equal(result.body.observation, null);
    }
    assert.doesNotMatch(JSON.stringify(result), /publicnode|https?:\/\/|attempts|rpcHost|roundId/);
    const stored = store.evidence(result.body.runId);
    assert.equal(stored.evidence.evidenceId, result.body.evidenceId);
    assert.ok(stored.evidence.source.attempts.length > 0);
    results.push({ testId, accepted, result, evidence: stored });
  }
  if (process.env.LARKLINK_M1_HTTP_EVIDENCE) {
    await writeFile(process.env.LARKLINK_M1_HTTP_EVIDENCE, JSON.stringify({
      recordedAt: new Date().toISOString(), method: 'Local API HTTP against controlled local JSON-RPC',
      build, testData: 'fixture', results,
    }, null, 2) + '\n', { flag: 'wx' });
  }
});
