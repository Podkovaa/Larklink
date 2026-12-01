#!/usr/bin/env node

import { readFileSync, writeFileSync, existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STATE_FILE = path.join(__dirname, 'state.json');
const RECEIPT_DIR = __dirname; // store receipt alongside script
const BASE_URL = 'http://localhost:3000';

async function main() {
  if (!existsSync(STATE_FILE)) {
    console.error('❌ State file not found. Run the pilot first.');
    process.exit(1);
  }

  const state = JSON.parse(readFileSync(STATE_FILE, 'utf8'));
  const { apiKey, orderId } = state;
  if (!apiKey || !orderId) {
    console.error('❌ Missing API key or order ID in state.');
    process.exit(1);
  }

  const payload = {
    orderId,
    reportId: 'report-2', // same as demo script
    amountUsd: 25,
    currency: 'USDT'
  };

  try {
    const resp = await fetch(`${BASE_URL}/v1/reward/claim`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify(payload)
    });

    if (!resp.ok) {
      const errText = await resp.text();
      console.error(`❌ Reward claim failed: ${resp.status} ${errText}`);
      process.exit(1);
    }

    const receipt = await resp.json();
    const receiptFile = path.join(RECEIPT_DIR, `receipt-${Date.now()}.json`);
    writeFileSync(receiptFile, JSON.stringify(receipt, null, 2), 'utf8');
    console.log('✅ Reward claimed successfully.');
    console.log('🧾 Receipt saved to:', receiptFile);
    console.log(`TX ID: ${receipt.txId}`);
    console.log(`Amount: ${receipt.amountUsd} ${receipt.currency}`);
  } catch (e) {
    console.error('❌ Unexpected error while claiming reward:', e.message);
    process.exit(1);
  }
}

await main();
