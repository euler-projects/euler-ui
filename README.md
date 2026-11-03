# euler-ui

The Euler organization's shared frontend UI, published to the private Nexus
registry and consumed by the org's admin consoles (user-center `admin`,
purchases `console-admin`, and future frontends). One design system, owned by
the organization — no more copy-pasting the same components between projects.

**Source-distributed**: packages ship raw `.tsx` / `.ts` / `.css` and are
compiled by the consuming app's Vite (there is no prebuilt `dist`). This keeps
Tailwind v4 class scanning exact and avoids duplicate React bundling.

## Packages

| Package | What it is | Weight |
| --- | --- | --- |
| [`@euler/ui-core`](packages/ui-core/README.md) | style-agnostic core: `cn`, `useIsMobile`, `createIcon`, base `theme.css` tokens, `createLocaleMatcher` | lightest — no antd, no base-ui |
| [`@euler/ui-nova`](packages/ui-nova/README.md) | shadcn `base-nova` primitives (admin console, rounded-rect): Button, Sidebar, Breadcrumb, Sheet, ... + a11y strings | depends on core; no antd |
| [`@euler/ui-luma`](packages/ui-luma/README.md) | shadcn `base-luma` primitives (consumer, capsule): Alert, Button, Input, InputOTP, Select, Separator + Inter/chart tokens | depends on core; no antd |
| [`@euler/console-kit`](packages/console-kit/README.md) | `DataTable` / `FilterPanel` / `DetailLayout` / `InfoDescriptions` / `AntdAppRoute`, the `tableLayout` toolkit, `ConsoleShell`, `createConsoleI18n` | depends on nova + core; antd / i18n |

Two shadcn styles coexist over one shared core: an app picks **one** style
package — `@euler/ui-nova` (console, rounded-rect) or `@euler/ui-luma`
(consumer, capsule) — both drawing on `@euler/ui-core` for `cn`, tokens, icons
and locale matching. `@euler/console-kit` builds the admin shell on nova.

## Registry

Both packages publish to the organization's Nexus npm registry. Map the scope
once in `~/.npmrc` (or a project `.npmrc`):

```ini
@euler:registry=https://repo.eulerproject.io/repository/euler-npm-registry/
```

The registry requires auth for **both read and write** (anonymous access is
off), so consumers also need credentials. This Nexus enables the HTTP Basic
realm, so use `_auth` (base64 of `user:password`), not `_authToken`:

```ini
//repo.eulerproject.io/repository/euler-npm-registry/:_auth=<base64(user:password)>
```

Never commit a plaintext token; keep it in `~/.npmrc` or inject via CI secret.

## Development

Requires Node 20+ and pnpm 9 (see `packageManager`).

```sh
pnpm install          # links the workspace + installs each package's devDeps
pnpm typecheck        # tsc --noEmit across all packages
pnpm verify           # typecheck + build the examples/smoke app (the gate)
```

`examples/smoke` is a throwaway Vite app (workspace-linked, `private`) that
compiles both packages through the real toolchain and renders `ConsoleShell`,
`DataTable` and a `Button` — it is the pre-publish verification gate.

## Releasing

Versioning uses [changesets](https://github.com/changesets/changesets); the
`@euler/smoke` app is ignored.

```sh
pnpm changeset          # record what changed (patch/minor/major)
pnpm version-packages   # bump versions + changelogs (workspace:* -> real version)
pnpm release            # publish to Nexus (changeset publish)
```

`pnpm release` runs `changeset publish`, which uses each package's
`publishConfig.registry`. If your `~/.npm` cache has root-owned files (from a
past `sudo npm`), publish may fail with `EPERM mkdtemp`; either fix ownership
(`sudo chown -R $(id -u):$(id -g) ~/.npm`) or publish with a temp cache
(`npm_config_cache=$(mktemp -d) pnpm release`).

## Layout

```
euler-ui/
├── packages/
│   ├── ui-core/       # @euler/ui-core    (style-agnostic: cn/createIcon/hooks/tokens/locale-matcher)
│   ├── ui-nova/       # @euler/ui-nova    (base-nova console primitives; components.json)
│   ├── ui-luma/       # @euler/ui-luma    (base-luma consumer primitives; components.json)
│   └── console-kit/   # @euler/console-kit (admin console kit; depends on nova + core)
├── examples/smoke/    # verification gate (not published)
├── .changeset/        # changesets config
├── tsconfig.base.json # shared compiler options
└── .npmrc             # @euler scope -> Nexus registry
```

## License

Apache-2.0 — see [LICENSE](LICENSE).
