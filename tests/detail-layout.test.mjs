import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';

register(
  `data:text/javascript,${encodeURIComponent(
    'export async function load(url, context, nextLoad) { if (url.endsWith(".css")) return { format: "module", source: "", shortCircuit: true }; return nextLoad(url, context); }',
  )}`,
);

const {
  computeDetailHeaderLayout,
  DETAIL_ACTION_GAP,
  DETAIL_HEADER_GAP,
  DETAIL_MORE_BUTTON_SIZE,
} = await import('../packages/console-kit/dist/components.js');

const threeActions = [
  { key: 'sync', width: 120, primary: true },
  { key: 'settings', width: 130 },
  { key: 'delete', width: 72, danger: true },
];

test('wide container uses 50% title floor and keeps all fitting actions inline', () => {
  const result = computeDetailHeaderLayout({
    containerWidth: 1000,
    titleNaturalWidth: 600,
    actions: threeActions,
  });
  assert.equal(result.tier, 'wide');
  assert.equal(result.titleFloor, 500);
  assert.equal(result.titleReserved, 500);
  assert.equal(result.actionBudget, 1000 - DETAIL_HEADER_GAP - 500);
  assert.deepEqual(result.visibleKeys, ['sync', 'settings', 'delete']);
  assert.deepEqual(result.overflowKeys, []);
});

test('wide container overflows excess actions while preserving 50% title floor', () => {
  const manyActions = [
    { key: 'primary', width: 140, primary: true },
    { key: 'a', width: 140 },
    { key: 'b', width: 140 },
    { key: 'c', width: 140 },
    { key: 'danger', width: 90, danger: true },
  ];
  const result = computeDetailHeaderLayout({
    containerWidth: 800,
    titleNaturalWidth: 500,
    actions: manyActions,
  });
  assert.equal(result.tier, 'wide');
  assert.equal(result.titleFloor, 400);
  assert.equal(result.actionBudget, 800 - DETAIL_HEADER_GAP - 400);
  // inlineBudget = 388 - 32 - 8 = 348 -> fits primary (140) + gap (8) + a (140) = 288
  assert.deepEqual(result.visibleKeys, ['primary', 'a']);
  assert.deepEqual(result.overflowKeys, ['b', 'c', 'danger']);
});

test('medium container reserves majority width (~62%) for long titles', () => {
  const result = computeDetailHeaderLayout({
    containerWidth: 600,
    titleNaturalWidth: 450,
    actions: threeActions,
  });
  assert.equal(result.tier, 'medium');
  assert.equal(result.titleFloor, 372);
  // actionBudget = 600 - 12 - 372 = 216; inlineBudget = 216 - 32 - 8 = 176 -> fits sync (120) only
  assert.deepEqual(result.visibleKeys, ['sync']);
  assert.deepEqual(result.overflowKeys, ['settings', 'delete']);
});

test('medium container reclaims leftover width when title is short', () => {
  const result = computeDetailHeaderLayout({
    containerWidth: 600,
    titleNaturalWidth: 110,
    actions: threeActions,
  });
  assert.equal(result.tier, 'medium');
  assert.equal(result.titleReserved, 110);
  // actionBudget = 600 - 12 - 110 = 478 -> all 3 actions (338px) fit without overflow
  assert.deepEqual(result.visibleKeys, ['sync', 'settings', 'delete']);
  assert.deepEqual(result.overflowKeys, []);
});

test('narrow container collapses all actions into ... when title is long', () => {
  const result = computeDetailHeaderLayout({
    containerWidth: 343,
    titleNaturalWidth: 320,
    actions: threeActions,
  });
  assert.equal(result.tier, 'narrow');
  assert.equal(result.titleFloor, 343 - DETAIL_HEADER_GAP - DETAIL_MORE_BUTTON_SIZE);
  assert.deepEqual(result.visibleKeys, []);
  assert.deepEqual(result.overflowKeys, ['sync', 'settings', 'delete']);
});

test('narrow container intelligently surfaces the primary button when title is short', () => {
  const result = computeDetailHeaderLayout({
    containerWidth: 343,
    titleNaturalWidth: 100,
    actions: threeActions,
  });
  assert.equal(result.tier, 'narrow');
  assert.equal(result.titleReserved, 100);
  // actionBudget = 343 - 12 - 100 = 231; total = 338 > 231; inlineBudget = 191 -> fits primary (120)
  assert.deepEqual(result.visibleKeys, ['sync']);
  assert.deepEqual(result.overflowKeys, ['settings', 'delete']);
});

test('narrow container caps inline buttons at 1 on overflow even if two short buttons fit', () => {
  const shortActions = [
    { key: 'primary', width: 70, primary: true },
    { key: 'edit', width: 64 },
    { key: 'export', width: 120 },
    { key: 'delete', width: 64, danger: true },
  ];
  const result = computeDetailHeaderLayout({
    containerWidth: 343,
    titleNaturalWidth: 60,
    actions: shortActions,
  });
  assert.equal(result.tier, 'narrow');
  assert.deepEqual(result.visibleKeys, ['primary']);
  assert.deepEqual(result.overflowKeys, ['edit', 'export', 'delete']);
});

