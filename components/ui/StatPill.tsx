import React from 'react';
import { clsx } from 'clsx';

interface StatPillProps {
  label: string;
  value: number | string;
  /** Tailwind text color classes for the value */
  colorClass?: string;
  className?: string;
  onClick?: () => void;
  active?: boolean;
}

/** Compact reusable stat tile (value on top, label below). */
export function StatPill({
  label,
  value,
  colorClass = 'text-slate-800 dark:text-white',
  className,
  onClick,
  active = false,
}: StatPillProps) {
  const baseClass = clsx(
    'flex min-w-[96px] flex-1 flex-col items-center rounded-xl border border-slate-200/80 bg-white px-3 py-3 shadow-sm',
    'dark:border-slate-800 dark:bg-slate-900',
    onClick && 'cursor-pointer transition-colors hover:border-slate-300 dark:hover:border-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/40',
    active && 'ring-2 ring-primary-500/40 border-primary-400 dark:border-primary-600',
    className,
  );

  const content = (
    <>
      <span className={clsx('text-xl font-bold leading-none', colorClass)}>{value}</span>
      <span className="mt-1.5 text-center text-[10px] font-medium uppercase leading-tight tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </span>
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-pressed={active} className={baseClass}>
        {content}
      </button>
    );
  }

  return <div className={baseClass}>{content}</div>;
}

