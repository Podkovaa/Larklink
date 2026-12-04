import { DatabaseSync } from 'node:sqlite';
import { required, OpsError } from '../m2/ops.mjs'; // reuse same error handling utilities

function tokenAmount(value, field, minimum) {
  if (!Number.isSafeInteger(value) || value < minimum) throw new OpsError('Invalid token amount for ' + field, 400);
  return value;
}

function isoTimestamp(value) {
  const parsed = Date.parse(value);
  if (typeof value !== 'string' || !Number.isFinite(parsed) || new Date(parsed).toISOString() !== value) {
    throw new OpsError('Use an ISO UTC timestamp', 400);
  }
  return value;
}

export function openTokenLedger(path) {
  const db = new DatabaseSync(path);
  try {
    db.exec(`
      PRAGMA busy_timeout=5000;
      PRAGMA foreign_keys=ON;
      PRAGMA synchronous=FULL;
      CREATE TABLE IF NOT EXISTS token_ledger_orders (
        order_id TEXT PRIMARY KEY,
        request_id TEXT NOT NULL UNIQUE,
        mode TEXT NOT NULL CHECK(mode IN ('sample','service')),
        token_address TEXT NOT NULL,
        amount INTEGER NOT NULL CHECK(amount>0),
        reference_usdt INTEGER NOT NULL CHECK(reference_usdt=5),
        quote_ref TEXT NOT NULL,
        invoice_ref TEXT NOT NULL UNIQUE,
        actor TEXT NOT NULL,
        created_at TEXT NOT NULL
      ) STRICT;
      CREATE TABLE IF NOT EXISTS token_ledger_receipts (
        receipt_id TEXT PRIMARY KEY,
        order_id TEXT NOT NULL REFERENCES token_ledger_orders(order_id),
        credited_amount INTEGER NOT NULL CHECK(credited_amount>0),
        at TEXT NOT NULL,
        actor TEXT NOT NULL,
        recorded_at TEXT NOT NULL
      ) STRICT;
    `);
  } catch (error) {
    db.close();
    throw error;
  }

  const get = (sql, ...args) => db.prepare(sql).get(...args);
  const all = (sql, ...args) => db.prepare(sql).all(...args);
  const run = (sql, ...args) => db.prepare(sql).run(...args);
  const now = () => new Date().toISOString();

  const tx = (work, mode = 'IMMEDIATE') => {
    db.exec('BEGIN ' + mode);
    try {
      const result = work();
      db.exec('COMMIT');
      return result;
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  };

  const findOrder = id => get('SELECT * FROM token_ledger_orders WHERE order_id=?', id);

  return {
    close: () => db.close(),
    // Read order state
    read: id => tx(() => {
      const order = findOrder(id);
      if (!order) throw new OpsError('Order not found', 404);
      const receipts = all('SELECT * FROM token_ledger_receipts WHERE order_id=? ORDER BY at,receipt_id', id);
      const received = receipts.reduce((sum, r) => sum + r.credited_amount, 0);
      const balance = order.amount - received;
      const status = balance === 0 ? 'paid' : received ? 'partial' : 'pending';
      return { order, receipts, received, balance, status };
    }, 'DEFERRED'),
    // Create a new order – only allowed in "sample" mode (pilot testnet)
    openOrder: (agreement, input) => tx(() => {
      if (!agreement?.signed_ref) throw new OpsError('Signed order required');
      if (agreement.mode !== 'sample') throw new OpsError('Token ledger only accepts "sample" mode');
      const amount = tokenAmount(input.amount, 'order amount', 1);
      const tokenAddr = required(input.tokenAddress, 'token address');
      const quote = required(input.quoteRef, 'quote reference');
      const invoice = required(input.invoiceRef, 'invoice reference');
      const id = required(agreement.order_id, 'order ID');
      const requestId = required(agreement.request_id, 'request ID');
      const existing = findOrder(id);
      if (existing) {
        if (existing.mode !== agreement.mode || existing.request_id !== requestId || existing.token_address !== tokenAddr ||
            existing.amount !== amount || existing.quote_ref !== quote || existing.invoice_ref !== invoice) {
          throw new OpsError('The order ID is already linked to different sample terms', 409);
        }
        return existing;
      }
      if (get('SELECT 1 FROM token_ledger_orders WHERE request_id=? OR invoice_ref=?', requestId, invoice)) {
        throw new OpsError('Duplicate request or invoice reference');
      }
      run('INSERT INTO token_ledger_orders VALUES (?,?,?,?,?,?,?,?,?,?)',
        id, requestId, agreement.mode, tokenAddr, amount, 5, quote, invoice,
        required(input.actor, 'actor'), now());
      return findOrder(id);
    }),
    // Record a receipt – must be a single transaction, reject duplicates and over‑payment
    recordReceipt: async (orderId, input) => tx(() => {
      const order = findOrder(orderId);
      if (!order) throw new OpsError('Order not found');
      if (order.mode !== 'sample') throw new OpsError('Token ledger only accepts "sample" mode');
      const receiptId = required(input.receiptId, 'receipt id');
      const amount = tokenAmount(input.creditedAmount, 'credited amount', 1);
      const at = isoTimestamp(input.creditedAt);
      const actor = required(input.actor, 'actor');
      const previous = get('SELECT * FROM token_ledger_receipts WHERE receipt_id=?', receiptId);
      if (previous) {
        if (previous.order_id !== orderId || previous.credited_amount !== amount || previous.at !== at) {
          throw new OpsError('The receipt ID is already linked to different sample data', 409);
        }
        return { order, newReceipt: { receiptId, amount, at, actor: previous.actor } };
      }
      // Compute total already credited for this order
      const totalCredited = all('SELECT credited_amount FROM token_ledger_receipts WHERE order_id=?', orderId)
        .reduce((sum, row) => sum + row.credited_amount, 0);
      if (totalCredited + amount > order.amount) {
        throw new OpsError('Receipt would overpay the order');
      }
      run('INSERT INTO token_ledger_receipts VALUES (?,?,?,?,?,?)', receiptId, orderId, amount, at, actor, now());
      return { order, newReceipt: { receiptId, amount, at, actor } };
    })
  };
}
