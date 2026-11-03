# @euler/ui-nova

Euler design-system primitives in the shadcn **`base-nova`** style — the admin
console look (rounded-rect buttons, `h-8` controls). Button, Sidebar,
Breadcrumb, Sheet, DropdownMenu, Card, Avatar, Tooltip, and more (15 components).

The style-agnostic utilities (`cn`, `useIsMobile`, `createIcon`), the base design
tokens (`theme.css`) and the locale matcher live in
[`@euler/ui-core`](../ui-core/README.md), which this package depends on. For the
consumer-facing capsule style, see [`@euler/ui-luma`](../ui-luma/README.md).

**Source-distributed**: ships raw `.tsx` / `.ts`, compiled by the consuming app's
Vite. Part of the [`euler-ui`](../../README.md) monorepo.

## Install

```ini
@euler:registry=https://repo.eulerproject.io/repository/euler-npm-registry/
```

```sh
npm install @euler/ui-nova   # pulls @euler/ui-core automatically
```

## Usage

```tsx
import { Button } from '@euler/ui-nova/button';
import { Sidebar } from '@euler/ui-nova/sidebar';
// utilities come from core:
import { cn } from '@euler/ui-core/utils';
import { createIcon } from '@euler/ui-core/icons';
```

Component subpaths map 1:1 to the shadcn file names: `@euler/ui-nova/<component>`.

## Consumer setup (Tailwind v4 + Vite)

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@euler/ui-core/theme.css";
@source "../node_modules/@euler/ui-core/src";
@source "../node_modules/@euler/ui-nova/src";
```

```ts
// vite.config.ts
optimizeDeps: { exclude: ['@euler/ui-core', '@euler/ui-nova'] },
resolve: { dedupe: ['react', 'react-dom'] },
```

## i18n

`sheet` / `breadcrumb` / `sidebar` render screen-reader-only labels through
react-i18next (`common.close`, `common.more`, `shell.sidebar_*`). Merge the
defaults exported from `@euler/ui-nova/i18n` (`uiResources`) into your i18n
instance — `@euler/console-kit`'s `createConsoleI18n` does this automatically.

## Maintenance (shadcn CLI)

`components.json` (style `base-nova`, `css` pointing at core's `theme.css`,
`utils`/`hooks` aliased to `@euler/ui-core`) drives `shadcn add` for maintainers.
It is design-time only — not published, not read by consumers.

```sh
cd packages/ui-nova
npx shadcn add dialog        # writes src/ui/dialog.tsx
```

Because this package is source-distributed, rewrite the generated intra-package
`@/ui/*` imports to relative before publishing (`cn`/hooks already target
`@euler/ui-core` via the aliases, so they need no rewrite):

```sh
# from packages/ui-nova/src
find . \( -name '*.tsx' -o -name '*.ts' \) -exec sed -i '' -e 's#@/ui/#./#g' {} +
```

Then re-run `pnpm typecheck` and the `examples/smoke` build.

### Switching style is not a runtime toggle

`base-nova` is baked into the component source. These primitives are a
maintained fork (the i18n a11y strings in `sheet`/`breadcrumb`/`sidebar` are
customizations on top of stock shadcn), so `shadcn add --overwrite` would
discard them — treat any regeneration as a deliberate migration.
