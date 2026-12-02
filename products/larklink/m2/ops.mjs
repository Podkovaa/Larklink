import { createHash, randomBytes } from 'node:crypto';
import { connectStore } from '../m1/store.mjs';

export const sha256 = value => createHash('sha256').update(value).digest('hex');
export function ac23Appendix(record) {
  if (!record.report.ac23) throw new OpsError('This version has no AC-23 appendix', 404);
  return JSON.stringify({ requestId: record.request_id, reportVersion: record.version, reportStatus: record.state,
    ...record.report.ac23, review: record.report.review, delivery: record.report.delivery }, null, 2) + '\n';
}
export const DAY = 86_400_000;
const terminal = ['closed', 'cancelled', 'rejected'];
const scenarios = [
  ['normal', 'meets_policy', 'Valid price'],
  ['stale', 'stale', 'Stale'],
  ['rpc', 'unreadable', 'RPC error'],
  ['configuration', 'config_mismatch', 'Configuration mismatch'],
];
const applicationLabels = { passed: 'Passed', needs_action: 'Needs action', not_checked: 'Not checked' };

function labelScenario(scenario) {
  const label = scenarios.find(([code]) => code === scenario.code)?.[2] ?? scenario.label;
  const applicationLabel = applicationLabels[scenario.applicationStatus] ?? scenario.applicationLabel;
  return { ...scenario, label, applicationLabel };
}

export class OpsError extends Error {
  constructor(message, status = 409) {
    super(message);
    this.status = status;
  }
}

export function required(value, label, max = 240) {
  if (typeof value !== 'string' || !value.trim() || value.length > max || /[\u0000-\u001f\u007f]/.test(value)) {
    throw new OpsError('Provide a valid value for ' + label, 400);
  }
  return value.trim();
}

const positiveVnd = value => {
  if (!Number.isSafeInteger(value) || value <= 0) throw new OpsError('The VND amount must be a positive integer', 400);
  return value;
};

