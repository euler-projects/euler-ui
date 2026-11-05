import { readFile, writeFile, stat } from 'node:fs/promises';
import { relative, resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { root } from './build-package.mjs';

// Install immutable candidate tarballs for pre-release consumer verification; switch to registry versions after publishing.
const app = resolve(process.argv[2] ?? '');
if (!process.argv[2]) throw new Error('Consumer directory is required');
const candidates = JSON.parse(await readFile(join(root, '.tmp/candidates.json'), 'utf8'));
const packagePath = join(app, 'package.json');
const manifest = JSON.parse(await readFile(packagePath, 'utf8'));
const installed = [];
const pnpm = await stat(join(app, 'pnpm-lock.yaml')).then(() => true, () => false);
for (const [name, candidate] of Object.entries(candidates)) {
  if (!manifest.dependencies?.[name]) continue;
  const digest = createHash('sha256').update(await readFile(candidate.archive)).digest('hex');
  if (digest !== candidate.sha256) throw new Error(`Candidate tarball checksum mismatch: ${name}`);
  manifest.dependencies[name] = `file:${relative(app, candidate.archive).replaceAll('\\', '/')}`;
  installed.push([name, candidate.version]);
}
if (!installed.length) throw new Error('No @euler dependencies found in target project');
if (pnpm) {
  manifest.pnpm ??= {};
  manifest.pnpm.overrides = { ...manifest.pnpm.overrides, ...Object.fromEntries(installed.map(([name]) => [name, manifest.dependencies[name]])) };
}
await writeFile(packagePath, JSON.stringify(manifest, null, 2) + '\n');
const result = spawnSync(
  pnpm ? 'pnpm' : 'npm',
  pnpm
    ? ['install', '--prefer-offline', '--no-frozen-lockfile', '--config.confirmModulesPurge=false']
    : ['install', '--prefer-offline', '--no-audit', '--no-fund'],
  { cwd: app, stdio: ['ignore', 'inherit', 'inherit'], env: { ...process.env, CI: 'true' } },
);
if (result.status !== 0) process.exit(result.status ?? 1);
for (const [name, version] of installed) {
  const info = JSON.parse(await readFile(join(app, 'node_modules', name, 'package.json'), 'utf8'));
  if (info.version !== version) throw new Error(`Installed version for ${name} does not match candidate manifest`);
  console.log(`${name}@${version}: local candidate tarball installed`);
}
