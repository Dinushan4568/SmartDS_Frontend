'use client';

import React, { forwardRef } from 'react';
import { clsx } from 'clsx';
import { useLanguage } from '@/hooks/useLanguage';

export type ScrollDirection = 'vertical' | 'horizontal' | 'both' | 'none';
export type ScrollbarVariant = 'default' | 'thin' | 'visible' | 'none';
export type OverscrollBehavior = 'contain' | 'auto' | 'none';

export interface ScrollAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Scroll direction. Defaults to 'vertical' */
  direction?: ScrollDirection;
  /** Visual scrollbar presentation. Defaults to 'thin' */
  scrollbar?: ScrollbarVariant;
  /**
   * Vertical overscroll behavior.
   * Defaults to 'auto' to ensure natural scroll chaining to the parent page
   * when reaching top or bottom boundaries.
   */
  overscrollY?: OverscrollBehavior;
  /**
   * Horizontal overscroll behavior.
   * Defaults to 'contain' to prevent horizontal page gestures when scrolling horizontally.
   */
  overscrollX?: OverscrollBehavior;
  /** Unified overscroll behavior (sets both axes if provided). Overridden by overscrollY/overscrollX */
  overscroll?: OverscrollBehavior;
  /** Optional max height (e.g. '400px', '50vh', or Tailwind class via className) */
  maxHeight?: string | number;
  /** Optional min height */
  minHeight?: string | number;
  /** Optional max width */
  maxWidth?: string | number;
  /** Optional min width */
  minWidth?: string | number;
  /** Enable smooth CSS scroll behavior. Defaults to true */
  smooth?: boolean;
  /** Reserve space for scrollbar to prevent layout shifts. Defaults to false */
  hasGutter?: boolean;
  /** Accessible label for screen readers */
  ariaLabel?: string;
  /** Custom children */
  children: React.ReactNode;
}

/**
 * Universal ScrollArea:
 * High-performance, accessible, and customizable scroll container supporting
 * vertical, horizontal, and bidirectional scrolling with natural parent page scroll chaining.
 */
export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(
  (
    {
      direction = 'vertical',
      scrollbar = 'thin',
      overscroll,
      overscrollY,
      overscrollX,
      maxHeight,
      minHeight,
      maxWidth,
      minWidth,
      smooth = true,
      hasGutter = false,
      ariaLabel,
      className,
      style,
      children,
      tabIndex,
      ...props
    },
    ref
  ) => {
    const { t } = useLanguage();
    const resolvedAriaLabel = ariaLabel ?? t('common.scrollableContent');
    const directionClasses = {
      vertical: 'overflow-y-auto overflow-x-hidden',
      horizontal: 'overflow-x-auto overflow-y-hidden',
      both: 'overflow-x-auto overflow-y-auto',
      none: 'overflow-hidden',
    }[direction];

    const scrollbarClasses = {
      default: '',
      thin: 'scrollbar-thin',
      visible: 'scrollbar-visible',
      none: 'scrollbar-none',
    }[scrollbar];

    // Default vertical to 'auto' for natural scroll chaining to parent page!
    const effectiveOverscrollY = overscrollY ?? overscroll ?? 'auto';
    // Default horizontal to 'contain' to prevent horizontal page gestures
    const effectiveOverscrollX = overscrollX ?? overscroll ?? 'contain';

    const overscrollYClass = {
      contain: 'overscroll-y-contain',
      auto: 'overscroll-y-auto',
      none: 'overscroll-y-none',
    }[effectiveOverscrollY];

    const overscrollXClass = {
      contain: 'overscroll-x-contain',
      auto: 'overscroll-x-auto',
      none: 'overscroll-x-none',
    }[effectiveOverscrollX];

    const inlineStyles: React.CSSProperties = {
      ...style,
      ...(maxHeight ? { maxHeight: typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight } : {}),
      ...(minHeight ? { minHeight: typeof minHeight === 'number' ? `${minHeight}px` : minHeight } : {}),
      ...(maxWidth ? { maxWidth: typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth } : {}),
      ...(minWidth ? { minWidth: typeof minWidth === 'number' ? `${minWidth}px` : minWidth } : {}),
    };

    return (
      <div
        ref={ref}
        role="region"
        aria-label={resolvedAriaLabel}
        tabIndex={tabIndex ?? 0}
        style={inlineStyles}
        className={clsx(
          'w-full min-w-0 min-h-0 touch-momentum',
          directionClasses,
          scrollbarClasses,
          overscrollYClass,
          overscrollXClass,
          smooth && 'scroll-smooth',
          hasGutter && 'scrollbar-gutter-stable',
          'focus:outline-none focus-visible:ring-1 focus-visible:ring-primary-500/50',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

ScrollArea.displayName = 'ScrollArea';
