import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { preparePolicy } from '../m0/policy.mjs';

const digest = value => createHash('sha256').update(value).digest('hex');
const now = () => new Date().toISOString();
const active = state => state === 'queued' || state === 'started';

export class ApiError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

export function connectStore(path) {
  const db = new DatabaseSync(path);
  try {
    if (db.prepare("SELECT 1 FROM sqlite_master WHERE name='pilot_ledger_orders'").get()) {
      throw new Error('Use a technical database, separate from the receipt ledger');
    }
    db.exec(`
      PRAGMA busy_timeout = 5000;
      PRAGMA foreign_keys = ON;
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = FULL;
      CREATE TABLE IF NOT EXISTS api_keys (
        key_id TEXT PRIMARY KEY, customer TEXT NOT NULL, digest TEXT NOT NULL UNIQUE, revoked_at TEXT,
        request_scope TEXT, expires_at TEXT
      ) STRICT;
      CREATE TABLE IF NOT EXISTS requests (
        id TEXT PRIMARY KEY, customer TEXT NOT NULL, state TEXT NOT NULL
          CHECK (state IN ('new', 'ready', 'processing', 'review')),
        intake TEXT NOT NULL, policy TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 0,
        retry_of TEXT, revoked_at TEXT
      ) STRICT;
      CREATE TABLE IF NOT EXISTS runs (
        id TEXT PRIMARY KEY, request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
        customer TEXT NOT NULL, idem_key TEXT NOT NULL, canonical TEXT NOT NULL,
        policy TEXT NOT NULL, retry_of TEXT,
        state TEXT NOT NULL CHECK (state IN ('queued', 'started', 'completed', 'system_error')),
        accepted_at TEXT NOT NULL, started_at TEXT, finished_at TEXT, build TEXT,
        result TEXT, evidence_id TEXT UNIQUE, evidence TEXT, evidence_sha256 TEXT,
        UNIQUE (customer, idem_key)
      ) STRICT;
      CREATE UNIQUE INDEX IF NOT EXISTS one_active_run
        ON runs(request_id) WHERE state IN ('queued', 'started');
      CREATE TABLE IF NOT EXISTS request_history (
        seq INTEGER PRIMARY KEY, request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
        state TEXT NOT NULL, actor TEXT NOT NULL, reason TEXT NOT NULL, at TEXT NOT NULL, run_id TEXT
      ) STRICT;
      CREATE TABLE IF NOT EXISTS request_lifecycle (
        request_id TEXT PRIMARY KEY REFERENCES requests(id) ON DELETE CASCADE,
        state TEXT NOT NULL CHECK (state IN ('delivered','closed','cancel_pending','cancelled','rejected')),
        actor TEXT NOT NULL, reason TEXT NOT NULL, at TEXT NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS deleted_requests (request_id TEXT PRIMARY KEY) STRICT;
      CREATE TABLE IF NOT EXISTS pilot_cases (
        request_id TEXT PRIMARY KEY REFERENCES requests(id) ON DELETE CASCADE,
        mode TEXT NOT NULL CHECK (mode IN ('sample','service')),
        order_id TEXT UNIQUE, signed_ref TEXT, connection_ref TEXT,
        opens_at TEXT, expires_at TEXT, confirmed_at TEXT
      ) STRICT;
      CREATE TABLE IF NOT EXISTS store_identity (
        singleton INTEGER PRIMARY KEY CHECK (singleton=1), id TEXT NOT NULL
      ) STRICT;
    `);
    if (!db.prepare('SELECT id FROM store_identity WHERE singleton=1').get()) {
      db.prepare('INSERT OR IGNORE INTO store_identity VALUES (1,?)').run(randomUUID());
    }
    const keyColumns = () => db.prepare('PRAGMA table_info(api_keys)').all().map(column => column.name);
    const stagingColumns = ['request_scope', 'expires_at'];
    if (!stagingColumns.every(column => keyColumns().includes(column))) {
      db.exec('BEGIN IMMEDIATE');
      try {
        const names = keyColumns();
        for (const column of stagingColumns) {
          if (!names.includes(column)) db.exec('ALTER TABLE api_keys ADD COLUMN ' + column + ' TEXT');
        }
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    }
  } catch (error) {
    db.close();
    throw error;
  }
  return db;
}

export function openStore(path) {
  const db = connectStore(path);
  const get = (sql, ...args) => db.prepare(sql).get(...args);
  const all = (sql, ...args) => db.prepare(sql).all(...args);
  const write = (sql, ...args) => db.prepare(sql).run(...args);
  const request = id => get('SELECT * FROM requests WHERE id = ?', id);
  const pilot = id => get('SELECT * FROM pilot_cases WHERE request_id=?', id);
  const run = id => get('SELECT * FROM runs WHERE id = ?', id);
  const history = (id, state, actor, reason, runId = null) => write(
    'INSERT INTO request_history(request_id,state,actor,reason,at,run_id) VALUES (?,?,?,?,?,?)',
    id, state, actor, reason, now(), runId,
  );

  function transaction(work, mode = 'IMMEDIATE') {
    db.exec('BEGIN ' + mode);
    try {
      const result = work();
      db.exec('COMMIT');
      return result;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }

  function authenticate(token) {
    const key = get(`SELECT customer,request_scope FROM api_keys WHERE digest=? AND revoked_at IS NULL
      AND (expires_at IS NULL OR expires_at>?)`, digest(token), now());
    if (!key) throw new ApiError(401, 'invalid_credentials');
    return key;
  }

  function authorizedRequest(key, id) {
    const record = request(id);
    if (!record || record.customer !== key.customer || record.revoked_at ||
        (key.request_scope !== null && key.request_scope !== id)) throw new ApiError(404, 'not_found');
    const agreement = pilot(id);
    const at = now();
    if (agreement && (key.request_scope !== id || !agreement.signed_ref || at < agreement.opens_at ||
        at >= agreement.expires_at)) throw new ApiError(404, 'not_found');
    return record;
  }

  function issueKey(customer, requestId = null, expiresAt = null) {
    const keyId = 'KEY-' + randomUUID();
    const token = randomBytes(32).toString('base64url');
    write('INSERT INTO api_keys(key_id,customer,digest,request_scope,expires_at) VALUES (?,?,?,?,?)',
      keyId, customer, digest(token), requestId, expiresAt);
    return { keyId, token };
  }

  function setState(id, state, actor, reason, runId = null, retry = null) {
    write('UPDATE requests SET state = ?, revision = revision + 1, retry_of = ? WHERE id = ?', state, retry, id);
    history(id, state, actor, reason, runId);
  }

  function validRetry(id, requestId) {
    const previous = run(id);
    return previous?.state === 'system_error' && previous.request_id === requestId;
  }

  function finishRun(id, result, details) {
    const record = run(id);
    if (record?.state !== 'started') throw new Error('Run has no started work');
    const evidenceId = 'EV-' + id.slice(3);
    const finishedAt = now();
    const evidence = JSON.stringify({
      schemaVersion: 1, requestId: record.request_id, runId: id, evidenceId, retryOfRunId: record.retry_of,
      acceptedAt: record.accepted_at, startedAt: record.started_at, finishedAt,
      policy: JSON.parse(record.policy), build: JSON.parse(record.build),
      ...details, ...result,
    });
    write(`UPDATE runs SET state=?, finished_at=?, result=?, evidence_id=?, evidence=?, evidence_sha256=?
      WHERE id=?`, result.runStatus, finishedAt, JSON.stringify(result), evidenceId, evidence, digest(evidence), id);
    setState(record.request_id, 'review', 'worker', result.reasonCode ?? result.observationResult, id);
    const cancellation = get("SELECT actor,reason FROM request_lifecycle WHERE request_id=? AND state='cancel_pending'", record.request_id);
    if (cancellation) {
      write("UPDATE request_lifecycle SET state='cancelled', at=? WHERE request_id=?", finishedAt, record.request_id);
      write('UPDATE requests SET revoked_at=? WHERE id=?', finishedAt, record.request_id);
      history(record.request_id, 'cancelled', cancellation.actor, cancellation.reason, id);
    }
  }

  return {
    close: () => db.close(),
    issueKey: customer => issueKey(customer),
    issueStagingKey(customer, requestId, expiresAt) {
      const parsed = Date.parse(expiresAt);
      if (typeof expiresAt !== 'string' || !Number.isFinite(parsed) || parsed <= Date.now() ||
          ![new Date(parsed).toISOString(), new Date(parsed).toISOString().replace('.000Z', 'Z')].includes(expiresAt)) {
        throw new Error('Staging key expiry must be a future UTC ISO timestamp');
      }
      const canonical = new Date(parsed).toISOString();
      return transaction(() => {
        const record = request(requestId);
        if (!record || record.customer !== customer || record.revoked_at ||
            get("SELECT 1 FROM request_lifecycle WHERE request_id=? AND state<>'delivered'", requestId)) {
          throw new Error('Staging request is unavailable for this customer');
        }
        const agreement = pilot(requestId);
        if (agreement && (!agreement.signed_ref || canonical > agreement.expires_at)) {
          throw new Error('A signed pilot order and expiry within its staging window are required');
        }
        return { ...issueKey(customer, requestId, canonical), requestId, expiresAt: canonical };
      });
    },
    listKeys(customer) {
      return all(`SELECT key_id AS keyId, request_scope AS requestId, expires_at AS expiresAt, revoked_at AS revokedAt
        FROM api_keys WHERE customer=? ORDER BY rowid`, customer);
    },
    revokeKey(keyId) {
      return write('UPDATE api_keys SET revoked_at=? WHERE key_id=? AND revoked_at IS NULL', now(), keyId).changes > 0;
    },
    createRequest({ id, customer, intake, policy, operator, pilotMode }) {
      const required = ['contactRole', 'contactChannel', 'purpose', 'scope', 'deliverable', 'recipient', 'assignee', 'approvalRef'];
      if (required.some(field => typeof intake?.[field] !== 'string' || !intake[field].trim())) {
        throw new Error('Intake is incomplete');
      }
      transaction(() => {
        if (get('SELECT 1 FROM deleted_requests WHERE request_id=?', id)) throw new Error('Request ID has been deleted');
        write('INSERT INTO requests(id,customer,state,intake,policy) VALUES (?,?,?,?,?)',
          id, customer, 'new', JSON.stringify(intake), JSON.stringify(preparePolicy(policy)));
        if (pilotMode !== undefined) write('INSERT INTO pilot_cases(request_id,mode) VALUES (?,?)', id, pilotMode);
        history(id, 'new', operator, 'intake_created');
      });
    },
    ready(id, revision, actor, reason, retryOfRunId = null) {
      transaction(() => {
        const record = request(id);
        if (!record || record.revision !== revision) throw new Error('Reload the current request revision');
        if (record.revoked_at || !['new', 'review'].includes(record.state) ||
            get('SELECT 1 FROM request_lifecycle WHERE request_id=?', id)) throw new Error('Request cannot be made ready');
        const agreement = pilot(id);
        if (agreement && (!agreement.signed_ref || now() >= agreement.expires_at)) {
          throw new Error('A signed pilot order with a valid staging window is required');
        }
        if (retryOfRunId && (record.state !== 'review' || !validRetry(retryOfRunId, id))) {
          throw new Error('Retry requires a failed run from the same request');
        }
        preparePolicy(JSON.parse(record.policy));
        setState(id, 'ready', actor, reason, retryOfRunId, retryOfRunId);
      });
    },
    revokeRequest(id, actor, reason) {
      transaction(() => {
        const record = request(id);
        if (!record || record.revoked_at) throw new Error('Request access is already revoked or does not exist');
        write('UPDATE requests SET revoked_at=?, revision=revision+1 WHERE id=?', now(), id);
        history(id, record.state, actor, reason);
      });
    },
    requestStatus(id) {
      return get('SELECT id, state, revision, retry_of, revoked_at FROM requests WHERE id=?', id);
    },
    accept(token, key, input) {
      return transaction(() => {
        const identity = authenticate(token);
        const record = authorizedRequest(identity, input.requestId);
        // The HTTP decoder constructs the same property order for every request.
        const canonical = JSON.stringify(input);
        const replay = get('SELECT * FROM runs WHERE customer=? AND idem_key=?', identity.customer, key);
        if (replay) {
          authorizedRequest(identity, replay.request_id);
          if (replay.canonical !== canonical) throw new ApiError(409, 'idempotency_conflict');
          return replay;
        }
        if (record.state === 'processing') throw new ApiError(409, 'run_in_progress');
        if (record.state !== 'ready' || get('SELECT 1 FROM request_lifecycle WHERE request_id=?', record.id)) {
          throw new ApiError(409, 'request_not_ready');
        }
        const policy = JSON.parse(record.policy);
        if (policy.policyId !== input.policyId || policy.policyVersion !== input.policyVersion) {
          throw new ApiError(409, 'policy_not_approved');
        }
        const retry = input.retryOfRunId ?? null;
        if (retry !== record.retry_of || (retry && !validRetry(retry, record.id))) {
          throw new ApiError(409, 'retry_not_allowed');
        }
        const id = 'LC-' + randomUUID();
        write(`INSERT INTO runs(id,request_id,customer,idem_key,canonical,policy,retry_of,state,accepted_at)
          VALUES (?,?,?,?,?,?,?,'queued',?)`, id, record.id, identity.customer, key, canonical, record.policy, retry, now());
        setState(record.id, 'processing', 'api', 'run_accepted', id);
        return run(id);
      });
    },
    getRun(token, id) {
      return transaction(() => {
        const identity = authenticate(token);
        const record = run(id);
        if (!record) throw new ApiError(404, 'not_found');
        authorizedRequest(identity, record.request_id);
        return record;
      }, 'DEFERRED');
    },
    recover(interrupted) {
      transaction(() => {
        for (const record of all("SELECT id FROM runs WHERE state='started'")) {
          finishRun(record.id, interrupted, { source: null, observedAt: null, recoveredAt: now() });
        }
      });
    },
    claim(build) {
      return transaction(() => {
        const next = get("SELECT id FROM runs WHERE state='queued' ORDER BY rowid LIMIT 1");
        if (!next) return null;
        write("UPDATE runs SET state='started',started_at=?,build=? WHERE id=?", now(), JSON.stringify(build), next.id);
        return run(next.id);
      });
    },
    finish: (id, result, details) => transaction(() => finishRun(id, result, details)),
    evidence(id) {
      const value = run(id);
      if (!value || active(value.state)) return null;
      return { sha256: value.evidence_sha256, evidence: JSON.parse(value.evidence) };
    },
  };
}
