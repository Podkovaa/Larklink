import { readFile, realpath } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { demoPolicy } from '../m0/demo-policy.mjs';
import { startLocalApi } from './server.mjs';
import { openStore } from './store.mjs';
import { parseStagingRequest } from '../m3/request-profile.mjs';

const usage = `Usage: node main.mjs <database> <command> [arguments]
  serve <build-manifest> [port]
  key-add <customer>
  key-add-staging <customer> <request-id> <expires-at-utc>
  key-list <customer>
  key-revoke <key-id>
  request-demo <request-id> <customer> <operator>
  request-add-staging <profile-json> <operator>
  status <request-id>
  ready <request-id> <revision> <operator> <reason> [retry-of-run-id]
  access-revoke <request-id> <operator> <reason>
  evidence <run-id>`;

const limits = {
  serve: [1, 2], 'key-add': [1, 1], 'key-add-staging': [3, 3], 'key-list': [1, 1], 'key-revoke': [1, 1],
  'request-demo': [3, 3], 'request-add-staging': [2, 2],
  status: [1, 1], ready: [4, 5], 'access-revoke': [3, 3], evidence: [1, 1],
};
const print = value => console.log(JSON.stringify(value));

async function execute(store, command, args) {
  const [first, second, third, fourth, fifth] = args;
  switch (command) {
    case 'key-add':
      return store.issueKey(first);
    case 'key-add-staging':
      return store.issueStagingKey(first, second, third);
    case 'key-list':
      return store.listKeys(first);
    case 'key-revoke':
      if (!store.revokeKey(first)) throw new Error('Key is already revoked or does not exist');
      return { revoked: true };
    case 'request-demo':
      store.createRequest({
        id: first, customer: second, operator: third, policy: demoPolicy,
        intake: {
          contactRole: 'Product Lead (fixture)', contactChannel: 'pilot@example.com',
          purpose: 'Review an internal ETH/USD feed observation', scope: 'Feed only (internal)',
          deliverable: 'Feed-check evidence', recipient: 'Product Lead (fixture)', assignee: third,
          approvalRef: demoPolicy.approvalRef,
        },
      });
      return store.requestStatus(first);
    case 'request-add-staging': {
      const input = JSON.parse((await readFile(first, 'utf8')).replace(/^\uFEFF/, ''));
      const staging = parseStagingRequest(input, second);
      store.createRequest(staging);
      return store.requestStatus(staging.id);
    }
    case 'status': {
      const request = store.requestStatus(first);
      if (!request) throw new Error('Request does not exist');
      return request;
    }
    case 'ready':
      if (!/^\d+$/.test(second) || !Number.isSafeInteger(Number(second))) throw new Error('Invalid revision');
      store.ready(first, Number(second), third, fourth, fifth);
      return store.requestStatus(first);
    case 'access-revoke':
      store.revokeRequest(first, second, third);
      return store.requestStatus(first);
    case 'evidence': {
      const record = store.evidence(first);
      if (!record) throw new Error('Finalized evidence does not exist');
      return record;
    }
  }
}

try {
  const [file, command, ...args] = process.argv.slice(2);
  const range = Object.hasOwn(limits, command) && limits[command];
  if (!file || !range || args.length < range[0] || args.length > range[1] ||
      args.some((value, index) => !value.trim() ||
        (value.length > 128 && command !== 'serve' && !(command === 'request-add-staging' && index === 0)))) {
    throw new Error(usage);
  }
  const absolute = resolve(file);
  let database;
  try {
    database = await realpath(absolute);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    database = join(await realpath(dirname(absolute)), basename(absolute));
  }
  if (command === 'serve') {
    const build = JSON.parse(await readFile(args[0], 'utf8'));
    const port = args[1] === undefined ? 4311 : Number(args[1]);
    if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('Invalid port');
    if (!build.buildId || !build.repository || !build.sourcePath || !build.command ||
        !/^[a-f0-9]{40}$/.test(build.commit) || !/^[a-f0-9]{64}$/.test(build.packageSha256) ||
        build.node !== process.version || build.platform !== process.platform) {
      throw new Error('Build manifest is incomplete or does not match the local runtime');
    }
    const bind = process.env.LARKLINK_API_BIND ?? '127.0.0.1';
    if (!['127.0.0.1', '0.0.0.0'].includes(bind)) throw new Error('Invalid LARKLINK_API_BIND');
    const api = await startLocalApi({ database, build, port, bind });
    print({ url: api.url });
    const stop = () => api.close().catch(() => { process.exitCode = 1; });
    process.once('SIGINT', stop);
    process.once('SIGTERM', stop);
  } else {
    const store = openStore(database);
    try {
      print(await execute(store, command, args));
    } finally {
      store.close();
    }
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
