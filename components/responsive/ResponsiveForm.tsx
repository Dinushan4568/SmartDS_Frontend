import React from 'react';
import { clsx } from 'clsx';
import { FLUID_GAPS } from '@/lib/responsive';

export interface ResponsiveFormProps extends React.FormHTMLAttributes<HTMLFormElement> {
  columns?: 1 | 2 | 3 | 4;
  gap?: keyof typeof FLUID_GAPS;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

const COL_MAP = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
};

/**
 * Adaptive form wrapper.
 * Stacks inputs automatically into 1 column on mobile/small viewports and
 * divides cleanly into multiple columns on wider screens, with an aligned actions bar.
 */
export function ResponsiveForm({
  columns = 2,
  gap = 'normal',
  actions,
  className,
  children,
  ...props
}: ResponsiveFormProps) {
  return (
    <form className={clsx('w-full space-y-4 sm:space-y-5', className)} {...props}>
      <div className={clsx('grid w-full', COL_MAP[columns], FLUID_GAPS[gap])}>
        {children}
      </div>

      {actions && (
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
          {actions}
        </div>
      )}
    </form>
  );
}

