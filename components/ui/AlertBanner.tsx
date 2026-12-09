'use client';

import React from 'react';
import { clsx } from 'clsx';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

interface AlertBannerProps {
  type: 'success' | 'error' | 'info';
  message: string;
  onClose?: () => void;
  className?: string;
}

const styles = {
  success: {
    wrap: 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300',
    icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />,
  },
  error: {
    wrap: 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300',
    icon: <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />,
  },
  info: {
    wrap: 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-950/40 dark:border-blue-800 dark:text-blue-300',
    icon: <AlertCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />,
  },
};

/**
 * Reusable alert / feedback banner.
 * Shows success, error, or info with optional dismiss button.
 */
export function AlertBanner({ type, message, onClose, className }: AlertBannerProps) {
  const { t, translateApiMessage } = useLanguage();
  const s = styles[type];
  const displayMessage = translateApiMessage(message);
  return (
    <div
      className={clsx(
        'flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium',
        s.wrap,
        className
      )}
    >
      <div className="flex items-center gap-2.5">
        {s.icon}
        <span className="leading-relaxed">{displayMessage}</span>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          aria-label={t('common.dismiss')}
          className="shrink-0 p-1 rounded hover:opacity-75 transition"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

