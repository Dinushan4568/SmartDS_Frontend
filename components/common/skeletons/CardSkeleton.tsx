import React from 'react';
import { clsx } from 'clsx';

interface CardSkeletonProps {
  count?: number;
  /** Number of columns in the grid */
  cols?: 1 | 2 | 3 | 4;
  /** Show a footer line (e.g. for branch/role cards) */
  showFooter?: boolean;
  className?: string;
}

function SingleCardSkeleton({ showFooter }: { showFooter: boolean }) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3">
      {/* top chips row */}
      <div className="flex items-center justify-between gap-2">
        <div className="h-5 w-16 bg-slate-200 dark:bg-slate-700 rounded-lg animate-pulse" />
        <div className="h-5 w-20 bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse" />
      </div>
      {/* title lines */}
      <div className="space-y-2">
        <div className="h-4 w-3/4 bg-slate-200 dark:bg-slate-700 rounded-md animate-pulse" />
        <div className="h-3 w-1/2 bg-slate-100 dark:bg-slate-800 rounded-md animate-pulse" />
      </div>
      {/* body lines */}
      <div className="space-y-1.5 pt-1">
        <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
        <div className="h-2.5 w-5/6 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
        <div className="h-2.5 w-4/6 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
      </div>
      {showFooter && (
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <div className="h-4 w-20 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
        </div>
      )}
    </div>
  );
}

const colClasses: Record<1 | 2 | 3 | 4, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

/**
 * Animated skeleton grid for card-based layouts.
 * Used for Branches, Roles, etc. while data loads.
 */
export function CardSkeleton({ count = 6, cols = 3, showFooter = true, className }: CardSkeletonProps) {
  return (
    <div className={clsx('grid gap-4', colClasses[cols], className)}>
      {Array.from({ length: count }).map((_, i) => (
        <SingleCardSkeleton key={i} showFooter={showFooter} />
      ))}
    </div>
  );
}

