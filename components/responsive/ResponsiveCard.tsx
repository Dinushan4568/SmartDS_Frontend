import React from 'react';
import { clsx } from 'clsx';
import { FLUID_PADDINGS } from '@/lib/responsive';

export interface ResponsiveCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  footer?: React.ReactNode;
  padding?: 'none' | 'compact' | 'normal' | 'spacious';
  headerClassName?: string;
  bodyClassName?: string;
  footerClassName?: string;
  children?: React.ReactNode;
}

const PADDING_MAP = {
  none: '',
  compact: FLUID_PADDINGS.cardCompact,
  normal: FLUID_PADDINGS.card,
  spacious: FLUID_PADDINGS.cardSpacious,
};

/**
 * Surface card with fluid inner padding and structured header/footer.
 * Maintains consistent elevation and spacing without hardcoded pixel constraints.
 */
export function ResponsiveCard({
  title,
  subtitle,
  icon,
  action,
  footer,
  padding = 'normal',
  headerClassName,
  bodyClassName,
  footerClassName,
  className,
  children,
  ...props
}: ResponsiveCardProps) {
  const hasHeader = title || subtitle || icon || action;

  return (
    <div
      className={clsx(
        'rounded-2xl border border-slate-200/80 bg-white shadow-xs',
        'dark:border-slate-800 dark:bg-slate-900',
        'overflow-hidden transition-all duration-150',
        className
      )}
      {...props}
    >
      {hasHeader && (
        <div
          className={clsx(
            'flex items-center justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-100 dark:border-slate-800',
            headerClassName
          )}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {icon && (
              <span className="shrink-0 text-primary-600 dark:text-primary-400">
                {icon}
              </span>
            )}
            <div className="min-w-0">
              {title && (
                <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug truncate">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}

      <div className={clsx(PADDING_MAP[padding], bodyClassName)}>{children}</div>

      {footer && (
        <div
          className={clsx(
            'px-4 sm:px-6 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 text-xs',
            footerClassName
          )}
        >
          {footer}
        </div>
      )}
    </div>
  );
}
