# @euler/console-kit

Euler admin-console building blocks, layered on [`@euler/ui-nova`](../ui-nova/README.md)
and [`@euler/ui-core`](../ui-core/README.md):

- **components** — `DataTable`, `FilterPanel`, `DetailLayout`, `InfoDescriptions`,
  `AntdAppRoute` (the antd `<App>` boundary for business routes).
- **table** — the `tableLayout` toolkit: column-width measurement, action/overflow
  splitting, two-line & ellipsis cells, editable cells, and
  `configureTableErrorExtractor`.
- **layout** — `ConsoleShell` (the configurable sidebar + inset-header + breadcrumb
  chrome), `PageTitleContext` and `usePageTitle`.
- **i18n** — `createConsoleI18n` (locale negotiation, antd locale mapping, and a
  deep-merge of `@euler/ui-nova` a11y strings + console shell strings + your app bundle),
  plus locale-aware `fmtDateTime` / `fmtDate` / `fmtCalendarDate` and column-width
  helpers.

Ships compiled ESM, TypeScript declarations, and self-loading precompiled CSS;
see [`euler-ui`](../../README.md) for the internal development workflow.
Consuming apps no longer compile library sources.

## Install

```ini
@euler:registry=https://repo.eulerproject.io/repository/euler-npm-registry/
```

```sh
npm install @euler/console-kit   # pulls @euler/ui-nova + @euler/ui-core automatically
```

Shared peer dependencies: `react`, `react-dom`, `antd`, `i18next`,
`react-i18next`, and `react-router`. Internal implementation dependencies such
as icons are declared directly by the package. `antd` types and React Context
are part of the public API contract and must use a compatible version.

## Consuming in Apps

Keep your standard React/CSS build pipeline and import components from either the root barrel (`@euler/console-kit`) or feature subpaths (`components`, `layout`, `table`, `i18n`). Styled entry points automatically import `@euler/ui-core/theme.css`, `@euler/ui-core/base.css`, `@euler/ui-nova/styles.css`, and deduplicated console styles. No manual CSS imports, `eulerUI()`, library `@source` scanning, or `optimizeDeps` exclusions are needed. Your app's own Tailwind setup continues to work independently.

## i18n bootstrap

```ts
import { createConsoleI18n } from '@euler/console-kit/i18n';
import en from './locales/en.json';
import zhHans from './locales/zh-Hans.json';

export const consoleI18n = createConsoleI18n({
  storageKey: 'admin.locale',
  supportedLocales: ['zh-Hans', 'en'],  // order drives the switcher
  defaultLocale: 'en',
  resources: { en, 'zh-Hans': zhHans },  // app bundle wins on conflicts
});
```

`@euler/ui-nova` a11y strings and the console shell strings (`common.*`, `descriptions.*`,
`breadcrumb.*`, `header.*`, `language.*`) are merged in automatically; the app only
supplies `nav.*`, business namespaces, and any overrides (e.g. `header.logout_error`).

## ConsoleShell

The chrome is configured entirely by props — the app owns the parts that differ:

```tsx
import { ConsoleShell, type MenuItem, type CurrentUser } from '@euler/console-kit/layout';

<ConsoleShell
  menuItems={menuItems}          // built from t('nav.*'), rebuilt on language change
  brand={<Brand className="size-4" />}
  siteName="User Center"         // <meta name="site-name"> overrides when present
  homeTo="/"
  currentUser={currentUser}      // app-sourced (fetch / store)
  userLoading={userLoading}
  consoleI18n={consoleI18n}
  logoutDialog={({ open, onCancel }) => <MyLogoutModal open={open} onCancel={onCancel} />}
/>
```

The logout protocol is intentionally NOT built in: pass your own dialog (Spring
Security form + CSRF, JWT + store, ...) through the `logoutDialog` slot.

## Table error extraction

`tableLayout`'s editable-cell save handler defaults to `err.message`. Apps with a
richer transport inject their own once at bootstrap:

```ts
import { configureTableErrorExtractor } from '@euler/console-kit/table';
configureTableErrorExtractor(extractApiError);  // e.g. an axios-aware extractor
```
