# @euler/ui-luma

## 0.1.0

### Minor Changes

- Restructure into a style-agnostic core plus two shadcn style packages, so the admin-console look (base-nova, rounded-rect) and the consumer look (base-luma, capsule) coexist over shared utilities and tokens.

  - NEW `@euler/ui-core`: `cn`, `createIcon`, `useIsMobile`, base `theme.css` tokens and `createLocaleMatcher` (moved out of the old `@euler/ui` and `@euler/console-kit`).
  - `@euler/ui` RENAMED to `@euler/ui-nova` (base-nova primitives); now depends on `@euler/ui-core`.
  - NEW `@euler/ui-luma`: base-luma primitives (Alert, Button, Input, InputOTP, Select, Separator) extracted from the entrance login app, plus the Inter/chart token extension; depends on `@euler/ui-core`.
  - `@euler/console-kit`: now depends on `@euler/ui-nova` + `@euler/ui-core`; locale matching delegated to core.

### Patch Changes

- Updated dependencies
  - @euler/ui-core@0.1.0
