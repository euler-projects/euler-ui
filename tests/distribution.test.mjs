import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build as viteBuild } from 'vite';
import { root, packageNames, entriesFor } from '../scripts/build-package.mjs';
import { isolateCss } from '../scripts/isolate-css.mjs';
import { cn } from '../packages/ui-core/dist/utils.js';

test('class merging isolates library prefix, preserves consumer classes, and deduplicates Luma marker', async () => {
  assert.equal(cn('euler:px-2', 'euler:px-4', 'px-1 px-6', 'business'), 'euler:px-4 px-6 business');
  assert.equal(cn('euler:hover:bg-primary', 'euler:hover:bg-accent'), 'euler:hover:bg-accent');
  const lumaChunksDir = join(root, 'packages/ui-luma/dist/chunks');
  const lumaUtilsChunk = (await readdir(lumaChunksDir)).find((name) => name.startsWith('utils-') && name.endsWith('.js'));
  assert.ok(lumaUtilsChunk, 'should emit a ui-luma utils chunk');
  const lumaUtilsMod = await import(pathToFileURL(join(lumaChunksDir, lumaUtilsChunk)).href);
  const lumaCn = Object.values(lumaUtilsMod).find((fn) => typeof fn === 'function');
  const lumaClass = lumaCn(lumaCn('euler:px-2', 'euler-luma'), 'euler:px-4 custom-btn');
  assert.equal(lumaClass, 'euler-luma euler:px-4 custom-btn');
});

test('CSS private property and animation isolation preserves public tokens and Base UI variables', () => {
  const result = isolateCss('@property --tw-shadow { syntax: "*"; inherits: false; } @keyframes enter { to { opacity: 1 } } .sample { --tw-shadow: 0; box-shadow: var(--tw-shadow); color: var(--primary); width: var(--anchor-width); animation: enter 1s; }');
  assert.match(result, /--euler-tw-shadow/);
  assert.match(result, /animation: euler-enter 1s/);
  assert.match(result, /var\(--primary\)/);
  assert.match(result, /var\(--anchor-width\)/);
  assert.doesNotMatch(result, /(?<!euler-)--tw-shadow/);
});

