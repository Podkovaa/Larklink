import { readFile } from 'node:fs/promises';
import { demoPolicy } from './demo-policy.mjs';
import { recoverFeedCheck, runFeedCheck } from './run.mjs';

try {
  const [command, root, input, ...extra] = process.argv.slice(2);
  if (!root || !input || extra.length) throw new Error('Usage: node main.mjs run <evidence-dir> <build-manifest> | recover <evidence-dir> <run-id>');
  let result;
  if (command === 'run') {
    const build = JSON.parse(await readFile(input, 'utf8'));
    if (!/^[a-f0-9]{40}$/.test(build.commit) || !/^[a-f0-9]{64}$/.test(build.packageSha256) ||
        !build.buildId || !build.repository || !build.sourcePath || !build.command ||
        build.node !== process.version || build.platform !== process.platform) {
      throw new Error('Build manifest is incomplete or does not match the local runtime');
    }
    result = await runFeedCheck(root, demoPolicy, build);
  } else if (command === 'recover') {
    result = await recoverFeedCheck(root, input);
  } else {
    throw new Error('Expected run or recover');
  }
  const { runId, evidenceId, runStatus, observationResult, reasonCode } = result.evidence;
  console.log(JSON.stringify({ runId, evidenceId, runStatus, observationResult, reasonCode, sha256: result.sha256 }));
  if (runStatus === 'system_error') process.exitCode = 2;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
