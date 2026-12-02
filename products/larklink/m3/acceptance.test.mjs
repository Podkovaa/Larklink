import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { promisify } from 'node:util';
import { demoPolicy } from '../m0/demo-policy.mjs';
import { readFeed } from '../m0/rpc.mjs';
import { startLocalApi } from '../m1/server.mjs';
import { openStore } from '../m1/store.mjs';
import { openRetention } from '../m2/retention.mjs';
import { createFeedCheckClient, decideFeedUse } from './client.mjs';
import { parseStagingRequest } from './request-profile.mjs';

const exec = promisify(execFile);
const admin = fileURLToPath(new URL('../m1/main.mjs', import.meta.url));
const appTemplate = await readFile(new URL('./staging-client.example.json', import.meta.url), 'utf8').then(JSON.parse);
const requestTemplate = await readFile(new URL('./staging-request.example.json', import.meta.url), 'utf8').then(JSON.parse);
const build = process.env.LARKLINK_M3_MANIFEST
  ? await readFile(process.env.LARKLINK_M3_MANIFEST, 'utf8').then(JSON.parse) : { buildId: 'M3-local-fixture' };
const seconds = Date.parse('2026-11-27T03:30:00Z') / 1000;
const requestId = 'HS-M3-REHEARSAL';
const customer = 'SAMPLE-M3';
const block = { number: '0x42', hash: '0x' + 'a'.repeat(64) };
const expiry = () => new Date(Date.now() + 3_600_000).toISOString();
const uint = value => BigInt(value).toString(16).padStart(64, '0');

function stagingRequest(id = requestId, customerId = customer) {
  return {
    ...requestTemplate, id, customer: customerId,
    intake: Object.fromEntries(Object.keys(requestTemplate.intake).map(field => [field, 'M3-LOCAL-' + field])),
    policy: { ...demoPolicy, policyId: appTemplate.policyId, policyVersion: appTemplate.policyVersion },
  };
}

function rpcFixture(scenario) {
  return {
    fetchRpc: async (_url, request) => {
      const { id, method, params } = JSON.parse(request.body);
      if (scenario === 'rpc' && method === 'eth_call') throw new DOMException('Controlled RPC timeout', 'TimeoutError');
      let result;
      if (method === 'eth_chainId') result = '0x1';
      else if (method === 'eth_getBlockByNumber') result = block;
      else if (params[0].data === '0x313ce567') result = '0x' + uint(scenario === 'configuration' ? 6 : 8);
      else {
        const updatedAt = seconds - (scenario === 'stale' ? 7201 : 3600);
        result = '0x' + [42, 234567890123, updatedAt - 1, updatedAt, 42].map(uint).join('');
      }
      return Response.json({ jsonrpc: '2.0', id, result });
    },
  };
}

async function setup(t, read) {
  const root = await mkdtemp(join(tmpdir(), 'larklink-m3-'));
  const database = join(root, 'staging-fixture.sqlite');
  const store = openStore(database);
  const api = await startLocalApi({ database, build, clock: () => seconds, read });
  t.after(async () => {
    await api.close();
    store.close();
    await rm(root, { recursive: true, force: true });
  });
  const cli = async (...args) => {
    const { stdout } = await exec(process.execPath, [admin, database, ...args], { windowsHide: true });
    return JSON.parse(stdout);
  };
  const newRequest = async (id, customerId) => {
    const file = join(root, id + '.json');
    await writeFile(file, JSON.stringify(stagingRequest(id, customerId)));
    return cli('request-add-staging', file, 'fixture-operator');
  };
  const config = id => ({
    ...appTemplate, apiBaseUrl: api.url, requestId: id, environment: 'local-rehearsal', operationTimeoutMs: 12_000,
  });
  return { root, database, store, api, cli, config, newRequest };
}

