import { build } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { readFile, readdir, rm, stat } from 'node:fs/promises';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { isolateLibraryCss } from './isolate-css.mjs';
import { replaceTscAliasPaths } from 'tsc-alias';
const require = createRequire(import.meta.url);

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const packageNames = ['ui-core', 'ui-nova', 'ui-luma', 'console-kit'];
const fixedEntries = {
  'ui-core': { utils: 'lib/utils.ts', hooks: 'hooks/use-mobile.ts', icons: 'icons/index.ts', i18n: 'i18n/index.ts' },
  'console-kit': { components: 'components/index.ts', table: 'table/index.ts', layout: 'layout/index.ts', i18n: 'i18n/index.ts' },
};

export async function entriesFor(pkg) {
  if (fixedEntries[pkg]) {
    return { index: 'index.ts', ...fixedEntries[pkg] };
  }
  const dir = join(root, 'packages', pkg, 'src/ui');
  const entries = { index: 'index.ts' };
  for (const name of (await readdir(dir)).filter((name) => name.endsWith('.tsx')).sort()) {
    entries[name.slice(0, -4)] = `ui/${name}`;
  }
  if (pkg === 'ui-nova') entries.i18n = 'i18n/index.ts';
  return entries;
}

export async function buildPackage(pkg, { watch = false, prepack = false } = {}) {
  if (!packageNames.includes(pkg)) throw new Error(`Unknown package: ${pkg}`);
  const dir = join(root, 'packages', pkg);
  const manifest = JSON.parse(await readFile(join(dir, 'package.json'), 'utf8'));
  const entries = await entriesFor(pkg);
  const dist = join(dir, 'dist');
  if (prepack && !watch) {
    const targets = Object.values(manifest.exports).flatMap((v) => (typeof v === 'string' ? [v] : Object.values(v)));
    const checks = await Promise.all(targets.map((t) => stat(join(dir, t)).then((s) => s.isFile(), () => false)));
    if (checks.every(Boolean)) return { entries, dist };
  }
  const styled = pkg !== 'ui-core';
  const styleNames = new Set(Object.keys(entries).filter((name) => name !== 'i18n'));
  const externalPackages = Object.keys({ ...manifest.dependencies, ...manifest.peerDependencies });
  const stylesheet = join(dir, 'src/styles/index.ts');
  const staticAssets = {
    'LICENSE.txt': join(root, 'LICENSE'),
    ...(pkg === 'ui-core' ? { 'theme.css': join(dir, 'src/styles/theme.css'), 'base.css': join(dir, 'src/styles/base.css') } : {}),
    ...(pkg === 'ui-luma' ? { 'theme-luma.css': join(dir, 'src/styles/theme-luma.css'), 'Inter-LICENSE.txt': join(root, 'node_modules/@fontsource-variable/inter/LICENSE') } : {}),
  };
  const deduplicateAgainst = pkg === 'console-kit'
    ? [await readFile(join(root, 'packages/ui-nova/dist/styles.css'), 'utf8')]
    : [];
  const styleBanner = (stylesPath) => pkg === 'console-kit'
    ? `import "@euler-ui/core/theme.css";\nimport "@euler-ui/core/base.css";\nimport "@euler-ui/nova/styles.css";\nimport "${stylesPath}";`
    : `import "@euler-ui/core/theme.css";\nimport "@euler-ui/core/base.css";\nimport "${stylesPath}";`;
  await build({
    root: dir,
    configFile: false,
    resolve: { alias: { '@': join(dir, 'src') } },
    plugins: [react(), tailwindcss(), isolateLibraryCss({ deduplicateAgainst }), {
      name: 'euler-static-assets',
      buildStart() { for (const path of Object.values(staticAssets)) this.addWatchFile(path); },
      async generateBundle() {
        for (const [fileName, path] of Object.entries(staticAssets)) {
          this.emitFile({ type: 'asset', fileName, source: await readFile(path, 'utf8') });
        }
        // Keep the internal __styles entry during Vite bundling to collect CSS assets; removed after build.
      },
    }],
    build: {
      outDir: dist,
      emptyOutDir: !watch,
      ...(watch ? { watch: {} } : {}),
      target: 'es2022',
      minify: false,
      sourcemap: true,
      cssCodeSplit: false,
      assetsInlineLimit: 0,
      lib: {
        entry: {
          ...Object.fromEntries(Object.entries(entries).map(([name, path]) => [name, join(dir, 'src', path)])),
          ...(styled ? { __styles: stylesheet } : {}),
        },
        formats: ['es'],
        fileName: (_format, name) => `${name}.js`,
        cssFileName: 'styles',
      },
      rolldownOptions: {
        external: (id) => externalPackages.some((name) => id === name || id.startsWith(`${name}/`)),
        output: {
          chunkFileNames: 'chunks/[name]-[hash].js',
          banner: (chunk) => {
            if (!styled) return '';
            if (chunk.isEntry) {
              return styleNames.has(chunk.name) ? styleBanner('./styles.css') : '';
            }
            // Inject styles on non-i18n/non-utils shared chunks as well: when a subpath entry
            // becomes a pure re-export facade pointing to dist/chunks/*, bundlers honoring
            // `sideEffects: ["**/*.css"]` may skip the facade and import the chunk directly.
            if (chunk.name === 'i18n' || chunk.name === 'utils') return '';
            return styleBanner('../styles.css');
          },
        },
      },
    },
  });
  if (!watch) {
    await rm(join(dist, '__styles.js'), { force: true });
    await rm(join(dist, '__styles.js.map'), { force: true });
  }
  if (!watch) {
    const result = spawnSync(process.execPath, [require.resolve('typescript/bin/tsc'), '-p', join(dir, 'tsconfig.build.json')], { stdio: 'inherit' });
    if (result.status !== 0) throw new Error(`TypeScript declaration build failed for ${pkg}`);
    await replaceTscAliasPaths({ configFile: join(dir, 'tsconfig.build.json') });
    await rm(join(dist, 'types/styles'), { recursive: true, force: true });
    if (pkg === 'ui-nova' || pkg === 'ui-luma') {
      await rm(join(dist, 'types/hooks'), { recursive: true, force: true });
      await rm(join(dist, 'types/lib'), { recursive: true, force: true });
    }
  }
  return { entries, dist };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const prepack = process.argv.includes('--prepack');
  const names = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
  for (const pkg of names.length ? names : packageNames) {
    await buildPackage(pkg, { watch: process.argv.includes('--watch'), prepack });
  }
}