export function openOps(path, clock = Date.now) {
  const db = connectStore(path);
  const time = () => new Date(clock()).toISOString();
  try {
    db.exec(`
      PRAGMA secure_delete = ON;
      CREATE TABLE IF NOT EXISTS report_versions (
        request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
        version INTEGER NOT NULL, state TEXT NOT NULL CHECK (state IN ('draft','approved','delivered')),
        snapshot TEXT NOT NULL, pdf BLOB NOT NULL, json_sha256 TEXT NOT NULL, pdf_sha256 TEXT NOT NULL,
        PRIMARY KEY(request_id,version)
      ) STRICT;
      CREATE TABLE IF NOT EXISTS report_attestations (
        request_id TEXT NOT NULL, version INTEGER NOT NULL, report_id TEXT NOT NULL UNIQUE,
        manifest TEXT NOT NULL, manifest_hash TEXT NOT NULL, chain_id TEXT NOT NULL, recorder TEXT NOT NULL,
        attempt_at TEXT, attempt_count INTEGER NOT NULL DEFAULT 0, execution_id TEXT,
        tx_hash TEXT, block_number INTEGER,
        PRIMARY KEY(request_id,version),
        FOREIGN KEY(request_id,version) REFERENCES report_versions(request_id,version) ON DELETE CASCADE
      ) STRICT;
      CREATE TABLE IF NOT EXISTS df_orders (
        id TEXT PRIMARY KEY, request_id TEXT NOT NULL UNIQUE, customer TEXT NOT NULL,
        scope TEXT NOT NULL, reference_usdt TEXT NOT NULL, expected_vnd INTEGER NOT NULL,
        sample INTEGER NOT NULL CHECK (sample=1), opened_at TEXT NOT NULL, opened_by TEXT NOT NULL,
        receipt_ref TEXT UNIQUE, received_vnd INTEGER, received_at TEXT, reconciled_by TEXT
      ) STRICT;
      CREATE TABLE IF NOT EXISTS pilot_matrix (
        request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
        code TEXT NOT NULL, snapshot TEXT NOT NULL, PRIMARY KEY(request_id,code)
      ) STRICT;
    `);
  } catch (error) {
    db.close();
    throw error;
  }
  const get = (sql, ...args) => db.prepare(sql).get(...args);
  const all = (sql, ...args) => db.prepare(sql).all(...args);
  const write = (sql, ...args) => db.prepare(sql).run(...args);
  function tx(work, mode = 'IMMEDIATE') {
    db.exec('BEGIN ' + mode);
    try {
      const value = work();
      db.exec('COMMIT');
      return value;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
  function request(id) {
    const record = get(`SELECT r.*, l.state AS lifecycle, l.at AS lifecycle_at
      FROM requests r LEFT JOIN request_lifecycle l ON l.request_id=r.id WHERE r.id=?`, id);
    if (!record) throw new OpsError('Request not found', 404);
    return record;
  }
  function change(id, state, actor, reason, runId = null) {
    write('UPDATE requests SET revision=revision+1 WHERE id=?', id);
    write('INSERT INTO request_history(request_id,state,actor,reason,at,run_id) VALUES (?,?,?,?,?,?)',
      id, state, actor, reason, time(), runId);
  }
  function version(id, selected) {
    const row = selected === undefined
      ? get('SELECT * FROM report_versions WHERE request_id=? ORDER BY version DESC LIMIT 1', id)
      : get('SELECT * FROM report_versions WHERE request_id=? AND version=?', id, selected);
    if (!row) return null;
    if (sha256(row.snapshot) !== row.json_sha256 || sha256(row.pdf) !== row.pdf_sha256) {
      throw new OpsError('The report failed SHA-256 verification');
    }
    return { ...row, report: JSON.parse(row.snapshot) };
  }
  const attestationRow = (id, selected) =>
    get('SELECT * FROM report_attestations WHERE request_id=? AND version=?', id, selected);

  function attestation(id, selected) {
    const row = attestationRow(id, selected);
    if (!row) throw new OpsError('No on-chain attestation is available for this version', 404);
    if ('0x' + sha256(row.manifest) !== row.manifest_hash) throw new OpsError('The manifest failed SHA-256 verification');
    return {
      reportId: row.report_id, manifestHash: row.manifest_hash, manifest: row.manifest,
      chainId: row.chain_id, recorder: row.recorder,
      status: row.tx_hash ? 'confirmed' : row.attempt_at ? 'pending' : 'prepared',
      attempt: row.attempt_count, attemptedAt: row.attempt_at, executionId: row.execution_id,
      txHash: row.tx_hash, blockNumber: row.block_number,
    };
  }

  function prepareAttestation(id, selected, target) {
    return tx(() => {
      const record = version(id, selected);
      if (!record) throw new OpsError('Report version not found', 404);
      if (record.state !== 'delivered' || !record.report.ac23) throw new OpsError('A delivered DF report is required');
      if (!attestationRow(id, selected)) {
        const reportId = '0x' + randomBytes(32).toString('hex');
        const manifest = JSON.stringify({
          schemaVersion: 1, reportId, reportVersion: selected,
          files: [
            { format: 'pdf', sha256: record.pdf_sha256 },
            { format: 'json', sha256: record.json_sha256 },
            { format: 'ac23.json', sha256: sha256(ac23Appendix(record)) },
          ],
        }) + '\n';
        write(`INSERT INTO report_attestations(request_id,version,report_id,manifest,manifest_hash,chain_id,recorder)
          VALUES (?,?,?,?,?,?,?)`, id, selected, reportId, manifest, '0x' + sha256(manifest), target.chainId, target.recorder);
      }
      const current = attestation(id, selected);
      if (current.chainId !== target.chainId || current.recorder !== target.recorder) {
        throw new OpsError('This version is already linked to a different network or recorder');
      }
      return current;
    });
  }

  function claimAttestation(id, selected, retry) {
    return tx(() => {
      const current = attestation(id, selected);
      // Allow an ambiguous submission time to become visible before an explicit retry.
      if (current.status === 'confirmed' || (current.attemptedAt &&
        (!retry || clock() - Date.parse(current.attemptedAt) < 60_000))) return null;
      write(`UPDATE report_attestations SET attempt_at=?,attempt_count=attempt_count+1,execution_id=NULL
        WHERE request_id=? AND version=?`, time(), id, selected);
      return attestation(id, selected);
    });
  }

  function saveAttestationExecution(id, selected, attempt, executionId) {
    write(`UPDATE report_attestations SET execution_id=? WHERE request_id=? AND version=? AND attempt_count=? AND tx_hash IS NULL`,
      executionId, id, selected, attempt);
    return attestation(id, selected);
  }

  function confirmAttestation(id, selected, { txHash, blockNumber }) {
    write('UPDATE report_attestations SET tx_hash=?,block_number=? WHERE request_id=? AND version=? AND tx_hash IS NULL',
      txHash, blockNumber, id, selected);
    return attestation(id, selected);
  }
  function runRows(id, withEvidence = false) {
    return all(withEvidence
      ? 'SELECT * FROM runs WHERE request_id=? ORDER BY rowid'
      : 'SELECT id,state,evidence_id,accepted_at,finished_at,result FROM runs WHERE request_id=? ORDER BY rowid', id);
  }
  function summarizedRun(row) {
    const result = row.result ? JSON.parse(row.result) : null;
    return { runId: row.id, state: row.state, acceptedAt: row.accepted_at, finishedAt: row.finished_at,
      evidenceId: row.evidence_id, outcome: result?.observationResult ?? null, reason: result?.reasonCode ?? null };
  }
  function evidence(row) {
    if (!row.evidence || sha256(row.evidence) !== row.evidence_sha256) return null;
    return JSON.parse(row.evidence);
  }
  const pilot = id => get('SELECT * FROM pilot_cases WHERE request_id=?', id);
  const matrix = id => all('SELECT snapshot FROM pilot_matrix WHERE request_id=? ORDER BY code', id)
    .map(row => JSON.parse(row.snapshot));
  function signPilot(id, revision, input) {
    return tx(() => {
      const record = request(id);
      const current = pilot(id);
      if (record.revision !== revision || record.state !== 'new' || record.lifecycle ||
          record.revoked_at || !current || current.signed_ref) throw new OpsError('The request is not eligible for recording a signed order');
      const orderId = required(input.orderId, 'order ID', 100);
      if (get('SELECT 1 FROM pilot_cases WHERE order_id=?', orderId)) throw new OpsError('The order ID is already in use');
      const utc = value => {
        const timestamp = Date.parse(value);
        if (typeof value !== 'string' || !Number.isFinite(timestamp) ||
            new Date(timestamp).toISOString() !== value) throw new OpsError('Use an ISO UTC timestamp with milliseconds', 400);
        return value;
      };
      const opens = utc(input.opensAt);
      const expires = utc(input.expiresAt);
      if (expires <= opens || expires <= time()) throw new OpsError('Invalid staging window', 400);
      write(`UPDATE pilot_cases SET order_id=?,signed_ref=?,connection_ref=?,opens_at=?,expires_at=?,confirmed_at=?
        WHERE request_id=?`, orderId, required(input.signedRef, 'signed order reference'),
        required(input.connectionRef, 'connection reference'), opens, expires, time(), id);
      change(id, 'pilot_signed', required(input.actor, 'confirmer', 80), 'Signed order and staging window recorded');
      return pilot(id);
    });
  }
  function recordMatrix(id, revision, input) {
    return tx(() => {
      const record = request(id);
      const scenario = scenarios.find(([code]) => code === input.code);
      if (record.revision !== revision || record.state !== 'review' || record.lifecycle ||
          !pilot(id)?.signed_ref) throw new OpsError('The request is not eligible for recording the AC-23 matrix');
      if (!scenario || !['passed','needs_action','not_checked'].includes(input.status)) {
        throw new OpsError('Invalid AC-23 scenario or status', 400);
      }
      const row = {
        code: input.code, status: input.status, appVersion: JSON.parse(record.intake).appVersion,
        expected: required(input.expected, 'expected behavior', 500), confirmedBy: required(input.confirmedBy, 'confirmer'),
        recordedBy: required(input.actor, 'recorder', 80), recordedAt: time(),
      };
      if (input.status === 'not_checked') {
        row.note = required(input.note, 'reason or next step', 500);
      } else {
        const run = get('SELECT * FROM runs WHERE request_id=? AND id=?', id, required(input.runId, 'run ID'));
        const base = run && evidence(run);
        if (!base || base.observationResult !== scenario[1]) throw new OpsError('Run evidence does not match the AC-23 scenario');
        if (!['controlled','observed'].includes(input.origin)) throw new OpsError('An evidence source type is required', 400);
        row.actual = required(input.actual, 'observed behavior', 500);
        row.artifactRef = required(input.artifactRef, 'sanitized log or screenshot reference');
        row.origin = input.origin;
        row.runId = run.id;
        row.evidenceId = run.evidence_id;
        row.evidenceSha256 = run.evidence_sha256;
        row.observedAt = base.observedAt ?? base.finishedAt;
        if (input.status === 'needs_action') row.note = required(input.note, 'follow-up action', 500);
      }
      write(`INSERT INTO pilot_matrix(request_id,code,snapshot) VALUES (?,?,?)
        ON CONFLICT(request_id,code) DO UPDATE SET snapshot=excluded.snapshot`, id, row.code, JSON.stringify(row));
      change(id, 'ac23_recorded', row.recordedBy, row.code, row.runId ?? null);
      return row;
    });
  }
  function compileReport(record, number, actor, reason, previous) {
    const intake = JSON.parse(record.intake);
    const runs = runRows(record.id, true).filter(run => !['queued', 'started'].includes(run.state)).map(row => {
      const original = evidence(row);
      return {
        ...summarizedRun(row), evidenceSha256: original ? row.evidence_sha256 : null,
        evidenceStatus: original ? 'available' : 'missing_or_invalid',
        build: original?.build ?? null, policy: original?.policy ?? null,
        block: original?.source?.block ?? null, roundId: original?.source?.roundId ?? null,
        chainId: original?.source?.chainId ?? null, proxy: original?.source?.proxy ?? null,
        decimals: original?.source?.decimals ?? null, observedAt: original?.observedAt ?? null,
        observation: original?.observation ?? null, retryOfRunId: row.retry_of,
      };
    });
    if (!runs.length) throw new OpsError('At least one finalized run is required');
    const agreement = pilot(record.id);
    const checks = agreement ? matrix(record.id) : null;
    return {
      schemaVersion: 1, requestId: record.id, version: number, previousVersion: previous?.version ?? null,
      status: 'draft', scope: intake.scope, purpose: intake.purpose, intendedRecipient: intake.recipient,
      createdAt: time(), createdBy: actor, revisionReason: reason, review: null, delivery: null,
      runs,
      ...(agreement ? { ac23: { orderId: agreement.order_id, mode: agreement.mode,
        appVersion: intake.appVersion, matrixRef: intake.caseMatrixRef, rows: checks } } : {}),
      scenarios: scenarios.map(([code, outcome]) => labelScenario({
        code, feedRunIds: runs.filter(run => run.outcome === outcome).map(run => run.runId),
        applicationStatus: checks?.find(row => row.code === code)?.status ?? 'not_checked',
      })),
    };
  }
  function planReport(id, action, { actor, reason, recipient, reference, revision }) {
    return tx(() => {
      const record = request(id);
      if (revision !== undefined && record.revision !== revision) throw new OpsError('The request changed. Reload it before continuing');
      const latest = version(id);
      if (['approve', 'deliver'].includes(action) && latest?.report.ac23) {
        if (latest.report.ac23.rows.length !== scenarios.length ||
            JSON.stringify(latest.report.ac23.rows) !== JSON.stringify(matrix(id))) {
          throw new OpsError('Record all four AC-23 rows and refresh the draft');
        }
      }
      const plan = { id, action, revision: record.revision, latestVersion: latest?.version, latestSha: latest?.json_sha256 };
      if (action === 'draft' && record.state === 'review' && !record.lifecycle && !latest) {
        return { ...plan, report: compileReport(record, 1, actor, reason, null) };
      }
      if (action === 'reopen' && record.lifecycle === 'delivered' && latest?.state === 'delivered') {
        return { ...plan, report: compileReport(record, latest.version + 1, actor, reason, latest) };
      }
      if (action === 'approve' && record.state === 'review' && !record.lifecycle && latest?.state === 'draft') {
        if (latest.report.runs.some(run => run.evidenceStatus !== 'available')) {
          throw new OpsError('Resolve missing or mismatched evidence before approving the report');
        }
        // Old drafts remain readable, but review must cover every currently finalized run.
        const currentRuns = runRows(id, true);
        if (currentRuns.length !== latest.report.runs.length || currentRuns.some((run, index) =>
          run.id !== latest.report.runs[index].runId || !evidence(run) || run.evidence_sha256 !== latest.report.runs[index].evidenceSha256)) {
          throw new OpsError('New runs are available. Refresh the draft from the request');
        }
        return { ...plan, report: { ...latest.report, scenarios: latest.report.scenarios.map(labelScenario),
          status: 'approved', review: { actor, at: time(), reason } } };
      }
      if (action === 'refresh' && record.state === 'review' && !record.lifecycle && ['draft','approved'].includes(latest?.state)) {
        return { ...plan, report: compileReport(record, latest.version + 1, actor, reason, latest) };
      }
      if (action === 'deliver' && record.state === 'review' && !record.lifecycle && latest?.state === 'approved') {
        const currentRuns = runRows(id, true);
        if (currentRuns.length !== latest.report.runs.length || currentRuns.some((run, index) =>
          run.id !== latest.report.runs[index].runId || !evidence(run) || run.evidence_sha256 !== latest.report.runs[index].evidenceSha256)) {
          throw new OpsError('New runs are available. Refresh and reapprove the report before delivery');
        }
        return { ...plan, report: { ...latest.report, scenarios: latest.report.scenarios.map(labelScenario), status: 'delivered',
          delivery: { actor, recipient: required(recipient, 'recipient'), reference: required(reference, 'delivery reference'), at: time() } } };
      }
      throw new OpsError(action === 'deliver' ? 'Approve the report before recording delivery' : 'The request status does not allow this action');
    }, 'DEFERRED');
  }
  function commitReport(plan, pdf) {
    return tx(() => {
      const record = request(plan.id);
      const latest = version(plan.id);
      if (record.revision !== plan.revision || latest?.version !== plan.latestVersion || latest?.json_sha256 !== plan.latestSha) {
        throw new OpsError('The request changed. Reload it before continuing');
      }
      const report = plan.report;
      const snapshot = JSON.stringify(report, null, 2) + '\n';
      const row = [report.status, snapshot, pdf, sha256(snapshot), sha256(pdf)];
      if (latest?.version === report.version) {
        write('UPDATE report_versions SET state=?,snapshot=?,pdf=?,json_sha256=?,pdf_sha256=? WHERE request_id=? AND version=?',
          ...row, plan.id, report.version);
      } else {
        write('INSERT INTO report_versions(state,snapshot,pdf,json_sha256,pdf_sha256,request_id,version) VALUES (?,?,?,?,?,?,?)',
          ...row, plan.id, report.version);
      }
      if (plan.action === 'deliver') {
        write('INSERT INTO request_lifecycle(request_id,state,actor,reason,at) VALUES (?,?,?,?,?)',
          plan.id, 'delivered', report.delivery.actor, report.delivery.reference, report.delivery.at);
      } else if (plan.action === 'reopen') {
        write('DELETE FROM request_lifecycle WHERE request_id=?', plan.id);
      }
      const detail = report.delivery ?? report.review ?? { actor: report.createdBy, reason: report.revisionReason };
      change(plan.id, 'report_' + plan.action, detail.actor, detail.reason ?? detail.reference);
      return { version: report.version, state: report.status };
    });
  }
  function endCase(id, action, revision, actor, reason) {
    return tx(() => {
      const record = request(id);
      if (record.revision !== revision) throw new OpsError('The request changed. Reload it before continuing');
      let state;
      if (action === 'close' && record.lifecycle === 'delivered') state = 'closed';
      if (action === 'reject' && !record.lifecycle && ['new','ready'].includes(record.state)) state = 'rejected';
      if (action === 'cancel' && !record.lifecycle) state = record.state === 'processing' ? 'cancel_pending' : 'cancelled';
      if (!state) throw new OpsError('The request status does not allow this closing action');
      const at = time();
      write(`INSERT INTO request_lifecycle(request_id,state,actor,reason,at) VALUES (?,?,?,?,?)
        ON CONFLICT(request_id) DO UPDATE SET state=excluded.state,actor=excluded.actor,reason=excluded.reason,at=excluded.at`,
      id, state, actor, reason, at);
      if (state !== 'cancel_pending') write('UPDATE requests SET revoked_at=? WHERE id=?', at, id);
      change(id, state, actor, reason);
      return { state, at };
    });
  }
  function purgeRecord(id, actor, at, recordTombstone, approval = null) {
    return tx(() => {
      const record = request(id);
      if (!terminal.includes(record.lifecycle)) throw new OpsError('Only closed, cancelled, or rejected requests can be deleted');
      if (Date.parse(at) < Date.parse(record.lifecycle_at) + 90 * DAY && !approval) {
        throw new OpsError('The 90-day retention period has not elapsed. Provide an approval reference for early deletion');
      }
      const counts = {
        runs: get('SELECT COUNT(*) AS n FROM runs WHERE request_id=?', id).n,
        reports: get('SELECT COUNT(*) AS n FROM report_versions WHERE request_id=?', id).n,
      };
      recordTombstone({ id, actor, at, approval, counts });
      write('INSERT OR IGNORE INTO deleted_requests(request_id) VALUES (?)', id);
      write('DELETE FROM api_keys WHERE request_scope=?', id);
      write('DELETE FROM requests WHERE id=?', id);
      return counts;
    });
  }
  return {
    close: () => db.close(), planReport, commitReport, endCase, purgeRecord, signPilot, recordMatrix,
    attestation, prepareAttestation, claimAttestation, saveAttestationExecution, confirmAttestation,
    identity: () => get('SELECT id FROM store_identity WHERE singleton=1').id,
    list: () => all(`SELECT r.id, r.revision, COALESCE(l.state,r.state) AS state, l.at AS lifecycleAt,
      (SELECT COUNT(*) FROM runs x WHERE x.request_id=r.id) AS runCount
      FROM requests r LEFT JOIN request_lifecycle l ON l.request_id=r.id ORDER BY r.rowid DESC`),
    details(id, full = false) {
      return tx(() => {
        const record = request(id);
        const reports = all('SELECT version,state,json_sha256,pdf_sha256 FROM report_versions WHERE request_id=? ORDER BY version DESC', id);
        const result = { id, state: record.lifecycle ?? record.state, revision: record.revision,
          lifecycleAt: record.lifecycle_at, runs: runRows(id).map(summarizedRun), reports };
        if (full) {
          result.intake = JSON.parse(record.intake);
          result.order = get('SELECT * FROM df_orders WHERE request_id=?', id) ?? null;
          const agreement = pilot(id);
          if (agreement) {
            result.pilot = { ...agreement, matrix: matrix(id) };
            result.pilotInput = { customer: record.customer, policy: JSON.parse(record.policy) };
          }
        }
        return result;
      }, 'DEFERRED');
    },
    report: version,
    runEvidence(id, runId) {
      const record = get('SELECT * FROM runs WHERE request_id=? AND id=?', id, runId);
      if (!record) throw new OpsError('Run not found in this request', 404);
      const original = evidence(record);
      if (!original) throw new OpsError('Original evidence is missing or failed SHA-256 verification');
      return { original, sha256: record.evidence_sha256 };
    },
    createOrder({ id, requestId, expectedVnd, actor }) {
      return tx(() => {
        const record = request(requestId);
        if (pilot(requestId)) throw new OpsError('DF service requests use a separate receipts ledger');
        if (terminal.includes(record.lifecycle) || record.lifecycle === 'cancel_pending') throw new OpsError('The request has ended or cancellation is pending');
        if (get('SELECT 1 FROM df_orders WHERE id=? OR request_id=?', id, requestId)) {
          throw new OpsError('The request or order ID already has a fee record');
        }
        write(`INSERT INTO df_orders(id,request_id,customer,scope,reference_usdt,expected_vnd,sample,opened_at,opened_by)
          VALUES (?,?,?,?,?,?,1,?,?)`,
        id, requestId, record.customer, JSON.parse(record.intake).scope, '115', positiveVnd(expectedVnd), time(), actor);
      });
    },
    matchReceipt({ orderId, receiptRef, amount, actor }) {
      return tx(() => {
        const order = get('SELECT * FROM df_orders WHERE id=?', orderId);
        if (!order) throw new OpsError('Order not found', 404);
        if (order.receipt_ref || get('SELECT 1 FROM df_orders WHERE receipt_ref=?', receiptRef)) {
          throw new OpsError('The order is already reconciled or the receipt has already been used');
        }
        if (positiveVnd(amount) !== order.expected_vnd) throw new OpsError('The receipt amount in VND does not match the fee due');
        write('UPDATE df_orders SET receipt_ref=?,received_vnd=?,received_at=?,reconciled_by=? WHERE id=?',
          receiptRef, amount, time(), actor, orderId);
      });
    },
    order(id) {
      const entry = get('SELECT * FROM df_orders WHERE id=?', id);
      if (!entry) throw new OpsError('Order not found', 404);
      return { ...entry, runs: runRows(entry.request_id).map(summarizedRun) };
    },
    due(at) {
      return all("SELECT request_id FROM request_lifecycle WHERE state IN ('closed','cancelled','rejected') AND at<=?",
        new Date(Date.parse(at) - 90 * DAY).toISOString()).map(row => row.request_id);
    },
    applyDeleted(ids) {
      return tx(() => {
        for (const id of ids) {
          write('INSERT OR IGNORE INTO deleted_requests(request_id) VALUES (?)', id);
          write('DELETE FROM api_keys WHERE request_scope=?', id);
          write('DELETE FROM requests WHERE id=?', id);
        }
      });
    },
    revokeRestoredStagingKeys() {
      return write('UPDATE api_keys SET revoked_at=? WHERE request_scope IS NOT NULL AND revoked_at IS NULL', time()).changes;
    },
    scrub() {
      const checkpoint = () => {
        if (get('PRAGMA wal_checkpoint(TRUNCATE)').busy) throw new OpsError('Close the connections holding the database before compacting SQLite');
      };
      checkpoint();
      db.exec('VACUUM');
      checkpoint();
    },
  };
}
