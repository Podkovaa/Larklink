import { createHash, randomUUID } from 'node:crypto';
import { link, lstat, readFile, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { parseStagingRequest } from '../../products/larklink/m3/request-profile.mjs';
import { createFeedCheckClient } from '../../products/larklink/m3/client.mjs';
import { openLedger } from '../../products/larklink/pilot/ledger.mjs';
import { settlementFields, settlementKey, signSettlement } from '../../products/larklink/pilot/settlement.mjs';

const usage = [
  'larklink ops <database> serve [port]',
  'larklink api <database> serve <build-manifest> [port]',
  'larklink api <database> key-add-staging <customer> <request-id> <expires-at-utc>',
  'larklink api <database> key-revoke <key-id>',
  'larklink df apply <plan.json>',
  'larklink df status <request-id>',
  'larklink df action <request-id> <ready|report/refresh|report/reopen|lifecycle/cancel|lifecycle/reject> <input.json>',
  'larklink df export <request-id> <report-version> <restricted-directory>',
  'larklink df attest <request-id> <report-version> [--retry]',
  'larklink df attestation <request-id> <report-version>',
  'larklink df manifest <request-id> <report-version> <manifest-file>',
  'larklink finance <restricted-ledger.sqlite> <open|receive|link-report|show> ...',
  'larklink df close <request-id> <restricted-ledger.sqlite> <input.json>',
].join('\n');
const tools = { ops: 'm2/main.mjs', api: 'm1/main.mjs', finance: 'pilot/main.mjs', m0: 'm0/main.mjs' };
const sha256 = value => createHash('sha256').update(value).digest('hex');
const print = value => console.log(JSON.stringify(value, null, 2));
const has = (object, key) => Object.hasOwn(object, key);
const caseCodes = ['normal', 'stale', 'rpc', 'configuration'];

async function input(file) {
  const object = JSON.parse((await readFile(file, 'utf8')).replace(/^\uFEFF/, ''));
  if (!object || typeof object !== 'object' || Array.isArray(object)) throw new Error('A JSON object is required');
  return object;
}

class OperationsError extends Error {
  constructor(status, message) {
    super('Ops HTTP ' + status + ': ' + message);
    this.status = status;
  }
}

function operations() {
  let origin;
  try {
    origin = new URL(process.env.LARKLINK_OPS_URL);
  } catch {
    throw new Error('Set LARKLINK_OPS_URL to the URL printed by larklink ops');
  }
  if (origin.protocol !== 'http:' || origin.hostname !== '127.0.0.1' || origin.href !== origin.origin + '/') {
    throw new Error('Ops requires an HTTP origin on 127.0.0.1');
  }
  const token = process.env.LARKLINK_OPS_KEY;
  if (!/^[A-Za-z0-9_-]{32,128}$/.test(token ?? '')) throw new Error('A valid LARKLINK_OPS_KEY is required');

  async function call(path, data) {
    const response = await fetch(origin.origin + path, {
      method: data === undefined ? 'GET' : 'POST',
      headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
      body: data === undefined ? undefined : JSON.stringify(data),
      redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(25_000),
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new OperationsError(response.status, error.error ?? 'Invalid API response');
    }
    return response;
  }

  return { bytes: async path => Buffer.from(await (await call(path)).arrayBuffer()),
    json: async (path, data) => (await call(path, data)).json() };
}

function record(api, id) {
  if (typeof id !== 'string' || !id || id.length > 128 || ['.', '..'].includes(id)) throw new Error('Invalid request ID');
  const path = '/ops/requests/' + encodeURIComponent(id);
  return {
    async details() {
      const data = await api.json(path);
      if (data.id !== id || !Number.isSafeInteger(data.revision) || !Array.isArray(data.reports) || !Array.isArray(data.runs)) {
        throw new Error('Invalid request response');
      }
      return data;
    },
    change: (route, current, actor, data) => api.json(path + '/' + route, { ...data, actor, revision: current.revision }),
    report: (version, format) => api.bytes(path + '/reports/' + version + '.' + format),
    attest: (version, data) => api.json(path + '/reports/' + version + '/attestation', data),
    manifest: version => api.bytes(path + '/reports/' + version + '/manifest.json'),
  };
}

function status(details) {
  const { id, state, revision, pilot, reports, runs } = details;
  return { requestId: id, orderId: pilot?.order_id ?? null, state, revision,
    cases: pilot?.matrix.map(({ code, status, runId, evidenceId }) => ({ code, status, runId, evidenceId })) ?? [],
    runs, reports };
}

async function loadCase(api, request, plan) {
  const actor = plan.actor ?? 'CLI';
  const staged = plan.intake && parseStagingRequest(plan.intake.profile, actor);
  let state;
  try {
    state = await request.details();
  } catch (error) {
    if (error.status !== 404 || !staged) throw error;
    try {
      await api.json('/ops/requests', { ...plan.intake, actor });
    } catch (createError) {
      if (createError.status !== 409) throw createError;
    }
    state = await request.details();
  }
  if (!state.pilot || !state.pilotInput) throw new Error('A DF service request and operator access are required');
  if (staged && (state.pilot.mode !== plan.intake.mode ||
      !isDeepStrictEqual(state.intake, staged.intake) ||
      !isDeepStrictEqual(state.pilotInput, { customer: staged.customer, policy: staged.policy }))) {
    throw new Error('Input differs from the stored request');
  }
  return state;
}

async function sign(request, current, actor, agreement) {
  if (!current.pilot.signed_ref) {
    await request.change('pilot/sign', current, actor, agreement);
    return;
  }
  const stored = current.pilot;
  if (!isDeepStrictEqual(agreement, { orderId: stored.order_id, signedRef: stored.signed_ref,
    connectionRef: stored.connection_ref, opensAt: stored.opens_at, expiresAt: stored.expires_at })) {
    throw new Error('The signed order reference or staging window differs from the stored request');
  }
}

function sameRow(saved, proposed) {
  const fields = ['status', 'expected', 'confirmedBy', 'runId', 'actual', 'artifactRef', 'origin', 'note'];
  return saved && fields.every(field => saved[field] === proposed[field]);
}

async function recordCase(request, current, actor, row, config) {
  if (!caseCodes.includes(row.code)) throw new Error('Invalid AC-23 scenario code');
  const existing = current.pilot.matrix.find(item => item.code === row.code);
  const { check, ...entry } = row;
  if (sameRow(existing, entry)) return;
  if (check) {
    if (entry.runId || entry.status === 'not_checked') throw new Error('A scenario that calls the API must require evidence and omit runId');
    if (!config || (current.pilot.mode === 'service' && config.environment !== 'staging')) {
      throw new Error('Configure an HTTPS staging endpoint for the service request');
    }
    const { policy } = current.pilotInput;
    const client = createFeedCheckClient({ ...config, requestId: current.id,
      policyId: policy.policyId, policyVersion: policy.policyVersion }, { apiKey: process.env.LARKLINK_FEED_KEY });
    const run = await client.check(check.idempotencyKey, check).catch(async error => {
      if (error.code !== 'request_not_ready' || !check.readyReason) throw error;
      await request.change('pilot/ready', await request.details(), actor, {
        reason: check.readyReason, retryOfRunId: check.retryOfRunId,
      });
      return client.check(check.idempotencyKey, check);
    });
    entry.runId = run.runId;
  }
  const refreshed = await request.details();
  const latest = refreshed.pilot.matrix.find(item => item.code === entry.code);
  if (sameRow(latest, entry)) return;
  if (!isDeepStrictEqual(existing, latest)) throw new Error('The AC-23 row changed during the run. Reload the request');
  await request.change('pilot/ac23', refreshed, actor, entry);
}

async function report(request, actor, stages) {
  let current = await request.details();
  if (stages.draft && !current.reports.length) {
    await request.change('report/draft', current, actor, stages.draft);
    current = await request.details();
  }
  if (stages.approve && current.reports[0]?.state !== 'approved' && current.reports[0]?.state !== 'delivered') {
    await request.change('report/approve', current, actor, stages.approve);
    current = await request.details();
  }
  if (!stages.deliver) return;
  const latest = current.reports[0];
  if (latest?.state !== 'delivered') {
    await request.change('report/deliver', current, actor, stages.deliver);
  } else {
    const { delivery } = JSON.parse(await request.report(latest.version, 'json'));
    if (delivery.recipient !== stages.deliver.recipient || delivery.reference !== stages.deliver.reference) {
      throw new Error('The reference or recipient differs from the delivered version');
    }
  }
}

async function apply(api, plan) {
  if (Object.keys(plan).some(key => !['requestId', 'actor', 'intake', 'sign', 'cases', 'feed', 'report'].includes(key)) ||
      (plan.cases !== undefined && (!Array.isArray(plan.cases) || plan.cases.some(row => !caseCodes.includes(row?.code)) ||
      new Set(plan.cases.map(row => row.code)).size !== plan.cases.length))) {
    throw new Error('The plan has an invalid field or scenario list');
  }
  const request = record(api, plan.requestId);
  if (plan.intake && plan.intake.profile?.id !== plan.requestId) throw new Error('The request ID and profile ID must match');
  const actor = plan.actor ?? 'CLI';
  let current = await loadCase(api, request, plan);
  if (plan.sign) await sign(request, current, actor, plan.sign);
  for (const row of plan.cases ?? []) {
    current = await request.details();
    await recordCase(request, current, actor, row, plan.feed);
  }
  if (plan.report) await report(request, actor, plan.report);
  print(status(await request.details()));
}

async function exportReport(request, version, directory) {
  if (!/^[1-9]\d{0,8}$/.test(version)) throw new Error('Invalid report version');
  const current = await request.details();
  const report = current.reports.find(item => item.version === Number(version));
  if (report?.state !== 'delivered') throw new Error('A delivered version is required');
  if (!(await lstat(directory)).isDirectory()) throw new Error('Create a dedicated output directory first');
  const prefix = 'larklink-' + sha256(current.id).slice(0, 16) + '-v' + version;
  const formats = ['json', 'pdf', ...(current.pilot ? ['ac23.json'] : [])];
  const artifacts = [];
  let snapshot;
  for (const format of formats) {
    const bytes = await request.report(version, format);
    const hash = sha256(bytes);
    if (format !== 'ac23.json' && hash !== report[format + '_sha256']) throw new Error('The exported report failed SHA-256 verification');
    if (format === 'json') snapshot = JSON.parse(bytes);
    if (format === 'ac23.json' && !isDeepStrictEqual(JSON.parse(bytes), {
      requestId: current.id, reportVersion: report.version, reportStatus: snapshot.status,
      ...snapshot.ac23, review: snapshot.review, delivery: snapshot.delivery,
    })) throw new Error('The AC-23 appendix differs from the delivered report');
    const file = join(directory, prefix + '.' + format);
    const temporary = join(directory, '.larklink-' + randomUUID() + '.tmp');
    try {
      await writeFile(temporary, bytes, { flag: 'wx', mode: 0o600 });
      try {
        await link(temporary, file);
      } catch (error) {
        if (error.code !== 'EEXIST' || !(await lstat(file)).isFile() || sha256(await readFile(file)) !== hash) throw error;
      }
    } finally {
      await unlink(temporary).catch(error => { if (error.code !== 'ENOENT') throw error; });
    }
    artifacts.push({ format, file, sha256: hash });
  }
  return artifacts;
}

async function close(request, ledgerPath, data) {
  const current = await request.details();
  const latest = current.reports[0];
  if (current.state === 'closed') return status(current);
  if (current.state !== 'delivered' || !current.pilot?.order_id || latest?.state !== 'delivered') {
    throw new Error('A DF service request and delivered report are required');
  }
  if (!(await lstat(ledgerPath)).isFile()) throw new Error('Provide the path to the separate receipts ledger');
  const ledger = openLedger(ledgerPath);
  try {
    const entry = ledger.read(current.pilot.order_id);
    if (entry.status !== 'matched' || entry.order.request_id !== current.id ||
        !entry.reports.some(item => item.version === latest.version && item.sha256 === latest.json_sha256)) {
      throw new Error('The VND receipts must match the amount due and link to the latest delivered report');
    }
  } finally {
    ledger.close();
  }
  const key = settlementKey();
  if (current.pilot.mode === 'service' && !key) throw new Error('Load LARKLINK_SETTLEMENT_KEY from the operations secret store');
  const settlement = key ? signSettlement(key, settlementFields(current, latest)) : undefined;
  await request.change('lifecycle/close', current, data.actor ?? 'CLI', { reason: data.reason, settlement });
  return status(await request.details());
}

async function localTool(name, args) {
  const entry = new URL('../../products/larklink/' + tools[name], import.meta.url);
  const original = process.argv;
  process.argv = [...original.slice(0, 2), ...args];
  try {
    await import(entry);
  } finally {
    process.argv = original;
  }
}

export async function main(args) {
  const [group, action, id, value, file] = args;
  if (!group || group === '--help' || group === 'help') return console.log(usage);
  if (has(tools, group)) return localTool(group, args.slice(1));
  if (group !== 'df' && group !== 'pilot') throw new Error(usage);
  const api = operations();
  if (action === 'apply' && args.length === 3) return apply(api, await input(id));
  const request = record(api, id);
  if (action === 'status' && args.length === 3) return print(status(await request.details()));
  if (action === 'export' && args.length === 5) return print(await exportReport(request, value, file));
  if (/^[1-9]\d{0,8}$/.test(value ?? '')) {
    if (action === 'attest' && (args.length === 4 || (args.length === 5 && file === '--retry'))) {
      return print(await request.attest(value, { retry: file === '--retry' }));
    }
    if (action === 'attestation' && args.length === 4) return print(await request.attest(value));
    if (action === 'manifest' && args.length === 5) {
      await writeFile(file, await request.manifest(value), { flag: 'wx', mode: 0o600 });
      return;
    }
  }
  if (action === 'close' && args.length === 5) return print(await close(request, value, await input(file)));
  if (action === 'action' && args.length === 5 &&
      ['ready', 'pilot/ready', 'report/refresh', 'report/reopen', 'lifecycle/cancel', 'lifecycle/reject'].includes(value)) {
    const data = await input(file);
    const current = await request.details();
    const route = value === 'ready' ? 'pilot/ready' : value;
    if (route === 'pilot/ready' && data.expectedRevision !== current.revision) {
      throw new Error('expectedRevision must match the request revision before the application call');
    }
    return print(await request.change(route, current, data.actor ?? 'CLI', data));
  }
  throw new Error(usage);
}
