import { cp, copyFile, mkdir, readFile, writeFile, realpath, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { root, packageNames } from './build-package.mjs';

const gate = process.argv.includes('--gate');
const manager = process.argv.includes('--pnpm') ? 'pnpm' : 'npm';
const names = gate ? packageNames.slice(0, 3) : packageNames;
const target = resolve(root, '..', '.euler-ui-validation', `${gate ? 'gate' : 'release'}-${manager}`);
const archiveDir = resolve(root, '..', '.euler-ui-validation/tarballs');
const candidates = {};
await mkdir(archiveDir, { recursive: true });
await mkdir(target, { recursive: true });
await cp(join(root, 'tests/fixtures/consumer'), target, { recursive: true });
const manifest = JSON.parse(await readFile(join(target, 'package.json'), 'utf8'));
if (!gate) {
  Object.assign(manifest.dependencies, { antd: '6.6.1', 'react-router': '8.3.0' });
  Object.assign(manifest.devDependencies, {
    typescript: '5.9.3', '@types/react': '19.2.17', '@types/react-dom': '19.2.3',
    webpack: '^5.0.0', 'webpack-cli': '^6.0.0', 'babel-loader': '^9.0.0',
    '@babel/core': '^7.0.0', '@babel/preset-react': '^7.0.0',
    'css-loader': '^7.0.0', 'mini-css-extract-plugin': '^2.0.0', 'html-webpack-plugin': '^5.0.0',
  });
  manifest.scripts['build:webpack'] = 'webpack --mode production';
  // antd 6.6.1 has upstream strict type errors in image/picker declarations; UI packages still typecheck with skipLibCheck=false.
  manifest.scripts.typecheck = 'tsc --noEmit && tsc --noEmit -p tsconfig.console.json';
  await cp(join(root, 'tests/fixtures/gallery.jsx'), join(target, 'gallery.jsx'));
  const main = await readFile(join(target, 'main.jsx'), 'utf8');
  await writeFile(join(target, 'main.jsx'), main.replace(
    "createRoot(document.getElementById('root')).render(<App />);",
    "const Gallery = React.lazy(() => import('./gallery.jsx'));\ncreateRoot(document.getElementById('root')).render(<><App /><React.Suspense fallback={<p>Loading components…</p>}><Gallery /></React.Suspense></>);",
  ));
}
for (const pkg of names) {
  const dir = gate ? join(root, '.tmp/gate', pkg) : join(root, 'packages', pkg);
  const info = JSON.parse(await readFile(join(dir, 'package.json'), 'utf8'));
  const result = spawnSync('pnpm', ['--dir', dir, 'pack'], { stdio: 'inherit' });
  if (result.status !== 0) process.exit(result.status ?? 1);
  const tarballPrefix = info.name.replace(/^@/, '').replace('/', '-');
  const packed = join(dir, `${tarballPrefix}-${info.version}.tgz`);
  const sha256 = createHash('sha256').update(await readFile(packed)).digest('hex');
  const archive = join(archiveDir, `${tarballPrefix}-${info.version}-${sha256.slice(0, 12)}.tgz`);
  await copyFile(packed, archive);
  await rm(packed, { force: true });
  manifest.dependencies[info.name] = `file:${archive}`;
  candidates[info.name] = { version: info.version, archive, sha256 };
}
// pnpm does not substitute nested semver ranges with root `file:` dependencies; point overrides to the same candidate tarballs.
if (manager === 'pnpm') manifest.pnpm = { overrides: Object.fromEntries(Object.keys(candidates).map((name) => [name, manifest.dependencies[name]])) };
await writeFile(join(target, 'package.json'), JSON.stringify(manifest, null, 2) + '\n');
await mkdir(join(root, '.tmp'), { recursive: true });
await writeFile(join(root, '.tmp', gate ? 'gate-candidates.json' : 'candidates.json'), JSON.stringify(candidates, null, 2) + '\n');
// Install only local candidate tarballs; public dependencies resolve from the standard registry without copying user credentials.
const install = spawnSync(
  manager,
  manager === 'npm'
    ? ['install', '--prefer-offline', '--no-audit', '--no-fund']
    : ['install', '--prefer-offline', '--no-frozen-lockfile', '--config.confirmModulesPurge=false'],
  { cwd: target, stdio: ['ignore', 'inherit', 'inherit'], env: { ...process.env, CI: 'true' } },
);
if (install.status !== 0) process.exit(install.status ?? 1);
for (const pkgName of Object.keys(candidates)) {
  const installed = await realpath(join(target, 'node_modules', ...pkgName.split('/')));
  if (!installed.startsWith(target + '/')) throw new Error(`Installed package linked back to repo source: ${installed}`);
  const info = JSON.parse(await readFile(join(installed, 'package.json'), 'utf8'));
  console.log(`Installed packed artifact: ${info.name}@${info.version}`);
}
console.log(`Validation directory: ${target}`);
