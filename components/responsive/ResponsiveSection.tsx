import React from 'react';
import { clsx } from 'clsx';
import { FLUID_GAPS } from '@/lib/responsive';

export interface ResponsiveSectionProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  spacing?: 'normal' | 'spacious' | 'tight';
  as?: React.ElementType;
  children: React.ReactNode;
}

const SPACING_MAP = {
  tight: 'space-y-3 sm:space-y-4',
  normal: FLUID_GAPS.verticalNormal,
  spacious: FLUID_GAPS.verticalSpacious,
};

/**
 * Responsive section wrapper with standardized vertical rhythm.
 * Adapts header and action button positioning based on screen size,
 * ensuring actions don't wrap awkwardly on laptops or small screens.
 */
export function ResponsiveSection({
  title,
  subtitle,
  icon,
  action,
  spacing = 'normal',
  as: Component = 'section',
  className,
  children,
  ...props
}: ResponsiveSectionProps) {
  const hasHeader = title || subtitle || icon || action;

  return (
    <Component
      className={clsx('w-full', SPACING_MAP[spacing], className)}
      {...props}
    >
      {hasHeader && (
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 min-w-0">
            {icon && (
              <span className="shrink-0 mt-0.5 text-primary-600 dark:text-primary-400">
                {icon}
              </span>
            )}
            <div className="min-w-0">
              {title && (
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug truncate">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          {action && <div className="shrink-0 flex items-center gap-2 flex-wrap">{action}</div>}
        </div>
      )}
      {children}
    </Component>
  );
}
