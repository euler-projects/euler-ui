/**
 * Barrel for @euler-ui/core's Lucide-compatible custom-icon factory.
 *
 * Project-specific brand icons stay in each app; only the reusable
 * `createIcon` factory and its types live here:
 *   import { createIcon } from '@euler-ui/core/icons';
 *
 * Add an app icon by calling createIcon(name, paths) in the app's own
 * icons directory, keeping the file/name kebab-case and the export
 * PascalCase so React devtools + lint conventions match lucide-react.
 */
export { createIcon } from './create-icon';
export type { CustomIconProps, IconPath } from './create-icon';
