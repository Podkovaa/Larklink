import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { readFeed } from '../m0/rpc.mjs';
import { startLocalApi } from '../m1/server.mjs';
import { openOps } from '../m2/ops.mjs';
import { controlled } from './controlled-rpc.fixture.mjs';

const exec = promisify(execFile);
const repo = fileURLToPath(new URL('../../../', import.meta.url));
const profile = JSON.parse(await readFile(new URL('./staging-local.sample.json', import.meta.url), 'utf8'));
const token = () => randomBytes(32).toString('base64url');
const windowAt = offset => new Date(Date.now() + offset).toISOString();

test('installed larklink CLI: resume, AC-23, delivery, segregated VND reconciliation and close', { timeout: 180_000 }, async t => {
  const npm = process.env.npm_execpath;
  assert.ok(npm, 'Run this test with npm run test:cli');
  const root = await mkdtemp(join(tmpdir(), 'larklink-cli-'));
  const technical = join(root, 'technical.sqlite');
  const financeDir = join(root, 'finance');
  const finance = join(financeDir, 'receipts.sqlite');
  const output = join(root, 'exports');
  const installed = join(root, 'install with spaces');
  const env = { ...process.env, npm_config_cache: join(root, 'cache') };
  let customer;
  let ops;
  t.after(async () => {
    await customer?.close();
    if (ops?.exitCode === null && ops.signalCode === null) {
      const exit = once(ops, 'exit');
      ops.kill();
      await exit;
    }
    await rm(root, { recursive: true, force: true });
  });
  await Promise.all([mkdir(financeDir), mkdir(output), mkdir(installed)]);
  const runNpm = (args, cwd = root) => exec(process.execPath, [npm, ...args], { cwd, env, windowsHide: true });
  const packed = JSON.parse((await runNpm(['pack', '--ignore-scripts', '--json', '--pack-destination', root], repo)).stdout)[0];
  assert.ok(packed.files.some(file => file.path === 'products/larklink/m2/report.py'));
  assert.ok(packed.files.every(file => !/(?:\.sqlite|state\.json|\.fixture\.|\.test\.|command-log)/.test(file.path)));
  await runNpm(['install', '--prefix', installed, '--offline', '--no-audit', '--no-fund',
    '--ignore-scripts', '--no-package-lock', join(root, packed.filename)]);
  const packageRoot = join(installed, 'node_modules', 'larklink-plugin');
  const manifest = JSON.parse(await readFile(join(packageRoot, 'package.json'), 'utf8'));
  const bin = join(packageRoot, manifest.bin.larklink);
  assert.match((await runNpm(['exec', '--offline', '--', 'larklink', '--help'], installed)).stdout, /larklink df apply/);

  const founder = token();
  const operator = token();
  const viewer = token();
  env.LARKLINK_M2_OPERATOR_KEY = operator;
  env.LARKLINK_M2_VIEWER_KEY = viewer;
  env.LARKLINK_M2_FOUNDER_KEY = founder;
  env.LARKLINK_M2_OPERATOR_ACTOR = 'Operator fixture';
  env.LARKLINK_M2_FOUNDER_ACTOR = 'Founder fixture';
  env.LARKLINK_SETTLEMENT_KEY = token();
  env.LARKLINK_OPS_KEY = operator;
  ops = spawn(process.execPath, [bin, 'ops', technical, 'serve', '0'], {
    cwd: root, env, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
  });
  let startupError = '';
  ops.stderr.on('data', chunk => { startupError += chunk; });
  const lines = createInterface({ input: ops.stdout });
  const startup = await Promise.race([
    once(lines, 'line').then(([line]) => JSON.parse(line)),
    once(ops, 'exit').then(() => { throw new Error(startupError || 'CLI operations server exited'); }),
  ]);
  env.LARKLINK_OPS_URL = startup.url;
  const command = async (...args) =>
    JSON.parse((await runNpm(['exec', '--offline', '--', 'larklink', ...args], installed)).stdout);
  const fixture = async (name, value) => {
    const file = join(root, name + '.json');
    await writeFile(file, JSON.stringify(value));
    return file;
  };
  const id = profile.id;
  const order = 'DF-CLI-SAMPLE';
  const compare = 'DF-CLI-ISOLATION';
  const plan = { requestId: id, intake: { profile, mode: 'sample' } };
  const intake = await fixture('intake', plan);
  env.LARKLINK_OPS_KEY = viewer;
  await assert.rejects(command('df', 'apply', intake), /HTTP 403/);
  env.LARKLINK_OPS_KEY = operator;
  const parallel = await Promise.all([command('df', 'apply', intake), command('df', 'apply', intake)]);
  assert.deepEqual(parallel[0], parallel[1]);
  assert.equal(parallel[0].orderId, null);
  assert.deepEqual(await command('pilot', 'status', id), parallel[0]);
  await assert.rejects(command('df', 'apply', await fixture('different-profile', {
    ...plan, intake: { ...plan.intake, profile: { ...profile, customer: 'another-customer' } },
  })), /Input differs/);
  const agree = { orderId: order, signedRef: 'SIGNED-CLI-SAMPLE', connectionRef: 'LOCAL-CLI-SAMPLE',
    opensAt: windowAt(-60_000), expiresAt: windowAt(3600_000) };
  const service = await fixture('service', {
    requestId: compare, intake: { profile: { ...profile, id: compare }, mode: 'service' },
    sign: { ...agree, orderId: 'DF-CLI-SERVICE' },
  });
  await assert.rejects(command('df', 'apply', service), /HTTP 403.*Founder/);
  env.LARKLINK_OPS_KEY = founder;
  assert.equal((await command('df', 'apply', service)).orderId, 'DF-CLI-SERVICE');
  const sign = await fixture('sign', { requestId: id, sign: agree });
  assert.equal((await command('df', 'apply', sign)).orderId, order);
  const { token: feed, keyId } = await command('api', technical, 'key-add-staging', profile.customer, id, windowAt(1800_000));
  env.LARKLINK_FEED_KEY = feed;

  let mode;
  const now = Math.floor(Date.now() / 1000);
  customer = await startLocalApi({
    database: technical, build: { buildId: 'CLI-SAMPLE' }, clock: () => now,
    read: policy => readFeed(policy, { fetchRpc: controlled(mode, now) }),
  });
  const feedConfig = { environment: 'local-rehearsal', apiBaseUrl: customer.url,
    pollIntervalMs: 2000, requestTimeoutMs: 3000, operationTimeoutMs: 12000, maxPostAttempts: 2 };
  env.LARKLINK_OPS_KEY = operator;
  const beforeReady = await command('df', 'status', id);
  const ready = await fixture('ready', { reason: 'Allow the sample application to call the API', expectedRevision: beforeReady.revision });
  assert.equal((await command('df', 'action', id, 'ready', ready)).state, 'ready');
  await assert.rejects(command('df', 'action', id, 'ready', ready), /expectedRevision/);
  const checks = [['normal', 'meets_policy'], ['stale', 'stale'], ['rpc', 'unreadable'], ['configuration', 'config_mismatch']];
  for (const [code, expected] of checks) {
    mode = code;
    const action = code === 'normal' ? 'proceed' : 'needs_review';
    const row = { code, status: 'passed', expected: action, actual: action, confirmedBy: 'Sample engineer',
      artifactRef: 'LOCAL-EVIDENCE-' + code, origin: 'controlled',
      check: { idempotencyKey: 'CLI-' + code, readyReason: 'Run scenario ' + code } };
    const scenario = { requestId: id, feed: feedConfig, cases: [row] };
    if (code === 'normal') {
      const invalid = { ...scenario, cases: [{ ...row, artifactRef: '' }] };
      await assert.rejects(command('df', 'apply', await fixture('mid-run-stop', invalid)), /HTTP 400/);
      const incomplete = await command('df', 'status', id);
      assert.equal(incomplete.runs.length, 1);
      assert.equal(incomplete.cases.length, 0);
    }
    const file = await fixture(code, scenario);
    const result = await command('df', 'apply', file);
    const recorded = result.cases.find(entry => entry.code === code);
    assert.equal(result.runs.find(run => run.runId === recorded.runId).outcome, expected);
    if (code === 'normal') assert.deepEqual(await command('df', 'apply', file), result);
  }
  assert.deepEqual((await command('df', 'status', compare)).runs, []);
  const report = await fixture('report-actions', { requestId: id, report: {
    draft: { reason: 'All four scenarios ran' }, approve: { reason: 'Reviewed' },
    deliver: { reason: 'Sample report delivered', recipient: 'Sample engineer', reference: 'DELIVERED-CLI' },
  } });
  const delivered = await command('df', 'apply', report);
  assert.equal(delivered.state, 'delivered');
  assert.equal(new Set(delivered.cases.map(row => row.runId)).size, 4);
  assert.deepEqual(await command('df', 'apply', report), delivered);
  const files = await command('df', 'export', id, '1', output);
  assert.deepEqual(files.map(item => item.format), ['json', 'pdf', 'ac23.json']);
  assert.deepEqual(await command('df', 'export', id, '1', output), files);
  assert.equal((await readFile(files[1].file)).subarray(0, 5).toString(), '%PDF-');
  assert.equal(JSON.parse(await readFile(files[2].file, 'utf8')).rows.length, 4);

  const ledger = (...args) => command('finance', finance, ...args);
  const fee = await fixture('fee', { baseVnd: 3_000_000, taxVnd: 0, quoteRef: 'QUOTE-CLI', invoiceRef: 'INV-CLI', actor: 'Finance fixture' });
  const readReceipt = (bankRef, creditedVnd) => fixture(bankRef, {
    bankRef, creditedVnd, creditedAt: windowAt(0), actor: 'Finance fixture',
  });
  assert.equal((await ledger('open', technical, id, fee)).status, 'pending');
  const close = await fixture('close', { reason: 'Reconciled', actor: 'supplied-but-ignored' });
  env.LARKLINK_OPS_KEY = founder;
  await assert.rejects(command('df', 'close', id, finance, close), /The VND receipts must match/);
  const first = await readReceipt('BANK-CLI-1', 1_000_000);
  const second = await readReceipt('BANK-CLI-2', 2_000_000);
  assert.equal((await ledger('receive', order, first)).status, 'partial');
  assert.equal((await ledger('receive', order, first)).receivedVnd, 1_000_000);
  assert.equal((await ledger('receive', order, second)).status, 'matched');
  await assert.rejects(command('df', 'close', id, finance, close), /link to the latest delivered report/);
  assert.equal((await ledger('link-report', technical, id, '1')).reports[0].runIds.length, 4);

  const rawClose = await fetch(startup.url + '/ops/requests/' + id + '/lifecycle/close', {
    method: 'POST', headers: { authorization: 'Bearer ' + founder, 'content-type': 'application/json' },
    body: JSON.stringify({ revision: delivered.revision, reason: 'Confirmation missing' }),
  });
  assert.equal(rawClose.status, 409);
  await rawClose.body.cancel();
  env.LARKLINK_OPS_KEY = operator;
  await assert.rejects(command('df', 'close', id, finance, close), /HTTP 403.*Founder/);
  env.LARKLINK_OPS_KEY = founder;
  const closed = await command('df', 'close', id, finance, close);
  assert.equal(closed.state, 'closed');
  assert.deepEqual(await command('df', 'close', id, finance, close), closed);
  assert.equal((await command('api', technical, 'key-revoke', keyId)).revoked, true);
  assert.equal((await command('df', 'status', compare)).state, 'new');
  const opsStore = openOps(technical);
  try {
    assert.equal(opsStore.details(id, true).order, null);
  } finally {
    opsStore.close();
  }
  const bytes = await readFile(technical);
  assert.ok([operator, founder, feed, 'BANK-CLI-1', 'supplied-but-ignored'].every(value => !bytes.includes(value)));
  assert.ok((await readdir(root)).every(name => name !== 'state.json'));
});
