# @euler/console-kit

## 0.3.0

### Minor Changes

- Switch to standard compiled ESM, generated TypeScript declarations, and precompiled CSS distribution. Component entry points import their styles automatically, so consumers no longer need Tailwind source scanning, manual CSS imports, or the `eulerUI()` Vite plugin. Internally, the library continues to use the shadcn CLI, Tailwind v4, and Base UI.

  Breaking migration notes: removed `@euler/ui-core/vite` and switched public JavaScript entry points to `dist/`; internal utility classes use the private `euler` prefix while consumers customize via component props, `className`, `style`, and public CSS custom properties. Implementation dependencies are declared by the packages, while shared singleton dependencies (`react`, `react-dom`, `i18next`, `react-i18next`, `react-router`, and `antd` for `@euler/console-kit`) remain `peerDependencies`.

### Patch Changes

- Updated dependencies
  - @euler/ui-core@0.2.0
  - @euler/ui-nova@0.2.0

## 0.2.3

### Patch Changes

- Updated dependencies
  - @euler/ui-core@0.1.2
  - @euler/ui-nova@0.1.2

## 0.2.2

### Patch Changes

- Updated dependencies
  - @euler/ui-core@0.1.1
  - @euler/ui-nova@0.1.1

## 0.2.1

### Patch Changes

- Fix white screen in consumers' Vite dev servers: import antd locales from the pure-ESM builds (`antd/es/locale/en_US`, `antd/es/locale/zh_CN`) instead of `antd/locale/*`, which are CommonJS shims. When a consumer excludes the source-distributed @euler packages from `optimizeDeps`, deep imports of those CJS shims are not pre-bundled and the browser throws `SyntaxError: ... does not provide an export named 'default'`, aborting the i18n bootstrap. The ESM imports work with or without dep pre-bundling, so consumers no longer need an `optimizeDeps.include` workaround.

## 0.2.0

### Minor Changes

- Restructure into a style-agnostic core plus two shadcn style packages, so the admin-console look (base-nova, rounded-rect) and the consumer look (base-luma, capsule) coexist over shared utilities and tokens.

  - NEW `@euler/ui-core`: `cn`, `createIcon`, `useIsMobile`, base `theme.css` tokens and `createLocaleMatcher` (moved out of the old `@euler/ui` and `@euler/console-kit`).
  - `@euler/ui` RENAMED to `@euler/ui-nova` (base-nova primitives); now depends on `@euler/ui-core`.
  - NEW `@euler/ui-luma`: base-luma primitives (Alert, Button, Input, InputOTP, Select, Separator) extracted from the entrance login app, plus the Inter/chart token extension; depends on `@euler/ui-core`.
  - `@euler/console-kit`: now depends on `@euler/ui-nova` + `@euler/ui-core`; locale matching delegated to core.

### Patch Changes

- Updated dependencies
  - @euler/ui-core@0.1.0
  - @euler/ui-nova@0.1.0

## 0.1.0

### Minor Changes

- Initial release. Extracted the shared Euler admin-console frontend that was duplicated across user-center admin and purchases console-admin.

  - `@euler/ui`: shadcn `base-nova` design-system primitives (15 components), `cn`, `useIsMobile`, the `createIcon` factory, the design-token stylesheet (`theme.css`) and the primitives' accessibility strings.
  - `@euler/console-kit`: `DataTable` / `FilterPanel` / `DetailLayout` / `InfoDescriptions` / `AntdAppRoute`, the `tableLayout` toolkit (with an injectable error extractor), the configurable `ConsoleShell`, `PageTitleContext` / `usePageTitle`, and the `createConsoleI18n` factory.

  Both packages are source-distributed and validated by the `examples/smoke` app (typecheck + Vite build + browser render).

### Patch Changes

- Updated dependencies
  - @euler/ui@0.1.0
