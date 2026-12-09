import React from 'react';
import { clsx } from 'clsx';

export interface ResponsiveHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  breadcrumb?: React.ReactNode;
  badge?: React.ReactNode;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
}

/**
 * Standardized responsive page header.
 * Stacks smoothly on mobile screens while maintaining balanced alignment on desktop & ultrawide.
 */
export function ResponsiveHeader({
  title,
  subtitle,
  breadcrumb,
  badge,
  icon,
  actions,
  className,
  ...props
}: ResponsiveHeaderProps) {
  return (
    <div
      className={clsx(
        'flex flex-col gap-2.5 sm:gap-3 md:flex-row md:items-center md:justify-between pb-2.5 sm:pb-3 border-b border-slate-200 dark:border-slate-800',
        className
      )}
      {...props}
    >
      <div className="min-w-0 space-y-0.5">
        {breadcrumb && (
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex-wrap mb-0.5">
            {breadcrumb}
          </div>
        )}

        <div className="flex items-center gap-2 flex-wrap">
          {icon && (
            <span className="shrink-0 text-primary-600 dark:text-primary-400">
              {icon}
            </span>
          )}
          <h1 className="text-lg sm:text-xl lg:text-2xl font-bold tracking-tight text-slate-900 dark:text-white leading-snug">
            {title}
          </h1>
          {badge}
        </div>

        {subtitle && (
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal max-w-3xl">
            {subtitle}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-wrap">
          {actions}
        </div>
      )}
    </div>
  );
}
