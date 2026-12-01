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

const exec = promisify(execFile);
const cli = name => fileURLToPath(new URL(name, import.meta.url));
const profilePath = cli('./staging-local.sample.json');
const profile = JSON.parse(await readFile(profilePath, 'utf8'));
const manifest = process.env.LARKLINK_PILOT_MANIFEST
  ? JSON.parse(await readFile(process.env.LARKLINK_PILOT_MANIFEST, 'utf8')) : { buildId: 'DF-E2E-LOCAL' };
const id = profile.id;
const order = 'DF-E2E-SAMPLE';
const actor = 'Vận hành mẫu';
const token = () => randomBytes(32).toString('base64url');
const windowAt = offset => new Date(Date.now() + offset).toISOString();
const uint = value => BigInt(value).toString(16).padStart(64, '0');

function controlled(mode, now) {
  return async (_url, request) => {
    const { id, method, params } = JSON.parse(request.body);
    if (mode === 'rpc' && method === 'eth_call') throw new DOMException('Sample RPC timeout', 'TimeoutError');
    let result;
    if (method === 'eth_chainId') result = '0x1';
    else if (method === 'eth_getBlockByNumber') result = { number: '0x42', hash: '0x' + 'a'.repeat(64) };
    else if (params[0].data === '0x313ce567') result = '0x' + uint(mode === 'configuration' ? 6 : 8);
    else {
      const updated = now - (mode === 'stale' ? 7201 : 3600);
      result = '0x' + [42, 234567890123, updated - 1, updated, 42].map(uint).join('');
    }
    return Response.json({ jsonrpc: '2.0', id, result });
  };
}

async function execute(entry, ...args) {
  const { stdout } = await exec(process.execPath, [cli(entry), ...args], { windowsHide: true });
  return JSON.parse(stdout);
}

