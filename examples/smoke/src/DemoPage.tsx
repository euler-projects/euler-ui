import type { TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import { Button as NovaButton } from '@euler-ui/nova/button';
import { Button as LumaButton } from '@euler-ui/luma/button';
import { DataTable } from '@euler-ui/console-kit/components';
import { CELL_PADDING } from '@euler-ui/console-kit/table';

interface Row {
  id: string;
  name: string;
}

const columns: TableColumnsType<Row> = [
  { title: 'Name', dataIndex: 'name', key: 'name' },
];

const data: Row[] = [
  { id: '1', name: 'Alpha' },
  { id: '2', name: 'Beta' },
];

// Exercises all three packages through the real Vite + Tailwind build:
// @euler-ui/nova (rounded-rect Button), @euler-ui/luma (capsule Button),
// @euler-ui/console-kit (DataTable + table toolkit). The two button rows make the
// nova-vs-luma shape difference visible side by side.
export function DemoPage(): React.ReactElement {
  const { t } = useTranslation();
  return (
    <div style={{ padding: CELL_PADDING }}>
      <h2 className="text-lg font-medium">{t('nav.demo')}</h2>
      <div className="mb-4 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="w-24 text-xs text-muted-foreground">base-nova</span>
          <NovaButton>{t('common.save')}</NovaButton>
          <NovaButton variant="outline">{t('common.cancel')}</NovaButton>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-24 text-xs text-muted-foreground">base-luma</span>
          <LumaButton>{t('common.save')}</LumaButton>
          <LumaButton variant="outline">{t('common.cancel')}</LumaButton>
        </div>
      </div>
      <DataTable<Row> columns={columns} dataSource={data} rowKey="id" />
    </div>
  );
}
