import React from 'react';
import { twMerge } from 'tailwind-merge';
import { clsx } from 'clsx';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'success' | 'warning' | 'default';
  icon?: React.ReactNode;
  className?: string;
}

const variantClasses: Record<NonNullable<BadgeProps['variant']>, string> = {
  primary: 'bg-primary-50 border border-primary-200 text-primary-600',
  success: 'bg-emerald-50 border border-emerald-200 text-emerald-600',
  warning: 'bg-amber-50 border border-amber-200 text-amber-600',
  default: 'bg-slate-100 border border-slate-200 text-slate-600',
};

export function Badge({ children, variant = 'default', icon, className }: BadgeProps) {
  return (
    <span
      className={twMerge(
        clsx(
          'inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1',
          'text-[11px] font-bold uppercase tracking-wider',
          variantClasses[variant]
        ),
        className
      )}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
    </span>
  );
}
