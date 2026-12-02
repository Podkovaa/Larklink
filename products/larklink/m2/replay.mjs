import { isDeepStrictEqual } from 'node:util';
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { OpsError, sha256 } from './ops.mjs';

const run = promisify(execFile);

export async function replayEvidence({ original, sha256: evidenceSha256 }, archive) {
  const { source, build, policy } = original;
  if (!build?.packageSha256 || !build.commit || !source?.block?.number || !source.block.hash ||
      !source.attempts?.length || !original.observedAt || !policy?.policyVersion) {
    throw new OpsError('Cannot replay: missing source package, block, observation time, policy, or source response');
  }
  const bytes = await readFile(archive);
  if (sha256(bytes) !== build.packageSha256) throw new OpsError('Cannot replay: the source package failed SHA-256 verification');
  const directory = await mkdtemp(join(tmpdir(), 'larklink-ac22-'));
  try {
    const zip = join(directory, 'verified.zip');
    await writeFile(zip, bytes);
    await run('tar', ['-xf', zip, '-C', directory], { windowsHide: true, timeout: 10_000 });
    const moduleUrl = name => pathToFileURL(join(directory, 'products', 'larklink', 'm0', name)).href;
    const { evaluate, preparePolicy, validTimestamp } = await import(moduleUrl('policy.mjs'));
    const { readFeed } = await import(moduleUrl('rpc.mjs'));
    const seconds = Date.parse(original.observedAt) / 1000;
    if (!validTimestamp(seconds)) throw new OpsError('Cannot replay: invalid observation timestamp');
    const snapshot = preparePolicy(policy);
    let consumed = 0;
    let mismatch = false;
    const decoded = await readFeed(snapshot, {
      fetchRpc: async (url, request) => {
        const expected = source.attempts[consumed++];
        const { method, params, id } = JSON.parse(request.body);
        if (!expected || expected.rpcHost !== new URL(url).hostname ||
            !isDeepStrictEqual([expected.method, expected.params, expected.id], [method, params, id])) {
          mismatch = true;
          throw new Error('Stored RPC call differs from replay');
        }
        if (expected.httpStatus && expected.httpStatus !== 200) return new Response(null, { status: expected.httpStatus });
        if (expected.rpcCode !== undefined) {
          return Response.json({ jsonrpc: '2.0', id, error: { code: expected.rpcCode } });
        }
        if (expected.error === 'rpc_timeout') throw new DOMException('Recorded timeout', 'TimeoutError');
        if (expected.error) throw new Error('Recorded RPC error');
        return Response.json({ jsonrpc: '2.0', id, result: expected.result });
      },
    });
    const result = evaluate(snapshot, decoded, seconds);
    const matches = Object.keys(result).every(name => isDeepStrictEqual(result[name], original[name]));
    if (mismatch || consumed !== source.attempts.length || !isDeepStrictEqual(decoded, source) ||
        !isDeepStrictEqual(snapshot, policy) || !matches) {
      throw new OpsError('Cannot replay: the RPC response, policy snapshot, or result differs from the stored evidence');
    }
    return { requestId: original.requestId, runId: original.runId, evidenceSha256, build,
      policyId: policy.policyId, policyVersion: policy.policyVersion, block: source.block,
      observedAt: original.observedAt, result };
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}
