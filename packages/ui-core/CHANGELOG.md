# @euler/ui-core

## 0.2.0

### Minor Changes

- Switch to standard compiled ESM, generated TypeScript declarations, and precompiled CSS distribution. Component entry points import their styles automatically, so consumers no longer need Tailwind source scanning, manual CSS imports, or the `eulerUI()` Vite plugin. Internally, the library continues to use the shadcn CLI, Tailwind v4, and Base UI.

  Breaking migration notes: removed `@euler/ui-core/vite` and switched public JavaScript entry points to `dist/`; internal utility classes use the private `euler` prefix while consumers customize via component props, `className`, `style`, and public CSS custom properties. Implementation dependencies are declared by the packages, while shared singleton dependencies (`react`, `react-dom`, `i18next`, `react-i18next`, `react-router`, and `antd` for `@euler/console-kit`) remain `peerDependencies`.

## 0.1.2

### Patch Changes

- Fix the `./vite` entry for consumers whose Vite config loader externalizes the import to plain Node: Node refuses to strip types from files under node_modules (ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING), so the eulerUI() plugin now ships as plain JS (src/vite/index.js, generated from the canonical index.ts via `build:vite`, also run by prepublishOnly) with a hand-maintained index.d.ts for types. The `./vite` export points at the JS artifact instead of the TS source.

## 0.1.1

### Patch Changes

- Add the official `eulerUI()` Vite plugin (`@euler/ui-core/vite`) that centralizes the dev-server wiring for the source-distributed @euler packages: dep pre-bundling exclusions, forced pre-bundling of CJS-only transitive deps (the `use-sync-external-store` shims reached through `@base-ui/react`, which otherwise cause "does not provide an export named …" white screens in dev), and react/react-dom dedupe. Entries whose parent package is not installed are skipped automatically. Consumers should replace hand-rolled `optimizeDeps` blocks with `plugins: [react(), tailwindcss(), eulerUI()]` so future interop fixes ship once from this repo.

## 0.1.0

### Minor Changes

- Restructure into a style-agnostic core plus two shadcn style packages, so the admin-console look (base-nova, rounded-rect) and the consumer look (base-luma, capsule) coexist over shared utilities and tokens.

  - NEW `@euler/ui-core`: `cn`, `createIcon`, `useIsMobile`, base `theme.css` tokens and `createLocaleMatcher` (moved out of the old `@euler/ui` and `@euler/console-kit`).
  - `@euler/ui` RENAMED to `@euler/ui-nova` (base-nova primitives); now depends on `@euler/ui-core`.
  - NEW `@euler/ui-luma`: base-luma primitives (Alert, Button, Input, InputOTP, Select, Separator) extracted from the entrance login app, plus the Inter/chart token extension; depends on `@euler/ui-core`.
  - `@euler/console-kit`: now depends on `@euler/ui-nova` + `@euler/ui-core`; locale matching delegated to core.
