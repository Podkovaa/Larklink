import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { readFeed } from '../m0/rpc.mjs';
import { startLocalApi } from '../m1/server.mjs';
import { openStore } from '../m1/store.mjs';
import { DAY, openOps, sha256 } from '../m2/ops.mjs';
import { replayEvidence } from '../m2/replay.mjs';
import { openRetention } from '../m2/retention.mjs';
import { startOperations } from '../m2/server.mjs';
import { createFeedCheckClient, decideFeedUse } from '../m3/client.mjs';
import { openLedger } from './ledger.mjs';
import { controlled } from './controlled-rpc.fixture.mjs';

const exec = promisify(execFile);
const cli = name => fileURLToPath(new URL(name, import.meta.url));
const profilePath = cli('./staging-local.sample.json');
const profile = JSON.parse(await readFile(profilePath, 'utf8'));
const manifest = process.env.LARKLINK_PILOT_MANIFEST
  ? JSON.parse(await readFile(process.env.LARKLINK_PILOT_MANIFEST, 'utf8')) : { buildId: 'DF-E2E-LOCAL' };
const id = profile.id;
const order = 'DF-E2E-SAMPLE';
const actor = 'Sample operator';
const token = () => randomBytes(32).toString('base64url');
const windowAt = offset => new Date(Date.now() + offset).toISOString();

async function execute(entry, ...args) {
  const { stdout } = await exec(process.execPath, [cli(entry), ...args], { windowsHide: true });
  return JSON.parse(stdout);
}

