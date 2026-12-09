import React from 'react';
import { clsx } from 'clsx';
import { ChevronDown } from 'lucide-react';

/* ─── Labelled wrapper for filter controls ───────────────────── */
interface FilterFieldProps {
  label: string;
  icon?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export function FilterField({ label, icon, className, children }: FilterFieldProps) {
  return (
    <div className={clsx('min-w-[150px]', className)}>
      <label className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {icon}
        {label}
      </label>
      {children}
    </div>
  );
}

/* ─── Styled native <select> with chevron ────────────────────── */
export const controlClass =
  'w-full rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs text-slate-800 ' +
  'focus:outline-none focus:ring-2 focus:ring-primary-500/40 ' +
  'dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200';

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

export function Select({ className, children, ...props }: SelectProps) {
  return (
    <div className="relative">
      <select
        className={clsx(controlClass, 'appearance-none pl-3 pr-8', className)}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
    </div>
  );
}

