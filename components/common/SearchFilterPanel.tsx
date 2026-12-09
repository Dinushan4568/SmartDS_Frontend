'use client';

import React from 'react';
import { clsx } from 'clsx';
import { Search, Filter, X, RotateCcw, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ResponsiveCard } from '@/components/responsive/ResponsiveCard';
import { useLanguage } from '@/hooks/useLanguage';

/* ─── Type Definitions ────────────────────────────────────────────── */

export interface FilterOption {
  value: string;
  label: string;
  badge?: string | number;
}

export interface FilterConfig {
  id: string;
  label: string;
  icon?: React.ReactNode;
  value: string;
  onChange: (value: string) => void;
  options: FilterOption[];
  ariaLabel?: string;
  className?: string;
  disabled?: boolean;
}

export interface SearchConfig {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: (e?: React.FormEvent) => void;
  placeholder?: string;
  showButton?: boolean;
  buttonText?: string;
  buttonVariant?: 'primary' | 'outline' | 'ghost';
  loading?: boolean;
  clearable?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

export interface SearchFilterPanelProps {
  /**
   * Layout presentation style:
   * - 'stacked': Row 1 = full search input + action button; Row 2 = filter toolbar with labels & reset button
   * - 'grid': Card with optional title and labelled columns for Search & Filters in a responsive grid
   * - 'inline': Single wrapping flex row combining search and inline filters
   */
  layout?: 'stacked' | 'grid' | 'inline';

  /** Optional card header */
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  headerAction?: React.ReactNode;

  /** Card appearance */
  padding?: 'none' | 'compact' | 'normal';
  className?: string;

  /** Search configuration */
  search?: SearchConfig;

  /** Dynamic filter configurations */
  filters?: FilterConfig[];

  /** Filter section label (used in 'stacked' layout, defaults to 'Filters:') */
  filtersLabel?: string;
  showFiltersLabel?: boolean;

  /** Reset / Clear all functionality */
  hasActiveFilters?: boolean;
  onReset?: () => void;
  resetLabel?: string;

