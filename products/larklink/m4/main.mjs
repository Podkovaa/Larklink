import { readFile } from 'node:fs/promises';
import { listFeeds } from './catalog.mjs';
import { checkBatch } from './check.mjs';

const usage = `Larklink Feed Policy Check
  node main.mjs list
  node main.mjs health <config.json>
  node main.mjs integration <config.json>
  node main.mjs --help`;
const output = data => console.log(JSON.stringify(data, null, 2));

try {
  const [command, path, ...extra] = process.argv.slice(2);
  if (extra.length) throw new Error(usage);
  if ((!command || command === '--help') && !path) console.log(usage);
  else if (command === 'list' && !path) output({ schemaVersion: 1, feeds: listFeeds() });
  else if (['health', 'integration'].includes(command) && path) {
    let input;
    try {
      const bytes = await readFile(path);
      if (bytes.length > 65_536) throw new Error();
      input = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    } catch {
      throw new Error('Expected a readable UTF-8 JSON config up to 64 KiB');
    }
    const result = await checkBatch(command, input);
    output(result);
    process.exitCode = result.summary.invalid ? 2 : result.summary.usable === result.summary.total ? 0 : 1;
  } else {
    throw new Error(usage);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