test('shadcn CLI dry-run: install target and source aliases point to src and inject euler: prefix', async () => {
  const tmpDir = join(root, '.tmp/shadcn-dry-run');
  await mkdir(tmpDir, { recursive: true });
  const preload = join(tmpDir, 'mock-fetch.mjs');
  const itemPath = join(tmpDir, 'dry-run-probe.json');
  await writeFile(preload, `
    const origFetch = globalThis.fetch;
    globalThis.fetch = async (url, init) => {
      if (String(url).includes('/colors/')) {
        return new Response(JSON.stringify({
          inlineColors: { light: {}, dark: {} },
          cssVars: { light: {}, dark: {} },
          inlineColorsTemplate: '',
          cssVarsTemplate: '',
        }), { status: 200, headers: { 'content-type': 'application/json' } });
      }
      return origFetch(url, init);
    };
  `);
  await writeFile(itemPath, JSON.stringify({
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name: 'dry-run-probe',
    type: 'registry:ui',
    files: [{
      path: 'registry/base-nova/ui/dry-run-probe.tsx',
      type: 'registry:ui',
      content: 'import { cn } from "@/lib/utils"\nexport function Probe() { return <div className={cn("flex items-center gap-2")} /> }\n',
    }],
  }));
  const shadcnBin = join(root, 'node_modules/shadcn/dist/index.js');
  try {
    for (const pkg of ['ui-nova', 'ui-luma']) {
      const cwd = join(root, 'packages', pkg);
      const res = spawnSync(
        process.execPath,
        ['--import', preload, shadcnBin, 'add', itemPath, '--cwd', cwd, '--dry-run', '--view', '--yes'],
        { encoding: 'utf8' },
      );
      assert.equal(res.status, 0, `${pkg} shadcn dry-run failed: ${res.stderr || res.stdout}`);
      assert.match(res.stdout, /src\/ui\/dry-run-probe\.tsx/);
      assert.doesNotMatch(res.stdout, /\bdist\//);
      assert.match(res.stdout, /euler:flex euler:items-center euler:gap-2/);
    }
  } finally {
    await rm(tmpDir, { recursive: true, force: true });
  }
});

for (const pkg of packageNames) {
  test(`${pkg}: public exports resolve to compiled JS, .d.ts declarations, and CSS`, async () => {
    const dir = join(root, 'packages', pkg);
    const manifest = JSON.parse(await readFile(join(dir, 'package.json'), 'utf8'));
    assert.deepEqual(manifest.files, ['dist']);
    assert.equal(manifest.exports['./vite'], undefined);
    assert.ok(manifest.exports['.'], `${pkg} should expose a root "." barrel export`);
    assert.ok(manifest.sideEffects.includes('**/*.css'));
    if (pkg === 'ui-nova') {
      assert.equal(manifest.dependencies['@euler-ui/core'], 'workspace:~');
      assert.equal(manifest.peerDependenciesMeta?.i18next?.optional, true);
      assert.equal(manifest.peerDependenciesMeta?.['react-i18next']?.optional, true);
    } else if (pkg === 'ui-luma') {
      assert.equal(manifest.dependencies['@euler-ui/core'], 'workspace:~');
    } else if (pkg === 'console-kit') {
      assert.equal(manifest.dependencies['@euler-ui/core'], 'workspace:~');
      assert.equal(manifest.dependencies['@euler-ui/nova'], 'workspace:~');
    }
    for (const [key, value] of Object.entries(manifest.exports)) {
      for (const target of typeof value === 'string' ? [value] : Object.values(value)) {
        assert.ok(target.startsWith('./dist/'), `${key}: ${target}`);
        assert.ok((await stat(join(dir, target))).isFile());
        if (!target.endsWith('.d.ts')) assert.doesNotMatch(target, /\.tsx?$/);
      }
    }
    for (const name of Object.keys(await entriesFor(pkg))) {
      const js = await readFile(join(dir, 'dist', `${name}.js`), 'utf8');
      assert.doesNotMatch(js, /from\s+["'](?:@\/|[^"']*\/src\/)/);
      if (pkg !== 'ui-core' && name !== 'i18n') {
        assert.match(js, /import ["']\.\/styles\.css["']/);
        assert.match(js, /import ["']@euler-ui\/core\/theme\.css["']/);
        assert.match(js, /import ["']@euler-ui\/core\/base\.css["']/);
        if (pkg === 'console-kit') {
          assert.match(js, /import ["']@euler-ui\/nova\/styles\.css["']/);
        }
      } else if (pkg === 'ui-core') assert.doesNotMatch(js, /import ["'][^"']+\.css["']/);
    }
    if (pkg === 'ui-core') {
      const baseCss = await readFile(join(dir, 'dist/base.css'), 'utf8');
      assert.match(baseCss, /@layer properties, theme, base, components, utilities;/);
      assert.match(baseCss, /@layer components\.euler\.base/);
    }
    if (pkg !== 'ui-core') {
      const chunksDir = join(dir, 'dist/chunks');
      if (await stat(chunksDir).then((s) => s.isDirectory(), () => false)) {
        for (const chunkFile of (await readdir(chunksDir)).filter((f) => f.endsWith('.js'))) {
          if (chunkFile.startsWith('i18n-') || chunkFile.startsWith('utils-')) continue;
          const chunkJs = await readFile(join(chunksDir, chunkFile), 'utf8');
          assert.match(chunkJs, /import ["']\.\.\/styles\.css["']/, `${pkg}/dist/chunks/${chunkFile} must import ../styles.css so facade-skipping bundlers never drop package CSS`);
        }
      }
      await assert.rejects(stat(join(dir, 'dist/__styles.js')));
      await assert.rejects(stat(join(dir, 'dist/types/styles')));
      const css = await readFile(join(dir, 'dist/styles.css'), 'utf8');
      assert.ok(css.startsWith('@layer properties, theme, base, components, utilities;\n'), `${pkg}/styles.css must declare properties layer first`);
      assert.equal((css.match(/@layer\s+[^;{]+;/g) ?? []).length, 2, `${pkg}/styles.css should not duplicate layer-order declarations`);
      assert.doesNotMatch(css, /@(theme|apply|source|utility|tailwind|custom-variant)\b/);
      assert.equal(css.match(/--tw-[\w-]+/), null, 'should not leave unisolated --tw-* variables');
      assert.doesNotMatch(css, /@keyframes\s+(?!euler-)/);
      assert.doesNotMatch(css, /\.shimmer\s*\{/);
      assert.doesNotMatch(css, /tab-size:\s*4/, `${pkg}/styles.css should reuse @euler-ui/core/base.css instead of duplicating base reset`);
      assert.match(css, /components\.euler/);
      if (pkg === 'ui-luma') {
        assert.doesNotMatch(css, /data:font\/woff2;base64,/);
        assert.match(css, /url\(["']?\.\/assets\/inter-wght-normal-[a-f0-9]{8}\.woff2["']?\)/);
        const fontFiles = (await readdir(join(dir, 'dist/assets'))).filter((name) => name.endsWith('.woff2'));
        assert.equal(fontFiles.length, 7, 'ui-luma should emit 7 external unicode-range woff2 font assets');
      }
      if (pkg === 'console-kit') {
        assert.doesNotMatch(css, /\.euler\\:inline-flex\s*\{/, 'console-kit/styles.css should deduplicate utilities already emitted by ui-nova');
      }
    }
  });
}

test('console-kit consumer bundle retains layout and touch anti-zoom CSS under facade skipping', async () => {
  const app = join(root, 'examples/smoke');
  const kitEntry = join(app, '__euler_kit_probe.js');
  const outputs = await viteBuild({
    root: app,
    configFile: false,
    logLevel: 'silent',
    plugins: [{
      name: 'console-kit-css-probe',
      resolveId(id) {
        if (id === kitEntry) return id;
      },
      load(id) {
        if (id === kitEntry) {
          return 'export { ConsoleShell } from "@euler-ui/console-kit/layout";\nexport { DataTable } from "@euler-ui/console-kit";';
        }
      },
    }],
    build: {
      write: false,
      minify: false,
      lib: { entry: kitEntry, formats: ['es'], fileName: 'kit-probe' },
      rolldownOptions: {
        external: (id) => /^(?:react|react-dom|antd|react-router|i18next|react-i18next)(?:\/|$)/.test(id),
        onwarn(warning, warn) {
          if (warning.code !== 'MODULE_LEVEL_DIRECTIVE') warn(warning);
        },
      },
    },
  });
  const items = (Array.isArray(outputs) ? outputs : [outputs]).flatMap((output) => output.output);
  const css = items
    .filter((asset) => asset.type === 'asset' && asset.fileName.endsWith('.css'))
    .map((asset) => String(asset.source))
    .join('\n');
  for (const selector of [
    'euler\\:md\\:rounded-xl',
    'euler\\:md\\:m-2',
    'euler\\:h-16',
    'euler\\:md\\:inline-flex',
    'euler\\:data-vertical\\:h-4',
    'euler\\:\\!border-r-0',
    '.ant-select-input',
    '.euler-detail-overflow-menu',
  ]) {
    assert.ok(css.includes(selector), `console-kit consumer CSS must retain ${selector}`);
  }
});
