import en from './en.json';
import zhHans from './zh-Hans.json';

/**
 * Accessibility / shell strings that @euler-ui/nova primitives render through
 * react-i18next:
 *   - sheet.tsx      -> common.close
 *   - breadcrumb.tsx -> common.more
 *   - sidebar.tsx    -> shell.sidebar_title / _description / _toggle
 *
 * These are PARTIAL `translation`-namespace bundles. A consuming app — or
 * @euler-ui/console-kit's `createConsoleI18n` — deep-merges them under its own
 * resources so the primitives resolve their sr-only labels. Merge order is
 * ui first, app on top, so an app that defines the same key wins.
 */
export const uiEn = en;
export const uiZhHans = zhHans;

/** Locale tag -> partial translation bundle, for programmatic merging. */
export const uiResources: Record<string, Record<string, unknown>> = {
  en,
  'zh-Hans': zhHans,
};
