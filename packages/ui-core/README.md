# @euler/ui-core

The **style-agnostic** core of the Euler design system. Everything here is
shared by both component styles — [`@euler/ui-nova`](../ui-nova/README.md)
(base-nova, console) and [`@euler/ui-luma`](../ui-luma/README.md) (base-luma,
consumer) — and is safe to use from any Euler frontend regardless of style.

Ships compiled ESM, TypeScript declarations, and plain CSS. Consuming apps do
not compile library sources or configure a custom Vite plugin; see
[`euler-ui`](../../README.md) for the development workflow. `@euler/ui-core/vite`
has been removed.

## Exports

| Subpath | What |
| --- | --- |
| `@euler/ui-core` | Root barrel re-exporting `cn`, `useIsMobile`, `createIcon`, `createLocaleMatcher` |
| `@euler/ui-core/utils` | `cn` (clsx + tailwind-merge) |
| `@euler/ui-core/hooks` | `useIsMobile` |
| `@euler/ui-core/icons` | `createIcon` factory + `CustomIconProps` / `IconPath` types |
| `@euler/ui-core/i18n` | `createLocaleMatcher` (BCP 47 negotiation via `@fluent/langneg`, antd-free) |
| `@euler/ui-core/theme.css` | Plain CSS design tokens, loaded automatically by component entry points; contains no global Preflight reset |
| `@euler/ui-core/base.css` | Scoped base reset for `euler:` elements, loaded automatically once across all styled packages |

No antd, no Base UI, no Lucide. `react` is a peer dependency; class-merging and
locale negotiation libraries are installed automatically as direct dependencies.

## Usage

```ts
import { cn } from '@euler/ui-core/utils';
import { useIsMobile } from '@euler/ui-core/hooks';
import { createIcon } from '@euler/ui-core/icons';
import { createLocaleMatcher } from '@euler/ui-core/i18n';
```

Utility entry points do not pull in UI stylesheets. Import `theme.css` explicitly
only when you need the design tokens without importing any UI components:

```css
@import "@euler/ui-core/theme.css";
```

Style packages (`@euler/ui-nova`, `@euler/ui-luma`) build on these tokens; an
app can also override any token in its own `:root` after the import.
