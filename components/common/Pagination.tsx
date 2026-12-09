'use client';

import React, { useMemo } from 'react';
import { clsx } from 'clsx';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';

/* ─── Types ───────────────────────────────────────────────────────── */

export interface PaginationProps {
  /** Current active page (1-based index) */
  currentPage: number;
  /** Total number of items across all pages */
  totalItems: number;
  /** Number of items displayed per page */
  pageSize: number;
  /** Callback triggered when a new page is selected */
  onPageChange: (page: number) => void;
  /** Callback triggered when the page size is modified */
  onPageSizeChange?: (pageSize: number) => void;
  /** Available page size dropdown options. Defaults to [10, 20, 50, 100] */
  pageSizeOptions?: number[];
  /** Whether to render the page size selector dropdown */
  showPageSizeSelector?: boolean;
  /** Whether to render the "Showing X–Y of Z items" summary */
  showRecordInfo?: boolean;
  /** Whether to show the First (<<) and Last (>>) page navigation buttons */
  showFirstLastButtons?: boolean;
  /** Maximum number of numeric page buttons to display before inserting ellipsis */
  maxVisiblePages?: number;
  /** Singular or plural noun for the item counter (e.g. "records", "officers", "branches") */
  itemLabel?: string;
  /** Disable all interactive elements (e.g. during loading or transitions) */
  disabled?: boolean;
  /** Additional container styling classes */
  className?: string;
}

type PageItem = number | 'left-ellipsis' | 'right-ellipsis';

/* ─── Helper: Generate Visible Page Numbers ───────────────────────── */

function generatePageItems(
  currentPage: number,
  totalPages: number,
  maxVisible: number = 5
): PageItem[] {
  if (totalPages <= maxVisible) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const items: PageItem[] = [];
  const sidePages = Math.floor((maxVisible - 2) / 2); // pages to show on each side of currentPage

  let startPage = Math.max(2, currentPage - sidePages);
  let endPage = Math.min(totalPages - 1, currentPage + sidePages);

  // Adjust if near boundaries
  if (currentPage <= sidePages + 2) {
    endPage = Math.min(totalPages - 1, maxVisible - 1);
    startPage = 2;
  } else if (currentPage >= totalPages - (sidePages + 1)) {
    startPage = Math.max(2, totalPages - (maxVisible - 2));
    endPage = totalPages - 1;
  }

  // Always include First Page
  items.push(1);

  // Left ellipsis if needed
  if (startPage > 2) {
    items.push('left-ellipsis');
  }

  // Middle pages
  for (let p = startPage; p <= endPage; p++) {
    items.push(p);
  }

  // Right ellipsis if needed
  if (endPage < totalPages - 1) {
    items.push('right-ellipsis');
  }

  // Always include Last Page
  if (totalPages > 1) {
    items.push(totalPages);
  }

  return items;
}

/* ─── Main Component ──────────────────────────────────────────────── */

