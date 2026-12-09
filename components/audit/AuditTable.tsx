'use client';

import React from 'react';
import { Clock } from 'lucide-react';
import { clsx } from 'clsx';
import { RoleBadge } from '../RoleBadge';
import { ResponsiveTable } from '@/components/responsive';
import { useLanguage } from '@/hooks/useLanguage';
import {
  AuditLog,
  formatTimestamp,
  getActionMeta,
  isHighRisk,
} from '@/lib/audit';

/* ─── Event badge ────────────────────────────────────────────── */
export function ActionBadge({ action }: { action: string }) {
  const { t } = useLanguage();
  const meta = getActionMeta(action);
  const Icon = meta.icon;
  const actionKey = action?.toUpperCase() || 'DEFAULT';
  const translatedLabel = t(`audit.actions.${actionKey}`, undefined, meta.label);
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-200/70 dark:border-slate-700/70 px-2.5 py-0.5 text-xs font-medium',
        meta.bg,
        meta.color
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      {translatedLabel}
    </span>
  );
}

const HEADERS: { id: string; key: string; className: string }[] = [
  { id: 'event', key: 'audit.table.event', className: 'min-w-[150px]' },
  { id: 'officerUser', key: 'audit.table.officerUser', className: 'min-w-[190px]' },
  { id: 'role', key: 'common.role', className: 'min-w-[170px]' },
  { id: 'details', key: 'common.details', className: 'min-w-[240px]' },
  { id: 'timestamp', key: 'audit.table.timestamp', className: 'min-w-[200px]' },
];

interface AuditTableProps {
  logs: AuditLog[];
  /** Tailwind max-height class controlling when the vertical scrollbar appears */
  maxHeightClass?: string;
}

/**
 * Audit trail table. Scrolls horizontally and vertically inside ResponsiveTable
 * with a sticky header row and custom visible scrollbars.
 */
export function AuditTable({ logs, maxHeightClass = 'max-h-[440px]' }: AuditTableProps) {
  const { locale, t, formatRelativeTime, localizeField } = useLanguage();

  return (
    <ResponsiveTable
      aria-label={t('audit.table.ariaLabel')}
      maxHeightClass={maxHeightClass}
      minWidthClass="min-w-[950px]"
      showScrollShadows
    >
      <table className="w-full min-w-[950px] border-separate border-spacing-0 text-left text-xs sm:text-[13px]">
        <thead>
          <tr>
            {HEADERS.map((h) => (
              <th
                key={h.id}
                scope="col"
                className={clsx(
                  'sticky top-0 z-10 border-b border-slate-200 bg-slate-50 px-4 py-3.5',
                  'text-[11px] font-semibold uppercase tracking-wider text-slate-500',
                  'dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400',
                  h.className
                )}
              >
                {t(h.key)}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {logs.map((log, idx) => {
            const risky = isHighRisk(log.action);
            const cell =
              'border-b border-slate-100 px-4 py-3.5 align-middle dark:border-slate-800/70';
            const displayOfficer =
              localizeField(log.user?.officer?.fullName, log.user?.officer?.fullNameSinhala) ||
              log.user?.username ||
              t('audit.systemActor');
            return (
              <tr
                key={log.id}
                className={clsx(
                  'transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40',
                  idx % 2 === 1 && 'bg-slate-50/40 dark:bg-slate-900/40'
                )}
              >
                <td className={clsx(cell, risky && 'border-l-2 border-l-rose-500')}>
                  <ActionBadge action={log.action} />
                </td>

                <td className={cell}>
                  <div className="font-semibold text-slate-800 dark:text-slate-200">
                    {displayOfficer}
                  </div>
                  {log.user?.officer?.designation && (
                    <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {log.user.officer.designation}
                    </div>
                  )}
                  {!log.user && (
                    <div className="text-[11px] italic text-slate-400">{t('audit.automated')}</div>
                  )}
                </td>

                <td className={cell}>
                  {log.user?.role ? (
                    <RoleBadge role={log.user.role} />
                  ) : (
                    <span className="text-xs italic text-slate-400">—</span>
                  )}
                </td>

                <td className={clsx(cell, 'text-slate-600 dark:text-slate-400')}>
                  <span className="line-clamp-2 leading-relaxed">
                    {log.details || (
                      <span className="italic text-slate-400 dark:text-slate-600">
                        {t('audit.noDetails')}
                      </span>
                    )}
                  </span>
                </td>

                <td className={cell}>
                  <div className="flex items-center gap-1.5 whitespace-nowrap text-slate-700 dark:text-slate-300">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    {formatTimestamp(log.createdAt, locale)}
                  </div>
                  <div className="ml-5 mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
                    {formatRelativeTime(log.createdAt)}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </ResponsiveTable>
  );
}
