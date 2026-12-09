'use client';

import React from 'react';
import { clsx } from 'clsx';
import { HorizontalScrollArea } from '@/components/common/scroll';
import { useLanguage } from '@/hooks/useLanguage';

export interface ResponsiveTableProps extends React.HTMLAttributes<HTMLDivElement> {
  minWidthClass?: string;
  maxHeightClass?: string;
  stickyHeader?: boolean;
  empty?: boolean;
  emptyMessage?: string;
  showScrollShadows?: boolean;
  children: React.ReactNode;
}

/**
 * Universal responsive table container.
 * Powered by HorizontalScrollArea.
 * Prevents tables from breaking viewport bounds by providing smooth, visible
 * horizontal (and optional vertical) scrollbars with sticky header support.
 */
export function ResponsiveTable({
  minWidthClass = 'min-w-[680px]',
  maxHeightClass,
  stickyHeader = true,
  empty = false,
  emptyMessage,
  showScrollShadows = false,
  className,
  children,
  ...props
}: ResponsiveTableProps) {
  const { t } = useLanguage();
  if (empty) {
    return (
      <div className="py-12 px-4 text-center text-xs text-slate-400 dark:text-slate-500">
        {emptyMessage ?? t('common.noResults')}
      </div>
    );
  }

  return (
    <HorizontalScrollArea
      minWidthClass={minWidthClass}
      maxHeightClass={maxHeightClass}
      scrollbar="visible"
      showScrollShadows={showScrollShadows}
      ariaLabel={t('common.scrollableDataTable')}
      className={clsx(
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50',
        className
      )}
      {...props}
    >
      {children}
    </HorizontalScrollArea>
  );
}
