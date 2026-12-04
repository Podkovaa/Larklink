import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { test } from 'node:test';
import { openTokenLedger } from './token_ledger.mjs';

// Helper to create a temporary SQLite file
async function withTempDB(fn) {
  const root = await mkdtemp(join(tmpdir(), 'larklink-token-ledger-'));
  const dbPath = join(root, 'token.sqlite');
  const ledger = openTokenLedger(dbPath);
  try {
    await fn(ledger);
  } finally {
    ledger.close();
    await rm(root, { recursive: true, force: true });
  }
}

test('open order, record receipt, enforce overpay protection', async t => {
  await withTempDB(async ledger => {
    const agreement = { order_id: 'order-1', request_id: 'req-1', signed_ref: 'sig', mode: 'sample' };
    const input = {
      tokenAddress: '0x1111111111111111111111111111111111111111',
      amount: 5_000_000, // 5 USDT with 6 decimals
      quoteRef: 'Q-REF',
      invoiceRef: 'INV-1',
      actor: 'tester',
    };
      console.log('OPEN RESULT', ledger.openOrder(agreement, input));
      const order = ledger.openOrder(agreement, input);
      assert.equal(order.amount, 5_000_000);

    // Record a partial receipt
    const receipt1 = await ledger.recordReceipt('order-1', {
      receiptId: 'rcpt-1',
      creditedAmount: 2_000_000,
      creditedAt: new Date().toISOString(),
      actor: 'tester',
    });
    assert.equal(receipt1.newReceipt.amount, 2_000_000);

    // Record a second receipt that would exceed the total – should throw
    await assert.rejects(
      () => ledger.recordReceipt('order-1', {
        receiptId: 'rcpt-2',
        creditedAmount: 4_000_000,
        creditedAt: new Date().toISOString(),
        actor: 'tester',
      }),
      /overpay/,
    );
  });
});
