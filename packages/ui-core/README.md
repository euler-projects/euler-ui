# @euler/ui-core

The **style-agnostic** core of the Euler design system. Everything here is
shared by both component styles — [`@euler/ui-nova`](../ui-nova/README.md)
(base-nova, console) and [`@euler/ui-luma`](../ui-luma/README.md) (base-luma,
consumer) — and is safe to use from any Euler frontend regardless of style.

**Source-distributed**: ships raw `.ts` / `.tsx` / `.css`, compiled by the
consuming app's Vite. Part of the [`euler-ui`](../../README.md) monorepo.

## Exports

| Subpath | What |
| --- | --- |
| `@euler/ui-core/utils` | `cn` (clsx + tailwind-merge) |
| `@euler/ui-core/hooks` | `useIsMobile` |
| `@euler/ui-core/icons` | `createIcon` factory + `CustomIconProps` / `IconPath` types |
| `@euler/ui-core/i18n` | `createLocaleMatcher` (BCP 47 negotiation via `@fluent/langneg`, antd-free) |
| `@euler/ui-core/theme.css` | the base design tokens (Tailwind v4 `@theme` + `:root` + border reset) |

No antd, no base-ui, no lucide — the peer footprint is just `react`, `clsx`,
`tailwind-merge` and `@fluent/langneg`.

## Usage

```ts
import { cn } from '@euler/ui-core/utils';
import { useIsMobile } from '@euler/ui-core/hooks';
import { createIcon } from '@euler/ui-core/icons';
import { createLocaleMatcher } from '@euler/ui-core/i18n';
```

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@euler/ui-core/theme.css";   /* base tokens; a style package may add more */
@source "../node_modules/@euler/ui-core/src";
```

Style packages (`@euler/ui-nova`, `@euler/ui-luma`) build on these tokens; an
app can also override any token in its own `:root` after the import.
