import { useCallback, useEffect, useMemo, useState } from 'react';

export interface PaginationState<T> {
  /** Current page (1-based, always within valid range) */
  page: number;
  /** Active page size */
  pageSize: number;
  /** Set a new page size (automatically resets to page 1) */
  setPageSize: (size: number) => void;
  /** Total number of pages */
  totalPages: number;
  /** Items belonging to the current page */
  pageItems: T[];
  /** Total count of all items */
  total: number;
  /** 1-based index of the first item on current page (0 if empty) */
  startItem: number;
  /** 1-based index of the last item on current page (0 if empty) */
  endItem: number;
  /** Whether previous page is accessible */
  hasPrev: boolean;
  /** Whether next page is accessible */
  hasNext: boolean;
  /** Go to previous page */
  goPrev: () => void;
  /** Go to next page */
  goNext: () => void;
  /** Jump directly to a specific page number */
  goTo: (page: number) => void;
  /** Jump back to page 1 (call when search or filters change) */
  reset: () => void;
}

/**
 * Universal client-side pagination hook.
 * Slices `items` into pages of `initialPageSize` and ensures `page` remains in range
 * whenever items or page sizes change.
 */
export function usePagination<T>(
  items: T[],
  initialPageSize: number = 10
): PaginationState<T> {
  const [pageSize, setPageSizeState] = useState(initialPageSize);
  const [page, setPage] = useState(1);

  // Sync pageSize if initialPageSize prop changes
  useEffect(() => {
    if (initialPageSize > 0 && initialPageSize !== pageSize) {
      setPageSizeState(initialPageSize);
    }
  }, [initialPageSize]);

  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(page, 1), totalPages);

  useEffect(() => {
    if (page !== safePage) {
      setPage(safePage);
    }
  }, [page, safePage]);

  const pageItems = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, safePage, pageSize]);

  const goTo = useCallback(
    (p: number) => setPage(Math.min(Math.max(p, 1), totalPages)),
    [totalPages]
  );

  const reset = useCallback(() => setPage(1), []);

  const goPrev = useCallback(() => setPage((p) => Math.max(p - 1, 1)), []);

  const goNext = useCallback(
    () => setPage((p) => Math.min(p + 1, totalPages)),
    [totalPages]
  );

  const setPageSize = useCallback((newSize: number) => {
    if (newSize > 0) {
      setPageSizeState(newSize);
      setPage(1); // Reset to page 1 when rows per page changes
    }
  }, []);

  return {
    page: safePage,
    pageSize,
    setPageSize,
    totalPages,
    pageItems,
    total,
    startItem: total === 0 ? 0 : (safePage - 1) * pageSize + 1,
    endItem: Math.min(safePage * pageSize, total),
    hasPrev: safePage > 1,
    hasNext: safePage < totalPages,
    goPrev,
    goNext,
    goTo,
    reset,
  };
}
