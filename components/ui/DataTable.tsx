'use client';

import React from 'react';
import { clsx } from 'clsx';
import { useLanguage } from '@/hooks/useLanguage';

export interface Column<T> {
  key: string;
  header: string;
  className?: string;
  render: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  emptyMessage?: string;
  /** Extra class for the wrapper div */
  className?: string;
}

/**
 * Reusable responsive data table.
 * Wraps in an overflow-x-auto container and renders thead/tbody from column configs.
 */
export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  emptyMessage,
  className,
}: DataTableProps<T>) {
  const { t } = useLanguage();
  if (rows.length === 0) {
    return (
      <div className="py-10 text-center text-xs text-slate-400 dark:text-slate-500">
        {emptyMessage ?? t('common.noData')}
      </div>
    );
  }

  return (
    <div className={clsx('overflow-x-auto', className)}>
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800">
            {columns.map((col) => (
              <th
                key={col.key}
                className={clsx(
                  'py-2.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500',
                  col.className
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
          {rows.map((row) => (
            <tr
              key={getRowKey(row)}
              className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
            >
              {columns.map((col) => (
                <td key={col.key} className={clsx('py-2.5 px-3', col.className)}>
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

