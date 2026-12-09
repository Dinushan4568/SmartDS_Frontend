import React from 'react';
import { clsx } from 'clsx';

interface SectionSkeletonProps {
  /** Height of the skeleton block (Tailwind h-* class or any CSS value) */
  height?: string;
  /** Show a heading placeholder above the block */
  showHeading?: boolean;
  /** Number of lines to render inside the block */
  lines?: number;
  className?: string;
}

/**
 * Generic section-level skeleton.
 * Used as a fallback for `next/dynamic` components and large section blocks.
 */
export function SectionSkeleton({
  height = 'h-48',
  showHeading = false,
  lines = 3,
  className,
}: SectionSkeletonProps) {
  return (
    <div className={clsx('w-full space-y-3', className)}>
      {showHeading && (
        <div className="flex items-center gap-3 mb-1">
          <div className="h-5 w-5 rounded bg-slate-200 dark:bg-slate-700 animate-pulse" />
          <div className="h-4 w-40 rounded bg-slate-200 dark:bg-slate-700 animate-pulse" />
        </div>
      )}
      <div
        className={clsx(
          'w-full rounded-xl border border-slate-200 dark:border-slate-700',
          'bg-white dark:bg-slate-900 p-5 space-y-3',
          height
        )}
      >
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className="h-3 rounded-md bg-slate-100 dark:bg-slate-800 animate-pulse"
            style={{
              width: `${90 - i * 12}%`,
              animationDelay: `${i * 80}ms`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

