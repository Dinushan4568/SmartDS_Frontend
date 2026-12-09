'use client';

import React from 'react';
import { clsx } from 'clsx';
import { Check, X } from 'lucide-react';
import { ScrollArea } from './ScrollArea';
import { useLanguage } from '@/hooks/useLanguage';

export interface MatrixColumn {
  key: string;
  label: string;
  sublabel?: string;
}

interface MatrixTableProps<R> {
  /** Column definitions (e.g. one per role) */
  columns: MatrixColumn[];
  rows: R[];
  /** Header text of the sticky first column */
  rowHeader: string;
  getRowKey: (row: R, index: number) => string;
  /** Content for the sticky first cell of each row */
  renderRowLabel: (row: R) => React.ReactNode;
  /** Returns true when the row grants access for the given column key */
  isChecked: (row: R, columnKey: string) => boolean;
  /** Static Tailwind min-width class for the table. Default: "min-w-[1100px]" */
  minWidthClass?: string;
  /** Static Tailwind max-height class for the scroll area */
  maxHeightClass?: string;
  label?: string;
  className?: string;
}

/**
 * Reusable access-matrix table (rows x columns with check / cross cells).
 * - Scrolls horizontally AND vertically inside a ScrollArea
 * - Sticky header row + sticky first column (always visible while scrolling)
 * - Zebra rows, row hover highlight, and a built-in legend
 */
export function MatrixTable<R>({
  columns,
  rows,
  rowHeader,
  getRowKey,
  renderRowLabel,
  isChecked,
  minWidthClass = 'min-w-[1100px]',
  maxHeightClass,
  label,
  className,
}: MatrixTableProps<R>) {
  const { t } = useLanguage();
  return (
    <div className={clsx('flex flex-col', className)}>
      <ScrollArea label={label} maxHeightClass={maxHeightClass}>
        <table
          className={clsx(
            'w-full border-separate border-spacing-0 text-left text-xs',
            minWidthClass
          )}
        >
          <thead>
            <tr>
              {/* Corner cell: sticky on both axes */}
              <th
                scope="col"
                className="sticky left-0 top-0 z-30 min-w-[280px] border-b border-r border-slate-200 bg-slate-100 px-4 py-3.5
                           text-[11px] font-bold uppercase tracking-wider text-slate-600
                           shadow-[2px_0_4px_-2px_rgba(15,23,42,0.12)]
                           dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {rowHeader}
              </th>

              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className="sticky top-0 z-20 min-w-[96px] border-b border-slate-200 bg-slate-100 px-2 py-3
                             text-center dark:border-slate-700 dark:bg-slate-800"
                >
                  <div className="font-mono text-[10px] font-bold tracking-tight text-slate-700 dark:text-slate-200">
                    {col.label}
                  </div>
                  {col.sublabel && (
                    <div className="mt-0.5 text-[9px] font-normal leading-tight text-slate-500 dark:text-slate-400">
                      {col.sublabel}
                    </div>
                  )}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row, idx) => {
              const rowBg =
                idx % 2 === 0
                  ? 'bg-white dark:bg-slate-900'
                  : 'bg-slate-50 dark:bg-slate-900/80';
              const hoverBg = 'group-hover:bg-primary-50 dark:group-hover:bg-slate-800';

              return (
                <tr key={getRowKey(row, idx)} className="group">
                  {/* Sticky first column */}
                  <th
                    scope="row"
                    className={clsx(
                      'sticky left-0 z-10 border-b border-r border-slate-100 px-4 py-3 text-left font-normal align-middle',
                      'shadow-[2px_0_4px_-2px_rgba(15,23,42,0.08)] transition-colors dark:border-slate-800',
                      rowBg,
                      hoverBg
                    )}
                  >
                    {renderRowLabel(row)}
                  </th>

                  {columns.map((col) => {
                    const allowed = isChecked(row, col.key);
                    return (
                      <td
                        key={col.key}
                        className={clsx(
                          'border-b border-slate-100 px-2 py-3 text-center align-middle transition-colors dark:border-slate-800',
                          rowBg,
                          hoverBg
                        )}
                      >
                        {allowed ? (
                          <span
                            title={t('common.accessGranted')}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-700
                                       ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:ring-emerald-900"
                          >
                            <Check className="h-4 w-4" strokeWidth={3} />
                          </span>
                        ) : (
                          <span
                            title={t('common.noAccess')}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-slate-300 dark:text-slate-700"
                          >
                            <X className="h-3.5 w-3.5" />
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </ScrollArea>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
            <Check className="h-3 w-3" strokeWidth={3} />
          </span>
          {t('common.accessGranted')}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-300 dark:text-slate-600">
            <X className="h-3 w-3" />
          </span>
          {t('common.noAccess')}
        </span>
        <span className="ml-auto hidden sm:inline">{t('common.matrixScrollHint')}</span>
      </div>
    </div>
  );
}