test('M3 local: four acceptance cases, lost acknowledgement, and a new run on the same connection', async t => {
  let scenario;
  const { database, store, api, cli, config, newRequest } = await setup(t, policy => readFeed(policy, rpcFixture(scenario)));
  assert.equal((await newRequest(requestId, customer)).state, 'new');
  const key = await cli('key-add-staging', customer, requestId, expiry());
  let firstAcknowledgement;
  let repeatedAcknowledgement;
  let lostRequest;
  const client = createFeedCheckClient(config(requestId), {
    apiKey: key.token,
    fetchImpl: async (url, options) => {
      assert.equal(new URL(url).origin, api.url);
      assert.equal(options.redirect, 'error');
      const response = await fetch(url, options);
      if (options.method === 'POST' && scenario === 'normal') {
        const request = { idempotencyKey: options.headers['idempotency-key'], body: options.body };
        const info = { status: response.status, location: response.headers.get('location'), body: await response.clone().json() };
        if (!firstAcknowledgement) {
          firstAcknowledgement = info;
          lostRequest = request;
          await response.body.cancel();
          return new Response('Controlled lost acknowledgement', { status: 503 });
        }
        assert.deepEqual(request, lostRequest);
        repeatedAcknowledgement = info;
      }
      return response;
    },
  });
  const cases = [
    ['normal', 'meets_policy', null, 'proceed', 'Local fixture with fresh ETH/USD observation'],
    ['stale', 'stale', 'max_age_exceeded', 'needs_review', 'Local fixture at 7201 seconds against 7200'],
    ['rpc', 'unreadable', 'rpc_timeout', 'needs_review', 'Controlled RPC adapter timeout'],
    ['configuration', 'config_mismatch', 'decimals_mismatch', 'needs_review', 'Controlled decimals 6 against configured 8'],
  ];
  const observations = [];
  for (const [name, expected, reason, expectedAction, fixtureCause] of cases) {
    scenario = name;
    await cli('ready', requestId, String(store.requestStatus(requestId).revision), 'fixture-operator', 'Approved local drill');
    let acceptedRunId;
    const result = await client.check('m3-prep-' + name, { onAccepted: id => { acceptedRunId = id; } });
    assert.equal(result.runId, acceptedRunId);
    assert.equal(result.observationResult, expected);
    assert.equal(result.reasonCode, reason);
    const usage = decideFeedUse(result);
    assert.equal(usage.action, expectedAction);
    assert.equal(Object.hasOwn(usage, 'price'), expectedAction === 'proceed');
    const evidence = store.evidence(result.runId);
    assert.equal(evidence.evidence.evidenceId, result.evidenceId);
    assert.equal(store.requestStatus(requestId).state, 'review');
    observations.push({
      case: name, expected, fixtureCause, runId: result.runId, evidenceId: result.evidenceId,
      evidenceSha256: evidence.sha256, observedAt: evidence.evidence.observedAt, result,
      localSampleBackendAction: usage, customerApplicationStatus: 'Not checked',
    });
  }
  assert.equal(firstAcknowledgement.status, 202);
  assert.equal(repeatedAcknowledgement.status, 202);
  assert.equal(firstAcknowledgement.location, repeatedAcknowledgement.location);
  assert.equal(firstAcknowledgement.body.runId, repeatedAcknowledgement.body.runId);
  assert.equal(new Set(observations.map(row => row.runId)).size, 4);
  const db = new DatabaseSync(database);
  try {
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM runs WHERE request_id=?').get(requestId).count, 4);
  } finally {
    db.close();
  }
  if (process.env.LARKLINK_M3_CASES) {
    await writeFile(process.env.LARKLINK_M3_CASES, JSON.stringify({
      build, environment: 'isolated local rehearsal using controlled RPC input', sampleApp: 'M3 Node reference client',
      observations,
      replay: { runId: firstAcknowledgement.body.runId, location: firstAcknowledgement.location, sameRun: true },
    }, null, 2) + '\n');
  }
});

test('M3 local: scoped key issuance, rotation, expiry, revoke and restore', async t => {
  const { root, database, store, cli, config, newRequest } = await setup(t, policy => readFeed(policy, rpcFixture('normal')));
  const second = 'HS-M3-SECOND';
  await newRequest(requestId, customer);
  await newRequest(second, customer);
  await cli('ready', requestId, '0', 'fixture-operator', 'Scope checked');
  await cli('ready', second, '0', 'fixture-operator', 'Scope checked');
  await assert.rejects(cli('key-add-staging', 'OTHER', requestId, expiry()), /unavailable/);
  await assert.rejects(cli('key-add-staging', customer, requestId, '2020-01-01T00:00:00Z'), /future UTC/);
  const old = await cli('key-add-staging', customer, requestId, expiry());
  const entry = key => createFeedCheckClient(config(requestId), { apiKey: key.token });
  const first = await entry(old).submit('rotation-test');
  const restricted = createFeedCheckClient(config(second), { apiKey: old.token });
  await assert.rejects(restricted.submit('other-request'), error => error.status === 404);
  const replacement = await cli('key-add-staging', customer, requestId, expiry());
  assert.equal((await entry(replacement).submit('rotation-test')).runId, first.runId);
  const retention = openRetention(database, join(root, 'restricted'));
  let backup;
  try {
    backup = await retention.createBackup();
    await cli('key-revoke', old.keyId);
    await assert.rejects(entry(old).submit('rotation-test'), error => error.status === 401);
    assert.equal((await entry(replacement).get(first.runId)).runId, first.runId);
    const expired = await cli('key-add-staging', customer, requestId, expiry());
    const db = new DatabaseSync(database);
    try {
      db.prepare('UPDATE api_keys SET expires_at=? WHERE key_id=?').run('2020-01-01T00:00:00.000Z', expired.keyId);
    } finally {
      db.close();
    }
    await assert.rejects(entry(expired).get(first.runId), error => error.status === 401);
    const listed = await cli('key-list', customer);
    assert.equal(listed.length, 3);
    assert.ok(listed.every(row => !Object.hasOwn(row, 'token') && !Object.hasOwn(row, 'digest')));
    for (let retries = 0; retries < 100 && !store.evidence(first.runId); retries++) await delay(25);
    assert.ok(store.evidence(first.runId));
    const target = join(root, 'restored.sqlite');
    const restored = retention.restore(backup.id, target);
    assert.equal(restored.revokedStagingKeys, 2);
    const restoredStore = openStore(target);
    try {
      assert.throws(() => restoredStore.getRun(old.token, first.runId), error => error.status === 401);
      assert.throws(() => restoredStore.getRun(replacement.token, first.runId), error => error.status === 401);
    } finally {
      restoredStore.close();
    }
    await cli('access-revoke', requestId, 'fixture-operator', 'End staging window');
    await assert.rejects(entry(replacement).get(first.runId), error => error.status === 404);
    await assert.rejects(cli('key-add-staging', customer, requestId, expiry()), /unavailable/);
  } finally {
    retention.close();
  }
});

