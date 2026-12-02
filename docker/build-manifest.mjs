import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const revision = process.argv[2];
if (!/^[a-f0-9]{40}$/.test(revision ?? '')) {
  throw new Error('Set LARKLINK_REVISION to the full commit SHA from git rev-parse HEAD');
}

const archive = await readFile('/opt/larklink-source.zip');
const manifest = {
  buildId: `LARKLINK-DOCKER-${revision.slice(0, 12)}`,
  repository: 'https://github.com/Podkovaa/Larklink',
  commit: revision,
  sourcePath: 'products/larklink/m1/main.mjs',
  archiveCommand: 'tar --format zip -cf /opt/larklink-source.zip package.json plugins products',
  packageSha256: createHash('sha256').update(archive).digest('hex'),
  node: process.version,
  platform: process.platform,
  environment: 'Docker Compose / Debian Bookworm',
  command: 'larklink api /data/technical.sqlite serve /opt/larklink-build.json',
};
await writeFile('/opt/larklink-build.json', `${JSON.stringify(manifest, null, 2)}\n`);
