import { startOperations } from './server.mjs';
import { openOps, required } from './ops.mjs';
import { replayEvidence } from './replay.mjs';
import { openRetention } from './retention.mjs';
import { settlementKey } from '../pilot/settlement.mjs';

const usage = `Usage: node main.mjs <database> serve [port]
       node main.mjs <database> replay <request-id> <run-id> <build-zip>
       node main.mjs <database> retention <restricted-dir> backup
       node main.mjs <database> retention <restricted-dir> maintain <operator>
       node main.mjs <database> retention <restricted-dir> purge <request-id> <operator> [early-approval-ref]
       node main.mjs <database> retention <restricted-dir> restore <backup-id> <new-database>
       node main.mjs <database> retention <restricted-dir> log`;
const print = value => console.log(JSON.stringify(value, null, 2));

async function retain(database, args) {
  const [directory, task, ...params] = args;
  const counts = { backup: [0], maintain: [1], purge: [2, 3], restore: [2], log: [0] };
  if (!directory || !Object.hasOwn(counts, task) || !counts[task].includes(params.length)) throw new Error(usage);
  const storage = openRetention(database, directory);
  try {
    if (task === 'backup') return await storage.createBackup();
    if (task === 'maintain') return storage.maintain(required(params[0], 'người vận hành'));
    if (task === 'purge') return storage.purge(required(params[0], 'mã hồ sơ'), required(params[1], 'người vận hành'),
      params[2] === undefined ? null : required(params[2], 'tham chiếu phê duyệt'));
    if (task === 'restore') return storage.restore(params[0], params[1]);
    return storage.deletionLog();
  } finally {
    storage.close();
  }
}

try {
  const [database, command, ...args] = process.argv.slice(2);
  if (!database) throw new Error(usage);
  if (command === 'serve' && args.length <= 1) {
    const port = args.length ? Number(args[0]) : 4322;
    if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('Invalid port');
    const bind = process.env.LARKLINK_OPS_BIND ?? '127.0.0.1';
    if (!['127.0.0.1', '0.0.0.0'].includes(bind)) throw new Error('Invalid LARKLINK_OPS_BIND');
    const server = await startOperations({
      database, port, bind, operatorToken: process.env.LARKLINK_M2_OPERATOR_KEY, viewerToken: process.env.LARKLINK_M2_VIEWER_KEY,
      operatorActor: process.env.LARKLINK_M2_OPERATOR_ACTOR, founderToken: process.env.LARKLINK_M2_FOUNDER_KEY,
      founderActor: process.env.LARKLINK_M2_FOUNDER_ACTOR, settlement: settlementKey(),
    });
    console.log(JSON.stringify({ url: server.url }));
    const stop = () => server.close().catch(() => { process.exitCode = 1; });
    process.once('SIGINT', stop);
    process.once('SIGTERM', stop);
  } else if (command === 'retention') {
    print(await retain(database, args));
  } else if (command === 'replay' && args.length === 3) {
    const ops = openOps(database);
    try {
      print(await replayEvidence(ops.runEvidence(args[0], args[1]), args[2]));
    } finally {
      ops.close();
    }
  } else {
    throw new Error(usage);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
