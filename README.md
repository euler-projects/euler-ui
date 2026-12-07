# euler-ui

The Euler organization's shared frontend UI, published publicly to npm under
the `@euler-ui` scope and consumed by admin consoles and web frontends. One
design system, owned by the organization — no more copy-pasting the same
components between projects.

**shadcn inside, standard component packages outside**: Authoring inside this repo
continues to use the shadcn CLI, TSX, Tailwind v4, and Base UI; what gets published
in `dist` is compiled ESM, generated `.d.ts` declarations, and precompiled CSS.
Component entry points import their styles automatically, so consuming apps do not
need to install Tailwind/shadcn, scan library sources, manually import CSS, or
configure a custom Vite plugin.

## Packages

| Package | What it is | Weight |
| --- | --- | --- |
| [`@euler-ui/core`](packages/ui-core/README.md) | style-agnostic core: `cn`, `useIsMobile`, `createIcon`, base `theme.css` tokens, `createLocaleMatcher` | lightest — no antd, no base-ui |
| [`@euler-ui/nova`](packages/ui-nova/README.md) | shadcn `base-nova` primitives (admin console, rounded-rect): Button, Sidebar, Breadcrumb, Sheet, ... + a11y strings | depends on core; no antd |
| [`@euler-ui/luma`](packages/ui-luma/README.md) | shadcn `base-luma` primitives (consumer, capsule): Alert, Button, Input, InputOTP, Select, Separator + Inter/chart tokens | depends on core; no antd |
| [`@euler-ui/console-kit`](packages/console-kit/README.md) | `DataTable` / `FilterPanel` / `DetailLayout` / `InfoDescriptions` / `AntdAppRoute`, the `tableLayout` toolkit, `ConsoleShell`, `createConsoleI18n` | depends on nova + core; antd / i18n |

Two shadcn styles coexist over one shared core: an app picks **one** style
package — `@euler-ui/nova` (console, rounded-rect) or `@euler-ui/luma`
(consumer, capsule) — both drawing on `@euler-ui/core` for `cn`, tokens, icons
and locale matching. `@euler-ui/console-kit` builds the admin shell on nova.

## Consuming in Apps

```tsx
import { Button, Input } from '@euler-ui/nova';
// Or import individual subpaths:
// import { Button } from '@euler-ui/nova/button';

export function Example() {
  return <Button variant="outline">Save</Button>;
}
```

- Keep your app's standard React/CSS build pipeline (Vite and webpack are both supported); `eulerUI()` is no longer needed.
- Styles are loaded automatically via static CSS imports in the published JS modules and extracted/bundled by your bundler — no runtime CSS-in-JS overhead.
- CSS is shipped per package as a precompiled stylesheet (`styles.css`), while JS supports subpath entry points and tree-shaking.
- Customize components via props (`variant`, `size`), `className`, `style`, and public CSS custom properties. Internal `euler:` utility classes are not part of the public API.
- Public `theme.css` / `styles.css` exports remain available for explicit preloading, though normal component usage requires no manual CSS imports.
- Consuming apps may still use their own Tailwind setup to compile app sources without scanning `@euler` sources or build output.
- Shared singleton/context libraries (`react`, `react-dom`, `i18next`, `react-i18next`, `react-router`, and `antd` for `@euler-ui/console-kit`) remain `peerDependencies`; internal implementation dependencies (Base UI, CVA, icons, etc.) are installed automatically as direct `dependencies`.
- Targets modern ESM React applications. Native Node execution without a CSS-capable bundler and unverified SSR/RSC setups are out of scope.

When migrating from legacy source-distributed packages, remove custom Vite plugin imports, library-specific `optimizeDeps` exclusions, `@source` library directives, and any Tailwind/shadcn/animation dependencies that were installed solely to compile library sources.

## Registry

All four packages publish publicly to the standard npm registry (`https://registry.npmjs.org/`) under the `@euler-ui` organization scope (`access: "public"`). No custom `.npmrc` or registry authentication is required for consumers.

## Development

Requires Node 22.12+ and pnpm 9. Versions of `shadcn`, `tailwindcss`, and build tools are pinned at the workspace root.

```sh
pnpm install
pnpm build             # build ESM, CSS, and .d.ts in dependency order
pnpm verify            # build, typecheck, unit tests, and smoke production build
pnpm dev:js            # watch JS/CSS build outputs
pnpm dev:types         # in another terminal: watch .d.ts declarations
pnpm --filter @euler-ui/smoke dev
```

Authoring inside the library continues to use the standard shadcn CLI workflow from the repo root:

```sh
pnpm exec shadcn add button --cwd packages/ui-nova --dry-run
pnpm exec shadcn add button --cwd packages/ui-nova --diff
```

Review diffs and merge carefully to preserve i18n, OTP sizing, and local font customizations — never overwrite blindly. Each preset package owns its own `components.json` and Tailwind entry stylesheet, targeting `src` with the private `euler` utility prefix. If newer upstream components import `cn` or additional primitives, declare those dependencies in the package and verify prefix merging and local customizations inside `euler-ui` rather than pushing them onto consuming apps.

`examples/smoke` consumes the compiled workspace packages and serves as both the interactive playground (`/detail-layout`, `/data-table`) and the production build verification gate. For live local testing inside consuming apps without publishing to npm, run `dev:local` in the consuming Vite app (which automatically starts `euler-ui`'s `dev:js` watcher alongside Vite with `EULER_UI_LOCAL=1`), or run `pnpm dev:js` here and start the consuming app with `EULER_UI_LOCAL=1 EULER_UI_WATCH=0`.

## Releasing

Versioning uses [changesets](https://github.com/changesets/changesets); the
`@euler-ui/smoke` app is ignored.

```sh
pnpm changeset          # record what changed (patch only during 0.0.x development)
pnpm version-packages   # bump versions + changelogs (workspace:~ -> real version)
pnpm verify             # build, typecheck, unit tests, and smoke build
pnpm release            # publish to npmjs.org after verify passes
```

`pnpm release` runs `pnpm verify` first and then `changeset publish`, which uses each package's
`publishConfig.registry`. If your `~/.npm` cache has root-owned files (from a
past `sudo npm`), publish may fail with `EPERM mkdtemp`; either fix ownership
(`sudo chown -R $(id -u):$(id -g) ~/.npm`) or publish with a temp cache
(`npm_config_cache=$(mktemp -d) pnpm release`).

## Layout

```
euler-ui/
├── packages/
│   ├── ui-core/       # @euler-ui/core    (style-agnostic: cn/createIcon/hooks/tokens/locale-matcher)
│   ├── ui-nova/       # @euler-ui/nova    (base-nova console primitives; components.json)
│   ├── ui-luma/       # @euler-ui/luma    (base-luma consumer primitives; components.json)
│   └── console-kit/   # @euler-ui/console-kit (admin console kit; depends on nova + core)
├── examples/smoke/    # verification gate (not published)
├── .changeset/        # changesets config
└── tsconfig.base.json # shared compiler options
```

## License

Apache-2.0 — see [LICENSE](LICENSE).
