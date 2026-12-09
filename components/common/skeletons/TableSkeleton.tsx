import React from 'react';
import { clsx } from 'clsx';

interface TableSkeletonProps {
  rows?: number;
  cols?: number;
  showHeader?: boolean;
  className?: string;
}

/**
 * Animated skeleton placeholder for table/list content.
 * Shows shimmer rows while data is loading.
 */
export function TableSkeleton({
  rows = 5,
  cols = 5,
  showHeader = true,
  className,
}: TableSkeletonProps) {
  return (
    <div className={clsx('w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700', className)}>
      {showHeader && (
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex gap-3">
          {Array.from({ length: cols }).map((_, i) => (
            <div
              key={i}
              className="h-3.5 bg-slate-200 dark:bg-slate-700 rounded-md animate-pulse"
              style={{ width: i === 0 ? '15%' : i === cols - 1 ? '10%' : '18%' }}
            />
          ))}
        </div>
      )}
      <div className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <div key={rowIdx} className="px-4 py-3.5 flex items-center gap-3">
            {Array.from({ length: cols }).map((_, colIdx) => (
              <div
                key={colIdx}
                className="h-3 bg-slate-100 dark:bg-slate-800 rounded-md animate-pulse"
                style={{
                  width: colIdx === 0 ? '12%' : colIdx === cols - 1 ? '8%' : '20%',
                  animationDelay: `${(rowIdx * cols + colIdx) * 40}ms`,
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

