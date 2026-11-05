import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { root } from './build-package.mjs';

const report = { startedAt: new Date().toISOString(), status: 'running', checks: [] };
function run(label, command, args, cwd = root, env = {}) {
  console.log(`\n${label}`);
  const result = spawnSync(command, args, { cwd, stdio: 'inherit', env: { ...process.env, ...env } });
  report.checks.push({ label, passed: result.status === 0 });
  if (result.status !== 0) throw new Error(`${label} failed with exit code ${result.status}`);
}
try {
  run('Library build, typecheck, unit tests, and smoke build', 'pnpm', ['verify']);
  for (const manager of ['npm', 'pnpm']) {
    run(`${manager} install packed tarballs`, process.execPath, ['scripts/prepare-consumer.mjs', ...(manager === 'pnpm' ? ['--pnpm'] : [])]);
    const app = resolve(root, '..', '.euler-ui-validation', `release-${manager}`);
    run(`${manager} single-component dependency and style tree-shaking`, process.execPath, ['scripts/check-consumer-bundle.mjs', app]);
    run(`${manager} consumer TypeScript contract`, manager, ['run', 'typecheck'], app);
    run(`${manager} Vite production build`, manager, ['run', 'build'], app);
    const env = { EULER_CONSUMER_DIR: app, EULER_FULL: '1' };
    run(`${manager} Vite dev cold-start browser`, 'pnpm', ['exec', 'playwright', 'test', 'tests/consumer.spec.mjs'], root, { ...env, EULER_PREVIEW_DIR: '', EULER_TEST_LABEL: `${manager}-dev` });
    run(`${manager} Vite production browser`, 'pnpm', ['exec', 'playwright', 'test', 'tests/consumer.spec.mjs'], root, { ...env, EULER_PREVIEW_DIR: 'dist', EULER_TEST_LABEL: `${manager}-production` });
    if (manager === 'npm') {
      run('webpack production build', 'npm', ['run', 'build:webpack'], app);
      run('webpack production browser', 'pnpm', ['exec', 'playwright', 'test', 'tests/consumer.spec.mjs'], root, { ...env, EULER_PREVIEW_DIR: 'webpack-dist', EULER_TEST_LABEL: 'webpack-production' });
    }
  }
  const consumerApps = [
    { dir: join(root, 'examples/smoke'), name: 'smoke', route: '/demo', port: '5186' },
    { dir: resolve(root, '../purchases-service/console-admin'), name: 'purchases', route: '/', port: '5187' },
    { dir: resolve(root, '../euler-service-auth/pages/admin'), name: 'auth-admin', route: '/admin/console', port: '5188' },
    { dir: resolve(root, '../euler-service-auth/pages/entrance'), name: 'auth-entrance', route: '/login', port: '5189' },
  ];
  for (const item of consumerApps) {
    if (existsSync(item.dir)) {
      run(`Consumer ${item.name} candidate build and cold-start page (${item.route})`, process.execPath, ['scripts/stage-consumer.mjs', item.dir, item.name, item.route, item.port]);
    }
  }
  report.candidates = JSON.parse(await readFile(join(root, '.tmp/candidates.json'), 'utf8'));
  report.status = 'passed';
} catch (error) {
  report.status = 'failed';
  report.error = error.message;
  process.exitCode = 1;
} finally {
  report.finishedAt = new Date().toISOString();
  await mkdir(join(root, '.tmp'), { recursive: true });
  await writeFile(join(root, '.tmp/release-report.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(`Release gate: ${report.status}; report: ${join(root, '.tmp/release-report.json')}`);
}