test('narrow container shows all buttons without ... when every button fits cleanly', () => {
  const result = computeDetailHeaderLayout({
    containerWidth: 343,
    titleNaturalWidth: 90,
    actions: [{ key: 'sync', width: 120, primary: true }],
  });
  assert.equal(result.tier, 'narrow');
  assert.deepEqual(result.visibleKeys, ['sync']);
  assert.deepEqual(result.overflowKeys, []);
});

test('primary action outranks earlier secondary actions, and danger actions collapse first', () => {
  const actions = [
    { key: 'danger-first', width: 72, danger: true },
    { key: 'secondary', width: 100 },
    { key: 'primary-last', width: 110, primary: true },
  ];
  // Narrow container with room for 1 action + ... (inlineBudget = 160)
  const narrow = computeDetailHeaderLayout({
    containerWidth: 360,
    titleNaturalWidth: 148,
    actions,
  });
  assert.deepEqual(narrow.visibleKeys, ['primary-last']);
  assert.deepEqual(narrow.overflowKeys, ['danger-first', 'secondary']);

  // Medium container with room for 2 actions + ... (inlineBudget = 230)
  // primary-last (110) + gap (8) + secondary (100) = 218 <= 230; danger-first stays in overflow.
  // Visible order preserves original declaration order: secondary then primary-last.
  const medium = computeDetailHeaderLayout({
    containerWidth: 600,
    titleNaturalWidth: 318,
    actions,
  });
  assert.equal(medium.actionBudget, 600 - DETAIL_HEADER_GAP - 318);
  assert.equal(
    medium.actionBudget - DETAIL_MORE_BUTTON_SIZE - DETAIL_ACTION_GAP,
    230,
  );
  assert.deepEqual(medium.visibleKeys, ['secondary', 'primary-last']);
  assert.deepEqual(medium.overflowKeys, ['danger-first']);
});

test('strict priority prefix never skips primary to expose a narrower secondary button', () => {
  const actions = [
    { key: 'primary-wide', width: 150, primary: true },
    { key: 'tiny-secondary', width: 60 },
  ];
  const result = computeDetailHeaderLayout({
    containerWidth: 343,
    titleNaturalWidth: 160,
    actions,
  });
  // actionBudget = 343 - 12 - 160 = 171; total = 218 > 171; inlineBudget = 131 < 150
  // Even though tiny-secondary (60) would fit in 131, primary-wide must not be skipped.
  assert.deepEqual(result.visibleKeys, []);
  assert.deepEqual(result.overflowKeys, ['primary-wide', 'tiny-secondary']);
});

test('primary + danger action keeps top priority over non-primary safe actions', () => {
  const actions = [
    { key: 'logs', width: 96 },
    { key: 'terminate', width: 112, primary: true, danger: true },
    { key: 'export', width: 100 },
  ];
  const result = computeDetailHeaderLayout({
    containerWidth: 343,
    titleNaturalWidth: 100,
    actions,
  });
  // actionBudget = 231; total = 324 > 231; inlineBudget = 191 -> terminate (primary + danger) wins
  assert.deepEqual(result.visibleKeys, ['terminate']);
  assert.deepEqual(result.overflowKeys, ['logs', 'export']);
});

test('multiple danger actions collapse after safe actions in priority order', () => {
  const actions = [
    { key: 'rotate', width: 100 },
    { key: 'revoke', width: 80, danger: true },
    { key: 'delete', width: 80, danger: true },
  ];
  const result = computeDetailHeaderLayout({
    containerWidth: 343,
    titleNaturalWidth: 120,
    actions,
  });
  // actionBudget = 211; total = 276 > 211; inlineBudget = 171 -> rotate (safe) stays inline, both danger actions overflow
  assert.deepEqual(result.visibleKeys, ['rotate']);
  assert.deepEqual(result.overflowKeys, ['revoke', 'delete']);
});

test('ultra-long primary button collapses cleanly into ... when it exceeds remaining width', () => {
  const actions = [
    { key: 'long-primary', width: 340, primary: true },
    { key: 'long-secondary', width: 220 },
    { key: 'delete', width: 72, danger: true },
  ];
  // On 343px narrow with short title (90px): actionBudget = 241, inlineBudget = 201 < 340 -> all collapse
  const narrow = computeDetailHeaderLayout({
    containerWidth: 343,
    titleNaturalWidth: 90,
    actions,
  });
  assert.deepEqual(narrow.visibleKeys, []);
  assert.deepEqual(narrow.overflowKeys, ['long-primary', 'long-secondary', 'delete']);

  // On 560px medium with short title (90px): actionBudget = 458, inlineBudget = 418 >= 340 -> long-primary fits inline
  const medium = computeDetailHeaderLayout({
    containerWidth: 560,
    titleNaturalWidth: 90,
    actions,
  });
  assert.deepEqual(medium.visibleKeys, ['long-primary']);
  assert.deepEqual(medium.overflowKeys, ['long-secondary', 'delete']);
});
