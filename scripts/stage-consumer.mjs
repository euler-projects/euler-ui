import { cp, mkdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { chromium } from '@playwright/test';
import { root } from './build-package.mjs';

// Stage consumer sources into an isolated validation directory without mutating the consumer repo's dependency manifest.
const source = resolve(process.argv[2] ?? '');
const name = process.argv[3];
const route = process.argv[4] ?? '/';
const port = Number(process.argv[5] ?? 5189);
if (!process.argv[2] || !name || !/^[a-z-]+$/.test(name)) {
  throw new Error('Usage: stage-consumer.mjs <consumer-dir> <validation-name> [route] [port]');
}
const target = resolve(root, '..', '.euler-ui-validation/apps', name);
await mkdir(target, { recursive: true });
for (const file of ['src', 'public', 'package.json', 'index.html', 'vite.config.ts', 'tsconfig.json', 'tsconfig.node.json', 'pnpm-lock.yaml', 'package-lock.json']) {
  const path = join(source, file);
  if (await stat(path).then(() => true, () => false)) await cp(path, join(target, file), { recursive: true });
}
const result = spawnSync(process.execPath, [join(root, 'scripts/install-candidates.mjs'), target], { stdio: 'inherit' });
if (result.status !== 0) process.exit(result.status ?? 1);
const build = spawnSync('npm', ['run', 'build'], { cwd: target, stdio: 'inherit' });
if (build.status !== 0) process.exit(build.status ?? 1);
console.log(`Staged consumer production build passed: ${target}`);

async function waitForServer(url, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.status < 500) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timed out waiting for dev server: ${url}`);
}

const server = spawn(
  'npm',
  ['run', 'dev', '--', '--force', '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
  { cwd: target, stdio: ['ignore', 'pipe', 'pipe'] },
);

const frontendErrors = [];
const backendNotices = [];
try {
  const baseUrl = `http://127.0.0.1:${port}`;
  await waitForServer(`${baseUrl}${route}`);
  const channel = process.env.EULER_BROWSER_CHANNEL
    ?? (existsSync('/Applications/Google Chrome.app') ? 'chrome' : undefined);
  const browser = await chromium.launch(channel ? { channel } : {});
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    page.on('pageerror', (err) => frontendErrors.push(`pageerror: ${err.message}`));
    page.on('response', (res) => {
      if (res.status() < 400) return;
      const u = res.url();
      const isFrontendModule = /\.(?:m?js|tsx?|css|woff2?|svg)(?:\?|$)/.test(u) || u.includes('/@fs/') || u.includes('/@vite/') || u.includes('/node_modules/');
      if (isFrontendModule) frontendErrors.push(`${res.status()} ${u}`);
      else backendNotices.push(`${res.status()} ${u}`);
    });
    await page.goto(`${baseUrl}${route}`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => (document.getElementById('root')?.innerHTML.trim().length ?? 0) > 0, { timeout: 15000 });
    await page.evaluate(() => document.fonts.ready);
    const eulerButton = page.locator('[data-slot="button"], [data-slot="sidebar-trigger"]').first();
    await eulerButton.waitFor({ state: 'visible', timeout: 10000 });
    const height = await eulerButton.evaluate((el) => parseFloat(getComputedStyle(el).height));
    if (!(height >= 24)) throw new Error(`Unexpected first-screen button height for ${name}: ${height}`);
    if (frontendErrors.length > 0) {
      throw new Error(`Frontend module load/runtime errors in ${name}: ${frontendErrors.join('; ')}`);
    }
    console.log(`Staged consumer cold-start verification passed: ${name} (${route}), buttonHeight=${height}px, frontendErrors=0, offlineBackendNotices=${backendNotices.length}`);
  } finally {
    await browser.close();
  }
} finally {
  server.kill('SIGTERM');
}
