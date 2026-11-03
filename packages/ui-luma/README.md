# @euler/ui-luma

Euler design-system primitives in the shadcn **`base-luma`** style — the
consumer-facing look (capsule buttons via `rounded-4xl`, `h-9` controls, Inter
type scale). Alert, Button, Input, InputOTP, Select, Separator.

Shares the style-agnostic core ([`@euler/ui-core`](../ui-core/README.md)) with
[`@euler/ui-nova`](../ui-nova/README.md) (the admin-console style). An app picks
exactly one style package; both draw on the same tokens and utilities.

**Source-distributed**: ships raw `.tsx` / `.ts` / `.css`, compiled by the
consuming app's Vite. Part of the [`euler-ui`](../../README.md) monorepo.

## Install

```ini
@euler:registry=https://repo.eulerproject.io/repository/euler-npm-registry/
```

```sh
npm install @euler/ui-luma   # pulls @euler/ui-core automatically
```

Peers the app provides: `react`, `react-dom`, `@base-ui/react`,
`class-variance-authority`, `lucide-react`, `input-otp` (plus core's `clsx`,
`tailwind-merge`, `@fluent/langneg`).

## Usage

```tsx
import { Button } from '@euler/ui-luma/button';
import { Input } from '@euler/ui-luma/input';
import { OTPInput } from '@euler/ui-luma/input-otp';
import { cn } from '@euler/ui-core/utils';
```

## Consumer setup (Tailwind v4 + Vite)

base-luma adds the Inter font + chart palette on top of the core tokens, so
import the core theme first, then the luma extension. The app provides the
`@fontsource-variable/inter` font package.

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@fontsource-variable/inter";
@import "@euler/ui-core/theme.css";
@import "@euler/ui-luma/theme-luma.css";
@source "../node_modules/@euler/ui-core/src";
@source "../node_modules/@euler/ui-luma/src";
```

```ts
// vite.config.ts
optimizeDeps: { exclude: ['@euler/ui-core', '@euler/ui-luma'] },
resolve: { dedupe: ['react', 'react-dom'] },
```

## Maintenance (shadcn CLI)

`components.json` (style `base-luma`, `utils`/`hooks` aliased to
`@euler/ui-core`) drives `shadcn add` for maintainers; design-time only.

```sh
cd packages/ui-luma
npx shadcn add dialog        # writes src/ui/dialog.tsx
# then rewrite intra-package @/ui/* imports to relative before publishing:
find src \( -name '*.tsx' -o -name '*.ts' \) -exec sed -i '' -e 's#@/ui/#./#g' {} +
```

The capsule shape is baked into the `base-luma` component source (not a token),
so it is not switchable at runtime — that is exactly why nova and luma are
separate packages over a shared core.
