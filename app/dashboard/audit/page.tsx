'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { api } from '../../../lib/api';
import { RoleBadge } from '../../../components/RoleBadge';
import { SYSTEM_ROLES_META } from '../../../lib/constants';
import { SystemRole } from '../../../lib/types';
import {
  Activity,
  RefreshCw,
  ShieldAlert,
  Download,
  Eye,
  CalendarDays,
  AlertTriangle,
  XCircle,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { StatPill } from '@/components/ui/StatPill';
import { Select } from '@/components/ui/FilterField';
import { usePagination } from '@/hooks/usePagination';
import { useLanguage } from '@/hooks/useLanguage';
import {
  ResponsiveHeader,
  ResponsiveCard,
} from '@/components/responsive';
import { SearchFilterPanel } from '@/components/common/SearchFilterPanel';
import { Pagination } from '@/components/common/Pagination';
import { LoadingButton } from '@/components/common/LoadingButton';
import { PageScrollContainer } from '@/components/common/scroll';
import { SectionSkeleton, TableSkeleton } from '@/components/common/skeletons';
import { LazyErrorBoundary } from '@/components/common/LazyErrorBoundary';
import {
  ACCESS_ROLES,
  AUDIT_PAGE_SIZE,
  AuditLog,
  formatTimestamp,
  getActionMeta,
  isFailedLoginAction,
  isHighRisk,
  isLoginAction,
  isSameDay,
} from '@/lib/audit';

/* ─── Dynamic imports for heavy audit widgets ────────────────────── */
const AuditCalendar = dynamic(
  () => import('@/components/audit/AuditCalendar').then((mod) => mod.AuditCalendar),
  {
    loading: () => (
      <div className="w-full flex-shrink-0 xl:sticky xl:top-24 xl:w-[370px] 2xl:w-[400px]">
        <SectionSkeleton height="h-[360px]" lines={4} />
      </div>
    ),
    ssr: false,
  }
);

const AuditTable = dynamic(
  () => import('@/components/audit/AuditTable').then((mod) => mod.AuditTable),
  {
    loading: () => <TableSkeleton rows={8} cols={5} />,
    ssr: false,
  }
);

/* ═══════════════════════════════════════════════════════════════
   Main Page
═══════════════════════════════════════════════════════════════ */
export default function SecurityAuditLogsPage() {
  const { locale, t, formatDate, formatNumber, localizeField } = useLanguage();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [roleFilter, setRoleFilter] = useState<SystemRole | 'ALL'>('ALL');
  const [actionFilter, setActionFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(200);

  const hasAccess = currentUser && ACCESS_ROLES.includes(currentUser.role as SystemRole);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<any>(`/audit?limit=${limit}`);
      setLogs(res.data || []);
    } catch (err: any) {
      setError(err?.message || t('audit.loadError'));
    } finally {
      setLoading(false);
    }
  }, [limit, t]);

  useEffect(() => {
    const user = api.getUser();
    setCurrentUser(user);
    loadLogs();
  }, [loadLogs]);

  /* ── Filter logic ── */
  const filtered = useMemo(() => {
    let result = [...logs];
    if (selectedDate) {
      result = result.filter((l) => isSameDay(new Date(l.createdAt), selectedDate));
    }
    if (roleFilter !== 'ALL') {
      result = result.filter((l) => l.user?.role === roleFilter);
    }
    if (actionFilter === '__LOGINS__') {
      result = result.filter((l) => isLoginAction(l.action));
    } else if (actionFilter === '__FAILED_LOGINS__') {
      result = result.filter((l) => isFailedLoginAction(l.action));
    } else if (actionFilter === '__HIGH_RISK__') {
      result = result.filter((l) => isHighRisk(l.action));
    } else if (actionFilter !== 'ALL') {
      result = result.filter((l) => l.action?.toUpperCase() === actionFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((l) => {
        const meta = getActionMeta(l.action);
        const translatedAction = t(
          `audit.actions.${l.action?.toUpperCase() || 'DEFAULT'}`,
          undefined,
          meta.label
        );
        return (
          l.action?.toLowerCase().includes(q) ||
          translatedAction.toLowerCase().includes(q) ||
          l.user?.username?.toLowerCase().includes(q) ||
          l.user?.officer?.fullName?.toLowerCase().includes(q) ||
          l.user?.officer?.fullNameSinhala?.toLowerCase().includes(q) ||
          l.details?.toLowerCase().includes(q)
        );
      });
    }
    return result;
  }, [logs, selectedDate, roleFilter, actionFilter, search, t]);

  /* ── Pagination: 8 records per page ── */
  const pagination = usePagination(filtered, AUDIT_PAGE_SIZE);
  const { reset: resetPage } = pagination;

  useEffect(() => {
    resetPage();
  }, [logs, selectedDate, roleFilter, actionFilter, search, resetPage]);

  const uniqueActions = Array.from(
    new Set(logs.map((l) => l.action?.toUpperCase()).filter(Boolean))
  );
  const loginCount = logs.filter((l) => isLoginAction(l.action)).length;
  const failedCount = logs.filter((l) => isFailedLoginAction(l.action)).length;
  const highRiskCount = logs.filter((l) => isHighRisk(l.action)).length;
  const hasActiveFilter =
    !!selectedDate || roleFilter !== 'ALL' || actionFilter !== 'ALL' || !!search.trim();

  const clearAllFilters = () => {
    setSelectedDate(null);
    setRoleFilter('ALL');
    setActionFilter('ALL');
    setSearch('');
  };

  const exportCsv = () => {
    const csvCell = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const csv = [
      [
        t('audit.table.timestamp'),
        t('audit.csv.action'),
        t('common.user'),
        t('common.role'),
        t('common.details'),
      ]
        .map(csvCell)
        .join(','),
      ...filtered.map((l) => {
        const meta = getActionMeta(l.action);
        const actionLabel = t(
          `audit.actions.${l.action?.toUpperCase() || 'DEFAULT'}`,
          undefined,
          meta.label
        );
        const userLabel =
          localizeField(l.user?.officer?.fullName, l.user?.officer?.fullNameSinhala) ||
          l.user?.username ||
          t('audit.systemActor');
        const roleLabel = l.user?.role
          ? t(`common.roles.${l.user.role}`, undefined, l.user.role)
          : '';
        return [
          csvCell(formatTimestamp(l.createdAt, locale)),
          csvCell(actionLabel),
          csvCell(userLabel),
          csvCell(roleLabel),
          csvCell(l.details || ''),
        ].join(',');
      }),
    ].join('\n');
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })),
      download: `audit-${Date.now()}.csv`,
    });
    a.click();
  };

  /* ── Access denied screen ── */
  if (!loading && currentUser && !hasAccess) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center space-y-4 text-center px-4">
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-900 dark:bg-rose-950/40">
          <ShieldAlert className="h-9 w-9 text-rose-600 dark:text-rose-400" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          {t('audit.accessRestrictedTitle')}
        </h2>
        <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
          {t('audit.accessRestrictedPrefix')}{' '}
          {ACCESS_ROLES.map((r, i) => (
            <span key={r}>
              <RoleBadge role={r} />
              {i < ACCESS_ROLES.length - 1 ? ' ' : ''}
            </span>
          ))}{' '}
          {t('audit.accessRestrictedSuffix')}
        </p>
        {currentUser?.role && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>{t('audit.yourCurrentRole')}</span>
            <RoleBadge role={currentUser.role} showSinhala />
          </div>
        )}
      </div>
    );
  }

  const dateHeading = selectedDate
    ? t('audit.recordsForDate', {
        date: formatDate(selectedDate, {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
      })
    : t('audit.allRecords');

  return (
    <PageScrollContainer spacing="tight">
      {/* ══ PAGE HEADER ════════════════════════════════════════════ */}
      <ResponsiveHeader
        breadcrumb={
          <>
            <span className="text-primary-600 dark:text-primary-400">
              {t('audit.breadcrumbGroup')}
            </span>
            <span>•</span>
            <span>{t('audit.breadcrumbSub')}</span>
          </>
        }
        icon={<Activity className="w-5 h-5 sm:w-6 sm:h-6 text-primary-600 dark:text-primary-400" />}
        title={t('audit.pageTitle')}
        actions={
          <>
            <Select
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              aria-label={t('audit.limitAria')}
              className="h-9 bg-white dark:bg-slate-900 min-w-[136px] text-xs font-medium"
            >
              {[50, 100, 200, 500].map((n) => (
                <option key={n} value={n}>
                  {t('audit.lastEvents', { count: formatNumber(n) })}
                </option>
              ))}
            </Select>

            <LoadingButton
              variant="outline"
              size="sm"
              icon={<RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />}
              onClick={loadLogs}
              loading={loading}
              loadingText={t('audit.refreshing')}
            >
              {t('common.refresh')}
            </LoadingButton>

            <Button
              variant="primary"
              size="sm"
              icon={<Download className="h-3.5 w-3.5" />}
              onClick={exportCsv}
            >
              {t('common.exportCsv')}
            </Button>
          </>
        }
      />

      {/* ══ MAIN LAYOUT: Calendar (left) + Records (right) ═════════ */}
      {/* Uses xl:flex-row so 1024x768 screens stack cleanly without crushing content */}
      <div className="flex flex-col items-start gap-5 xl:flex-row">
        {/* ── LEFT: Calendar ── */}
        <LazyErrorBoundary>
          <AuditCalendar
            logs={logs}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            className="w-full flex-shrink-0 xl:sticky xl:top-24 xl:w-[370px] 2xl:w-[400px]"
          />
        </LazyErrorBoundary>

        {/* ── RIGHT: Records ── */}
        <div className="min-w-0 w-full flex-1 space-y-4">
          {/* Section heading */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base sm:text-[17px] font-semibold text-slate-900 dark:text-white tracking-tight">
                {dateHeading}
              </h3>
              {selectedDate && (
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {t('audit.showingSelectedDate')}
                </p>
              )}
            </div>
            {selectedDate && (
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-primary-200/80 bg-primary-50/70 text-xs font-medium text-primary-700 hover:bg-primary-100 dark:border-primary-900 dark:bg-primary-950/40 dark:text-primary-400 transition-colors"
              >
                <XCircle className="h-3.5 w-3.5" /> {t('audit.clearDateFilter')}
              </button>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatPill
              label={t('audit.kpi.totalEvents')}
              value={formatNumber(logs.length)}
              onClick={clearAllFilters}
              active={!hasActiveFilter}
              className="rounded-xl border-slate-200/90 shadow-xs"
            />
            <StatPill
              label={t('audit.kpi.logins')}
              value={formatNumber(loginCount)}
              colorClass="text-emerald-600"
              onClick={() => setActionFilter((prev) => (prev === '__LOGINS__' ? 'ALL' : '__LOGINS__'))}
              active={actionFilter === '__LOGINS__'}
              className="rounded-xl border-slate-200/90 shadow-xs"
            />
            <StatPill
              label={t('audit.kpi.failedLogins')}
              value={formatNumber(failedCount)}
              colorClass={failedCount > 0 ? 'text-rose-600' : 'text-slate-400'}
              onClick={() =>
                setActionFilter((prev) => (prev === '__FAILED_LOGINS__' ? 'ALL' : '__FAILED_LOGINS__'))
              }
              active={actionFilter === '__FAILED_LOGINS__'}
              className="rounded-xl border-slate-200/90 shadow-xs"
            />
            <StatPill
              label={t('audit.kpi.highRisk')}
              value={formatNumber(highRiskCount)}
              colorClass={highRiskCount > 0 ? 'text-amber-600' : 'text-slate-400'}
              onClick={() =>
                setActionFilter((prev) => (prev === '__HIGH_RISK__' ? 'ALL' : '__HIGH_RISK__'))
              }
              active={actionFilter === '__HIGH_RISK__'}
              className="rounded-xl border-slate-200/90 shadow-xs"
            />
          </div>

          {/* Search & Filter Panel */}
          <SearchFilterPanel
            layout="inline"
            padding="normal"
            className="rounded-xl border-slate-200/90 shadow-xs"
            search={{
              value: search,
              onChange: setSearch,
              placeholder: t('audit.searchPlaceholder'),
            }}
            filters={[
              {
                id: 'role',
                label: t('common.role'),
                ariaLabel: t('audit.filterByRoleAria'),
                value: roleFilter,
                onChange: (v) => setRoleFilter(v as any),
                options: [
                  { value: 'ALL', label: t('audit.allRoles') },
                  ...Object.keys(SYSTEM_ROLES_META).map((r) => ({
                    value: r,
                    label: `${r} — ${t(
                      `common.roles.${r}`,
                      undefined,
                      SYSTEM_ROLES_META[r as SystemRole].label
                    )}`,
                  })),
                ],
              },
              {
                id: 'action',
                label: t('audit.eventType'),
                ariaLabel: t('audit.filterByActionAria'),
                value: actionFilter,
                onChange: setActionFilter,
                options: [
                  { value: 'ALL', label: t('audit.allEvents') },
                  { value: '__FAILED_LOGINS__', label: t('audit.failedLoginsOnly') },
                  { value: '__HIGH_RISK__', label: t('audit.highRiskOnly') },
                  { value: '__LOGINS__', label: t('audit.successfulLoginsOnly') },
                  ...uniqueActions.map((a) => ({
                    value: a,
                    label: t(`audit.actions.${a}`, undefined, getActionMeta(a).label),
                  })),
                ],
              },
            ]}
            hasActiveFilters={hasActiveFilter}
            onReset={clearAllFilters}
            resetLabel={t('common.clearAll')}
          />

          {/* Audit Trail */}
          <ResponsiveCard
            padding="none"
            className="rounded-xl border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden"
            headerClassName="px-5 py-4 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800"
            footerClassName="p-0 border-t-0 bg-transparent"
            title={
              <div className="flex items-center gap-2.5 flex-wrap">
                <div className="p-1.5 rounded-lg bg-primary-50 dark:bg-primary-950/50 border border-primary-100 dark:border-primary-900/60 shrink-0">
                  <Activity className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                </div>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {t('audit.trailTitle')}
                </span>
                <span className="rounded-md border border-slate-200/80 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 tabular-nums">
                  {t('audit.recordsCount', { count: formatNumber(filtered.length) })}
                </span>
                {selectedDate && (
                  <span className="flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-400">
                    <CalendarDays className="h-3 w-3" />
                    {formatDate(selectedDate, { day: 'numeric', month: 'short' })}
                  </span>
                )}
              </div>
            }
            action={
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200/80 dark:bg-emerald-950/40 dark:border-emerald-900/60 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {t('audit.liveDatabase')}
              </div>
            }
            footer={
              !loading && !error && filtered.length > 0 ? (
                <div className="border-t border-slate-100 px-4 py-3 dark:border-slate-800">
                  <Pagination
                    currentPage={pagination.page}
                    totalItems={pagination.total}
                    pageSize={pagination.pageSize}
                    onPageChange={pagination.goTo}
                    onPageSizeChange={pagination.setPageSize}
                    pageSizeOptions={[8, 15, 25, 50]}
                    itemLabel={t('common.records')}
                    disabled={loading}
                  />
                </div>
              ) : undefined
            }
          >
            {/* Error */}
            {error && (
              <div className="m-5 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-400">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            {/* Loading skeleton */}
            {loading && (
              <div className="p-4">
                <TableSkeleton rows={8} cols={5} />
              </div>
            )}

            {/* Empty state */}
            {!loading && !error && filtered.length === 0 && (
              <div className="flex flex-col items-center justify-center gap-3 py-14 px-4 text-center">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-800">
                  <Eye className="h-6 w-6 text-slate-400" />
                </div>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {selectedDate
                    ? t('audit.emptyForDate', {
                        date: formatDate(selectedDate, {
                          day: 'numeric',
                          month: 'long',
                        }),
                      })
                    : t('audit.emptyTitle')}
                </p>
                <p className="max-w-xs text-xs text-slate-500 dark:text-slate-400">
                  {selectedDate ? t('audit.emptyForDateHint') : t('audit.emptyHint')}
                </p>
              </div>
            )}

            {/* Table: current page only (8 records), scrollable both ways */}
            {!loading && !error && filtered.length > 0 && (
              <LazyErrorBoundary>
                <AuditTable logs={pagination.pageItems} />
              </LazyErrorBoundary>
            )}
          </ResponsiveCard>
        </div>
      </div>
    </PageScrollContainer>
  );
}
