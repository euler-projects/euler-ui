import { DataTable, type DataTableProps } from '@euler/console-kit/components';
const rows: DataTableProps<{ id: string }> = { dataSource: [{ id: '1' }], rowKey: 'id' };
const table = <DataTable {...rows} />;
// @ts-expect-error Row generic type parameter must be preserved.
const invalid: DataTableProps<{ id: string }> = { dataSource: [{ id: 1 }] };
void [table, invalid];
