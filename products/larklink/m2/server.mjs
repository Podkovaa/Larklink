import { createServer } from 'node:http';
import { timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { OpsError, ac23Appendix, openOps, required, sha256 } from './ops.mjs';
import { publishAttestation } from './attestation.mjs';
import { renderReport } from './pdf.mjs';
import { openStore } from '../m1/store.mjs';
import { parseStagingRequest } from '../m3/request-profile.mjs';
import { settlementFields, verifySettlement } from '../pilot/settlement.mjs';

const assets = {
  '/': ['operations.html', 'text/html'],
  '/operations.css': ['operations.css', 'text/css'],
  '/operations.js': ['operations.js', 'text/javascript'],
};
const safeHeaders = {
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'content-security-policy': "default-src 'none'; style-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
};
const reportActions = ['draft', 'refresh', 'approve', 'deliver', 'reopen'];

function send(response, status, mime, data, extra = {}) {
  response.writeHead(status, { ...safeHeaders, 'content-type': mime, ...extra });
  response.end(data);
}
const json = (response, status, data) => send(response, status, 'application/json; charset=utf-8', JSON.stringify(data));

async function body(request) {
  if (request.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
    throw new OpsError('A JSON request body is required', 400);
  }
  const parts = [];
  let size = 0;
  for await (const part of request.iterator({ destroyOnReturn: false })) {
    size += part.length;
    if (size > 16384) throw new OpsError('The request body is too large', 400);
    parts.push(part);
  }
  try {
    const input = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(parts)));
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error();
    return input;
  } catch {
    throw new OpsError('Invalid JSON request body', 400);
  }
}

