import React from 'react';
import { clsx } from 'clsx';

interface SectionCardProps {
  /** Card heading text */
  title: string;
  /** Small description below the title */
  description?: string;
  /** Icon shown to the left of the title */
  icon?: React.ReactNode;
  /** Right-side slot: link/button/badge etc. */
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/**
 * Reusable panel / section card used throughout the dashboard.
 * Provides a consistent header (title + optional icon + action) and padded body.
 */
export function SectionCard({
  title,
  description,
  icon,
  action,
  children,
  className,
}: SectionCardProps) {
  return (
    <div
      className={clsx(
        'rounded-2xl bg-white border border-slate-200/80',
        'dark:bg-slate-900 dark:border-slate-800 shadow-sm',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5 min-w-0">
          {icon && (
            <span className="shrink-0 text-primary-600 dark:text-primary-400">
              {icon}
            </span>
          )}
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug truncate">
              {title}
            </h3>
            {description && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                {description}
              </p>
            )}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>

      {/* Body */}
      <div className="p-6">{children}</div>
    </div>
  );
}

