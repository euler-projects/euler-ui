import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
// Import the pure-ESM builds (antd/locale/* are CJS shims that need bundler
// interop; consumers linking this package as source may not pre-bundle them).
import enUS from 'antd/es/locale/en_US';
import zhCN from 'antd/es/locale/zh_CN';
import type { Locale } from 'antd/es/locale';

import { uiResources } from '@euler-ui/nova/i18n';
import { createLocaleMatcher, type LocaleMatcher } from '@euler-ui/core/i18n';
import shellEn from './en.json';
import shellZhHans from './zh-Hans.json';

/**
 * antd locale object per exposed tag — the single bridge from the app's BCP 47
 * tag to antd's underscore-style locale module. Apps supporting more locales
 * pass extra entries via `ConsoleI18nConfig.antdLocales`.
 */
const ANTD_LOCALES: Record<string, Locale> = {
  en: enUS,
  'zh-Hans': zhCN,
};

/** console-kit's own shell strings: common / descriptions / breadcrumb / header / language. */
const SHELL_RESOURCES: Record<string, Bundle> = {
  en: shellEn,
  'zh-Hans': shellZhHans,
};

type Bundle = Record<string, unknown>;

function isPlainObject(v: unknown): v is Bundle {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Recursive plain-object merge; later sources win. Arrays/scalars overwrite. */
function deepMerge(target: Bundle, ...sources: (Bundle | undefined)[]): Bundle {
  for (const src of sources) {
    if (!src) continue;
    for (const key of Object.keys(src)) {
      const sv = src[key];
      const tv = target[key];
      if (isPlainObject(sv) && isPlainObject(tv)) {
        deepMerge(tv, sv);
      } else {
        target[key] = sv;
      }
    }
  }
  return target;
}

export interface ConsoleI18nConfig {
  /** localStorage key persisting the user's locale choice. */
  storageKey: string;
  /** Locales the app ships; array order drives the language switcher. */
  supportedLocales: readonly string[];
  /** Fallback when nothing requested matches; must be one of supportedLocales. */
  defaultLocale: string;
  /** App translation bundles: locale tag -> `translation` namespace object. */
  resources: Record<string, Bundle>;
  /** Extra/override antd locale objects for tags beyond the built-in en / zh-Hans. */
  antdLocales?: Record<string, Locale>;
}

export interface ConsoleI18n {
  /** The configured i18next default singleton (also importable from 'i18next'). */
  i18n: typeof i18n;
  supportedLocales: readonly string[];
  defaultLocale: string;
  /** Switch the active locale, persist it and sync <html lang>. Unsupported tags are ignored. */
  setLocale(tag: string): void;
  /** antd locale object for a tag, falling back to the default locale's. */
  getAntdLocale(tag: string): Locale;
}

function pickInitial(matcher: LocaleMatcher, storageKey: string): string {
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (matcher.isSupported(stored)) return stored;
  } catch {
    /* ignore unavailable localStorage (privacy mode / SSR) */
  }
  const requested =
    typeof navigator !== 'undefined'
      ? (navigator.languages ?? [navigator.language].filter(Boolean))
      : [];
  return matcher.resolveLocale(requested);
}

/**
 * Build and initialize the console's i18next instance.
 *
 * Resources are deep-merged per locale in this order (later wins):
 *   1. `@euler-ui/nova` accessibility strings (common.close/more, shell.sidebar_*)
 *   2. console-kit shell strings (common.*, descriptions.*, breadcrumb.*, header.*, language.*)
 *   3. the app's own bundle (nav.*, business namespaces, header.logout_error, ...)
 *
 * so an app only supplies what is genuinely project-specific and can override
 * any shell default by redefining the key.
 */
export function createConsoleI18n(config: ConsoleI18nConfig): ConsoleI18n {
  const { storageKey, supportedLocales, defaultLocale, resources } = config;
  const matcher = createLocaleMatcher(supportedLocales, defaultLocale);
  const antdMap: Record<string, Locale> = {
    ...ANTD_LOCALES,
    ...(config.antdLocales ?? {}),
  };

  const merged: Record<string, { translation: Bundle }> = {};
  for (const tag of supportedLocales) {
    merged[tag] = {
      translation: deepMerge(
        {},
        uiResources[tag],
        SHELL_RESOURCES[tag],
        resources[tag],
      ),
    };
  }

  const initialLocale = pickInitial(matcher, storageKey);

  void i18n.use(initReactI18next).init({
    resources: merged,
    lng: initialLocale,
    fallbackLng: defaultLocale,
    supportedLngs: [...supportedLocales],
    load: 'currentOnly',
    interpolation: { escapeValue: false },
    returnNull: false,
  });

  if (typeof document !== 'undefined') {
    document.documentElement.lang = initialLocale;
  }

  function setLocale(tag: string): void {
    if (!matcher.isSupported(tag)) return;
    void i18n.changeLanguage(tag);
    try {
      window.localStorage.setItem(storageKey, tag);
    } catch {
      /* ignore quota / privacy errors */
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = tag;
    }
  }

  function getAntdLocale(tag: string): Locale {
    return antdMap[tag] ?? antdMap[defaultLocale]!;
  }

  return { i18n, supportedLocales, defaultLocale, setLocale, getAntdLocale };
}

export { createLocaleMatcher, type LocaleMatcher } from '@euler-ui/core/i18n';
export * from './datetime';
