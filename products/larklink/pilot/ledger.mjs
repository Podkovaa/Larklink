import { DatabaseSync } from 'node:sqlite';
import { required, OpsError } from '../m2/ops.mjs';

function vnd(value, field, minimum) {
  if (!Number.isSafeInteger(value) || value < minimum) throw new OpsError('Giá trị VND không hợp lệ: ' + field, 400);
  return value;
}

function bankTime(value) {
  const parsed = Date.parse(value);
  if (typeof value !== 'string' || !Number.isFinite(parsed) || new Date(parsed).toISOString() !== value) {
    throw new OpsError('Cần thời điểm ngân hàng ghi có dạng UTC ISO có mili giây', 400);
  }
  return value;
}

export function openLedger(path) {
  const db = new DatabaseSync(path);
  try {
    if (db.prepare("SELECT 1 FROM sqlite_master WHERE name IN ('requests','store_identity')").get()) {
      throw new Error('Use a separate restricted database for the receipt ledger');
    }
    db.exec(`
      PRAGMA busy_timeout=5000;
      PRAGMA foreign_keys=ON;
      PRAGMA synchronous=FULL;
      CREATE TABLE IF NOT EXISTS pilot_ledger_orders (
        order_id TEXT PRIMARY KEY, request_id TEXT NOT NULL UNIQUE, mode TEXT NOT NULL CHECK(mode IN ('sample','service')),
        reference_usdt INTEGER NOT NULL CHECK(reference_usdt=115), base_vnd INTEGER NOT NULL, tax_vnd INTEGER NOT NULL,
        quote_ref TEXT NOT NULL, invoice_ref TEXT NOT NULL UNIQUE, actor TEXT NOT NULL, created_at TEXT NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS pilot_ledger_receipts (
        bank_ref TEXT PRIMARY KEY, order_id TEXT NOT NULL REFERENCES pilot_ledger_orders(order_id),
        credited_vnd INTEGER NOT NULL, at TEXT NOT NULL, actor TEXT NOT NULL, recorded_at TEXT NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS pilot_ledger_reports (
        order_id TEXT NOT NULL REFERENCES pilot_ledger_orders(order_id), version INTEGER NOT NULL,
        sha256 TEXT NOT NULL, run_ids TEXT NOT NULL, PRIMARY KEY(order_id,version)
      ) STRICT;
    `);
  } catch (error) {
    db.close();
    throw error;
  }
  const get = (sql, ...args) => db.prepare(sql).get(...args);
  const all = (sql, ...args) => db.prepare(sql).all(...args);
  const write = (sql, ...args) => db.prepare(sql).run(...args);
  const now = () => new Date().toISOString();
  function tx(work, mode = 'IMMEDIATE') {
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
  const find = id => get('SELECT * FROM pilot_ledger_orders WHERE order_id=?', id);
  function read(id) {
    const order = find(id);
    if (!order) throw new OpsError('Không tìm thấy nghĩa vụ phí', 404);
    const receipts = all('SELECT * FROM pilot_ledger_receipts WHERE order_id=? ORDER BY at,bank_ref', id);
    const reports = all('SELECT * FROM pilot_ledger_reports WHERE order_id=? ORDER BY version', id)
      .map(row => ({ version: row.version, sha256: row.sha256, runIds: JSON.parse(row.run_ids) }));
    const expectedVnd = order.base_vnd + order.tax_vnd;
    const receivedVnd = receipts.reduce((total, row) => total + row.credited_vnd, 0);
    const balanceVnd = expectedVnd - receivedVnd;
    const status = balanceVnd === 0 ? 'matched' : balanceVnd < 0 ? 'overpaid' : receivedVnd ? 'partial' : 'pending';
    return { order, receipts, reports, expectedVnd, receivedVnd, balanceVnd, status };
  }
  return {
    close: () => db.close(),
    read: id => tx(() => read(id), 'DEFERRED'),
    openOrder(agreement, input) {
      return tx(() => {
        if (!agreement?.signed_ref) throw new OpsError('Cần đơn đã ký');
        const base = vnd(input.baseVnd, 'phí trước thuế', 1);
        const tax = vnd(input.taxVnd, 'thuế', 0);
        vnd(base + tax, 'tổng phải thu', 1);
        const id = agreement.order_id;
        const quote = required(input.quoteRef, 'tham chiếu báo giá và quy đổi');
        const invoice = required(input.invoiceRef, 'tham chiếu hóa đơn hoặc hồ sơ lập hóa đơn');
        const existing = find(id);
        if (existing) {
          if (existing.request_id !== agreement.request_id || existing.mode !== agreement.mode ||
              existing.base_vnd !== base || existing.tax_vnd !== tax || existing.quote_ref !== quote ||
              existing.invoice_ref !== invoice) throw new OpsError('Nghĩa vụ phí đã có dữ liệu khác');
          return read(id);
        }
        if (get('SELECT 1 FROM pilot_ledger_orders WHERE request_id=? OR invoice_ref=?', agreement.request_id, invoice)) {
          throw new OpsError('Hồ sơ hoặc tham chiếu chứng từ đã có nghĩa vụ phí');
        }
        write('INSERT INTO pilot_ledger_orders VALUES (?,?,?,115,?,?,?,?,?,?)',
          id, agreement.request_id, agreement.mode, base, tax, quote, invoice, required(input.actor, 'người ghi', 80), now());
        return read(id);
      });
    },
    recordReceipt(id, input) {
      return tx(() => {
        const current = read(id);
        const ref = required(input.bankRef, 'tham chiếu chứng từ ngân hàng');
        const amount = vnd(input.creditedVnd, 'số VND thực nhận', 1);
        const at = bankTime(input.creditedAt);
        const actor = required(input.actor, 'người đối soát', 80);
        const previous = get('SELECT * FROM pilot_ledger_receipts WHERE bank_ref=?', ref);
        if (previous) {
          if (previous.order_id !== id || previous.credited_vnd !== amount || previous.at !== at) {
            throw new OpsError('Tham chiếu chứng từ ngân hàng đã được dùng với dữ liệu khác');
          }
          return current;
        }
        vnd(current.receivedVnd + amount, 'tổng thực thu', 1);
        write('INSERT INTO pilot_ledger_receipts VALUES (?,?,?,?,?,?)', ref, id, amount, at, actor, now());
        return read(id);
      });
    },
    linkReport(record) {
      const { report } = record;
      const id = report.ac23?.orderId;
      return tx(() => {
        const entry = find(id ?? '');
        if (!entry || entry.request_id !== report.requestId || entry.mode !== report.ac23.mode || report.status !== 'delivered') {
          throw new OpsError('Cần bản đã bàn giao thuộc đơn trong sổ thực thu');
        }
        const old = get('SELECT sha256 FROM pilot_ledger_reports WHERE order_id=? AND version=?', id, report.version);
        if (old && old.sha256 !== record.json_sha256) throw new OpsError('Phiên bản báo cáo có SHA-256 khác bản đã đối soát');
        write('INSERT OR IGNORE INTO pilot_ledger_reports VALUES (?,?,?,?)',
          id, report.version, record.json_sha256, JSON.stringify(report.runs.map(run => run.runId)));
        return read(id);
      });
    },
  };
}