  /** Custom extra children */
  children?: React.ReactNode;
}

/* ─── Sub-component: Search Input ─────────────────────────────────── */
function SearchInput({
  search,
  className,
}: {
  search: SearchConfig;
  className?: string;
}) {
  const { t } = useLanguage();
  return (
    <div className={clsx('relative flex-1 min-w-0 w-full', className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 shrink-0" />
      <input
        type="text"
        value={search.value}
        onChange={(e) => search.onChange(e.target.value)}
        placeholder={search.placeholder || t('common.searchPlaceholder')}
        disabled={search.disabled}
        aria-label={search.ariaLabel || search.placeholder || t('common.search')}
        className={clsx(
          'w-full min-w-0 h-9 pl-9 pr-8 text-xs rounded-xl transition-all',
          'border border-slate-200 dark:border-slate-700',
          'bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400',
          'focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500',
          'disabled:opacity-60 disabled:cursor-not-allowed'
        )}
      />
      {search.clearable !== false && search.value && (
        <button
          type="button"
          onClick={() => search.onChange('')}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
          title={t('common.clearSearch')}
          aria-label={t('common.clearSearch')}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

/* ─── Sub-component: Filter Select Dropdown ────────────────────────── */
function FilterSelect({
  filter,
  className,
}: {
  filter: FilterConfig;
  className?: string;
}) {
  return (
    <div className={clsx('relative w-full sm:w-auto min-w-0', className)}>
      <select
        value={filter.value}
        onChange={(e) => filter.onChange(e.target.value)}
        disabled={filter.disabled}
        aria-label={filter.ariaLabel || filter.label}
        className={clsx(
          'w-full min-w-0 h-9 pl-3 pr-8 text-xs appearance-none rounded-xl transition-shadow truncate',
          'border border-slate-200 dark:border-slate-700',
          'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200',
          'focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500',
          'disabled:opacity-60 disabled:cursor-not-allowed'
        )}
      >
        {filter.options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
    </div>
  );
}

/* ─── Main Component ──────────────────────────────────────────────── */
export function SearchFilterPanel({
  layout,
  title,
  subtitle,
  icon,
  headerAction,
  padding = 'normal',
  className,
  search,
  filters = [],
  filtersLabel,
  showFiltersLabel = true,
  hasActiveFilters = false,
  onReset,
  resetLabel,
  children,
}: SearchFilterPanelProps) {
  const { t } = useLanguage();
  const resolvedFiltersLabel = filtersLabel ?? t('common.filtersLabel');
  // Infer layout if not explicitly provided
  const effectiveLayout =
    layout || (title ? 'grid' : search?.showButton ? 'stacked' : 'stacked');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (search?.onSubmit) {
      search.onSubmit(e);
    }
  };

  /* ── 1. Grid Layout (e.g. Audit Page) ────────────────────────── */
  if (effectiveLayout === 'grid') {
    const defaultIcon = icon || (
      <Filter className="h-4 w-4 text-primary-600 dark:text-primary-400" />
    );

    const actionElement =
      headerAction ||
      (hasActiveFilters && onReset ? (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          <RotateCcw className="h-3 w-3" />
          {resetLabel || t('common.clearAll')}
        </button>
      ) : null);

    // Responsive columns matching the actual item count to avoid cramped tracks or trailing empty slots
    const totalGridItems = (search ? 1 : 0) + filters.length;
    const gridColsClass =
      totalGridItems <= 2
        ? 'lg:grid-cols-2'
        : totalGridItems === 3
        ? 'lg:grid-cols-3'
        : 'lg:grid-cols-3 xl:grid-cols-4';

    return (
      <ResponsiveCard
        padding={padding}
        title={
          title ? (
            <div className="flex items-center gap-2">
              {defaultIcon}
              <span className="font-bold text-sm text-slate-900 dark:text-white">
                {title}
              </span>
            </div>
          ) : undefined
        }
        subtitle={subtitle}
        action={actionElement}
        className={clsx('shadow-xs', className)}
      >
        <div
          className={clsx(
            'grid grid-cols-1 gap-3.5 sm:grid-cols-2',
            gridColsClass
          )}
        >
          {/* Search Column */}
          {search && (
            <div className="space-y-1.5 min-w-0 sm:col-span-2 lg:col-span-1">
              <label className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('common.search')}
              </label>
              <form onSubmit={handleSearchSubmit} className="flex gap-2 w-full min-w-0">
                <SearchInput search={search} className="w-full min-w-0" />
                {search.showButton && (
                  <Button
                    type="submit"
                    variant={search.buttonVariant || 'primary'}
                    size="sm"
                    loading={search.loading}
                    disabled={search.disabled}
                    className="shrink-0 h-9 px-3.5 text-xs font-semibold"
                  >
                    {search.buttonText || t('common.search')}
                  </Button>
                )}
              </form>
            </div>
          )}

          {/* Filter Columns */}
          {filters.map((f) => (
            <div key={f.id} className={clsx('space-y-1.5 min-w-0', f.className)}>
              <label className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {f.icon}
                {f.label}
              </label>
              <FilterSelect filter={f} className="w-full min-w-0" />
            </div>
          ))}

          {children}
        </div>
      </ResponsiveCard>
    );
  }

  /* ── 2. Inline Layout (Single Row Wrapping) ────────────────────── */
  if (effectiveLayout === 'inline') {
    return (
      <ResponsiveCard padding={padding} className={clsx('shadow-xs', className)}>
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 sm:gap-4">
          {search && (
            <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
              <SearchInput search={search} />
              {search.showButton && (
                <Button
                  type="submit"
                  variant={search.buttonVariant || 'primary'}
                  size="sm"
                  loading={search.loading}
                  disabled={search.disabled}
                  className="shrink-0 h-9 px-3.5 text-xs font-semibold"
                >
                  {search.buttonText || t('common.search')}
                </Button>
              )}
            </form>
          )}

          {(filters.length > 0 || children || (hasActiveFilters && onReset)) && (
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              {filters.map((f) => (
                <FilterSelect key={f.id} filter={f} className={f.className} />
              ))}
              {children}
              {hasActiveFilters && onReset && (
                <button
                  type="button"
                  onClick={onReset}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 hover:underline transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {resetLabel || t('common.reset')}
                </button>
              )}
            </div>
          )}
        </div>
      </ResponsiveCard>
    );
  }

  /* ── 3. Stacked Layout (e.g. Users Page) ────────────────────────── */
  return (
    <ResponsiveCard padding={padding} className={clsx('shadow-xs', className)}>
      <div className="space-y-3.5">
        {/* Row 1: Search Bar & Action Button */}
        {search && (
          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col sm:flex-row gap-2.5 sm:gap-3"
          >
            <SearchInput search={search} />
            {search.showButton !== false && (
              <Button
                type="submit"
                variant={search.buttonVariant || 'primary'}
                size="sm"
                loading={search.loading}
                disabled={search.disabled}
                className="shrink-0 h-9 px-4 text-xs font-semibold"
              >
                {search.buttonText || t('common.search')}
              </Button>
            )}
          </form>
        )}

        {/* Row 2: Filters Toolbar */}
        {(filters.length > 0 || children || (hasActiveFilters && onReset)) && (
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-3.5 border-t border-slate-100 dark:border-slate-800/80">
            {showFiltersLabel && (
              <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 shrink-0">
                <Filter className="w-3.5 h-3.5" />
                {resolvedFiltersLabel}
              </span>
            )}

            {filters.map((f) => (
              <FilterSelect key={f.id} filter={f} className={f.className} />
            ))}

            {children}

            {hasActiveFilters && onReset && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 hover:underline transition sm:ml-auto"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {resetLabel || t('common.resetFilters')}
              </button>
            )}
          </div>
        )}
      </div>
    </ResponsiveCard>
  );
}

