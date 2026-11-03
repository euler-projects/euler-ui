import { negotiateLanguages } from '@fluent/langneg';

/**
 * Locale-negotiation helpers, parameterized by the locales an app ships.
 *
 * Tags follow BCP 47 and are used as-is in resource file names, the i18next
 * instance, localStorage and document.documentElement.lang. The array order
 * drives the language-switcher listing; add a locale here (plus a matching
 * resource bundle) when it is translated.
 */
export interface LocaleMatcher {
  readonly supportedLocales: readonly string[];
  readonly defaultLocale: string;
  /**
   * Pick the best matching supported locale for the given requested locales
   * (e.g. navigator.languages). Delegated to @fluent/langneg, which carries a
   * CLDR likely-subtags subset and so handles `zh-CN` / `zh-SG` -> `zh-Hans`,
   * `en-GB` -> `en`, automatically.
   */
  resolveLocale(
    requested: readonly string[] | string | null | undefined,
  ): string;
  /** Check whether a tag is one of the supported locales. */
  isSupported(tag: string | null | undefined): tag is string;
}

/**
 * Build the locale matcher for a concrete set of supported locales. Kept as a
 * factory (instead of module constants) so each consuming app owns its own
 * locale list and ordering.
 */
export function createLocaleMatcher(
  supportedLocales: readonly string[],
  defaultLocale: string,
): LocaleMatcher {
  const resolveLocale = (
    requested: readonly string[] | string | null | undefined,
  ): string => {
    const list =
      Array.isArray(requested) && requested.length > 0
        ? requested
        : [defaultLocale];
    const [best] = negotiateLanguages(list, supportedLocales, {
      defaultLocale,
      strategy: 'matching',
    });
    return best ?? defaultLocale;
  };

  const isSupported = (tag: string | null | undefined): tag is string =>
    typeof tag === 'string' && supportedLocales.includes(tag);

  return { supportedLocales, defaultLocale, resolveLocale, isSupported };
}