export async function startOperations({ database, operatorToken, viewerToken, founderToken, operatorActor, founderActor,
  settlement, attestationPublisher, port = 4322, bind = '127.0.0.1', render = renderReport }) {
  const check = value => typeof value === 'string' && /^[A-Za-z0-9_-]{32,128}$/.test(value);
  const identities = [['operator', operatorToken,
    operatorActor === undefined ? undefined : required(operatorActor, 'operator identity', 80)], ['viewer', viewerToken]];
  if (founderToken !== undefined) {
    identities.push(['founder', founderToken, required(founderActor, 'Founder identity', 80)]);
  }
  if (identities.some(([, key]) => !check(key)) || new Set(identities.map(([, key]) => key)).size !== identities.length) {
    throw new Error('Provide distinct URL-safe operation keys of at least 32 characters');
  }
  const access = identities.map(([role, token, actor]) => ({ role, actor, digest: Buffer.from(sha256(token), 'hex') }));
  const ops = openOps(database);
  let store;
  try {
    store = openStore(database);
  } catch (error) {
    ops.close();
    throw error;
  }
  let host;
  const server = createServer(async (request, response) => {
    try {
      if (request.headers.host !== host || (request.headers.origin && request.headers.origin !== 'http://' + host)) {
        throw new OpsError('Invalid request origin', 403);
      }
      const path = request.url;
      if (request.method === 'GET' && Object.hasOwn(assets, path)) {
        const [file, type] = assets[path];
        send(response, 200, type + '; charset=utf-8', await readFile(new URL(file, import.meta.url)));
        return;
      }
      const token = /^Bearer ([A-Za-z0-9_-]{32,128})$/i.exec(request.headers.authorization)?.[1];
      const digest = Buffer.from(sha256(token ?? ''), 'hex');
      const identity = access.find(entry => timingSafeEqual(digest, entry.digest));
      if (!identity) throw new OpsError('A valid Ops access key is required', 401);
      const { role } = identity;
      const operator = role !== 'viewer';
      const actorFor = (data, mode) => {
        if (mode === 'service' && !identity.actor) throw new OpsError('Configure the operator identity before continuing', 403);
        return required(identity.actor ?? data.actor, 'actor', 80);
      };
      if (request.method === 'GET' && path === '/ops/session') {
        json(response, 200, { role });
        return;
      }
      if (request.method === 'GET' && path === '/ops/requests') {
        json(response, 200, ops.list());
        return;
      }
      if (request.method === 'POST' && path === '/ops/requests') {
        if (!operator) throw new OpsError('Operator access is required', 403);
        const data = await body(request);
        if (!['sample','service'].includes(data.mode)) throw new OpsError('Select sample data or a service order', 400);
        const actor = actorFor(data, data.mode);
        let parsed;
        try {
          parsed = parseStagingRequest(data.profile, actor);
        } catch (error) {
          throw new OpsError(error.message, 400);
        }
        try {
          store.createRequest({ ...parsed, pilotMode: data.mode });
        } catch (error) {
          if (error.message.includes('requests.id') || error.message === 'Request ID has been deleted') {
            throw new OpsError('The request ID is already in use');
          }
          throw error;
        }
        json(response, 201, ops.details(parsed.id, true));
        return;
      }
      const match = /^\/ops\/requests\/([^/]+)(?:\/(.+))?$/.exec(path);
      if (!match) throw new OpsError('Route not found', 404);
      let id;
      try {
        id = decodeURIComponent(match[1]);
      } catch {
        throw new OpsError('Invalid request ID', 400);
      }
      const route = match[2];
      if (request.method === 'GET' && !route) {
        json(response, 200, ops.details(id, operator));
        return;
      }
      if (!operator) throw new OpsError('Operator access is required', 403);
      const attestationRoute = /^reports\/([1-9]\d{0,8})\/(attestation|manifest\.json)$/.exec(route ?? '');
      if (attestationRoute) {
        const selected = Number(attestationRoute[1]);
        if (request.method === 'GET') {
          const result = ops.attestation(id, selected);
          if (attestationRoute[2] === 'manifest.json') {
            send(response, 200, 'application/json; charset=utf-8', result.manifest);
          } else {
            json(response, 200, result);
          }
          return;
        }
        if (request.method === 'POST' && attestationRoute[2] === 'attestation') {
          const { retry = false } = await body(request);
          if (typeof retry !== 'boolean') throw new OpsError('retry must be a boolean', 400);
          if (!attestationPublisher) throw new OpsError('The backend CRE connection is not configured', 503);
          const result = await publishAttestation(ops, attestationPublisher, id, selected, retry);
          json(response, result.status === 'confirmed' ? 200 : 202, result);
          return;
        }
      }
      const exported = /^reports\/([1-9]\d{0,8})\.(ac23\.json|json|pdf)$/.exec(route ?? '');
      if (request.method === 'GET' && exported) {
        const record = ops.report(id, Number(exported[1]));
        if (!record) throw new OpsError('Report version not found', 404);
        const format = exported[2];
        const name = 'larklink-' + id.replace(/[^a-z0-9_-]/gi, '-') + '-v' + record.version + '.' + format;
        let content = format === 'pdf' ? record.pdf : record.snapshot;
        if (format === 'ac23.json') content = ac23Appendix(record);
        send(response, 200, format === 'pdf' ? 'application/pdf' : 'application/json; charset=utf-8',
          content, { 'content-disposition': 'attachment; filename="' + name + '"' });
        return;
      }
      if (request.method !== 'POST') throw new OpsError('Route not found', 404);
      const data = await body(request);
      const current = ops.details(id, true);
      const service = current.pilot?.mode === 'service';
      const actor = actorFor(data, current.pilot?.mode);
      const settledClose = Boolean(current.pilot && route === 'lifecycle/close' && (service || settlement));
      if ((settledClose || (service && route === 'pilot/sign')) && role !== 'founder') {
        throw new OpsError('Founder access is required', 403);
      }
      if (route === 'pilot/sign') {
        json(response, 200, ops.signPilot(id, data.revision, { ...data, actor }));
      } else if (route === 'pilot/ready') {
        if (!current.pilot) throw new OpsError('A DF service request is required');
        try {
          store.ready(id, data.revision, actor, required(data.reason, 'reason'), data.retryOfRunId || null);
        } catch (error) {
          throw new OpsError(error.message);
        }
        json(response, 200, ops.details(id, true));
      } else if (route === 'pilot/ac23') {
        json(response, 200, ops.recordMatrix(id, data.revision, { ...data, actor }));
      } else if (route?.startsWith('report/') && reportActions.includes(route.slice(7))) {
        if (!Number.isSafeInteger(data.revision) || data.revision < 0) throw new OpsError('The current request revision is required', 400);
        const plan = ops.planReport(id, route.slice(7), {
          actor, reason: required(data.reason, 'reason'), recipient: data.recipient, reference: data.reference, revision: data.revision,
        });
        const pdf = await render(plan.report);
        json(response, 200, ops.commitReport(plan, pdf));
      } else if (route?.startsWith('lifecycle/') && ['close','cancel','reject'].includes(route.slice(10))) {
        if (settledClose) {
          const report = current.reports[0];
          if (report?.state !== 'delivered' || !verifySettlement(settlement, settlementFields(current, report), data.settlement)) {
            throw new OpsError('Confirm the VND receipts for the delivered version', 409);
          }
        }
        json(response, 200, ops.endCase(id, route.slice(10), data.revision, actor, required(data.reason, 'reason')));
      } else if (route === 'order') {
        const orderId = required(data.orderId, 'order ID', 100);
        ops.createOrder({ id: orderId, requestId: id, expectedVnd: data.expectedVnd, actor });
        json(response, 201, ops.order(orderId));
      } else if (route === 'receipt') {
        const orderId = required(data.orderId, 'order ID', 100);
        if (ops.order(orderId).request_id !== id) throw new OpsError('The order does not belong to this request', 404);
        ops.matchReceipt({ orderId, receiptRef: required(data.receiptRef, 'receipt reference'), amount: data.amount, actor });
        json(response, 200, ops.order(orderId));
      } else {
        throw new OpsError('Route not found', 404);
      }
    } catch (error) {
      request.resume();
      if (error instanceof OpsError) json(response, error.status, { error: error.message });
      else {
        console.error('Local processing failed', { type: error.name, code: error.code });
        json(response, 503, { error: 'Local processing or PDF rendering failed' });
      }
    }
  });
  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(port, bind, () => {
        server.off('error', reject);
        host = '127.0.0.1:' + server.address().port;
        resolve();
      });
    });
  } catch (error) {
    store.close();
    ops.close();
    throw error;
  }
  return {
    url: 'http://' + host,
    async close() {
      await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
      store.close();
      ops.close();
    },
  };
}
