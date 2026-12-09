'use client';

import React from 'react';
import { clsx } from 'clsx';
import { RefreshCw } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

interface PageHeaderProps {
  /** Icon shown left of the title */
  icon?: React.ReactNode;
  title: string;
  description?: string;
  /** Right-side slot: buttons, links, etc. */
  actions?: React.ReactNode;
  className?: string;
}

/**
 * Reusable page-level header used at the top of every dashboard sub-page.
 * Responsive: stacks vertically on mobile, row on sm+.
 */
export function PageHeader({ icon, title, description, actions, className }: PageHeaderProps) {
  return (
    <div
      className={clsx(
        'flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between',
        className
      )}
    >
      <div className="flex items-start gap-3">
        {icon && (
          <span className="mt-0.5 shrink-0 text-primary-600 dark:text-primary-400">{icon}</span>
        )}
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
            {title}
          </h2>
          {description && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>

      {actions && (
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          {actions}
        </div>
      )}
    </div>
  );
}

/* ── Loading skeleton ────────────────────────────────────────────── */
interface LoadingSpinnerProps {
  label?: string;
  className?: string;
}

export function LoadingSpinner({ label, className }: LoadingSpinnerProps) {
  const { t } = useLanguage();
  return (
    <div className={clsx('flex flex-col items-center justify-center gap-3 py-14 text-slate-400', className)}>
      <RefreshCw className="w-6 h-6 animate-spin text-primary-500" />
      <p className="text-xs font-medium">{label ?? t('common.loading')}</p>
    </div>
  );
}

/* ── Form field wrapper ──────────────────────────────────────────── */
interface FieldProps {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

/**
 * Reusable form field wrapper: label + children (any input/select/textarea).
 */
export function Field({ label, required, children, className }: FieldProps) {
  return (
    <div className={clsx('flex flex-col gap-1.5', className)}>
      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
        {label}{required && <span className="text-rose-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

/* ── Shared input / select / textarea class ──────────────────────── */
export const inputCls =
  'w-full px-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 ' +
  'bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white ' +
  'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition placeholder-slate-400';

/* ── Status badge ────────────────────────────────────────────────── */
interface StatusBadgeProps {
  status: 'ACTIVE' | 'LOCKED' | 'BANNED' | 'INACTIVE' | string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const { t } = useLanguage();
  const isActive = status === 'ACTIVE';
  const statusLabel = t(`common.status.${status}`, undefined, status);
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold',
        isActive
          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
          : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
      )}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {statusLabel}
    </span>
  );
}

