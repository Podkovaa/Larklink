import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { evaluate, systemError, utc, validTimestamp } from '../m0/policy.mjs';
import { readFeed } from '../m0/rpc.mjs';
import { ApiError, openStore } from './store.mjs';

const path = '/v1/feed-checks';
const fields = ['requestId', 'policyId', 'policyVersion', 'retryOfRunId'];
const keyPattern = /^[A-Za-z0-9._-]{1,128}$/;
const runPattern = /^LC-[a-f0-9-]{36}$/;
const invalidInput = () => new ApiError(400, 'invalid_input');
const defaultClock = () => Math.floor(Date.now() / 1000);

function bearer(request) {
  const token = /^Bearer ([A-Za-z0-9_-]{43})$/i.exec(request.headers.authorization)?.[1];
  if (!token) throw new ApiError(401, 'invalid_credentials');
  return token;
}

async function decodeInput(request) {
  if (request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    request.resume();
    throw invalidInput();
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > 4096) {
      request.resume();
      throw invalidInput();
    }
    chunks.push(chunk);
  }
  let input;
  try {
    input = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks)));
  } catch {
    throw invalidInput();
  }
  if (!input || typeof input !== 'object' || Array.isArray(input) ||
      Object.keys(input).some(name => !fields.includes(name))) throw invalidInput();
  const canonical = {};
  for (const name of fields) {
    if (name === 'retryOfRunId' && !Object.hasOwn(input, name)) continue;
    const value = input[name];
    if (typeof value !== 'string' || !value.trim() || value.length > 128) throw invalidInput();
    canonical[name] = value;
  }
  return canonical;
}

function publicRun(run) {
  const result = run.result ? JSON.parse(run.result) : null;
  const policy = JSON.parse(run.policy);
  const observation = result?.observation ? { ...result.observation } : null;
  if (observation) delete observation.roundId;
  return {
    requestId: run.request_id, policyId: policy.policyId, policyVersion: policy.policyVersion,
    runId: run.id, retryOfRunId: run.retry_of,
    runStatus: result?.runStatus ?? 'running', observationResult: result?.observationResult ?? null,
    reasonCode: result?.reasonCode ?? null, observation, evidenceId: run.evidence_id,
  };
}

function send(response, status, payload, headers = {}) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers,
  });
  response.end(JSON.stringify(payload));
}

// A separate SQLite file holds the worker lock. The OS releases it on process exit.
function lockWorker(database) {
  const connection = new DatabaseSync(database + '.worker-lock');
  try {
    connection.exec('BEGIN EXCLUSIVE');
    return connection;
  } catch (error) {
    connection.close();
    throw new Error('A worker already owns this database or its lock is unavailable', { cause: error });
  }
}

export async function startLocalApi({
  database, build, port = 0, bind = '127.0.0.1', read = readFeed, clock = defaultClock,
  reportError = () => console.error('Larklink M1: local processing or storage error'),
}) {
  const lock = lockWorker(database);
  let store;
  let closed = false;
  let timer;
  let work = Promise.resolve();
  let pending;

  async function tick() {
    if (!pending) {
      const run = store.claim(build);
      if (!run) return;
      const policy = JSON.parse(run.policy);
      let source = null;
      let observedAt = null;
      let result;
      try {
        source = await read(policy);
        const seconds = clock();
        observedAt = validTimestamp(seconds) ? utc(seconds) : null;
        result = evaluate(policy, source, seconds);
      } catch {
        reportError();
        result = systemError('run_interrupted');
      }
      pending = { id: run.id, result, details: { source, observedAt } };
    }
    try {
      store.finish(pending.id, pending.result, pending.details);
      pending = null;
    } catch (error) {
      pending.result = systemError('evidence_write_failed');
      throw error;
    }
  }

  function schedule() {
    if (!closed) {
      timer = setTimeout(() => {
        work = tick().catch(reportError).finally(schedule);
      }, 50);
    }
  }

  const server = createServer(async (request, response) => {
    try {
      const url = request.url ?? '';
      if (request.method === 'POST' && url === path) {
        const token = bearer(request);
        const key = request.headers['idempotency-key'];
        if (typeof key !== 'string' || !keyPattern.test(key)) throw invalidInput();
        const run = store.accept(token, key, await decodeInput(request));
        send(response, 202, publicRun(run), { location: path + '/' + run.id });
        return;
      }
      if (request.method === 'GET' && url.startsWith(path + '/')) {
        const token = bearer(request);
        const id = url.slice(path.length + 1);
        if (!runPattern.test(id)) throw new ApiError(404, 'not_found');
        send(response, 200, publicRun(store.getRun(token, id)));
        return;
      }
      throw new ApiError(404, 'not_found');
    } catch (error) {
      request.resume();
      if (error instanceof ApiError) send(response, error.status, { error: { code: error.code } });
      else {
        reportError();
        send(response, 503, { error: { code: 'service_unavailable' } });
      }
    }
  });

  try {
    store = openStore(database);
    store.recover(systemError('run_interrupted'));
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(port, bind, () => {
        server.off('error', reject);
        resolve();
      });
    });
    schedule();
    return {
      url: 'http://127.0.0.1:' + server.address().port,
      async close() {
        if (closed) return;
        closed = true;
        clearTimeout(timer);
        await new Promise(resolve => server.close(resolve));
        try {
          await work;
        } finally {
          store.close();
          lock.close();
        }
      },
    };
  } catch (error) {
    store?.close();
    lock.close();
    throw error;
  }
}