export function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50, 100],
  showPageSizeSelector = Boolean(onPageSizeChange),
  showRecordInfo = true,
  showFirstLastButtons = true,
  maxVisiblePages = 5,
  itemLabel,
  disabled = false,
  className,
}: PaginationProps) {
  const { t, formatNumber } = useLanguage();
  const resolvedLabel = itemLabel ?? t('common.records');
  // Safe math calculations
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(currentPage, 1), totalPages);

  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, totalItems);

  const hasPrev = safePage > 1 && !disabled;
  const hasNext = safePage < totalPages && !disabled;
  const hasFirst = safePage > 1 && !disabled;
  const hasLast = safePage < totalPages && !disabled;

  const pageItems = useMemo(
    () => generatePageItems(safePage, totalPages, maxVisiblePages),
    [safePage, totalPages, maxVisiblePages]
  );

  const handlePageSelect = (page: number) => {
    if (page === safePage || disabled || page < 1 || page > totalPages) return;
    onPageChange(page);
  };

  const handlePageSizeSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newSize = parseInt(e.target.value, 10);
    if (!isNaN(newSize) && onPageSizeChange) {
      onPageSizeChange(newSize);
    }
  };

  return (
    <nav
      role="navigation"
      aria-label={t('common.paginationNav')}
      className={clsx(
        'flex flex-col gap-3 py-3 px-4 sm:flex-row sm:items-center sm:justify-between',
        'border-t border-slate-100 dark:border-slate-800 text-xs select-none',
        className
      )}
    >
      {/* ── Left Section: Record Counter & Page Size Selector ──────── */}
      <div className="flex flex-wrap items-center gap-3 sm:gap-4 justify-between sm:justify-start">
        {/* Record count info */}
        {showRecordInfo && (
          <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
            {totalItems === 0 ? (
              <span>{t('common.noItemsFound', { label: resolvedLabel })}</span>
            ) : (
              <span>
                {t('common.showingRange', {
                  start: formatNumber(startItem),
                  end: formatNumber(endItem),
                  total: formatNumber(totalItems),
                  label: resolvedLabel,
                })}
              </span>
            )}
          </p>
        )}

        {/* Page size dropdown selector */}
        {showPageSizeSelector && onPageSizeChange && (
          <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
            <label htmlFor="pagination-page-size" className="shrink-0 font-medium">
              {t('common.perPage')}
            </label>
            <select
              id="pagination-page-size"
              value={pageSize}
              onChange={handlePageSizeSelect}
              disabled={disabled}
              className={clsx(
                'h-7 sm:h-8 pl-2 pr-6 py-0.5 text-xs font-semibold rounded-lg',
                'border border-slate-200 dark:border-slate-700',
                'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200',
                'focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500',
                'disabled:opacity-50 disabled:cursor-not-allowed transition'
              )}
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* ── Right Section: Navigation Buttons ──────────────────────── */}
      <div className="flex items-center justify-center sm:justify-end gap-1 sm:gap-1.5 flex-wrap">
        {/* First Page Button (<<) */}
        {showFirstLastButtons && (
          <button
            type="button"
            onClick={() => handlePageSelect(1)}
            disabled={!hasFirst}
            aria-label={t('common.goToFirstPage')}
            title={t('common.firstPage')}
            className={clsx(
              'h-7 w-7 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-lg transition-all',
              'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100',
              'hover:bg-slate-100 dark:hover:bg-slate-800',
              'disabled:opacity-40 disabled:pointer-events-none'
            )}
          >
            <ChevronsLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        )}

        {/* Previous Page Button (<) */}
        <button
          type="button"
          onClick={() => handlePageSelect(safePage - 1)}
          disabled={!hasPrev}
          aria-label={t('common.goToPrevPage')}
          title={t('common.previousPage')}
          className={clsx(
            'h-7 px-2 sm:h-8 sm:px-2.5 inline-flex items-center justify-center gap-1 rounded-lg transition-all text-xs font-medium',
            'border border-slate-200 dark:border-slate-700',
            'bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-300',
            'hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white',
            'disabled:opacity-40 disabled:pointer-events-none'
          )}
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t('common.previous')}</span>
        </button>

        {/* Numeric Page Buttons & Ellipsis */}
        <div className="flex items-center gap-1">
          {pageItems.map((item, idx) => {
            if (item === 'left-ellipsis' || item === 'right-ellipsis') {
              return (
                <span
                  key={`${item}-${idx}`}
                  aria-hidden="true"
                  className="h-7 w-6 sm:h-8 sm:w-7 inline-flex items-center justify-center text-slate-400 dark:text-slate-500 font-semibold"
                >
                  …
                </span>
              );
            }

            const isCurrent = item === safePage;
            return (
              <button
                key={item}
                type="button"
                onClick={() => handlePageSelect(item)}
                disabled={disabled}
                aria-current={isCurrent ? 'page' : undefined}
                aria-label={t('common.pageNumber', { page: item })}
                className={clsx(
                  'h-7 w-7 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-lg text-xs font-semibold transition-all',
                  isCurrent
                    ? 'bg-primary-600 text-white shadow-xs dark:bg-primary-500 font-bold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                )}
              >
                {item}
              </button>
            );
          })}
        </div>

        {/* Next Page Button (>) */}
        <button
          type="button"
          onClick={() => handlePageSelect(safePage + 1)}
          disabled={!hasNext}
          aria-label={t('common.goToNextPage')}
          title={t('common.nextPage')}
          className={clsx(
            'h-7 px-2 sm:h-8 sm:px-2.5 inline-flex items-center justify-center gap-1 rounded-lg transition-all text-xs font-medium',
            'border border-slate-200 dark:border-slate-700',
            'bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-300',
            'hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white',
            'disabled:opacity-40 disabled:pointer-events-none'
          )}
        >
          <span className="hidden sm:inline">{t('common.next')}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>

        {/* Last Page Button (>>) */}
        {showFirstLastButtons && (
          <button
            type="button"
            onClick={() => handlePageSelect(totalPages)}
            disabled={!hasLast}
            aria-label={t('common.goToLastPage')}
            title={t('common.lastPage')}
            className={clsx(
              'h-7 w-7 sm:h-8 sm:w-8 inline-flex items-center justify-center rounded-lg transition-all',
              'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100',
              'hover:bg-slate-100 dark:hover:bg-slate-800',
              'disabled:opacity-40 disabled:pointer-events-none'
            )}
          >
            <ChevronsRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        )}
      </div>
    </nav>
  );
}

