import { build } from 'vite';
import assert from 'node:assert/strict';
import { resolve, join } from 'node:path';

const app = resolve(process.argv[2]);
const entry = join(app, '__euler_bundle_probe.js');
const reexportEntry = join(app, '__euler_reexport_probe.js');
const outputs = await build({
  root: app,
  configFile: false,
  plugins: [{
    name: 'consumer-bundle-probe',
    resolveId(id) {
      if (id === entry || id === reexportEntry) return id;
    },
    load(id) {
      if (id === reexportEntry) return 'export { Button } from "@euler-ui/nova";';
      if (id === entry) return `export { Button } from ${JSON.stringify(reexportEntry)};\nexport { Input } from "@euler-ui/nova/input";`;
    },
  }],
  build: {
    write: false,
    minify: false,
    lib: { entry, formats: ['es'], fileName: 'probe' },
    rolldownOptions: {
      external: (id) => id === 'react' || id.startsWith('react/') || id === 'react-dom' || id.startsWith('react-dom/'),
      onwarn(warning, warn) {
        if (warning.code !== 'MODULE_LEVEL_DIRECTIVE') warn(warning);
      },
    },
  },
});
const items = (Array.isArray(outputs) ? outputs : [outputs]).flatMap((output) => output.output);
const chunks = items.filter((item) => item.type === 'chunk');
const emittedModules = chunks.flatMap((chunk) => Object.keys(chunk.modules));
assert.equal(emittedModules.some((id) => /node_modules\/(?:antd|@euler-ui\/console-kit|react-i18next|i18next)\//.test(id)), false, 'Button/Input via root barrel should not emit antd, console-kit, or i18next');
assert.equal(emittedModules.some((id) => id.replace(/\\/g, '/').endsWith('@euler-ui/nova/dist/sidebar.js')), false, 'Button/Input via root barrel should tree-shake unused Sidebar component');
const styleModules = emittedModules.filter((id) => id.replace(/\\/g, '/').endsWith('@euler-ui/nova/dist/styles.css'));
assert.equal(styleModules.length, 1, 'Multiple direct, root barrel, and re-exported component imports should share a single styles.css module');
const baseModules = emittedModules.filter((id) => id.replace(/\\/g, '/').endsWith('@euler-ui/core/dist/base.css'));
assert.equal(baseModules.length, 1, 'Shared @euler-ui/core/base.css should be loaded once');
const cssAssets = items.filter((asset) => asset.type === 'asset' && asset.fileName.endsWith('.css'));
assert.equal(cssAssets.length, 1, 'Component CSS should not be tree-shaken away and should be emitted once');
const cssSource = String(cssAssets[0].source);
assert.equal((cssSource.match(/\.euler\\:inline-flex\b/g) ?? []).length, 1, 'Multiple component imports should not duplicate CSS rules');
assert.equal((cssSource.match(/tab-size:\s*4/g) ?? []).length, 1, 'Shared base reset should be emitted once');

// Also verify @euler-ui/console-kit facade & root-barrel CSS retention (prevents facade-skipping bundlers from dropping console-kit/styles.css).
const kitEntry = join(app, '__euler_kit_probe.js');
const kitOutputs = await build({
  root: app,
  configFile: false,
  plugins: [{
    name: 'consumer-kit-bundle-probe',
    resolveId(id) {
      if (id === kitEntry) return id;
    },
    load(id) {
      if (id === kitEntry) return 'export { ConsoleShell } from "@euler-ui/console-kit/layout";\nexport { DataTable } from "@euler-ui/console-kit";';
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
const kitItems = (Array.isArray(kitOutputs) ? kitOutputs : [kitOutputs]).flatMap((output) => output.output);
const kitCss = kitItems.filter((asset) => asset.type === 'asset' && asset.fileName.endsWith('.css')).map((a) => String(a.source)).join('\n');
for (const selector of ['euler\\:md\\:rounded-xl', 'euler\\:md\\:m-2', 'euler\\:h-16', 'euler\\:md\\:inline-flex', 'euler\\:data-vertical\\:h-4', 'euler\\:\\!border-r-0']) {
  assert.ok(kitCss.includes(selector), `console-kit consumer CSS must retain .${selector}`);
}
console.log(`Root barrel & subpath bundle check passed: ${emittedModules.length} emitted modules, no antd/console-kit/i18next/sidebar, styles emitted once and preserved (including console-kit layout CSS).`);
