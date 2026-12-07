import { DataTable, fmtDateTime, usePageTitle, type DataTableProps } from '@euler-ui/console-kit';
const rows: DataTableProps<{ id: string }> = { dataSource: [{ id: '1' }], rowKey: 'id' };
const formatted: string = fmtDateTime('2026-01-01T00:00:00Z');
const table = <DataTable {...rows} />;
// @ts-expect-error Row generic type parameter must be preserved.
const invalid: DataTableProps<{ id: string }> = { dataSource: [{ id: 1 }] };
void [table, formatted, usePageTitle, invalid];
