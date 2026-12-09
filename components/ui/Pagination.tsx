'use client';

import React from 'react';
import { clsx } from 'clsx';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';
import { useLanguage } from '@/hooks/useLanguage';

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  startItem: number;
  endItem: number;
  onPrev: () => void;
  onNext: () => void;
  /** Noun used in the summary text, e.g. "records" */
  itemLabel?: string;
  className?: string;
}

/**
 * Reusable pagination bar: "Showing 1–8 of 42 records" + Previous / Next buttons.
 * Pair with the `usePagination` hook.
 */
export function Pagination({
  page,
  totalPages,
  total,
  startItem,
  endItem,
  onPrev,
  onNext,
  itemLabel,
  className,
}: PaginationProps) {
  const { t, formatNumber } = useLanguage();
  const resolvedLabel = itemLabel ?? t('common.records');
  return (
    <div
      className={clsx(
        'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        {t('common.showingRange', {
          start: formatNumber(startItem),
          end: formatNumber(endItem),
          total: formatNumber(total),
          label: resolvedLabel,
        })}
      </p>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          icon={<ChevronLeft className="h-3.5 w-3.5" />}
          onClick={onPrev}
          disabled={page <= 1}
          aria-label={t('common.previousPage')}
        >
          {t('common.previous')}
        </Button>

        <span className="min-w-[84px] text-center text-[11px] font-semibold text-slate-600 dark:text-slate-300">
          {t('common.pageOf', { page: formatNumber(page), totalPages: formatNumber(totalPages) })}
        </span>

        <Button
          variant="outline"
          size="sm"
          iconRight={<ChevronRight className="h-3.5 w-3.5" />}
          onClick={onNext}
          disabled={page >= totalPages}
          aria-label={t('common.nextPage')}
        >
          {t('common.next')}
        </Button>
      </div>
    </div>
  );
}

