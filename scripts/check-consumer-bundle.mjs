import { build } from 'vite';
import assert from 'node:assert/strict';
import { resolve, join } from 'node:path';

const app = resolve(process.argv[2]);
const entry = join(app, '__euler_bundle_probe.js');
const reexportEntry = join(app, '__euler_reexport_probe.js');
let modules = [];
const outputs = await build({
  root: app,
  configFile: false,
  plugins: [{
    name: 'consumer-bundle-probe',
    resolveId(id) {
      if (id === entry || id === reexportEntry) return id;
    },
    load(id) {
      if (id === reexportEntry) return 'export { Button } from "@euler/ui-nova/button";';
      if (id === entry) return `export { Button } from ${JSON.stringify(reexportEntry)};\nexport { Input } from "@euler/ui-nova/input";`;
    },
    generateBundle() { modules = [...this.getModuleIds()]; },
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
assert.equal(modules.some((id) => /node_modules\/(?:antd|@euler\/console-kit)\//.test(id)), false, 'Button/Input should not pull in antd or console-kit');
const styleModules = modules.filter((id) => id.replace(/\\/g, '/').endsWith('@euler/ui-nova/dist/styles.css'));
assert.equal(styleModules.length, 1, 'Multiple direct and re-exported component imports should share a single styles.css module');
const assets = (Array.isArray(outputs) ? outputs : [outputs]).flatMap((output) => output.output);
const cssAssets = assets.filter((asset) => asset.type === 'asset' && asset.fileName.endsWith('.css'));
assert.equal(cssAssets.length, 1, 'Component CSS should not be tree-shaken away and should be emitted once');
const cssSource = String(cssAssets[0].source);
assert.equal((cssSource.match(/\.euler\\:inline-flex\b/g) ?? []).length, 1, 'Multiple component imports should not duplicate CSS rules');
console.log(`Single-component & re-export bundle check passed: ${modules.length} reachable modules, no antd/console-kit, styles emitted once and preserved.`);
