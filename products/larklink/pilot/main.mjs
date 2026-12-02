import { readFile } from 'node:fs/promises';
import { openOps, required } from '../m2/ops.mjs';
import { openLedger } from './ledger.mjs';

const usage = `Usage:
  node main.mjs <restricted-ledger.sqlite> open <technical.sqlite> <request-id> <fee.json>
  node main.mjs <restricted-ledger.sqlite> receive <order-id> <receipt.json>
  node main.mjs <restricted-ledger.sqlite> link-report <technical.sqlite> <request-id> <report-version>
  node main.mjs <restricted-ledger.sqlite> show <order-id>`;
const counts = { open: 3, receive: 2, 'link-report': 3, show: 1 };
const file = async path => JSON.parse((await readFile(path, 'utf8')).replace(/^\uFEFF/, ''));

async function execute(ledger, task, [first, second, third]) {
  if (task === 'receive') return ledger.recordReceipt(required(first, 'order ID'), await file(second));
  if (task === 'show') return ledger.read(required(first, 'order ID'));
  const technical = openOps(first);
  try {
    if (task === 'open') return ledger.openOrder(technical.details(second, true).pilot, await file(third));
    const version = Number(third);
    if (!Number.isSafeInteger(version) || version < 1) throw new Error('Invalid report version');
    const report = technical.report(second, version);
    if (!report) throw new Error('Report version was not found');
    return ledger.linkReport(report);
  } finally {
    technical.close();
  }
}

try {
  const [path, task, ...parameters] = process.argv.slice(2);
  if (!path || !Object.hasOwn(counts, task) || parameters.length !== counts[task]) throw new Error(usage);
  const ledger = openLedger(path);
  try {
    console.log(JSON.stringify(await execute(ledger, task, parameters), null, 2));
  } finally {
    ledger.close();
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
