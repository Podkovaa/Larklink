import { createServer } from 'node:http';
import { timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { OpsError, openOps, required, sha256 } from './ops.mjs';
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
    throw new OpsError('Yêu cầu dữ liệu JSON', 400);
  }
  const parts = [];
  let size = 0;
  for await (const part of request.iterator({ destroyOnReturn: false })) {
    size += part.length;
    if (size > 16384) throw new OpsError('Dữ liệu quá dài', 400);
    parts.push(part);
  }
  try {
    const input = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(parts)));
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error();
    return input;
  } catch {
    throw new OpsError('Dữ liệu JSON không hợp lệ', 400);
  }
}

export async function startOperations({ database, operatorToken, viewerToken, founderToken, operatorActor, founderActor,
  settlement, port = 4322, render = renderReport }) {
  const check = value => typeof value === 'string' && /^[A-Za-z0-9_-]{32,128}$/.test(value);
  const identities = [['operator', operatorToken,
    operatorActor === undefined ? undefined : required(operatorActor, 'danh tính vận hành', 80)], ['viewer', viewerToken]];
  if (founderToken !== undefined) {
    identities.push(['founder', founderToken, required(founderActor, 'danh tính Founder', 80)]);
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
        throw new OpsError('Nguồn truy cập không hợp lệ', 403);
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
      if (!identity) throw new OpsError('Cần khóa vận hành hợp lệ', 401);
      const { role } = identity;
      const operator = role !== 'viewer';
      const actorFor = (data, mode) => {
        if (mode === 'service' && !identity.actor) throw new OpsError('Cần danh tính vận hành đã cấu hình', 403);
        return required(identity.actor ?? data.actor, 'người thao tác', 80);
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
        if (!operator) throw new OpsError('Cần quyền vận hành', 403);
        const data = await body(request);
        if (!['sample','service'].includes(data.mode)) throw new OpsError('Chọn dữ liệu mẫu hoặc đơn dịch vụ', 400);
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
            throw new OpsError('Mã hồ sơ đã được dùng');
          }
          throw error;
        }
        json(response, 201, ops.details(parsed.id, true));
        return;
      }
      const match = /^\/ops\/requests\/([^/]+)(?:\/(.+))?$/.exec(path);
      if (!match) throw new OpsError('Không tìm thấy đường dẫn', 404);
      let id;
      try {
        id = decodeURIComponent(match[1]);
      } catch {
        throw new OpsError('Mã hồ sơ không hợp lệ', 400);
      }
      const route = match[2];
      if (request.method === 'GET' && !route) {
        json(response, 200, ops.details(id, operator));
        return;
      }
      if (!operator) throw new OpsError('Cần quyền vận hành', 403);
      const exported = /^reports\/([1-9]\d{0,8})\.(ac23\.json|json|pdf)$/.exec(route ?? '');
      if (request.method === 'GET' && exported) {
        const record = ops.report(id, Number(exported[1]));
        if (!record) throw new OpsError('Không tìm thấy phiên bản báo cáo', 404);
        const format = exported[2];
        const name = 'larklink-' + id.replace(/[^a-z0-9_-]/gi, '-') + '-v' + record.version + '.' + format;
        let content = format === 'pdf' ? record.pdf : record.snapshot;
        if (format === 'ac23.json') {
          if (!record.report.ac23) throw new OpsError('Phiên bản này chưa có phụ lục AC-23', 404);
          content = JSON.stringify({ requestId: id, reportVersion: record.version, reportStatus: record.state,
            ...record.report.ac23, review: record.report.review, delivery: record.report.delivery }, null, 2) + '\n';
        }
        send(response, 200, format === 'pdf' ? 'application/pdf' : 'application/json; charset=utf-8',
          content, { 'content-disposition': 'attachment; filename="' + name + '"' });
        return;
      }
      if (request.method !== 'POST') throw new OpsError('Không tìm thấy đường dẫn', 404);
      const data = await body(request);
      const current = ops.details(id, true);
      const service = current.pilot?.mode === 'service';
      const actor = actorFor(data, current.pilot?.mode);
      const settledClose = Boolean(current.pilot && route === 'lifecycle/close' && (service || settlement));
      if ((settledClose || (service && route === 'pilot/sign')) && role !== 'founder') {
        throw new OpsError('Cần quyền Founder', 403);
      }
      if (route === 'pilot/sign') {
        json(response, 200, ops.signPilot(id, data.revision, { ...data, actor }));
      } else if (route === 'pilot/ready') {
        if (!current.pilot) throw new OpsError('Cần hồ sơ dịch vụ DF');
        try {
          store.ready(id, data.revision, actor, required(data.reason, 'lý do'), data.retryOfRunId || null);
        } catch (error) {
          throw new OpsError(error.message);
        }
        json(response, 200, ops.details(id, true));
      } else if (route === 'pilot/ac23') {
        json(response, 200, ops.recordMatrix(id, data.revision, { ...data, actor }));
      } else if (route?.startsWith('report/') && reportActions.includes(route.slice(7))) {
        if (!Number.isSafeInteger(data.revision) || data.revision < 0) throw new OpsError('Thiếu phiên bản hồ sơ hiện tại', 400);
        const plan = ops.planReport(id, route.slice(7), {
          actor, reason: required(data.reason, 'lý do'), recipient: data.recipient, reference: data.reference, revision: data.revision,
        });
        const pdf = await render(plan.report);
        json(response, 200, ops.commitReport(plan, pdf));
      } else if (route?.startsWith('lifecycle/') && ['close','cancel','reject'].includes(route.slice(10))) {
        if (settledClose) {
          const report = current.reports[0];
          if (report?.state !== 'delivered' || !verifySettlement(settlement, settlementFields(current, report), data.settlement)) {
            throw new OpsError('Cần xác nhận thực thu VND cho phiên bản đã bàn giao', 409);
          }
        }
        json(response, 200, ops.endCase(id, route.slice(10), data.revision, actor, required(data.reason, 'lý do')));
      } else if (route === 'order') {
        const orderId = required(data.orderId, 'mã đơn', 100);
        ops.createOrder({ id: orderId, requestId: id, expectedVnd: data.expectedVnd, actor });
        json(response, 201, ops.order(orderId));
      } else if (route === 'receipt') {
        const orderId = required(data.orderId, 'mã đơn', 100);
        if (ops.order(orderId).request_id !== id) throw new OpsError('Đơn không thuộc hồ sơ', 404);
        ops.matchReceipt({ orderId, receiptRef: required(data.receiptRef, 'mã chứng từ'), amount: data.amount, actor });
        json(response, 200, ops.order(orderId));
      } else {
        throw new OpsError('Không tìm thấy đường dẫn', 404);
      }
    } catch (error) {
      request.resume();
      if (error instanceof OpsError) json(response, error.status, { error: error.message });
      else json(response, 503, { error: 'Lỗi xử lý cục bộ hoặc kết xuất PDF' });
    }
  });
  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(port, '127.0.0.1', () => {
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
