'use client';

import React, { forwardRef } from 'react';
import { clsx } from 'clsx';
import { ScrollArea, ScrollbarVariant, OverscrollBehavior } from './ScrollArea';
import { useLanguage } from '@/hooks/useLanguage';

export interface SectionScrollAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Maximum section height (e.g. '480px', 'min(60vh, 600px)', 400). Default 'min(60vh, 600px)' */
  maxHeight?: string | number;
  /** Minimum section height */
  minHeight?: string | number;
  /** Scrollbar visual variant. Defaults to 'thin' */
  scrollbar?: ScrollbarVariant;
  /**
   * Vertical overscroll behavior.
   * Defaults to 'auto' to ensure natural parent page scroll chaining when boundaries are reached.
   */
  overscrollY?: OverscrollBehavior;
  /**
   * Horizontal overscroll behavior.
   * Defaults to 'contain' to prevent horizontal page gestures.
   */
  overscrollX?: OverscrollBehavior;
  /** Unified overscroll behavior override if needed */
  overscroll?: OverscrollBehavior;
  /** Whether to allow horizontal scrolling inside the section */
  allowHorizontal?: boolean;
  /** Accessible label */
  ariaLabel?: string;
  /** Children content */
  children: React.ReactNode;
}

/**
 * SectionScrollArea:
 * Dedicated container for scrollable sub-sections, card bodies, activity logs,
 * and nested form panels.
 *
 * Implements parent scroll chaining:
 * - Scrolls internally while mouse/touch is over the section.
 * - When reaching top or bottom boundary, scrolling smoothly and naturally
 *   propagates to the main parent page without trapping the user.
 */
export const SectionScrollArea = forwardRef<HTMLDivElement, SectionScrollAreaProps>(
  (
    {
      maxHeight = 'min(60vh, 600px)',
      minHeight,
      scrollbar = 'thin',
      overscrollY = 'auto',
      overscrollX = 'contain',
      overscroll,
      allowHorizontal = false,
      ariaLabel,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const { t } = useLanguage();
    const resolvedAriaLabel = ariaLabel ?? t('common.scrollableSection');
    return (
      <ScrollArea
        ref={ref}
        direction={allowHorizontal ? 'both' : 'vertical'}
        scrollbar={scrollbar}
        overscrollY={overscroll ?? overscrollY}
        overscrollX={overscroll ?? overscrollX}
        maxHeight={maxHeight}
        minHeight={minHeight}
        ariaLabel={resolvedAriaLabel}
        className={clsx('relative sub-section-scroll', className)}
        {...props}
      >
        {children}
      </ScrollArea>
    );
  }
);

SectionScrollArea.displayName = 'SectionScrollArea';
