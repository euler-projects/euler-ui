import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

const defaultChannel = process.env.EULER_BROWSER_CHANNEL
  ?? (existsSync('/Applications/Google Chrome.app') ? 'chrome' : undefined);

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.mjs',
  outputDir: `.tmp/browser-results/${process.env.EULER_TEST_LABEL ?? 'local'}`,
  workers: 1,
  timeout: 45000,
  webServer: process.env.EULER_CONSUMER_DIR ? {
    command: `npm --prefix ${JSON.stringify(process.env.EULER_CONSUMER_DIR)} run ${process.env.EULER_PREVIEW_DIR ? `preview -- --outDir ${process.env.EULER_PREVIEW_DIR}` : 'dev -- --force'} --host 127.0.0.1 --port 5183 --strictPort`,
    url: 'http://127.0.0.1:5183',
    reuseExistingServer: false,
  } : undefined,
  use: {
    browserName: 'chromium',
    ...(defaultChannel ? { channel: defaultChannel } : {}),
    viewport: { width: 1280, height: 900 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});
