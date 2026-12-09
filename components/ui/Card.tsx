import React from 'react';
import { clsx } from 'clsx';

interface CardProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  /** Small element(s) shown beside the title, e.g. count badges */
  meta?: React.ReactNode;
  /** Right-aligned slot in the header (buttons, status, etc.) */
  action?: React.ReactNode;
  footer?: React.ReactNode;
  /** Extra classes for the body wrapper (use "p-0" for edge-to-edge tables) */
  bodyClassName?: string;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Reusable surface card with optional header (icon, title, meta, action) and footer.
 */
export function Card({
  title,
  description,
  icon,
  meta,
  action,
  footer,
  bodyClassName,
  className,
  children,
}: CardProps) {
  const hasHeader = title || icon || meta || action;

  return (
    <div
      className={clsx(
        'overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm',
        'dark:border-slate-800 dark:bg-slate-900',
        className,
      )}
    >
      {hasHeader && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="flex min-w-0 items-center gap-2.5">
            {icon && (
              <span className="shrink-0 text-primary-600 dark:text-primary-400">{icon}</span>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                {title && (
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
                )}
                {meta}
              </div>
              {description && (
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {description}
                </p>
              )}
            </div>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}

      <div className={clsx(bodyClassName)}>{children}</div>

      {footer && (
        <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3 dark:border-slate-800 dark:bg-slate-800/30">
          {footer}
        </div>
      )}
    </div>
  );
}

