import { useMemo, useState } from 'react';
import type { ReactElement } from 'react';
import {
  App as AntdApp,
  Button,
  Card,
  Divider,
  Input,
  Segmented,
  Slider,
  Space,
  Switch,
  Tag,
  Typography,
} from 'antd';
import {
  CopyOutlined,
  DeleteOutlined,
  DownloadOutlined,
  PlusOutlined,
  ReloadOutlined,
  StopOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import {
  DetailLayout,
  DETAIL_HEADER_MEDIUM_MIN,
  DETAIL_HEADER_WIDE_MIN,
  type DetailAction,
  type DetailTitleOverflow,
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

interface CustomActionItem {
  key: string;
  label: string;
  primary: boolean;
  danger: boolean;
  disabled: boolean;
}

function tierBadge(width: number): { label: string; color: string } {
  if (width === 0) return { label: 'Fluid (100%)', color: 'default' };
  if (width >= DETAIL_HEADER_WIDE_MIN) {
    return {
      label: `Wide (>= ${DETAIL_HEADER_WIDE_MIN}px · 50/50 floor)`,
      color: 'blue',
    };
  }
  if (width >= DETAIL_HEADER_MEDIUM_MIN) {
    return {
      label: `Medium (${DETAIL_HEADER_MEDIUM_MIN}-${DETAIL_HEADER_WIDE_MIN - 1}px · 62% title floor)`,
      color: 'cyan',
    };
  }
  return {
    label: `Narrow (< ${DETAIL_HEADER_MEDIUM_MIN}px · title-first, smart 1-button)`,
    color: 'orange',
  };
}

export function DetailLayoutPlaygroundPage(): ReactElement {
  const { t } = useTranslation();
  const { message } = AntdApp.useApp();

  const [viewportWidth, setViewportWidth] = useState<number>(343);
  const [titleOverflow, setTitleOverflow] =
    useState<DetailTitleOverflow>('ellipsis');
  const [narrowSmartPrimary, setNarrowSmartPrimary] = useState<boolean>(true);
  const [syncLoading, setSyncLoading] = useState<boolean>(false);

  // Interactive custom sandbox state
  const [customTitle, setCustomTitle] = useState<string>(
    t('detail_demo.custom_default_title'),
  );
  const [customActions, setCustomActions] = useState<CustomActionItem[]>([
    {
      key: 'publish',
      label: t('detail_demo.action_publish'),
      primary: true,
      danger: false,
      disabled: false,
    },
    {
      key: 'export',
      label: t('detail_demo.action_export'),
      primary: false,
      danger: false,
      disabled: false,
    },
    {
      key: 'archive',
      label: t('detail_demo.action_archive'),
      primary: false,
      danger: false,
      disabled: false,
    },
    {
      key: 'delete',
      label: t('detail_demo.action_delete'),
      primary: false,
      danger: true,
      disabled: false,
    },
  ]);

  const narrowMax = narrowSmartPrimary ? 1 : 0;

  const triggerSync = () => {
    setSyncLoading(true);
    message.loading({ content: t('detail_demo.msg_syncing'), key: 'sync' });
    window.setTimeout(() => {
      setSyncLoading(false);
      message.success({ content: t('detail_demo.msg_synced'), key: 'sync' });
    }, 1200);
  };

  const notify = (label: string) => {
    message.info(t('detail_demo.msg_clicked', { action: label }));
  };

  const scenarios = useMemo<
    Array<{
      id: string;
      name: string;
      hint: string;
      title: string;
      actions?: DetailAction[];
    }>
  >(
    () => [
      {
        id: 'short-title-3',
        name: t('detail_demo.s1_name'),
        hint: t('detail_demo.s1_hint'),
        title: 'Alpha Service',
        actions: [
          {
            key: 'sync',
            label: t('detail_demo.action_sync_data'),
            primary: true,
            icon: <SyncOutlined />,
            loading: syncLoading,
            onClick: triggerSync,
          },
          {
            key: 'settings',
            label: t('detail_demo.action_settings'),
            onClick: () => notify(t('detail_demo.action_settings')),
          },
          {
            key: 'delete',
            label: t('detail_demo.action_delete'),
            danger: true,
            icon: <DeleteOutlined />,
            confirm: {
              title: t('detail_demo.confirm_delete_title'),
              description: t('detail_demo.confirm_delete_desc'),
            },
            onClick: () => notify(t('detail_demo.action_delete')),
          },
        ],
      },
      {
        id: 'long-title-1',
        name: t('detail_demo.s2_name'),
        hint: t('detail_demo.s2_hint'),
        title: t('detail_demo.s2_title'),
        actions: [
          {
            key: 'sync',
            label: t('detail_demo.action_sync_data'),
            primary: true,
            loading: syncLoading,
            onClick: triggerSync,
          },
        ],
      },
      {
        id: 'identifier-4',
        name: t('detail_demo.s3_name'),
        hint: t('detail_demo.s3_hint'),
        title: 'io.example.platform.workspace.billing.annual.enterprise.2026',
        actions: [
          {
            key: 'save',
            label: t('detail_demo.action_save_config'),
            primary: true,
            onClick: () => notify(t('detail_demo.action_save_config')),
          },
          {
            key: 'export',
            label: t('detail_demo.action_export_json'),
            icon: <DownloadOutlined />,
            onClick: () => notify(t('detail_demo.action_export_json')),
          },
          {
            key: 'copy',
            label: t('detail_demo.action_copy_id'),
            icon: <CopyOutlined />,
            onClick: () => notify(t('detail_demo.action_copy_id')),
          },
          {
            key: 'disable',
            label: t('detail_demo.action_disable'),
            danger: true,
            confirm: {
              title: t('detail_demo.confirm_disable_title'),
              description: t('detail_demo.confirm_disable_desc'),
            },
            onClick: () => notify(t('detail_demo.action_disable')),
          },
        ],
      },
      {
        id: 'medium-title-3',
        name: t('detail_demo.s4_name'),
        hint: t('detail_demo.s4_hint'),
        title: 'Project Horizon',
        actions: [
          {
            key: 'sync',
            label: t('detail_demo.action_sync_data'),
            primary: true,
            onClick: () => notify(t('detail_demo.action_sync_data')),
          },
          {
            key: 'settings',
            label: t('detail_demo.action_settings'),
            onClick: () => notify(t('detail_demo.action_settings')),
          },
          {
            key: 'delete',
            label: t('detail_demo.action_delete'),
            danger: true,
            confirm: {
              title: t('detail_demo.confirm_delete_title'),
              description: t('detail_demo.confirm_delete_desc'),
            },
            onClick: () => notify(t('detail_demo.action_delete')),
          },
        ],
      },
      {
        id: 'no-primary-multi-danger',
        name: t('detail_demo.s5_name'),
        hint: t('detail_demo.s5_hint'),
        title: t('detail_demo.s5_title'),
        actions: [
          {
            key: 'rotate',
            label: t('detail_demo.action_rotate_key'),
            icon: <ReloadOutlined />,
            onClick: () => notify(t('detail_demo.action_rotate_key')),
          },
          {
            key: 'logs',
            label: t('detail_demo.action_view_logs'),
            onClick: () => notify(t('detail_demo.action_view_logs')),
          },
          {
            key: 'revoke',
            label: t('detail_demo.action_revoke'),
            danger: true,
            confirm: {
              title: t('detail_demo.confirm_revoke_title'),
            },
            onClick: () => notify(t('detail_demo.action_revoke')),
          },
          {
            key: 'delete',
            label: t('detail_demo.action_delete'),
            danger: true,
            confirm: {
              title: t('detail_demo.confirm_delete_title'),
              description: t('detail_demo.confirm_delete_desc'),
            },
            onClick: () => notify(t('detail_demo.action_delete')),
          },
        ],
      },
      {
        id: 'primary-danger',
        name: t('detail_demo.s6_name'),
        hint: t('detail_demo.s6_hint'),
        title: t('detail_demo.s6_title'),
        actions: [
          {
            key: 'terminate',
            label: t('detail_demo.action_terminate'),
            primary: true,
            danger: true,
            icon: <StopOutlined />,
            confirm: {
              title: t('detail_demo.confirm_terminate_title'),
              description: t('detail_demo.confirm_terminate_desc'),
            },
            onClick: () => notify(t('detail_demo.action_terminate')),
          },
          {
            key: 'logs',
            label: t('detail_demo.action_view_logs'),
            onClick: () => notify(t('detail_demo.action_view_logs')),
          },
          {
            key: 'export',
            label: t('detail_demo.action_export_json'),
            onClick: () => notify(t('detail_demo.action_export_json')),
          },
        ],
      },
      {
        id: 'primary-declared-last',
        name: t('detail_demo.s7_name'),
        hint: t('detail_demo.s7_hint'),
        title: t('detail_demo.s7_title'),
        actions: [
          {
            key: 'delete',
            label: t('detail_demo.action_delete'),
            danger: true,
            onClick: () => notify(t('detail_demo.action_delete')),
          },
          {
            key: 'logs',
            label: t('detail_demo.action_view_logs'),
            onClick: () => notify(t('detail_demo.action_view_logs')),
          },
          {
            key: 'reset',
            label: t('detail_demo.action_reset_password'),
            primary: true,
            onClick: () => notify(t('detail_demo.action_reset_password')),
          },
        ],
      },
      {
        id: 'ultra-long-buttons',
        name: t('detail_demo.s8_name'),
        hint: t('detail_demo.s8_hint'),
        title: t('detail_demo.s8_title'),
        actions: [
          {
            key: 'long-sync',
            label: t('detail_demo.action_long_primary'),
            primary: true,
            icon: <SyncOutlined />,
            onClick: () => notify(t('detail_demo.action_long_primary')),
          },
          {
            key: 'long-export',
            label: t('detail_demo.action_long_secondary'),
            icon: <DownloadOutlined />,
            onClick: () => notify(t('detail_demo.action_long_secondary')),
          },
          {
            key: 'delete',
            label: t('detail_demo.action_delete'),
            danger: true,
            confirm: {
              title: t('detail_demo.confirm_delete_title'),
              description: t('detail_demo.confirm_delete_desc'),
            },
            onClick: () => notify(t('detail_demo.action_delete')),
          },
        ],
      },
      {
        id: 'no-actions',
        name: t('detail_demo.s9_name'),
        hint: t('detail_demo.s9_hint'),
        title: t('detail_demo.s9_title'),
      },
    ],
    [t, syncLoading],
  );

  const badge = tierBadge(viewportWidth);

  // Use content-box sizing when an explicit width is selected so `viewportWidth`
  // equals the EXACT inner DetailLayout header width (e.g. 343px = 375px phone
  // minus 16px horizontal page padding on each side).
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

  const renderedCustomActions: DetailAction[] = customActions.map((item) => ({
    key: item.key,
    label: item.label,
    primary: item.primary,
    danger: item.danger,
    disabled: item.disabled,
    confirm: item.danger
      ? { title: t('detail_demo.confirm_delete_title') }
      : undefined,
    onClick: () => notify(item.label),
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Card size="small" title={t('detail_demo.controls_title')}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 12,
            }}
          >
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
            <Tag color={badge.color} style={{ margin: 0 }}>
              {badge.label}
            </Tag>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              maxWidth: 680,
            }}
          >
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

          <Divider style={{ margin: '4px 0' }} />

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 24,
            }}
          >
            <Space>
              <Typography.Text strong>
                {t('detail_demo.title_overflow')}
              </Typography.Text>
              <Segmented<DetailTitleOverflow>
                size="small"
                value={titleOverflow}
                onChange={setTitleOverflow}
                options={[
                  { label: t('detail_demo.overflow_ellipsis'), value: 'ellipsis' },
                  { label: t('detail_demo.overflow_fade'), value: 'fade' },
                ]}
              />
            </Space>

            <Space>
              <Typography.Text strong>
                {t('detail_demo.narrow_smart_button')}
              </Typography.Text>
              <Switch
                checked={narrowSmartPrimary}
                onChange={setNarrowSmartPrimary}
              />
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                {narrowSmartPrimary
                  ? t('detail_demo.narrow_smart_on')
                  : t('detail_demo.narrow_smart_off')}
              </Typography.Text>
            </Space>
          </div>
        </div>
      </Card>

      {/* Scenarios: full-width captions above, exact-width simulated DetailLayout below */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {scenarios.map((scenario) => (
          <div
            key={scenario.id}
            style={{ display: 'flex', flexDirection: 'column', gap: 6 }}
          >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'baseline',
                gap: 8,
              }}
            >
              <Typography.Text strong style={{ fontSize: 13 }}>
                {scenario.name}
              </Typography.Text>
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                {scenario.hint}
              </Typography.Text>
            </div>
            <div style={{ overflowX: 'auto', paddingBottom: 2 }}>
              <div
                data-playground-frame=""
                data-scenario={scenario.id}
                style={simulatedSurfaceStyle}
              >
                <DetailLayout
                  title={scenario.title}
                  actions={scenario.actions}
                  titleOverflow={titleOverflow}
                  narrowMaxInlineOnOverflow={narrowMax}
                >
                  <div
                    style={{
                      borderRadius: 6,
                      background: '#f5f5f5',
                      padding: '8px 12px',
                      fontSize: 12,
                      color: 'rgba(0, 0, 0, 0.45)',
                    }}
                  >
                    {t('detail_demo.body_placeholder')}
                  </div>
                </DetailLayout>
              </div>
            </div>
          </div>
        ))}

        {/* Custom interactive scenario */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Typography.Text strong style={{ fontSize: 13 }}>
            {t('detail_demo.custom_card_title')}
          </Typography.Text>
          <div style={{ overflowX: 'auto', paddingBottom: 2 }}>
            <div
              data-playground-frame=""
              data-scenario="custom"
              style={simulatedSurfaceStyle}
            >
              <DetailLayout
                title={customTitle}
                actions={renderedCustomActions}
                titleOverflow={titleOverflow}
                narrowMaxInlineOnOverflow={narrowMax}
              >
                <div
                  style={{
                    borderRadius: 6,
                    background: '#f5f5f5',
                    padding: '8px 12px',
                    fontSize: 12,
                    color: 'rgba(0, 0, 0, 0.45)',
                  }}
                >
                  {t('detail_demo.body_placeholder')}
                </div>
              </DetailLayout>
            </div>
          </div>

          <Card size="small" styles={{ body: { padding: 12 } }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Typography.Text style={{ whiteSpace: 'nowrap', fontSize: 13 }}>
                  {t('detail_demo.custom_title_label')}:
                </Typography.Text>
                <Input
                  size="small"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {customActions.map((item, idx) => (
                  <div
                    key={item.key}
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <Input
                      size="small"
                      style={{ width: 150 }}
                      value={item.label}
                      onChange={(e) => {
                        const next = [...customActions];
                        next[idx] = { ...item, label: e.target.value };
                        setCustomActions(next);
                      }}
                    />
                    <Switch
                      size="small"
                      checked={item.primary}
                      checkedChildren="Primary"
                      unCheckedChildren="Default"
                      onChange={(checked) => {
                        const next = [...customActions];
                        next[idx] = { ...item, primary: checked };
                        setCustomActions(next);
                      }}
                    />
                    <Switch
                      size="small"
                      checked={item.danger}
                      checkedChildren="Danger"
                      unCheckedChildren="Safe"
                      onChange={(checked) => {
                        const next = [...customActions];
                        next[idx] = { ...item, danger: checked };
                        setCustomActions(next);
                      }}
                    />
                    <Button
                      size="small"
                      danger
                      type="text"
                      onClick={() =>
                        setCustomActions(
                          customActions.filter((_, i) => i !== idx),
                        )
                      }
                    >
                      {t('detail_demo.remove')}
                    </Button>
                  </div>
                ))}
              </div>
              <div>
                <Button
                  size="small"
                  icon={<PlusOutlined />}
                  onClick={() =>
                    setCustomActions([
                      ...customActions,
                      {
                        key: `custom-${Date.now()}`,
                        label: `Action ${customActions.length + 1}`,
                        primary: false,
                        danger: false,
                        disabled: false,
                      },
                    ])
                  }
                >
                  {t('detail_demo.add_action')}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
