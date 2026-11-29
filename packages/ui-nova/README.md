# @euler/ui-nova

Euler design-system primitives in the shadcn **`base-nova`** style — the admin
console look (rounded-rect buttons, `h-8` controls). Button, Sidebar,
Breadcrumb, Sheet, DropdownMenu, Card, Avatar, Tooltip, and more (15 components).

The style-agnostic utilities (`cn`, `useIsMobile`, `createIcon`), the base design
tokens (`theme.css`) and the locale matcher live in
[`@euler/ui-core`](../ui-core/README.md), which this package depends on. For the
consumer-facing capsule style, see [`@euler/ui-luma`](../ui-luma/README.md).

Internally authored with shadcn; published as compiled ESM, TypeScript
declarations, and precompiled CSS that components load automatically. Consuming
apps do not need Tailwind, source scanning, manual CSS imports, or a custom Vite
plugin.

## Install

```ini
@euler:registry=https://repo.eulerproject.io/repository/euler-npm-registry/
```

```sh
npm install @euler/ui-nova   # pulls @euler/ui-core automatically
```

## Usage

```tsx
import { Button, Sidebar } from '@euler/ui-nova';
// Or import individual subpaths:
// import { Button } from '@euler/ui-nova/button';
// utilities come from core:
import { cn, createIcon } from '@euler/ui-core';
```

Both the tree-shakeable root barrel (`@euler/ui-nova`) and 1:1 component subpaths (`@euler/ui-nova/<component>`) are supported. `i18next` and `react-i18next` are optional peer dependencies (only required by `breadcrumb`, `sheet`, and `sidebar`).

## Styling & Bundling

Component entry points automatically import their styles via standard static CSS
imports. Keep your app's standard React/CSS build pipeline. Customize via
`variant`, `size`, `className`, `style`, and public CSS custom properties
without relying on internal `euler:` utility classes. `@euler/ui-nova/styles.css`
is exported only for optional preloading; normal component usage requires no
manual CSS import.

When upgrading from the source-distributed versions, remove `eulerUI()`,
library-specific `optimizeDeps` exclusions, and `@source` directives pointing at
`@euler` packages.

## i18n

`sheet` / `breadcrumb` / `sidebar` render screen-reader-only labels through
react-i18next (`common.close`, `common.more`, `shell.sidebar_*`). Merge the
defaults exported from `@euler/ui-nova/i18n` (`uiResources`) into your i18n
instance — `@euler/console-kit`'s `createConsoleI18n` does this automatically.

## Maintenance (shadcn CLI)

`components.json` retains the `base-nova` preset, points `tailwind.css` at
`src/styles/index.css`, and resolves CLI aliases to `src/`; it is used only at
authoring time. Always inspect diffs before adding or updating components to
preserve i18n strings and `euler:` prefix merging.

Run from the repository root:

```sh
pnpm exec shadcn add button --cwd packages/ui-nova --dry-run
pnpm exec shadcn add button --cwd packages/ui-nova --diff
pnpm verify
```

Before publishing, changes must also pass the packed-tarball release gate (`pnpm verify:release`), not just the workspace smoke app.

### Switching style is not a runtime toggle

`base-nova` is baked into the component source. These primitives are a
maintained fork (the i18n a11y strings in `sheet`/`breadcrumb`/`sidebar` are
customizations on top of stock shadcn), so `shadcn add --overwrite` would
discard them — treat any regeneration as a deliberate migration.
