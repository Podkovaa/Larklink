import { createHash, randomUUID } from 'node:crypto';
import { link, rename, mkdir, open, readFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { evaluate, preparePolicy, systemError, utc, validTimestamp } from './policy.mjs';
import { readFeed } from './rpc.mjs';

// requestId generated per run in runFeedCheck (see below)
const now = () => Math.floor(Date.now() / 1000);
const entryId = /^LC-M0-[a-f0-9-]{36}$/;
/** Generate a unique requestId for each run (HS-M0-YYYYMMDD-<8‑char‑uuid>). */
function generateRequestId() {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  return `HS-M0-${date}-${randomUUID().slice(0, 8)}`;
}

async function publish(directory, file, data) {
  const temporary = join(directory, randomUUID() + '.tmp');
  const target = join(directory, file);
  const bytes = JSON.stringify(data, null, 2) + '\n';
  const handle = await open(temporary, 'wx');
  try {
    try {
      await handle.writeFile(bytes);
      await handle.sync();
    } finally {
      await handle.close();
    }
    // Publish only complete files and refuse to replace an already finalized run.
    let linked = false;
    try {
      await link(temporary, target);
      linked = true;
    } catch (err) {
      if (err.code === 'EXDEV') {
        // Cross‑device link not supported; fall back to rename (atomic on same volume).
        await rename(temporary, target);
        linked = true;
      } else {
        throw err;
      }
    }
    if (!linked) {
      // As a safety net, ensure the file is moved.
      await rename(temporary, target);
    }
  } finally {
    await unlink(temporary);
  }
  return createHash('sha256').update(bytes).digest('hex');
}

const load = async (directory, file) => JSON.parse(await readFile(join(directory, file), 'utf8'));

async function loadOptional(directory, file) {
  try {
    return await load(directory, file);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }
}

async function finalize(directory, pending, checkpoint, result, recovery = null) {
  const evidence = {
    ...pending,
    finishedAt: utc(now()),
    observedAt: checkpoint?.observedAt ?? null,
    source: checkpoint?.source ?? null,
    missingSourceReason: checkpoint ? null : result.reasonCode,
    recovery,
    ...result,
  };
  const sha256 = await publish(directory, 'evidence.json', evidence);
  return { evidence, sha256 };
}

/**
 * Execute a feed‑policy check run.
 *
 * @param {string} root - Directory where run artefacts are stored.
 * @param {Object} input - Policy definition (validated by {@link preparePolicy}).
 * @param {Object} build - Build‑manifest object required by the framework.
 * @param {Object} [options] - Optional overrides.
 * @param {Function} [options.read=readFeed] - Function to fetch feed data.
 * @param {Function} [options.clock=now] - Function returning current epoch seconds (useful for testing).
 * @returns {Promise<{evidence:Object,sha256:string}>} Evidence record and its SHA‑256 hash.
 */
export async function runFeedCheck(root, input, build, { read = readFeed, clock = now } = {}) {
  const policy = preparePolicy(input);
  const token = randomUUID();
  const runId = 'LC-M0-' + token;
  const directory = join(root, runId);
  const requestId = generateRequestId();
  const pending = {
    schemaVersion: 1,
    requestId,
    runId,
    evidenceId: 'EV-M0-' + token,
    startedAt: utc(now()),
    pid: process.pid,
    policy,
    build,
  };
  await mkdir(root, { recursive: true });
  await mkdir(directory);
  await publish(directory, 'pending.json', pending);
  const source = await read(policy);
  const seconds = clock();
  const checkpoint = {
    observedAt: validTimestamp(seconds) ? utc(seconds) : null,
    source,
  };
  try {
    await publish(directory, 'observation.json', checkpoint);
  } catch {
    return finalize(directory, pending, checkpoint, systemError('evidence_write_failed'));
  }
  return finalize(directory, pending, checkpoint, evaluate(policy, source, seconds));
}

function processIsRunning(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    if (error.code !== 'ESRCH') throw error;
    return false;
  }
}

/**
 * Recover a previously interrupted run.
 *
 * @param {string} root - Base directory containing run folders.
 * @param {string} runId - Identifier of the interrupted run.
 * @returns {Promise<{evidence:Object,sha256:string}>} Recovered evidence and its SHA‑256 hash.
 */
export async function recoverFeedCheck(root, runId) {
  if (!entryId.test(runId)) throw new Error('Invalid M0 run ID');
  const directory = join(root, runId);
  if (await loadOptional(directory, 'evidence.json')) throw new Error('Run is already finalized');
  const pending = await load(directory, 'pending.json');
  if (processIsRunning(pending.pid)) throw new Error('Run process is still active');
  const checkpoint = await loadOptional(directory, 'observation.json');
  return finalize(directory, pending, checkpoint, systemError('run_interrupted'), {
    recoveredAt: utc(now()),
    interruptedPid: pending.pid,
    observationSaved: Boolean(checkpoint),
  });
}
