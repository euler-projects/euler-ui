import { useMemo, useState } from 'react';
import type { ReactElement } from 'react';
import {
  App as AntdApp,
  Button,
  Card,
  Input,
  Segmented,
  Select,
  Slider,
  Space,
  Tag,
  Typography,
} from 'antd';
import type { TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import {
  DataTable,
  FilterField,
  ToolbarField,
} from '@euler-ui/console-kit/components';

const PRESET_WIDTHS = [
  { label: '288px (SE)', value: 288 },
  { label: '343px (iPhone)', value: 343 },
  { label: '414px (Plus)', value: 414 },
  { label: '560px (Medium)', value: 560 },
  { label: '768px (Wide)', value: 768 },
  { label: '1040px (Desktop)', value: 1040 },
  { label: '100%', value: 0 },
];

interface SampleRow {
  id: string;
  region: string;
  startDate: string;
  price: string;
  status: 'ACTIVE' | 'SCHEDULED';
}

const SAMPLE_ROWS: SampleRow[] = [
  { id: '1', region: 'HKG', startDate: '2026-01-01', price: '18.00 HKD', status: 'ACTIVE' },
  { id: '2', region: 'SGP', startDate: '2026-01-01', price: '3.98 SGD', status: 'ACTIVE' },
  { id: '3', region: 'JPN', startDate: '2026-04-01', price: '480 JPY', status: 'SCHEDULED' },
  { id: '4', region: 'USA', startDate: '2026-04-01', price: '2.99 USD', status: 'SCHEDULED' },
];

export function DataTablePlaygroundPage(): ReactElement {
  const { t } = useTranslation();
  const { message } = AntdApp.useApp();

  const [viewportWidth, setViewportWidth] = useState<number>(343);
  const [viewMode, setViewMode] = useState<'window' | 'region'>('window');
  const [windowVal, setWindowVal] = useState<string>('w1');
  const [localeVal, setLocaleVal] = useState<string | undefined>(undefined);
  const [statusVal, setStatusVal] = useState<string | undefined>(undefined);
  const [queryVal, setQueryVal] = useState<string>('');

  const columns = useMemo<TableColumnsType<SampleRow>>(
    () => [
      { title: t('table_demo.col_region'), dataIndex: 'region', key: 'region', width: 120 },
      { title: t('table_demo.col_start'), dataIndex: 'startDate', key: 'startDate', width: 130 },
      { title: t('table_demo.col_price'), dataIndex: 'price', key: 'price', width: 120 },
      {
        title: t('table_demo.col_status'),
        dataIndex: 'status',
        key: 'status',
        width: 110,
        render: (v: SampleRow['status']) => (
          <Tag color={v === 'ACTIVE' ? 'green' : 'blue'}>{v}</Tag>
        ),
      },
    ],
    [t],
  );

  const simulatedSurfaceStyle =
    viewportWidth > 0
      ? {
          boxSizing: 'content-box' as const,
          width: viewportWidth,
          border: '1px dashed #91caff',
          borderRadius: 10,
          padding: 12,
          background: '#ffffff',
          transition: 'width 160ms ease',
        }
      : {
          boxSizing: 'border-box' as const,
          width: '100%',
          border: '1px dashed #d9d9d9',
          borderRadius: 10,
          padding: 12,
          background: '#ffffff',
        };

  const notifyRefresh = (label: string, filter?: Record<string, unknown>) => {
    const keys = filter ? Object.keys(filter).filter((k) => filter[k] != null && filter[k] !== '') : [];
    message.info(
      keys.length > 0
        ? t('table_demo.msg_refreshed_filter', { name: label, count: keys.length })
        : t('table_demo.msg_refreshed', { name: label }),
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Card size="small" title={t('table_demo.controls_title')}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
            <Typography.Text strong>{t('detail_demo.width_preset')}</Typography.Text>
            <Space size={[6, 6]} wrap>
              {PRESET_WIDTHS.map((preset) => (
                <Button
                  key={preset.label}
                  size="small"
                  type={viewportWidth === preset.value ? 'primary' : 'default'}
                  onClick={() => setViewportWidth(preset.value)}
                >
                  {preset.label}
                </Button>
              ))}
            </Space>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, maxWidth: 680 }}>
            <Typography.Text style={{ whiteSpace: 'nowrap' }}>
              {t('detail_demo.slider_width')}
            </Typography.Text>
            <div style={{ flex: 1 }}>
              <Slider
                min={260}
                max={1120}
                step={1}
                value={viewportWidth || 1040}
                onChange={(val) => setViewportWidth(val)}
                marks={{
                  288: '288',
                  343: '343',
                  480: '480',
                  768: '768',
                  1040: '1040',
                }}
              />
            </div>
            <Typography.Text code style={{ minWidth: 64, textAlign: 'right' }}>
              {viewportWidth > 0 ? `${viewportWidth}px` : '100%'}
            </Typography.Text>
          </div>
        </div>
      </Card>

      {/* Scenario 1: Segmented + wide ToolbarField */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: 8 }}>
          <Typography.Text strong style={{ fontSize: 13 }}>
            {t('table_demo.s1_name')}
          </Typography.Text>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {t('table_demo.s1_hint')}
          </Typography.Text>
        </div>
        <div style={{ overflowX: 'auto', paddingBottom: 2 }}>
          <div data-table-scenario="segmented-field" style={simulatedSurfaceStyle}>
            <DataTable<SampleRow>
              rowKey="id"
              columns={columns}
              dataSource={SAMPLE_ROWS}
              pagination={false}
              onRefresh={() => notifyRefresh('S1')}
              leading={
                <>
                  <Segmented<'window' | 'region'>
                    value={viewMode}
                    onChange={setViewMode}
                    options={[
                      { value: 'window', label: t('table_demo.view_by_window') },
                      { value: 'region', label: t('table_demo.view_by_region') },
                    ]}
                  />
                  <ToolbarField
                    label={
                      viewMode === 'window'
                        ? t('table_demo.label_window')
                        : t('table_demo.label_region')
                    }
                    width={280}
                  >
                    <Select
                      showSearch
                      value={windowVal}
                      onChange={setWindowVal}
                      options={[
                        { value: 'w1', label: t('table_demo.opt_window_1') },
                        { value: 'w2', label: t('table_demo.opt_window_2') },
                      ]}
                    />
                  </ToolbarField>
                </>
              }
            />
          </div>
        </div>
      </div>

      {/* Scenario 2: Multiple ToolbarFields */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: 8 }}>
          <Typography.Text strong style={{ fontSize: 13 }}>
            {t('table_demo.s2_name')}
          </Typography.Text>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {t('table_demo.s2_hint')}
          </Typography.Text>
        </div>
        <div style={{ overflowX: 'auto', paddingBottom: 2 }}>
          <div data-table-scenario="multi-fields" style={simulatedSurfaceStyle}>
            <DataTable<SampleRow>
              rowKey="id"
              columns={columns}
              dataSource={SAMPLE_ROWS}
              pagination={false}
              onRefresh={() => notifyRefresh('S2')}
              leading={
                <>
                  <ToolbarField label={t('table_demo.label_keyword')} width={200}>
                    <Input
                      allowClear
                      placeholder={t('common.search')}
                      value={queryVal}
                      onChange={(e) => setQueryVal(e.target.value)}
                    />
                  </ToolbarField>
                  <ToolbarField label={t('table_demo.label_locale')} width={180}>
                    <Select
                      allowClear
                      placeholder={t('table_demo.all_options')}
                      value={localeVal}
                      onChange={setLocaleVal}
                      options={[
                        { value: 'en-US', label: 'en-US' },
                        { value: 'zh-Hans', label: 'zh-Hans' },
                        { value: 'ja-JP', label: 'ja-JP' },
                      ]}
                    />
                  </ToolbarField>
                  <ToolbarField label={t('table_demo.label_status')} width={140}>
                    <Select
                      allowClear
                      placeholder={t('table_demo.all_options')}
                      value={statusVal}
                      onChange={setStatusVal}
                      options={[
                        { value: 'ACTIVE', label: 'ACTIVE' },
                        { value: 'SCHEDULED', label: 'SCHEDULED' },
                      ]}
                    />
                  </ToolbarField>
                </>
              }
            />
          </div>
        </div>
      </div>

      {/* Scenario 3: Crowded toolbar + collapsible FilterPanel (with span=2) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: 8 }}>
          <Typography.Text strong style={{ fontSize: 13 }}>
            {t('table_demo.s3_name')}
          </Typography.Text>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {t('table_demo.s3_hint')}
          </Typography.Text>
        </div>
        <div style={{ overflowX: 'auto', paddingBottom: 2 }}>
          <div data-table-scenario="toolbar-and-filters" style={simulatedSurfaceStyle}>
            <DataTable<SampleRow>
              rowKey="id"
              columns={columns}
              dataSource={SAMPLE_ROWS}
              pagination={false}
              onRefresh={(f) => notifyRefresh('S3', f)}
              onFilterApply={(f) => notifyRefresh('S3', f)}
              leading={
                <>
                  <Button type="primary" onClick={() => message.info(t('table_demo.btn_create'))}>
                    {t('table_demo.btn_create')}
                  </Button>
                  <Button onClick={() => message.info(t('table_demo.btn_import'))}>
                    {t('table_demo.btn_import')}
                  </Button>
                  <Button onClick={() => message.info(t('table_demo.btn_export'))}>
                    {t('table_demo.btn_export')}
                  </Button>
                </>
              }
              filters={
                <>
                  <FilterField name="region" label={t('table_demo.col_region')}>
                    <Input allowClear />
                  </FilterField>
                  <FilterField name="status" label={t('table_demo.col_status')}>
                    <Select
                      allowClear
                      options={[
                        { value: 'ACTIVE', label: 'ACTIVE' },
                        { value: 'SCHEDULED', label: 'SCHEDULED' },
                      ]}
                    />
                  </FilterField>
                  <FilterField
                    name="notes"
                    label={t('table_demo.label_notes')}
                    span={2}
                  >
                    <Input allowClear placeholder={t('table_demo.placeholder_span2')} />
                  </FilterField>
                </>
              }
            />
          </div>
        </div>
      </div>

      {/* Scenario 4: Single button + ControlBar */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: 8 }}>
          <Typography.Text strong style={{ fontSize: 13 }}>
            {t('table_demo.s4_name')}
          </Typography.Text>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {t('table_demo.s4_hint')}
          </Typography.Text>
        </div>
        <div style={{ overflowX: 'auto', paddingBottom: 2 }}>
          <div data-table-scenario="simple" style={simulatedSurfaceStyle}>
            <DataTable<SampleRow>
              rowKey="id"
              columns={columns}
              dataSource={SAMPLE_ROWS}
              pagination={false}
              onRefresh={() => notifyRefresh('S4')}
              leading={
                <Button type="primary" onClick={() => message.info(t('table_demo.btn_create'))}>
                  {t('table_demo.btn_create')}
                </Button>
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}
