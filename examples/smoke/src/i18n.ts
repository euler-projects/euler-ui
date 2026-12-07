import { createConsoleI18n } from '@euler-ui/console-kit/i18n';
import en from './locales/en.json';
import zhHans from './locales/zh-Hans.json';

// Initializes the i18next default singleton and merges, per locale:
//   @euler-ui/nova a11y strings -> console-kit shell strings -> this app bundle.
export const consoleI18n = createConsoleI18n({
  storageKey: 'smoke.locale',
  supportedLocales: ['en', 'zh-Hans'],
  defaultLocale: 'en',
  resources: { en, 'zh-Hans': zhHans },
});
