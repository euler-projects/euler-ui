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

**Source-distributed**: ships raw `.tsx` / `.ts` / `.css`, compiled by the consuming
app's Vite. Part of the [`euler-ui`](../../README.md) monorepo.

## Install

```ini
@euler:registry=https://repo.eulerproject.io/repository/euler-npm-registry/
```

```sh
npm install @euler/console-kit   # pulls @euler/ui-nova + @euler/ui-core automatically
```

Peer dependencies the app must provide: `react`, `react-dom`, `antd`,
`@ant-design/icons`, `i18next`, `react-i18next`, `@fluent/langneg`, `lucide-react`,
`react-router` (plus the peers of `@euler/ui-nova` and `@euler/ui-core`).

## Consumer setup (Tailwind v4 + Vite)

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@euler/ui-core/theme.css";
@source "../node_modules/@euler/ui-core/src";
@source "../node_modules/@euler/ui-nova/src";
@source "../node_modules/@euler/console-kit/src";
```

```ts
// vite.config.ts
optimizeDeps: { exclude: ['@euler/ui-core', '@euler/ui-nova', '@euler/console-kit'] },
resolve: { dedupe: ['react', 'react-dom'] },
```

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
