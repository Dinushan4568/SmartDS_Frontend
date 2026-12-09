'use client';

import React, { forwardRef, useState, useEffect, useRef } from 'react';
import { clsx } from 'clsx';
import { ScrollbarVariant, OverscrollBehavior } from './ScrollArea';
import { useLanguage } from '@/hooks/useLanguage';

export interface HorizontalScrollAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Minimum inner content width before horizontal scrolling occurs (e.g. 'min-w-[800px]') */
  minWidthClass?: string;
  /** Optional max height constraint for two-axis scrollable areas (e.g. 'max-h-[580px]') */
  maxHeightClass?: string;
  /** Scrollbar visual presentation. Defaults to 'visible' for tables */
  scrollbar?: ScrollbarVariant;
  /**
   * Vertical overscroll behavior.
   * Defaults to 'auto' to ensure natural parent page scroll chaining when scrolling over tables.
   */
  overscrollY?: OverscrollBehavior;
  /**
   * Horizontal overscroll behavior.
   * Defaults to 'contain' to prevent table horizontal scrolling from causing browser back/forward page navigation.
   */
  overscrollX?: OverscrollBehavior;
  /** Whether to render subtle gradient indicators when content can be scrolled horizontally */
  showScrollShadows?: boolean;
  /** Accessible label */
  ariaLabel?: string;
  /** Inner content */
  children: React.ReactNode;
}

/**
 * HorizontalScrollArea:
 * High-performance horizontal container designed specifically for wide data tables,
 * matrices, and multi-column panels.
 *
 * Implements parent scroll chaining:
 * - Horizontal scrolling is strictly contained within the table (`overscroll-x: contain`).
 * - Vertical scrolling naturally chains to the parent page (`overscroll-y: auto`),
 *   ensuring that mouse-wheel and touch vertical scrolling over a table smoothly moves the main page!
 */
export const HorizontalScrollArea = forwardRef<HTMLDivElement, HorizontalScrollAreaProps>(
  (
    {
      minWidthClass = 'min-w-[680px]',
      maxHeightClass,
      scrollbar = 'visible',
      overscrollY = 'auto',
      overscrollX = 'contain',
      showScrollShadows = false,
      ariaLabel,
      className,
      children,
      tabIndex,
      ...props
    },
    forwardedRef
  ) => {
    const { t } = useLanguage();
    const resolvedAriaLabel = ariaLabel ?? t('common.horizontallyScrollableContent');
    const internalRef = useRef<HTMLDivElement>(null);
    const scrollRef = (forwardedRef as React.RefObject<HTMLDivElement>) || internalRef;

    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);

    const checkScroll = () => {
      const el = scrollRef.current;
      if (!el) return;
      const { scrollLeft, scrollWidth, clientWidth } = el;
      setCanScrollLeft(scrollLeft > 2);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 2);
    };

    useEffect(() => {
      if (!showScrollShadows) return;
      const el = scrollRef.current;
      if (!el) return;

      checkScroll();
      el.addEventListener('scroll', checkScroll, { passive: true });
      window.addEventListener('resize', checkScroll);

      return () => {
        el.removeEventListener('scroll', checkScroll);
        window.removeEventListener('resize', checkScroll);
      };
    }, [showScrollShadows, children]);

    const scrollbarClass = {
      default: '',
      thin: 'scrollbar-thin',
      visible: 'scrollbar-visible',
      none: 'scrollbar-none',
    }[scrollbar];

    const overscrollYClass = {
      contain: 'overscroll-y-contain',
      auto: 'overscroll-y-auto',
      none: 'overscroll-y-none',
    }[overscrollY];

    const overscrollXClass = {
      contain: 'overscroll-x-contain',
      auto: 'overscroll-x-auto',
      none: 'overscroll-x-none',
    }[overscrollX];

    return (
      <div className="relative w-full min-w-0">
        {/* Left scroll shadow indicator */}
        {showScrollShadows && canScrollLeft && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-slate-900/10 dark:from-black/40 to-transparent z-20"
          />
        )}

        {/* Scrollable Container */}
        <div
          ref={scrollRef}
          role="region"
          aria-label={resolvedAriaLabel}
          tabIndex={tabIndex ?? 0}
          className={clsx(
            'w-full min-w-0 overflow-x-auto touch-momentum',
            maxHeightClass ? 'overflow-y-auto' : 'overflow-y-hidden',
            overscrollXClass,
            overscrollYClass,
            scrollbarClass,
            'focus:outline-none focus-visible:ring-1 focus-visible:ring-primary-500/50',
            maxHeightClass,
            className
          )}
          {...props}
        >
          <div className={clsx('w-full', minWidthClass)}>
            {children}
          </div>
        </div>

        {/* Right scroll shadow indicator */}
        {showScrollShadows && canScrollRight && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-slate-900/10 dark:from-black/40 to-transparent z-20"
          />
        )}
      </div>
    );
  }
);

HorizontalScrollArea.displayName = 'HorizontalScrollArea';
