import React from 'react';
import { clsx } from 'clsx';

interface MetricCardProps {
  label: string;
  value: React.ReactNode;
  icon: React.ReactNode;
  /** Tailwind classes for the icon container bg + text, e.g. "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400" */
  iconColor?: string;
  sub?: React.ReactNode;
  className?: string;
}

/**
 * Reusable dashboard metric card.
 * Shows a label, large value, coloured icon, and optional sub-line.
 */
export function MetricCard({
  label,
  value,
  icon,
  iconColor = 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
  sub,
  className,
}: MetricCardProps) {
  return (
    <div
      className={clsx(
        'p-5 rounded-2xl bg-white border border-slate-200/80',
        'dark:bg-slate-900 dark:border-slate-800 shadow-sm',
        className
      )}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          {label}
        </span>
        <div className={clsx('p-2 rounded-xl shrink-0', iconColor)}>
          {icon}
        </div>
      </div>

      <div className="text-2xl font-bold text-slate-900 dark:text-white">
        {value}
      </div>

      {sub && (
        <div className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          {sub}
        </div>
      )}
    </div>
  );
}

