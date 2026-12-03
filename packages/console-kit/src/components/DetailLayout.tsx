import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { CSSProperties, ReactElement, ReactNode } from 'react';
import {
  App as AntdApp,
  Button,
  Dropdown,
  Modal,
  Tooltip,
  Typography,
} from 'antd';
import type { MenuProps } from 'antd';
import { EllipsisOutlined, LoadingOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';

/**
 * Shared detail-page shell — header ONLY:
 *
 *   1. Header row — REQUIRED single-line page title (fixed or dynamic)
 *      on the left, OPTIONAL page-level actions on the right.
 *      When structured `DetailAction[]` items are passed, the header
 *      dynamically allocates space between title and actions based on
 *      the container width and the measured title/button widths:
 *        - Title never wraps; it truncates with ellipsis or right-edge
 *          fade and exposes the full title via Tooltip when truncated.
 *        - Action buttons never wrap or truncate; actions that do not
 *          fit collapse into a square `...` dropdown menu button.
 *   2. `children` — the ENTIRE page body as one free content slot.
 *      Callers compose their own sections (e.g. a Basic Info card
 *      built from `InfoDescriptions`, Raw Info, schedules, ...) with
 *      no layout constraints.
 *
 * The Basic Info block is NOT part of this shell — it lives in the
 * standalone `InfoDescriptions` component, added by callers that
 * need it.
 */

export interface DetailActionConfirm {
  /** Confirmation dialog title. */
  title: ReactNode;
  /** Optional confirmation body / description. */
  description?: ReactNode;
  /** Optional OK button label. */
  okText?: ReactNode;
  /** Optional cancel button label. */
  cancelText?: ReactNode;
}

export interface DetailAction {
  /** Stable unique identifier. */
  key: string;
  /** Button and overflow-menu label. Never wraps or truncates. */
  label: string;
  /** Handler invoked on click (or after confirmation when `confirm` is set). */
  onClick: () => void | Promise<void>;
  /**
   * Marks this action as the primary action:
   * - Styled with Ant Design's primary (theme-color) button when visible.
   * - Highest retention priority when header width is constrained.
   */
  primary?: boolean;
  /**
   * Styled as a destructive action. Deprioritized into the overflow menu
   * before safe actions and grouped at the bottom of the menu.
   */
  danger?: boolean;
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  /**
   * Optional explicit retention priority (higher stays inline longer).
   * Defaults to 0. `primary` actions always outrank non-primary actions;
   * within the same tier, non-danger outranks danger, and earlier
   * declared actions outrank later ones.
   */
  priority?: number;
  /**
   * Optional confirmation dialog shown before invoking `onClick`.
   * Works identically whether the action is rendered inline or inside
   * the overflow menu.
   */
  confirm?: DetailActionConfirm;
}

export type DetailTitleOverflow = 'ellipsis' | 'fade';

export type DetailHeaderTier = 'narrow' | 'medium' | 'wide';

export interface DetailActionMeasurement {
  key: string;
  width: number;
  primary?: boolean;
  danger?: boolean;
  priority?: number;
}

export interface DetailHeaderLayoutInput {
  /** Header container width in pixels. */
  containerWidth: number;
  /** Natural single-line width of the title in pixels. */
  titleNaturalWidth: number;
  /** Measured natural widths and metadata of each action button. */
  actions: readonly DetailActionMeasurement[];
  /** Horizontal gap between the title and actions regions (px). */
  headerGap?: number;
  /** Horizontal gap between adjacent action buttons (px). */
  actionGap?: number;
  /** Width of the square overflow `...` button (px). */
  moreButtonWidth?: number;
  /**
   * Maximum number of inline buttons allowed alongside the `...` trigger
   * when overflowing on narrow containers (`< 480px`). Defaults to 1 so
   * narrow headers with short titles can surface the primary button
   * without feeling cramped.
   */
  narrowMaxInlineOnOverflow?: number;
}

export interface DetailHeaderLayoutResult {
  tier: DetailHeaderTier;
  /** Guaranteed minimum width reserved for a long title at this container width. */
  titleFloor: number;
  /** Actual width reserved for the title (`min(titleNaturalWidth, titleFloor)`). */
  titleReserved: number;
  /** Remaining horizontal budget available for the actions region. */
  actionBudget: number;
  /** Keys of actions rendered inline (in original declaration order). */
  visibleKeys: string[];
  /** Keys of actions collapsed into the `...` menu (in original declaration order). */
  overflowKeys: string[];
}

export const DETAIL_HEADER_WIDE_MIN = 768;
export const DETAIL_HEADER_MEDIUM_MIN = 480;
export const DETAIL_HEADER_GAP = 12;
export const DETAIL_ACTION_GAP = 8;
export const DETAIL_MORE_BUTTON_SIZE = 32;

/**
 * Pure width-allocation algorithm for `DetailLayout`'s header row.
 *
 * Width policy by container tier:
 * - Wide   (>= 768px): title floor = 50% of container width (50/50 split when both are wide).
 * - Medium (480-767px): title floor = 62% of container width (title takes the majority).
 * - Narrow (< 480px): title floor = containerWidth - gap - moreButtonWidth
 *   (long titles get all space except the square `...` trigger).
 *
 * Smart leftover reclamation:
 * Because the actual reservation is `min(titleNaturalWidth, titleFloor)`,
 * a short title never wastes unused space — even on narrow screens, leftover
 * room automatically flows to the actions region so the primary button (or
 * all actions when they fit cleanly) stays visible.
 */
export function computeDetailHeaderLayout({
  containerWidth,
  titleNaturalWidth,
  actions,
  headerGap = DETAIL_HEADER_GAP,
  actionGap = DETAIL_ACTION_GAP,
  moreButtonWidth = DETAIL_MORE_BUTTON_SIZE,
  narrowMaxInlineOnOverflow = 1,
}: DetailHeaderLayoutInput): DetailHeaderLayoutResult {
  const safeContainer = Math.max(0, containerWidth);
  const safeTitle = Math.max(0, titleNaturalWidth);
  const tier: DetailHeaderTier =
    safeContainer >= DETAIL_HEADER_WIDE_MIN
      ? 'wide'
      : safeContainer >= DETAIL_HEADER_MEDIUM_MIN
        ? 'medium'
        : 'narrow';

  const titleFloor =
    tier === 'wide'
      ? Math.round(safeContainer * 0.5)
      : tier === 'medium'
        ? Math.round(safeContainer * 0.62)
        : Math.max(0, safeContainer - headerGap - moreButtonWidth);

  if (actions.length === 0) {
    return {
      tier,
      titleFloor,
      titleReserved: Math.min(safeTitle, safeContainer),
      actionBudget: 0,
      visibleKeys: [],
      overflowKeys: [],
    };
  }

  const titleReserved = Math.min(safeTitle, titleFloor);
  const actionBudget = Math.max(0, safeContainer - headerGap - titleReserved);

  const totalActionsWidth = actions.reduce(
    (sum, action, index) => sum + action.width + (index > 0 ? actionGap : 0),
    0,
  );

  // Every action fits comfortably without pushing the title below its floor.
  if (totalActionsWidth <= actionBudget) {
    return {
      tier,
      titleFloor,
      titleReserved,
      actionBudget,
      visibleKeys: actions.map((a) => a.key),
      overflowKeys: [],
    };
  }

  // Overflow is required: reserve space for the square `...` button.
  const inlineBudget = actionBudget - moreButtonWidth - actionGap;
  const maxInline =
    tier === 'narrow' ? Math.max(0, narrowMaxInlineOnOverflow) : actions.length;

  // Rank candidates by retention priority:
  // 1. primary actions first
  // 2. higher explicit priority first
  // 3. non-danger actions before destructive actions
  // 4. original declaration order
  const rankedIndices = actions
    .map((action, index) => ({ action, index }))
    .sort((a, b) => {
      const primaryDiff = Number(Boolean(b.action.primary)) - Number(Boolean(a.action.primary));
      if (primaryDiff !== 0) return primaryDiff;
      const priorityDiff = (b.action.priority ?? 0) - (a.action.priority ?? 0);
      if (priorityDiff !== 0) return priorityDiff;
      const dangerDiff = Number(Boolean(a.action.danger)) - Number(Boolean(b.action.danger));
      if (dangerDiff !== 0) return dangerDiff;
      return a.index - b.index;
    });

  // Strict priority prefix: never hide a higher-priority action (e.g. primary)
  // while exposing a lower-priority action inline.
  const selectedIndices = new Set<number>();
  let usedWidth = 0;
  for (const { action, index } of rankedIndices) {
    if (selectedIndices.size >= maxInline) break;
    const needed = action.width + (selectedIndices.size > 0 ? actionGap : 0);
    if (usedWidth + needed <= inlineBudget) {
      selectedIndices.add(index);
      usedWidth += needed;
    } else {
      break;
    }
  }

  // Preserve original declaration order for both inline buttons and overflow menu.
  const visibleKeys: string[] = [];
  const overflowKeys: string[] = [];
  actions.forEach((action, index) => {
    if (selectedIndices.has(index)) {
      visibleKeys.push(action.key);
    } else {
      overflowKeys.push(action.key);
    }
  });

  return {
    tier,
    titleFloor,
    titleReserved,
    actionBudget,
    visibleKeys,
    overflowKeys,
  };
}

export interface DetailLayoutProps {
  /** REQUIRED page title — fixed ("Product Detail") or dynamic. */
  title: ReactNode;
  /**
   * OPTIONAL page-level actions rendered on the right of the header row.
   * Pass `DetailAction[]` for smart responsive layout and overflow menu
   * collapsing; legacy `ReactNode` remains supported for compatibility.
   */
  actions?: DetailAction[] | ReactNode;
  /**
   * How the single-line title handles horizontal overflow.
   * - `'ellipsis'` (default): trailing `...`
   * - `'fade'`: right-edge gradient fade-out
   */
  titleOverflow?: DetailTitleOverflow;
  /** Accessible label for the square `...` overflow button. */
  moreLabel?: string;
  /**
   * Maximum inline buttons allowed alongside `...` when overflowing on
   * narrow containers (`< 480px`). Defaults to `1`; pass `0` to always
   * collapse all buttons into `...` on narrow overflow.
   */
  narrowMaxInlineOnOverflow?: number;
  /** Free page body below the header. */
  children?: ReactNode;
}

function isDetailActionArray(
  actions: DetailAction[] | ReactNode,
): actions is DetailAction[] {
  if (!Array.isArray(actions)) return false;
  if (actions.length === 0) return true;
  const first = actions[0] as unknown as Record<string, unknown> | null | undefined;
  return (
    typeof first === 'object' &&
    first !== null &&
    typeof first.key === 'string' &&
    typeof first.label === 'string' &&
    typeof first.onClick === 'function'
  );
}

interface MeasuredState {
  containerWidth: number;
  titleNaturalWidth: number;
  actionWidths: number[];
  titleActualWidth: number;
}

function arrayEqual(a: readonly number[], b: readonly number[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

export function DetailLayout({
  title,
  actions,
  titleOverflow = 'ellipsis',
  moreLabel,
  narrowMaxInlineOnOverflow = 1,
  children,
}: DetailLayoutProps): ReactElement {
  const { t } = useTranslation();
  const { modal } = AntdApp.useApp();
  const structuredActions = isDetailActionArray(actions) ? actions : null;
  const legacyActions: ReactNode = structuredActions ? null : (actions as ReactNode);
  const [overflowMenuOpen, setOverflowMenuOpen] = useState(false);

  const headerRef = useRef<HTMLDivElement | null>(null);
  const titleSlotRef = useRef<HTMLDivElement | null>(null);
  const titleMeasureRef = useRef<HTMLDivElement | null>(null);
  const actionsMeasureRef = useRef<HTMLDivElement | null>(null);
  const actionMirrorRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const actionCountRef = useRef<number>(structuredActions?.length ?? 0);
  actionCountRef.current = structuredActions?.length ?? 0;

  const hasStructuredActions =
    structuredActions !== null && structuredActions.length > 0;

  // Primitive signature of action properties that can affect rendered button width.
  // Keeps synchronous DOM measurement from re-running when parents pass fresh
  // inline `actions={[...]}` arrays on unrelated state updates.
  const actionVisualSignature = structuredActions
    ? structuredActions
        .map(
          (a) =>
            `${a.key}\0${a.label}\0${a.primary ? 1 : 0}\0${a.danger ? 1 : 0}\0${a.loading ? 1 : 0}\0${a.icon ? 1 : 0}`,
        )
        .join('\x01')
    : '';

  const [measured, setMeasured] = useState<MeasuredState>({
    containerWidth: 0,
    titleNaturalWidth: 0,
    actionWidths: [],
    titleActualWidth: 0,
  });

  const measure = useCallback(() => {
    const containerWidth = headerRef.current
      ? Math.floor(headerRef.current.getBoundingClientRect().width)
      : 0;
    const titleNaturalWidth = titleMeasureRef.current
      ? Math.ceil(titleMeasureRef.current.getBoundingClientRect().width)
      : 0;
    const titleActualWidth = titleSlotRef.current
      ? Math.floor(titleSlotRef.current.getBoundingClientRect().width)
      : 0;
    const count = actionCountRef.current;
    actionMirrorRefs.current.length = count;
    const actionWidths: number[] = [];
    for (let i = 0; i < count; i++) {
      const el = actionMirrorRefs.current[i];
      actionWidths.push(el ? Math.ceil(el.getBoundingClientRect().width) : 0);
    }

    setMeasured((prev) => {
      if (
        prev.containerWidth === containerWidth &&
        prev.titleNaturalWidth === titleNaturalWidth &&
        prev.titleActualWidth === titleActualWidth &&
        arrayEqual(prev.actionWidths, actionWidths)
      ) {
        return prev;
      }
      return {
        containerWidth,
        titleNaturalWidth,
        titleActualWidth,
        actionWidths,
      };
    });
  }, []);

  // Measure synchronously before paint only when title or action visual
  // properties actually change (zero reflow on unrelated parent renders).
  useLayoutEffect(() => {
    measure();
  }, [measure, title, actionVisualSignature, hasStructuredActions]);

  // Attach ResizeObserver once (re-attaching only if structured actions toggle
  // between empty and non-empty), coalescing burst resize frames via rAF.
  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return;
    let rafId: number | null = null;
    const scheduleMeasure = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        measure();
      });
    };

    const observer = new ResizeObserver(scheduleMeasure);
    if (headerRef.current) observer.observe(headerRef.current);
    if (titleSlotRef.current) observer.observe(titleSlotRef.current);
    if (titleMeasureRef.current) observer.observe(titleMeasureRef.current);
    if (actionsMeasureRef.current) observer.observe(actionsMeasureRef.current);

    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) scheduleMeasure();
      });
    }

    return () => {
      cancelled = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [measure, hasStructuredActions]);

  const layout = useMemo(() => {
    if (!structuredActions || structuredActions.length === 0) {
      return null;
    }
    if (
      measured.containerWidth <= 0 ||
      measured.actionWidths.length !== structuredActions.length
    ) {
      return null;
    }
    return computeDetailHeaderLayout({
      containerWidth: measured.containerWidth,
      titleNaturalWidth: measured.titleNaturalWidth,
      actions: structuredActions.map((action, index) => ({
        key: action.key,
        width: measured.actionWidths[index] ?? 0,
        primary: action.primary,
        danger: action.danger,
        priority: action.priority,
      })),
      narrowMaxInlineOnOverflow,
    });
  }, [measured, structuredActions, narrowMaxInlineOnOverflow]);

  const invokeAction = useCallback(
    (action: DetailAction) => {
      if (action.disabled || action.loading) return;
      if (!action.confirm) {
        void action.onClick();
        return;
      }
      const confirmFn = modal?.confirm ?? Modal.confirm;
      confirmFn({
        title: action.confirm.title,
        content: action.confirm.description,
        okText: action.confirm.okText,
        cancelText: action.confirm.cancelText,
        okButtonProps: action.danger ? { danger: true } : undefined,
        onOk: () => action.onClick(),
      });
    },
    [modal],
  );

  const actionByKey = useMemo(() => {
    if (!structuredActions) return new Map<string, DetailAction>();
    return new Map(structuredActions.map((action) => [action.key, action]));
  }, [structuredActions]);

  const visibleActions = useMemo(() => {
    if (!structuredActions) return [];
    if (!layout) return structuredActions;
    return layout.visibleKeys
      .map((key) => actionByKey.get(key))
      .filter((a): a is DetailAction => Boolean(a));
  }, [structuredActions, layout, actionByKey]);

  const overflowActions = useMemo(() => {
    if (!structuredActions || !layout) return [];
    return layout.overflowKeys
      .map((key) => actionByKey.get(key))
      .filter((a): a is DetailAction => Boolean(a));
  }, [structuredActions, layout, actionByKey]);

  const hasOverflowLoading = useMemo(
    () => overflowActions.some((action) => Boolean(action.loading)),
    [overflowActions],
  );
  const resolvedMoreLabel = moreLabel ?? t('common.more');

  useEffect(() => {
    if (overflowActions.length === 0 && overflowMenuOpen) {
      setOverflowMenuOpen(false);
    }
  }, [overflowActions.length, overflowMenuOpen]);

  const overflowMenuItems = useMemo<MenuProps['items']>(() => {
    if (overflowActions.length === 0) return [];
    const safe = overflowActions.filter((a) => !a.danger);
    const destructive = overflowActions.filter((a) => a.danger);
    const toMenuItem = (action: DetailAction) => ({
      key: action.key,
      label: (
        <span style={{ whiteSpace: 'normal', wordBreak: 'break-word' }}>
          {action.label}
        </span>
      ),
      icon: action.loading ? <LoadingOutlined spin /> : action.icon,
      danger: action.danger,
      disabled: action.disabled || action.loading,
      onClick: () => invokeAction(action),
    });

    const items: NonNullable<MenuProps['items']> = safe.map(toMenuItem);
    if (safe.length > 0 && destructive.length > 0) {
      items.push({ type: 'divider' });
    }
    items.push(...destructive.map(toMenuItem));
    return items;
  }, [overflowActions, invokeAction]);

  const isTitleTruncated =
    measured.titleActualWidth > 0 &&
    measured.titleNaturalWidth > measured.titleActualWidth + 1;

  const titleStyle: CSSProperties = {
    margin: 0,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: titleOverflow === 'ellipsis' ? 'ellipsis' : 'clip',
    minWidth: 0,
    ...(titleOverflow === 'fade' && isTitleTruncated
      ? {
          maskImage:
            'linear-gradient(to right, #000 calc(100% - 28px), transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, #000 calc(100% - 28px), transparent 100%)',
        }
      : null),
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: DETAIL_HEADER_GAP,
        width: '100%',
        minWidth: 0,
      }}
    >
      {/* Header row — single-line title on the left, responsive actions on the right. */}
      <div
        ref={headerRef}
        data-detail-header=""
        data-detail-tier={layout?.tier}
        style={{
          position: 'relative',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: DETAIL_HEADER_GAP,
          width: '100%',
          minWidth: 0,
        }}
      >
        {/* Title slot — never wraps; expands into all space not used by actions. */}
        <div
          ref={titleSlotRef}
          style={{
            flex: '1 1 0%',
            minWidth: 0,
            overflow: 'hidden',
          }}
        >
          <Tooltip title={isTitleTruncated ? title : null} placement="topLeft">
            <Typography.Title
              level={4}
              data-detail-title=""
              data-truncated={isTitleTruncated ? 'true' : 'false'}
              style={titleStyle}
            >
              {title}
            </Typography.Title>
          </Tooltip>
        </div>

        {/* Actions slot */}
        {structuredActions ? (
          structuredActions.length > 0 && (
            <div
              data-detail-actions=""
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: DETAIL_ACTION_GAP,
                flexShrink: 0,
                whiteSpace: 'nowrap',
              }}
            >
              {visibleActions.map((action) => (
                <Button
                  key={action.key}
                  type={action.primary ? 'primary' : 'default'}
                  danger={action.danger}
                  disabled={action.disabled}
                  loading={action.loading}
                  icon={action.icon}
                  style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
                  onClick={() => invokeAction(action)}
                >
                  {action.label}
                </Button>
              ))}
              {overflowActions.length > 0 && (
                <Dropdown
                  open={overflowMenuOpen}
                  onOpenChange={setOverflowMenuOpen}
                  menu={{
                    items: overflowMenuItems,
                    style: { maxWidth: 'min(360px, calc(100vw - 24px))' },
                  }}
                  trigger={['click']}
                  placement="bottomRight"
                >
                  <span style={{ display: 'inline-flex', flexShrink: 0 }}>
                    <Tooltip
                      title={overflowMenuOpen ? null : resolvedMoreLabel}
                    >
                      <Button
                        data-detail-overflow-trigger=""
                        data-overflow-loading={
                          hasOverflowLoading ? 'true' : 'false'
                        }
                        icon={
                          hasOverflowLoading ? (
                            <LoadingOutlined spin />
                          ) : (
                            <EllipsisOutlined />
                          )
                        }
                        aria-label={resolvedMoreLabel}
                        style={{
                          width: DETAIL_MORE_BUTTON_SIZE,
                          height: DETAIL_MORE_BUTTON_SIZE,
                          padding: 0,
                          flexShrink: 0,
                        }}
                      />
                    </Tooltip>
                  </span>
                </Dropdown>
              )}
            </div>
          )
        ) : legacyActions ? (
          <div style={{ flexShrink: 0, whiteSpace: 'nowrap' }}>{legacyActions}</div>
        ) : null}

        {/* Hidden DOM measurement mirrors for zero-error title & button widths. */}
        <div
          aria-hidden="true"
          data-detail-measure=""
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 0,
            overflow: 'hidden',
            visibility: 'hidden',
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
            display: 'flex',
            alignItems: 'center',
            contain: 'layout style',
          }}
        >
          <div
            ref={titleMeasureRef}
            style={{
              display: 'inline-block',
              width: 'max-content',
              flexShrink: 0,
            }}
          >
            <Typography.Title
              level={4}
              style={{ margin: 0, whiteSpace: 'nowrap' }}
            >
              {title}
            </Typography.Title>
          </div>
          {structuredActions && structuredActions.length > 0 && (
            <div
              ref={actionsMeasureRef}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: DETAIL_ACTION_GAP,
                flexShrink: 0,
                width: 'max-content',
              }}
            >
              {structuredActions.map((action, index) => (
                <span
                  key={action.key}
                  ref={(node) => {
                    actionMirrorRefs.current[index] = node;
                  }}
                  style={{ display: 'inline-flex', flexShrink: 0 }}
                >
                  <Button
                    tabIndex={-1}
                    type={action.primary ? 'primary' : 'default'}
                    danger={action.danger}
                    disabled={action.disabled}
                    loading={action.loading}
                    icon={action.icon}
                    style={{ whiteSpace: 'nowrap' }}
                  >
                    {action.label}
                  </Button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Free content slot. */}
      {children}
    </div>
  );
}