test('M3 profiles and reference client fail closed on unsafe or incomplete settings', async () => {
  assert.throws(() => parseStagingRequest(requestTemplate, 'operator'), /staging intake/);
  const valid = stagingRequest();
  assert.throws(() => parseStagingRequest({ ...valid, policy: { ...valid.policy, secret: 'forbidden' } }, 'operator'), /policy/);
  assert.throws(() => parseStagingRequest({ ...valid, policy: { ...valid.policy, metadataSource: 'https://example.invalid/?token=x' } }, 'operator'), /metadata source/);
  const apiKey = 'a'.repeat(43);
  assert.throws(() => createFeedCheckClient({ ...appTemplate, apiBaseUrl: 'http://127.0.0.1:4311' }, { apiKey }), /HTTPS/);
  assert.throws(() => createFeedCheckClient({ ...appTemplate, apiBaseUrl: 'https://example.invalid/?access=x' }, { apiKey }), /HTTPS/);
  assert.throws(() => createFeedCheckClient({ ...appTemplate, pollIntervalMs: 500 }, { apiKey }), /client setting/);
  const client = createFeedCheckClient(appTemplate, { apiKey, fetchImpl: async () => new Response(JSON.stringify({
    requestId: appTemplate.requestId, policyId: appTemplate.policyId, policyVersion: appTemplate.policyVersion,
    runId: 'LC-00000000-0000-4000-8000-000000000000', runStatus: 'running',
  }), { status: 202, headers: { location: 'https://elsewhere.invalid/run' } }) });
  await assert.rejects(client.submit('profile-check'), /invalid_response/);
  assert.equal(decideFeedUse({ runStatus: 'completed', observationResult: 'meets_policy', observation: { price: 123 } }).action, 'needs_review');
});

test('PLT-02: existing M2 API keys and request behavior survive an in-place migration', async () => {
  const root = await mkdtemp(join(tmpdir(), 'larklink-m3-existing-'));
  const database = join(root, 'existing.sqlite');
  try {
    const before = new DatabaseSync(database);
    const token = 'c'.repeat(43);
    try {
      before.exec(`CREATE TABLE api_keys (
        key_id TEXT PRIMARY KEY, customer TEXT NOT NULL, digest TEXT NOT NULL UNIQUE, revoked_at TEXT
      ) STRICT`);
      before.prepare('INSERT INTO api_keys VALUES (?,?,?,NULL)')
        .run('KEY-LEGACY', customer, createHash('sha256').update(token).digest('hex'));
    } finally {
      before.close();
    }
    const migrated = openStore(database);
    try {
      const intake = parseStagingRequest(stagingRequest(), 'operator');
      migrated.createRequest(intake);
      migrated.ready(requestId, 0, 'operator', 'Ready after migration');
      const { policyId, policyVersion } = intake.policy;
      const run = migrated.accept(token, 'existing-customer', { requestId, policyId, policyVersion });
      assert.equal(run.request_id, requestId);
      assert.equal(migrated.listKeys(customer)[0].requestId, null);
      assert.equal(migrated.listKeys(customer)[0].expiresAt, null);
    } finally {
      migrated.close();
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
