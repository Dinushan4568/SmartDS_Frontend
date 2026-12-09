import React from 'react';
import { clsx } from 'clsx';

interface DashboardWidgetSkeletonProps {
  count?: number;
  className?: string;
}

/**
 * Skeleton for KPI/stat widget cards on the main dashboard.
 * Matches the 5-column metric strip layout.
 */
export function DashboardWidgetSkeleton({ count = 5, className }: DashboardWidgetSkeletonProps) {
  return (
    <div
      className={clsx(
        'grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5',
        className
      )}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3"
          style={{ animationDelay: `${i * 60}ms` }}
        >
          {/* icon + title row */}
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-slate-200 dark:bg-slate-700 animate-pulse" />
            <div className="h-3 w-20 rounded bg-slate-100 dark:bg-slate-800 animate-pulse" />
          </div>
          {/* big number */}
          <div className="h-7 w-12 rounded bg-slate-200 dark:bg-slate-700 animate-pulse" />
          {/* subtext */}
          <div className="h-2.5 w-3/4 rounded bg-slate-100 dark:bg-slate-800 animate-pulse" />
        </div>
      ))}
    </div>
  );
}

