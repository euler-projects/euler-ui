import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Gauge, LayoutTemplate, Table2 } from 'lucide-react';
import {
  ConsoleShell,
  type MenuItem,
  type CurrentUser,
} from '@euler-ui/console-kit/layout';
import { consoleI18n } from './i18n';

const currentUser: CurrentUser = {
  username: 'smoke',
  authorities: [{ authority: 'admin' }],
};

// Supplies the project-specific props the shell does not own: the nav tree,
// brand, principal and a stub logout dialog (real apps inject their own
// protocol — Spring Security form + CSRF, or JWT + store).
export function SmokeShell(): React.ReactElement {
  const { t, i18n } = useTranslation();
  const menuItems = useMemo<MenuItem[]>(
    () => [
      { key: '/demo', icon: Gauge, label: t('nav.demo'), to: '/demo' },
      {
        key: '/detail-layout',
        icon: LayoutTemplate,
        label: t('nav.detail_layout'),
        to: '/detail-layout',
      },
      {
        key: '/data-table',
        icon: Table2,
        label: t('nav.data_table'),
        to: '/data-table',
      },
    ],
    [t, i18n.language],
  );
  return (
    <ConsoleShell
      menuItems={menuItems}
      brand={<Gauge className="size-4" />}
      siteName="Smoke"
      homeTo="/"
      currentUser={currentUser}
      consoleI18n={consoleI18n}
      logoutDialog={({ open, onCancel }) =>
        open ? (
          <div role="dialog" onClick={onCancel}>
            logout-slot:open (click to close)
          </div>
        ) : null
      }
    />
  );
}
