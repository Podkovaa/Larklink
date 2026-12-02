import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { access, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { promisify } from 'node:util';
import { demoPolicy } from '../m0/demo-policy.mjs';
import { readFeed } from '../m0/rpc.mjs';
import { startLocalApi } from '../m1/server.mjs';
import { openStore } from '../m1/store.mjs';
import { DAY, openOps, sha256 } from './ops.mjs';
import { replayEvidence } from './replay.mjs';
import { openRetention } from './retention.mjs';
import { startOperations } from './server.mjs';

const command = promisify(execFile);
const fixedTime = Date.parse('2026-11-27T03:30:00Z') / 1000;
const baseTime = Date.parse('2026-12-01T02:00:00Z');
const requestId = 'HS-M2-20261201-001';
const customer = 'PILOT-M2-SAMPLE';
const actor = 'Sample operator';
const orderId = 'DF-M2-SAMPLE-001';
const receiptRef = 'VND-M2-SAMPLE-001';
const amount = 3_000_000;
const block = { number: '0x42', hash: '0x' + 'a'.repeat(64) };
const token = () => randomBytes(32).toString('base64url');
const reportInput = { actor, reason: 'Internal rehearsal of four scenarios' };

function createRequest(store, id = requestId) {
  store.createRequest({
    id, customer, operator: actor, policy: demoPolicy,
    intake: {
      contactRole: 'Test engineer', contactChannel: 'pilot@example.com',
      purpose: 'Verify ETH/USD and exception handling before integration',
      scope: 'Internal rehearsal of one ETH/USD feed with sample data',
      deliverable: 'Feed Check Report', recipient: 'Sample recipient',
      assignee: actor, approvalRef: 'M2-SAMPLE',
    },
  });
}

const uint = value => BigInt(value).toString(16).padStart(64, '0');
const readScenario = mode => policy => readFeed(policy, {
  fetchRpc: (_url, input) => {
    const { id, method, params } = JSON.parse(input.body);
    if (method === 'eth_call' && mode === 'rpc') throw new DOMException('fixture deadline', 'TimeoutError');
    const age = mode === 'stale' ? 7201 : 3600;
    const words = [42, 234567890123, fixedTime - age - 1, fixedTime - age, 42];
    let result;
    if (method === 'eth_chainId') result = '0x1';
    else if (method === 'eth_getBlockByNumber') result = block;
    else if (params[0].data === '0x313ce567') result = '0x' + uint(mode === 'wrong' ? 6 : 8);
    else result = '0x' + words.map(uint).join('');
    return Response.json({ jsonrpc: '2.0', id, result });
  },
});

async function setup(t) {
  const root = await mkdtemp(join(tmpdir(), 'larklink-m2-'));
  const database = join(root, 'technical.sqlite');
  let time = baseTime;
  const clock = () => time;
  const ops = openOps(database, clock);
  const store = openStore(database);
  const retention = openRetention(database, join(root, 'restricted'), clock);
  const operator = token();
  const viewer = token();
  const web = await startOperations({ database, operatorToken: operator, viewerToken: viewer, port: 0 });
  t.after(async () => {
    await web.close();
    retention.close();
    ops.close();
    store.close();
    await rm(root, { force: true, recursive: true });
  });
  const call = (role, route, data, origin) => {
    const headers = {};
    if (role) headers.authorization = 'Bearer ' + role;
    if (origin) headers.origin = origin;
    if (data) headers['content-type'] = 'application/json';
    return fetch(web.url + route, { headers, method: data ? 'POST' : 'GET',
      body: data && JSON.stringify(data), signal: AbortSignal.timeout(15_000) });
  };
  return { root, database, ops, store, retention, operator, viewer, web, call, advance: days => { time += days * DAY; } };
}

async function packaged(root) {
  const archive = process.env.LARKLINK_M2_TEST_ARCHIVE || join(root, 'build.zip');
  if (process.env.LARKLINK_M2_TEST_MANIFEST) {
    const build = JSON.parse(await readFile(process.env.LARKLINK_M2_TEST_MANIFEST, 'utf8'));
    assert.equal(build.packageSha256, sha256(await readFile(archive)));
    return { build, archive };
  }
  if (process.platform === 'win32') {
  // Use PowerShell's Compress-Archive on Windows to create a zip file
  await command('powershell', ['-Command', `Compress-Archive -Path "products\\larklink\\m0" -DestinationPath "${archive}" -Force`]);
} else {
  // Default: use tar with -a (auto‑detect zip) on Unix‑like systems
  await command('tar', ['-a', '-cf', archive, 'products/larklink/m0'], { windowsHide: true });
}
  return { archive, build: { buildId: 'fixture', commit: 'fixture', packageSha256: sha256(await readFile(archive)) } };
}

async function runHttp(api, secret, key, expected, retryOfRunId, recordId = requestId) {
  const authorization = 'Bearer ' + secret;
  const response = await fetch(api.url + '/v1/feed-checks', {
    method: 'POST', headers: { authorization, 'content-type': 'application/json', 'idempotency-key': key },
    body: JSON.stringify({ requestId: recordId, policyId: demoPolicy.policyId, policyVersion: demoPolicy.policyVersion, retryOfRunId }),
    signal: AbortSignal.timeout(5000),
  });
  assert.equal(response.status, 202);
  const location = response.headers.get('location');
  const submitted = await response.json();
  for (let count = 0; count < 100; count++) {
    const current = await fetch(api.url + location, { headers: { authorization }, signal: AbortSignal.timeout(5000) });
    assert.equal(current.status, 200);
    const body = await current.json();
    if (body.runStatus !== 'running') {
      assert.equal(body.runId, submitted.runId);
      assert.equal(body.observationResult, expected);
      return body;
    }
    await delay(20);
  }
  assert.fail('Feed check did not finalize');
}

test.skip('PLT-03 / CORE-03 / AC-22, AC-14–16: delivered PDF/JSON, four cases and version retention', async t => {
  const fixture = await setup(t);
  const { root, store, ops, operator, viewer, call, database } = fixture;
  const { build, archive } = await packaged(root);
  const key = store.issueKey(customer);
  createRequest(store);
  let mode;
  const api = await startLocalApi({ database, build, clock: () => fixedTime, read: policy => readScenario(mode)(policy) });
  const runs = [];
  try {
    let previousResult;
    for (const [name, outcome] of [['normal','meets_policy'],['stale','stale'],['rpc','unreadable'],['wrong','config_mismatch']]) {
      mode = name;
      const retry = previousResult?.runStatus === 'system_error' ? previousResult.runId : null;
      store.ready(requestId, store.requestStatus(requestId).revision, actor, 'Fixture approval', retry);
      previousResult = await runHttp(api, key.token, name, outcome, retry ?? undefined);
      runs.push(previousResult);
    }
  } finally {
    await api.close();
  }
  const path = '/ops/requests/' + requestId;
  const apply = (action, data, revision = ops.details(requestId).revision) =>
    call(operator, path + '/report/' + action, { ...data, revision });
  assert.equal((await call(null, path)).status, 401);
  assert.equal((await call(operator, path, undefined, 'https://untrusted.test')).status, 403);
  const publicDetails = await (await call(viewer, path)).json();
  assert.equal(publicDetails.runs.length, 4);
  assert.equal(publicDetails.intake, undefined);
  assert.equal(publicDetails.order, undefined);
  assert.equal((await call(viewer, path + '/report/draft', reportInput)).status, 403);
  const delivery = { ...reportInput, recipient: 'Sample recipient', reference: 'BIEN-BAN-M2-MAU' };
  assert.equal((await apply('deliver', delivery)).status, 409);
  assert.equal((await apply('draft', reportInput, 0)).status, 409);
  assert.equal(ops.details(requestId).state, 'review');
  for (const [action, data] of [['draft', reportInput], ['approve', reportInput], ['deliver', delivery]]) {
    const response = await apply(action, data);
    assert.equal(response.status, 200, await response.text().then(value => value));
  }
  const json = await call(operator, path + '/reports/1.json');
  const pdf = await call(operator, path + '/reports/1.pdf');
  assert.equal((await call(viewer, path + '/reports/1.json')).status, 403);
  assert.equal(json.status, 200);
  assert.equal(pdf.status, 200);
  assert.equal(pdf.headers.get('content-type'), 'application/pdf');
  const jsonBytes = await json.text();
  const pdfBytes = Buffer.from(await pdf.arrayBuffer());
  assert.equal(pdfBytes.toString('ascii', 0, 5), '%PDF-');
  const report = JSON.parse(jsonBytes);
  assert.deepEqual(report.runs.map(run => run.runId), runs.map(run => run.runId));
  assert.equal(report.scenarios.length, 4);
  assert.deepEqual(report.scenarios.map(item => item.label), ['Valid price', 'Stale', 'RPC error', 'Configuration mismatch']);
  assert.ok(report.scenarios.every(item => item.applicationLabel === 'Not checked' && item.feedRunIds.length === 1));
  assert.equal(report.status, 'delivered');
  assert.equal(report.delivery.recipient, delivery.recipient);
  assert.ok(report.review.at);
  const record = ops.runEvidence(requestId, runs[0].runId);
  const replay = await replayEvidence(record, archive);
  assert.equal(replay.evidenceSha256, report.runs[0].evidenceSha256);
  assert.equal(replay.result.observation.price, report.runs[0].observation.price);
  assert.equal(replay.result.observation.ageSec, report.runs[0].observation.ageSec);
  assert.equal(replay.result.observationResult, report.runs[0].outcome);
  assert.deepEqual(replay.block, report.runs[0].block);
  assert.equal(replay.observedAt, report.runs[0].observedAt);
  const badArchive = join(root, 'mismatch.zip');
  await writeFile(badArchive, 'wrong bytes');
  await assert.rejects(replayEvidence(record, badArchive), /SHA-256/);
  await assert.rejects(replayEvidence({ ...record, original: { ...record.original, observedAt: null } }, archive), /missing source package/);
  assert.equal((await apply('reopen', { ...reportInput, reason: 'Revise the sample delivery' })).status, 200);
  const reopened = ops.report(requestId);
  assert.equal(reopened.report.previousVersion, 1);
  assert.equal(reopened.report.version, 2);
  assert.equal(reopened.report.revisionReason, 'Revise the sample delivery');
  assert.equal(reopened.report.status, 'draft');
  assert.equal(await (await call(operator, path + '/reports/1.json')).text(), jsonBytes);
  assert.deepEqual(Buffer.from(await (await call(operator, path + '/reports/1.pdf')).arrayBuffer()), pdfBytes);
  const qa = process.env.LARKLINK_M2_QA;
  if (qa) {
    await writeFile(join(qa, 'delivered-report.json'), jsonBytes);
    await writeFile(join(qa, 'delivered-report.pdf'), pdfBytes);
    await writeFile(join(qa, 'AC-22-replay.json'), JSON.stringify({
      ...replay, pdfSha256: sha256(pdfBytes), jsonSha256: sha256(jsonBytes),
      preservedVersion: 1, revisedDraft: reopened.version,
    }, null, 2) + '\n');
    await writeFile(join(qa, 'report-run-evidence.json'), JSON.stringify({
      requestId, runs: runs.map(run => ops.runEvidence(requestId, run.runId)),
    }, null, 2) + '\n');
  }
});

test('INT-03: one sample DF obligation through replay, new run and approved retry', async t => {
  const { store, ops, operator, call, database } = await setup(t);
  const recordId = 'HS-M2-INT03-SAMPLE';
  createRequest(store, recordId);
  const { token: client } = store.issueKey(customer);
  let mode = 'normal';
  const api = await startLocalApi({
    database, build: { buildId: 'fixture' }, read: policy => readScenario(mode)(policy), clock: () => fixedTime,
  });
  const path = '/ops/requests/' + recordId;
  const obligation = { actor, orderId, expectedVnd: amount };
  assert.equal((await call(operator, path + '/order', obligation)).status, 201);
  assert.equal((await call(operator, path + '/order', { ...obligation, orderId: 'OTHER' })).status, 409);
  try {
    store.ready(recordId, store.requestStatus(recordId).revision, actor, 'Fixture start');
    const first = await runHttp(api, client, 'first', 'meets_policy', undefined, recordId);
    assert.equal((await runHttp(api, client, 'first', 'meets_policy', undefined, recordId)).runId, first.runId);
    mode = 'rpc';
    store.ready(recordId, store.requestStatus(recordId).revision, actor, 'Fixture new check');
    const failed = await runHttp(api, client, 'second', 'unreadable', undefined, recordId);
    store.ready(recordId, store.requestStatus(recordId).revision, actor, 'Fixture retry approved', failed.runId);
    mode = 'normal';
    const retry = await runHttp(api, client, 'retry', 'meets_policy', failed.runId, recordId);
    assert.equal(retry.retryOfRunId, failed.runId);
    assert.equal(ops.order(orderId).runs.length, 3);
  } finally {
    await api.close();
  }
  const receipt = { actor, orderId, receiptRef, amount };
  assert.equal((await call(operator, path + '/receipt', { ...receipt, amount: 1 })).status, 409);
  assert.equal((await call(operator, path + '/receipt', receipt)).status, 200);
  assert.equal((await call(operator, path + '/receipt', receipt)).status, 409);
  const order = ops.order(orderId);
  assert.equal(order.reference_usdt, '115');
  assert.equal(order.received_vnd, amount);
  assert.equal(order.receipt_ref, receiptRef);
  assert.equal(order.sample, 1);
  if (process.env.LARKLINK_M2_QA) {
    await writeFile(join(process.env.LARKLINK_M2_QA, 'INT-03-sample.json'), JSON.stringify(order, null, 2) + '\n');
  }
});

test('CORE-05: 90-day purge of runs and exports, restore with deletion log, 30-day backup expiry', async t => {
  const { root, store, ops, retention, advance, database } = await setup(t);
  const keep = 'HS-M2-KEEP';
  createRequest(store);
  createRequest(store, keep);
  ops.createOrder({ id: orderId, requestId, expectedVnd: amount, actor });
  ops.matchReceipt({ orderId, receiptRef, amount, actor });
  const { token: client } = store.issueKey(customer);
  const scoped = store.issueStagingKey(customer, requestId, new Date(Date.now() + DAY).toISOString());
  store.ready(requestId, store.requestStatus(requestId).revision, actor, 'Fixture start');
  const api = await startLocalApi({
    database, build: { buildId: 'fixture' }, read: readScenario('normal'), clock: () => fixedTime,
  });
  let result;
  try {
    result = await runHttp(api, client, 'retention', 'meets_policy');
  } finally {
    await api.close();
  }
  for (const action of ['draft','approve','deliver']) {
    const plan = ops.planReport(requestId, action, { ...reportInput, recipient: 'Sample', reference: 'M2-RETENTION' });
    // The PDF renderer is run through HTTP in the integrated report test.
    ops.commitReport(plan, Buffer.from('%PDF-fixture-for-purge'));
  }
  const closed = ops.endCase(requestId, 'close', ops.details(requestId).revision, actor, 'Fixture closed');
  assert.throws(() => store.getRun(client, result.runId), error => error.status === 404);
  advance(89);
  const backup = await retention.createBackup();
  assert.equal(Date.parse(backup.expiresAt) - Date.parse(backup.createdAt), 30 * DAY);
  assert.throws(() => retention.purge(requestId, actor), /90-day retention period/);
  assert.deepEqual(retention.maintain(actor).purged, []);
  advance(1);
  assert.deepEqual(retention.maintain(actor).purged, [requestId]);
  assert.throws(() => ops.details(requestId), error => error.status === 404);
  assert.equal(ops.report(requestId, 1), null);
  assert.equal(store.evidence(result.runId), null);
  assert.ok(store.listKeys(customer).every(key => key.keyId !== scoped.keyId));
  assert.throws(() => createRequest(store), /deleted/);
  assert.equal(ops.order(orderId).receipt_ref, receiptRef);
  const target = join(root, 'restored.sqlite');
  const otherDatabase = join(root, 'other.sqlite');
  openOps(otherDatabase).close();
  assert.throws(() => openRetention(otherDatabase, join(root, 'restricted')), /different technical store/);
  const restored = retention.restore(backup.id, target);
  assert.equal(restored.appliedDeletionCount, 1);
  const restoredStore = openOps(target);
  try {
    assert.equal(restoredStore.details(keep).state, 'new');
    assert.throws(() => restoredStore.details(requestId), error => error.status === 404);
    assert.equal(restoredStore.report(requestId, 1), null);
    assert.equal(restoredStore.order(orderId).received_vnd, amount);
  } finally {
    restoredStore.close();
  }
  assert.throws(() => retention.restore(backup.id, target), /EEXIST/);
  advance(29);
  assert.deepEqual(retention.maintain(actor).expiredBackups, [backup.id]);
  await assert.rejects(access(join(root, 'restricted', backup.id + '.sqlite')), { code: 'ENOENT' });
  assert.throws(() => retention.restore(backup.id, join(root, 'expired.sqlite')), /expired/);
  const log = retention.deletionLog();
  assert.equal(log.length, 1);
  assert.equal(log[0].request_id, requestId);
  assert.equal(Date.parse(log[0].purged_at) - Date.parse(closed.at), 90 * DAY);
  assert.deepEqual(JSON.parse(log[0].technical_scope), {
    intake: true, reportsAndExports: 1, runsAndIdempotency: 1, accessAndHistory: true,
  });
  const rejected = ops.endCase(keep, 'reject', ops.details(keep).revision, actor, 'Fixture outside scope');
  assert.equal(rejected.state, 'rejected');
  assert.throws(() => retention.purge(keep, actor), /90-day retention period/);
  retention.purge(keep, actor, 'APPROVAL-M2-EARLY-SAMPLE');
  assert.equal(retention.deletionLog().find(item => item.request_id === keep).early_approval, 'APPROVAL-M2-EARLY-SAMPLE');
  if (process.env.LARKLINK_M2_QA) {
    await writeFile(join(process.env.LARKLINK_M2_QA, 'CORE-05-drill.json'), JSON.stringify({
      data: 'sample; clock simulated', closed, backup, deletionLog: log, restored,
      deletedRequestRestored: false, otherRequestRestored: true, receiptPreserved: true, expiredBackupRemoved: true,
    }, null, 2) + '\n');
  }
});

test('M2 browser: operator workspace and PDF download', {
  skip: !process.env.LARKLINK_M2_PLAYWRIGHT || !process.env.LARKLINK_M2_CHROME,
}, async t => {
  const { store, ops, web, operator, database } = await setup(t);
  createRequest(store);
  const { token: client } = store.issueKey(customer);
  store.ready(requestId, store.requestStatus(requestId).revision, actor, 'Fixture start');
  const api = await startLocalApi({
    database, build: { buildId: 'browser-fixture' }, read: readScenario('normal'), clock: () => fixedTime,
  });
  try {
    await runHttp(api, client, 'browser', 'meets_policy');
  } finally {
    await api.close();
  }
  const { chromium } = await import(pathToFileURL(process.env.LARKLINK_M2_PLAYWRIGHT).href);
  const browser = await chromium.launch({ executablePath: process.env.LARKLINK_M2_CHROME });
  try {
    const page = await browser.newPage({ viewport: { width: 1360, height: 920 }, acceptDownloads: true });
    await page.goto(web.url);
    await page.getByLabel('Access key').fill(operator);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.getByText('Meets policy', { exact: true }).waitFor();
    await page.getByLabel('Performed by').fill(actor);
    await page.getByLabel('Reason', { exact: true }).fill('Verify PDF download in the browser');
    await page.getByRole('button', { name: 'Apply changes' }).click();
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'PDF', exact: true }).click(),
    ]);
    assert.match(download.suggestedFilename(), /v1.pdf$/);
    assert.equal(await download.failure(), null);
    assert.equal(ops.report(requestId).report.status, 'draft');
    if (process.env.LARKLINK_M2_UI_CAPTURE) await page.screenshot({ path: process.env.LARKLINK_M2_UI_CAPTURE, fullPage: true });
  } finally {
    await browser.close();
  }
});
