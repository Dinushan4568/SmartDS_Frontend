'use client';

import React from 'react';
import { clsx } from 'clsx';
import { X } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

interface ModalProps {
  open?: boolean;
  isOpen?: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  /** Icon shown left of the title */
  icon?: React.ReactNode;
  /** Max width class, e.g. "max-w-md" or "max-w-xl". Default: "max-w-lg" */
  maxWidth?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
}

/**
 * Reusable modal dialog with backdrop, header (title + icon + close button) and scrollable body.
 * Renders nothing when open=false or isOpen=false.
 */
export function Modal({
  open,
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  maxWidth,
  size,
  children,
}: ModalProps) {
  const { t } = useLanguage();
  const isVisible = open !== undefined ? open : isOpen ?? false;
  if (!isVisible) return null;

  let widthCls = maxWidth || 'max-w-lg';
  if (size === 'sm') widthCls = 'max-w-md';
  else if (size === 'md') widthCls = 'max-w-lg';
  else if (size === 'lg') widthCls = 'max-w-2xl';
  else if (size === 'xl') widthCls = 'max-w-4xl';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className={clsx(
          'w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800',
          'rounded-2xl shadow-2xl max-h-[94vh] sm:max-h-[90vh] flex flex-col',
          widthCls
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              {icon && <span className="text-primary-600 dark:text-primary-400 shrink-0">{icon}</span>}
              {title}
            </h3>
            {subtitle && (
              <p className="text-[11px] text-slate-400 mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label={t('common.closeModal')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto overscroll-contain scrollbar-thin touch-momentum p-4 sm:p-6 flex-1">
          {children}
        </div>
      </div>
    </div>
  );
}
