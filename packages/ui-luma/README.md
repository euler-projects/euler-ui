# @euler/ui-luma

Euler design-system primitives in the shadcn **`base-luma`** style — the
consumer-facing look (capsule buttons via `rounded-4xl`, `h-9` controls, Inter
type scale). Alert, Button, Input, InputOTP, Select, Separator.

Shares the style-agnostic core ([`@euler/ui-core`](../ui-core/README.md)) with
[`@euler/ui-nova`](../ui-nova/README.md) (the admin-console style). An app picks
exactly one style package; both draw on the same tokens and utilities.

Internally authored with shadcn; published as compiled ESM, TypeScript
declarations, and precompiled CSS. Component entry points automatically load
styles and font assets without exposing internal Tailwind or Base UI details to
consumers.

## Install

```ini
@euler:registry=https://repo.eulerproject.io/repository/euler-npm-registry/
```

```sh
npm install @euler/ui-luma   # pulls @euler/ui-core automatically
```

`react` and `react-dom` are peer dependencies; Base UI, CVA, icons, and OTP
implementation dependencies are declared and installed automatically by the
package.

## Usage

```tsx
import { Button } from '@euler/ui-luma/button';
import { Input } from '@euler/ui-luma/input';
import { InputOTP } from '@euler/ui-luma/input-otp';
import { cn } from '@euler/ui-core/utils';
```

## Styling & Bundling

Import the components you need — no manual CSS imports, `eulerUI()`, source
scanning, or library-specific bundler setup required. Self-hosted Inter Variable
`.woff2` font subsets and their license ship with the package, scoped to Luma
components (`.euler-luma`) and overridable via `--euler-luma-font-family`.
Public theme tokens remain compatible; `theme-luma.css` and `styles.css` are
retained as optional public entry points.

## Maintenance (shadcn CLI)

This package's `components.json` retains the `base-luma` preset, Tailwind setup,
and source aliases, with `tailwind.css` pointing at `src/styles/index.css`.
Inspect and merge diffs from the repo root using the pinned CLI without
overwriting OTP sizing or local font scoping:

```sh
pnpm exec shadcn add button --cwd packages/ui-luma --dry-run
pnpm exec shadcn add button --cwd packages/ui-luma --diff
pnpm verify
```

The capsule shape is baked into the `base-luma` component source (not a token),
so it is not switchable at runtime — that is exactly why nova and luma are
separate packages over a shared core.
