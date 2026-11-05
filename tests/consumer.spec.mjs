import { test, expect } from '@playwright/test';

const url = process.env.EULER_TEST_URL ?? (process.env.EULER_CONSUMER_DIR ? 'http://127.0.0.1:5183' : 'http://127.0.0.1:5182');
const css = (locator, property) => locator.evaluate((node, property) => getComputedStyle(node)[property], property);

test('installed packages: automatic styles, theming, portals, desktop, and mobile', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(`${message.location().url}: ${message.text()}`); });
  page.on('response', (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  await page.goto(url);
  await expect(page.locator('#nova-default')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  expect(await css(page.locator('#nova-default'), 'height')).toBe('32px');
  expect(await css(page.locator('#nova-outline'), 'borderTopWidth')).toBe('1px');
  expect(await css(page.locator('#luma-default'), 'height')).toBe('36px');
  expect(await css(page.locator('#luma-default'), 'fontFamily')).toContain('Inter Variable');
  expect(await page.locator('#luma-default').evaluate((node) => node.className.split(/\s+/).filter((c) => c === 'euler-luma').length)).toBe(1);
  expect(parseFloat(await css(page.locator('#luma-default'), 'borderRadius'))).toBeGreaterThan(parseFloat(await css(page.locator('#nova-default'), 'borderRadius')));
  expect(await css(page.locator('#custom-button'), 'backgroundColor')).toBe('rgb(30, 80, 150)');
  expect(await css(page.locator('#preloaded-utility-button'), 'backgroundColor')).toBe('rgb(20, 120, 90)');
  expect(await css(page.locator('#important-layered-wins'), 'height')).toBe('26px');
  // CSS Cascade Level 5: `!important` layer precedence is inverted, so earlier-layer `!important` beats unlayered `!important`.
  expect(await css(page.locator('#important-reverse-layer'), 'height')).toBe('26px');
  expect(await css(page.locator('#leading-child'), 'lineHeight')).toBe('16px');
  expect(await css(page.locator('#native-heading'), 'fontSize')).toBe('32px');
  expect(parseFloat(await css(page.locator('#native-heading'), 'marginTop'))).toBeGreaterThan(0);
  expect(await css(page.locator('#native-button'), 'borderTopStyle')).toBe('outset');
  await page.screenshot({ path: test.info().outputPath('desktop.png'), fullPage: true });

  await page.locator('#open-sheet').click();
  const sheet = page.locator('[data-slot="sheet-content"]');
  await expect(sheet).toBeVisible();
  expect(await css(sheet, 'position')).toBe('fixed');
  expect(await css(sheet, 'width')).toBe('384px');
  expect(await sheet.evaluate((node) => !document.getElementById('root').contains(node))).toBe(true);
  expect(await css(page.locator('#portal-button'), 'height')).toBe('32px');
  await page.screenshot({ path: test.info().outputPath('sheet.png'), fullPage: true });
  await page.keyboard.press('Escape');
  await expect(sheet).not.toBeVisible();
  await expect(page.locator('#open-sheet')).toBeFocused();

  await page.locator('#tooltip-trigger').hover();
  const tooltip = page.locator('[data-slot="tooltip-content"]');
  await expect(tooltip).toBeVisible();
  expect(await css(tooltip, 'backgroundColor')).not.toBe('rgba(0, 0, 0, 0)');
  await page.mouse.move(0, 0);

  const before = await css(page.locator('#nova-default'), 'backgroundColor');
  await page.locator('#theme-toggle').click();
  await expect.poll(() => css(page.locator('#nova-default'), 'backgroundColor')).not.toBe(before);
  await page.screenshot({ path: test.info().outputPath('dark.png'), fullPage: true });
  await page.locator('#theme-toggle').click();

  await page.locator('#content-toggle').click();
  await expect.poll(() => css(page.locator('[data-slot="sidebar-container"]'), 'width')).toBe('48px');
  await page.locator('#content-toggle').click();
  await expect.poll(() => css(page.locator('[data-slot="sidebar-container"]'), 'width')).toBe('256px');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#content-toggle').click();
  const mobile = page.locator('[data-slot="sidebar"][data-mobile="true"]');
  await expect(mobile).toBeVisible();
  expect(await css(mobile, 'width')).toBe('288px');
  await page.screenshot({ path: test.info().outputPath('mobile.png'), fullPage: true });
  await page.keyboard.press('Escape');
  await expect(mobile).not.toBeVisible();
  expect(errors).toEqual([]);
});

test('full component suite: lazy loading, forms, menus, OTP, and antd coexistence', async ({ page }) => {
  test.skip(!process.env.EULER_FULL, 'Gate fixture validates only the minimal component subset');
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(url);
  await expect(page.locator('#full-gallery')).toBeVisible();
  const heights = { xs: 24, sm: 28, default: 32, lg: 36, 'icon-xs': 24, 'icon-sm': 28, icon: 32, 'icon-lg': 36 };
  for (const [size, height] of Object.entries(heights)) expect(await css(page.locator(`[data-test-size="${size}"]`), 'height')).toBe(`${height}px`);
  await page.locator('#gallery-input').fill('Test User');
  await expect(page.locator('#gallery-input')).toHaveValue('Test User');
  expect(await css(page.locator('#gallery-input'), 'fontFamily')).not.toContain('Inter Variable');
  expect(await css(page.locator('#luma-nested-input'), 'fontFamily')).toContain('Inter Variable');
  expect(await css(page.locator('#lazy-override-button'), 'backgroundColor')).toBe('rgb(20, 120, 90)');
  await page.locator('#gallery-otp').fill('123456');
  await expect(page.locator('[data-slot="input-otp-slot"]').first()).toHaveText('1');
  expect(await css(page.locator('[data-slot="input-otp-slot"]').first(), 'width')).toBe('41px');
  await page.locator('#gallery-select').click();
  await page.getByRole('option', { name: 'Option B' }).click();
  await expect(page.locator('#gallery-select')).toContainText('Option B');
  await page.locator('#gallery-menu').click();
  await page.getByRole('menuitem', { name: 'Run Action' }).click();
  await expect(page.locator('#gallery-action')).toHaveText('Selected');
  await page.locator('#gallery-collapse').click();
  await expect(page.getByText('Expanded body content')).toBeVisible();
  await page.locator('#gallery-dialog').click();
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await page.getByRole('button', { name: 'Cancel Action' }).click();
  await expect(page.getByRole('alertdialog')).not.toBeVisible();
  await expect(page.getByRole('cell', { name: 'Alpha' })).toBeVisible();
  await page.screenshot({ path: test.info().outputPath('gallery.png'), fullPage: true });
  expect(errors).toEqual([]);
});