test('DF E2E: intake → signed order → scoped API → AC-23 → delivered → receipts → close and restore', { timeout: 90_000 }, async t => {
  const proofPath = process.env.LARKLINK_PILOT_PROOF;
  const evidenceDirectory = process.env.LARKLINK_PILOT_EVIDENCE_DIR;
  if (evidenceDirectory) {
    assert.ok(proofPath && process.env.LARKLINK_PILOT_MANIFEST && process.env.LARKLINK_PILOT_ARCHIVE &&
      process.env.LARKLINK_DF_ATTESTATION_E2E === '1', 'Evidence export requires proof, build manifest, source archive and the attestation test');
  }
  const root = await mkdtemp(join(tmpdir(), 'larklink-pilot-'));
  const technical = join(root, 'technical.sqlite');
  await mkdir(join(root, 'finance'));
  const finance = join(root, 'finance', 'receipts.sqlite');
  let customerApi;
  let operations;
  let browser;
  t.after(async () => {
    await browser?.close();
    await customerApi?.close();
    await operations?.close();
    await rm(root, { recursive: true, force: true });
  });
  const operator = token();
  const viewer = token();
  const chain = process.env.LARKLINK_DF_ATTESTATION_E2E === '1'
    ? await (await import('../../../onchain/scripts/test-df-attestation.mjs')).attestationFixture() : null;
  const opsOptions = { database: technical, operatorToken: operator, viewerToken: viewer,
    attestationPublisher: chain?.publisher, port: 0 };
  operations = await startOperations(opsOptions);
  const path = '/ops/requests/' + id;
  async function call(route, data, key = operator) {
    return fetch(operations.url + route, { method: data ? 'POST' : 'GET',
      headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' },
      body: data && JSON.stringify(data), signal: AbortSignal.timeout(17000) });
  }
  async function response(route, status, data, key) {
    const result = await call(route, data, key);
    assert.equal(result.status, status, result.status === status ? undefined : await result.text());
    return result;
  }
  const details = async () => (await response(path, 200)).json();
  const action = async (route, status, data = {}) =>
    response(path + '/' + route, status, { revision: (await details()).revision, actor, ...data });
  const admin = (...args) => execute('../m1/main.mjs', technical, ...args);
  const ledger = (...args) => execute('./main.mjs', finance, ...args);

  const intake = { profile, mode: 'sample', actor };
  await response('/ops/requests', 403, intake, viewer);
  await response('/ops/requests', 400, { ...intake, profile: { ...profile, policy: {} } });
  let page;
  if (process.env.LARKLINK_M2_PLAYWRIGHT && process.env.LARKLINK_M2_CHROME) {
    const { chromium } = await import(pathToFileURL(process.env.LARKLINK_M2_PLAYWRIGHT).href);
    browser = await chromium.launch({ executablePath: process.env.LARKLINK_M2_CHROME });
    page = await browser.newPage({ viewport: { width: 1360, height: 980 }, acceptDownloads: true });
    await page.goto(operations.url);
    await page.getByLabel('Access key').fill(operator);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.getByText('New DF request', { exact: true }).click();
    const modeField = page.locator('#pilot-mode');
    assert.equal(await modeField.inputValue(), 'service');
    await modeField.selectOption('sample');
    await page.getByLabel('Staging profile (JSON)', { exact: true }).setInputFiles(profilePath);
    await page.getByLabel('Intake operator', { exact: true }).fill(actor);
    await page.getByRole('button', { name: 'Create DF request' }).click();
    await page.getByRole('heading', { name: id }).waitFor();
  } else {
    await response('/ops/requests', 201, intake);
  }
  await response('/ops/requests', 409, intake);
  await action('pilot/ready', 409, { reason: 'Signed order missing' });
  await assert.rejects(admin('key-add-staging', profile.customer, id, windowAt(60_000)), /signed DF order/);
  const agreement = { orderId: order, signedRef: 'SIGNED-SAMPLE', connectionRef: 'STAGING-SAMPLE',
    opensAt: windowAt(-10_000), expiresAt: windowAt(3_600_000) };
  if (page) {
    for (const [label, value] of [['Order ID', order], ['Signed order reference', agreement.signedRef],
      ['Connection reference', agreement.connectionRef], ['Staging opens (UTC)', agreement.opensAt],
      ['Staging closes (UTC)', agreement.expiresAt], ['Confirmed by', actor]]) {
      await page.locator('#pilot-sign').getByLabel(label, { exact: true }).fill(value);
    }
    await page.getByRole('button', { name: 'Record signed order' }).click();
    await page.getByText(/SIGNED-SAMPLE/).waitFor();
  } else {
    await action('pilot/sign', 200, agreement);
  }
  await assert.rejects(admin('key-add-staging', profile.customer, id, windowAt(7_200_000)), /staging window/);
  const { token: key, keyId } = await admin('key-add-staging', profile.customer, id, windowAt(3_000_000));
  assert.equal((await details()).pilot.order_id, order);
  await action('order', 409, { orderId: order, expectedVnd: 3_000_000 });
  await response(path + '/ledger', 404);
  const readable = await (await response(path, 200, undefined, viewer)).json();
  assert.equal(readable.pilot, undefined);
  assert.throws(() => openLedger(technical), /separate restricted/);

  let mode;
  const now = Math.floor(Date.now() / 1000);
  customerApi = await startLocalApi({ database: technical, build: manifest, clock: () => now,
    read: policy => readFeed(policy, { fetchRpc: controlled(mode, now) }) });
  const clientConfig = { environment: 'local-rehearsal', apiBaseUrl: customerApi.url,
    requestId: id, policyId: profile.policy.policyId, policyVersion: profile.policy.policyVersion,
    pollIntervalMs: 2000, requestTimeoutMs: 3000, operationTimeoutMs: 10000, maxPostAttempts: 2 };
  const client = createFeedCheckClient(clientConfig, { apiKey: key });
  const legacy = await admin('key-add', profile.customer);
  await assert.rejects(createFeedCheckClient(clientConfig, { apiKey: legacy.token }).submit('no-wide-access'),
    error => error.status === 404);
  const later = 'HS-DF-WINDOW-SAMPLE';
  await response('/ops/requests', 201, { ...intake, profile: { ...profile, id: later } });
  await response('/ops/requests/' + later + '/pilot/sign', 200, {
    ...agreement, orderId: 'DF-WINDOW-SAMPLE', revision: 0, actor,
    opensAt: windowAt(3_600_000), expiresAt: windowAt(7_200_000),
  });
  await response('/ops/requests/' + later + '/pilot/ready', 200, { actor, revision: 1, reason: 'Scheduled' });
  const future = await admin('key-add-staging', profile.customer, later, windowAt(5_400_000));
  await assert.rejects(createFeedCheckClient({ ...clientConfig, requestId: later }, { apiKey: future.token }).submit('too-early'),
    error => error.status === 404);
  const outcomes = [['normal','meets_policy','proceed'], ['stale','stale','needs_review'],
    ['rpc','unreadable','needs_review'], ['configuration','config_mismatch','needs_review']];
  const observations = [];
  for (const [code, outcome, usage] of outcomes) {
    mode = code;
    await action('pilot/ready', 200, { reason: 'Run scenario ' + code });
    const result = await client.check('df-pilot-' + code);
    assert.equal(result.observationResult, outcome);
    assert.equal(decideFeedUse(result).action, usage);
    observations.push({ code, usage, runId: result.runId, evidenceId: result.evidenceId });
    if (code === 'normal') {
      assert.equal((await client.submit('df-pilot-normal')).runId, result.runId);
      await action('pilot/ac23', 409, { code: 'rpc', status: 'passed', runId: result.runId, expected: usage, confirmedBy: 'Sample engineer' });
      const pending = await (await action('pilot/ac23', 200, { code: 'rpc', status: 'not_checked',
        expected: 'needs_review', confirmedBy: 'Sample engineer', note: 'Awaiting the RPC test' })).json();
      assert.equal(pending.runId, undefined);
      await action('report/draft', 200, { reason: 'Draft with incomplete scenarios' });
      await action('report/approve', 409, { reason: 'Four scenarios are required' });
    }
    await action('pilot/ac23', 200, { code, status: 'passed', runId: result.runId,
      expected: usage, actual: decideFeedUse(result).action, artifactRef: 'SAMPLE-HTTP-' + code,
      origin: 'controlled', confirmedBy: 'Sample engineer' });
  }
  assert.equal(new Set(observations.map(row => row.runId)).size, 4);
  await action('report/approve', 409, { reason: 'Outdated draft' });
  await action('report/refresh', 200, { reason: 'All four AC-23 scenarios are recorded' });
  if (chain) await response(path + '/reports/2/attestation', 409, {});
  await action('report/approve', 200, { reason: 'AC-23 rows reviewed' });
  await action('report/deliver', 200, { reason: 'Deliver the sample report', recipient: 'Sample recipient', reference: 'SAMPLE-DELIVERY' });
  let replay;
  if (process.env.LARKLINK_PILOT_ARCHIVE) {
    const ops = openOps(technical);
    try {
      replay = await replayEvidence(ops.runEvidence(id, observations[0].runId), process.env.LARKLINK_PILOT_ARCHIVE);
      assert.equal(replay.result.observation.price, '2345.67890123');
      assert.equal(replay.result.observation.ageSec, 3600);
      assert.equal(replay.result.observationResult, 'meets_policy');
    } finally {
      ops.close();
    }
  }
  const pdf = Buffer.from(await (await response(path + '/reports/2.pdf', 200)).arrayBuffer());
  const reportJson = Buffer.from(await (await response(path + '/reports/2.json', 200)).arrayBuffer());
  const appendixBytes = Buffer.from(await (await response(path + '/reports/2.ac23.json', 200)).arrayBuffer());
  const appendix = JSON.parse(appendixBytes.toString());
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  assert.match(pdf.toString('latin1'), /\/Type\s*\/Page\b/);
  assert.equal(JSON.parse(reportJson).requestId, id);
  assert.equal(appendix.requestId, id);
  assert.equal(appendix.reportVersion, 2);
  assert.equal(appendix.reportStatus, 'delivered');
  assert.deepEqual(
    appendix.rows.map(row => [row.code, row.runId]).sort(),
    observations.map(row => [row.code, row.runId]).sort(),
  );
  let attestation;
  let manifestBytes;
  if (chain) {
    const route = path + '/reports/2/attestation';
    await response(route, 403, {}, viewer);
    await response(route, 503, {});
    const pending = await (await response(route, 200)).json();
    assert.equal(pending.status, 'pending');
    assert.equal(pending.attempt, 1);
    assert.equal(pending.txHash, null);
    manifestBytes = Buffer.from(await (await response(path + '/reports/2/manifest.json', 200)).arrayBuffer());
    assert.equal(manifestBytes.toString(), pending.manifest);
    assert.equal('0x' + sha256(manifestBytes), pending.manifestHash);
    assert.deepEqual(JSON.parse(manifestBytes), {
      schemaVersion: 1, reportId: pending.reportId, reportVersion: 2,
      files: [{ format: 'pdf', sha256: sha256(pdf) }, { format: 'json', sha256: sha256(reportJson) },
        { format: 'ac23.json', sha256: sha256(appendixBytes) }],
    });
    assert.deepEqual(chain.inputs, [{ manifestHash: pending.manifestHash, reportId: pending.reportId }]);
    assert.equal((await chain.recorder.getReport(pending.reportId))[0], pending.manifestHash);

    opsOptions.port = Number(new URL(operations.url).port);
    await operations.close();
    operations = await startOperations(opsOptions);
    const cliCommand = (...args) => exec(process.execPath, [cli('../../../plugins/larklink/cli.js'), 'df', ...args], {
      env: { ...process.env, LARKLINK_OPS_URL: operations.url, LARKLINK_OPS_KEY: operator }, windowsHide: true,
    });
    const exportFile = join(root, 'manifest.json');
    await cliCommand('manifest', id, '2', exportFile);
    assert.deepEqual(await readFile(exportFile), manifestBytes);
    assert.equal(JSON.parse((await cliCommand('attestation', id, '2')).stdout).status, 'pending');
    attestation = JSON.parse((await cliCommand('attest', id, '2')).stdout);
    assert.equal(attestation.status, 'confirmed');
    assert.equal(attestation.attempt, 1);
    assert.equal(attestation.reportId, pending.reportId);
    assert.equal(attestation.manifestHash, pending.manifestHash);
    assert.equal(attestation.chainId, '31337');
    assert.equal(attestation.recorder, chain.recorder.target);
    assert.deepEqual(await (await response(route, 200, { retry: true })).json(), attestation);
    const entries = await chain.recorder.queryFilter(chain.recorder.filters.ReportStored(pending.reportId));
    assert.equal(entries.length, 1);
    assert.equal(entries[0].transactionHash, attestation.txHash);
    assert.equal(chain.submissions(), 1);
  }
  if (page) {
    await page.getByRole('button', { name: 'Reload', exact: true }).click();
    await page.getByText('4 of 4 scenarios recorded', { exact: true }).waitFor();
    const row = page.getByRole('row').filter({ hasText: 'v2' });
    const [download] = await Promise.all([page.waitForEvent('download'), row.getByRole('button', { name: 'AC-23', exact: true }).click()]);
    assert.match(download.suggestedFilename(), /v2\.ac23\.json$/);
    assert.equal(await download.failure(), null);
    if (process.env.LARKLINK_PILOT_UI) await page.screenshot({ path: process.env.LARKLINK_PILOT_UI, fullPage: true });
  }
  await action('report/reopen', 200, { reason: 'Reopen the sample report for revision' });
  await action('report/approve', 200, { reason: 'Approve the revision' });
  await action('report/deliver', 200, { reason: 'Deliver the revision', recipient: 'Sample recipient', reference: 'SAMPLE-DELIVERY-REV' });
  assert.deepEqual(Buffer.from(await (await response(path + '/reports/2.ac23.json', 200)).arrayBuffer()), appendixBytes);
  if (chain) {
    const revised = await (await response(path + '/reports/3/attestation', 200, {})).json();
    assert.equal(revised.status, 'confirmed');
    assert.match(revised.executionId, /^0x[a-f0-9]{64}$/);
    assert.notEqual(revised.reportId, attestation.reportId);
    assert.notEqual(revised.manifestHash, attestation.manifestHash);
    assert.equal((await chain.recorder.getReport(attestation.reportId))[0], attestation.manifestHash);
    assert.equal(chain.submissions(), 2);
  }

  async function fixture(name, value) {
    const file = join(root, name + '.json');
    await writeFile(file, JSON.stringify(value));
    return file;
  }
  const fee = await fixture('fee', { baseVnd: 3_000_000, taxVnd: 0, quoteRef: 'SAMPLE-QUOTE', invoiceRef: 'SAMPLE-INVOICE', actor });
  assert.equal((await ledger('open', technical, id, fee)).status, 'pending');
  assert.equal((await ledger('open', technical, id, fee)).status, 'pending');
  assert.equal((await ledger('link-report', technical, id, '2')).reports[0].runIds.length, 4);
  const receipt = (bankRef, creditedVnd) => ({ bankRef, creditedVnd, creditedAt: '2026-12-01T03:00:00.000Z', actor });
  const part = await fixture('part', receipt('SAMPLE-BANK-1', 1_000_000));
  const balance = await fixture('balance', receipt('SAMPLE-BANK-2', 2_000_000));
  assert.equal((await ledger('receive', order, part)).status, 'partial');
  assert.equal((await ledger('receive', order, part)).receivedVnd, 1_000_000);
  const matched = await ledger('receive', order, balance);
  assert.equal(matched.status, 'matched');
  assert.equal(matched.receipts.length, 2);
  const changed = await fixture('changed', receipt('SAMPLE-BANK-1', 50_000));
  await assert.rejects(ledger('receive', order, changed), /has already been used/);
  assert.equal((await details()).order, null);
  await admin('key-revoke', keyId);
  await assert.rejects(client.get(observations[0].runId), error => error.status === 401);
  const closed = await (await action('lifecycle/close', 200, { reason: 'Complete the sample order' })).json();
  assert.equal(closed.state, 'closed');
  await customerApi.close();
  customerApi = null;
  await operations.close();
  operations = null;

  let time = Date.parse(closed.at) + 89 * DAY;
  const retention = openRetention(technical, join(root, 'backups'), () => time);
  try {
    const backup = await retention.createBackup();
    time += DAY;
    assert.deepEqual(retention.maintain(actor).purged, [id]);
    const target = join(root, 'restored.sqlite');
    assert.equal(retention.restore(backup.id, target).appliedDeletionCount, 1);
    const restored = openOps(target);
    try {
      assert.throws(() => restored.details(id), /not found/);
      assert.equal(restored.report(id, 2), null);
      if (chain) assert.throws(() => restored.attestation(id, 2), /No on-chain attestation/);
    } finally {
      restored.close();
    }
    assert.throws(() => openStore(finance), /separate/);
    assert.equal((await ledger('show', order)).status, 'matched');
  } finally {
    retention.close();
  }
  if (proofPath) {
    if (evidenceDirectory) {
      await mkdir(evidenceDirectory);
      for (const [name, bytes] of [
        ['report-v2.pdf', pdf], ['report-v2.json', reportJson],
        ['report-v2.ac23.json', appendixBytes], ['report-v2.manifest.json', manifestBytes],
      ]) {
        await writeFile(join(evidenceDirectory, name), bytes, { flag: 'wx' });
      }
    }
    await writeFile(proofPath, JSON.stringify({
      build: manifest, mode: 'sample', orderId: order, requestId: id, reportVersion: 2, observations, appendix,
      pdfSha256: sha256(pdf), ac22: replay?.result ?? null,
      reconciliation: { status: matched.status, receipts: 2, receivedVnd: matched.receivedVnd },
      ...(attestation ? { attestation, creSubmissions: chain.submissions() } : {}),
      closed: closed.state, restore: { technicalDeletionReapplied: true, financialRecordRetained: true }, browserChecked: Boolean(page),
    }, null, 2) + '\n');
  }
});