test('DF pilot E2E: intake → signed order → scoped API → AC-23 → delivered → receipts → close and restore', { timeout: 90_000 }, async t => {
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
  operations = await startOperations({ database: technical, operatorToken: operator, viewerToken: viewer, port: 0 });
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
    await page.getByLabel('Khóa truy cập').fill(operator);
    await page.getByRole('button', { name: 'Mở màn hình' }).click();
    await page.getByText('Tiếp nhận hồ sơ DF', { exact: true }).click();
    await page.getByLabel('Hồ sơ staging (JSON)', { exact: true }).setInputFiles(profilePath);
    await page.getByLabel('Người tiếp nhận', { exact: true }).fill(actor);
    await page.getByRole('button', { name: 'Tạo hồ sơ DF' }).click();
    await page.getByRole('heading', { name: id }).waitFor();
  } else {
    await response('/ops/requests', 201, intake);
  }
  await response('/ops/requests', 409, intake);
  await action('pilot/ready', 409, { reason: 'Thiếu đơn ký' });
  await assert.rejects(admin('key-add-staging', profile.customer, id, windowAt(60_000)), /signed pilot/);
  const agreement = { orderId: order, signedRef: 'SIGNED-SAMPLE', connectionRef: 'STAGING-SAMPLE',
    opensAt: windowAt(-10_000), expiresAt: windowAt(3_600_000) };
  if (page) {
    for (const [label, value] of [['Mã đơn', order], ['Tham chiếu đơn ký', agreement.signedRef],
      ['Phiếu kết nối', agreement.connectionRef], ['Mở staging (UTC)', agreement.opensAt],
      ['Đóng staging (UTC)', agreement.expiresAt], ['Người xác nhận', actor]]) {
      await page.locator('#pilot-sign').getByLabel(label, { exact: true }).fill(value);
    }
    await page.getByRole('button', { name: 'Ghi đơn đã ký' }).click();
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
  await response('/ops/requests/' + later + '/pilot/ready', 200, { actor, revision: 1, reason: 'Đã lên lịch' });
  const future = await admin('key-add-staging', profile.customer, later, windowAt(5_400_000));
  await assert.rejects(createFeedCheckClient({ ...clientConfig, requestId: later }, { apiKey: future.token }).submit('too-early'),
    error => error.status === 404);
  const outcomes = [['normal','meets_policy','proceed'], ['stale','stale','needs_review'],
    ['rpc','unreadable','needs_review'], ['configuration','config_mismatch','needs_review']];
  const observations = [];
  for (const [code, outcome, usage] of outcomes) {
    mode = code;
    await action('pilot/ready', 200, { reason: 'Chạy ca ' + code });
    const result = await client.check('df-pilot-' + code);
    assert.equal(result.observationResult, outcome);
    assert.equal(decideFeedUse(result).action, usage);
    observations.push({ code, usage, runId: result.runId, evidenceId: result.evidenceId });
    if (code === 'normal') {
      assert.equal((await client.submit('df-pilot-normal')).runId, result.runId);
      await action('pilot/ac23', 409, { code: 'rpc', status: 'passed', runId: result.runId, expected: usage, confirmedBy: 'Kỹ sư mẫu' });
      const pending = await (await action('pilot/ac23', 200, { code: 'rpc', status: 'not_checked',
        expected: 'needs_review', confirmedBy: 'Kỹ sư mẫu', note: 'Chờ phiên thử RPC' })).json();
      assert.equal(pending.runId, undefined);
      await action('report/draft', 200, { reason: 'Bản nháp khi chưa đủ ca' });
      await action('report/approve', 409, { reason: 'Chưa đủ bốn ca' });
    }
    await action('pilot/ac23', 200, { code, status: 'passed', runId: result.runId,
      expected: usage, actual: decideFeedUse(result).action, artifactRef: 'SAMPLE-HTTP-' + code,
      origin: 'controlled', confirmedBy: 'Kỹ sư mẫu' });
  }
  assert.equal(new Set(observations.map(row => row.runId)).size, 4);
  await action('report/approve', 409, { reason: 'Bản nháp cũ' });
  await action('report/refresh', 200, { reason: 'Đủ bốn ca AC-23' });
  await action('report/approve', 200, { reason: 'Đã đối chiếu các dòng' });
  await action('report/deliver', 200, { reason: 'Bàn giao mẫu', recipient: 'Đầu mối nhận mẫu', reference: 'SAMPLE-DELIVERY' });
  const appendixBytes = await (await response(path + '/reports/2.ac23.json', 200)).text();
  const appendix = JSON.parse(appendixBytes);
  assert.equal(appendix.mode, 'sample');
  assert.equal(appendix.reportStatus, 'delivered');
  assert.equal(appendix.rows.length, 4);
  assert.deepEqual(new Set(appendix.rows.map(row => row.runId)), new Set(observations.map(row => row.runId)));
  assert.ok(appendix.rows.every(row => row.status === 'passed' && row.appVersion === profile.intake.appVersion));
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
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  if (page) {
    await page.getByRole('button', { name: 'Tải lại', exact: true }).click();
    await page.getByText('4 / 4 ca đã ghi', { exact: true }).waitFor();
    const row = page.getByRole('row').filter({ hasText: 'v2' });
    const [download] = await Promise.all([page.waitForEvent('download'), row.getByRole('button', { name: 'AC-23', exact: true }).click()]);
    assert.match(download.suggestedFilename(), /v2\.ac23\.json$/);
    assert.equal(await download.failure(), null);
    if (process.env.LARKLINK_PILOT_UI) await page.screenshot({ path: process.env.LARKLINK_PILOT_UI, fullPage: true });
  }
  await action('report/reopen', 200, { reason: 'Mở bản sửa mẫu' });
  assert.equal(await (await response(path + '/reports/2.ac23.json', 200)).text(), appendixBytes);
  await action('report/approve', 200, { reason: 'Duyệt bản sửa' });
  await action('report/deliver', 200, { reason: 'Bàn giao bản sửa', recipient: 'Đầu mối nhận mẫu', reference: 'SAMPLE-DELIVERY-REV' });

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
  await assert.rejects(ledger('receive', order, changed), /đã được dùng/);
  assert.equal((await details()).order, null);
  await admin('key-revoke', keyId);
  await assert.rejects(client.get(observations[0].runId), error => error.status === 401);
  const closed = await (await action('lifecycle/close', 200, { reason: 'Hoàn tất đơn mẫu' })).json();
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
      assert.throws(() => restored.details(id), /Không tìm thấy/);
      assert.equal(restored.report(id, 2), null);
    } finally {
      restored.close();
    }
    assert.throws(() => openStore(finance), /separate/);
    assert.equal((await ledger('show', order)).status, 'matched');
  } finally {
    retention.close();
  }
  if (process.env.LARKLINK_PILOT_PROOF) {
    await writeFile(process.env.LARKLINK_PILOT_PROOF, JSON.stringify({
      build: manifest, mode: 'sample', orderId: order, requestId: id, observations, appendix,
      pdfSha256: sha256(pdf), ac22: replay?.result ?? null,
      reconciliation: { status: matched.status, receipts: 2, receivedVnd: matched.receivedVnd },
      closed: closed.state, restore: { technicalDeletionReapplied: true, financialRecordRetained: true }, browserChecked: Boolean(page),
    }, null, 2) + '\n');
  }
});
