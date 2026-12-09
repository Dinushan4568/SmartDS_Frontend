'use client';

import React from 'react';
import { clsx } from 'clsx';

export interface PageScrollContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Maximum content container width. Defaults to 'max-w-[1800px]' */
  maxWidth?: 'fluid' | 'standard' | 'wide' | 'full';
  /** Spacing between vertical page sections. Defaults to 'normal' */
  spacing?: 'none' | 'tight' | 'normal' | 'relaxed';
  /** Additional container classes */
  className?: string;
  /** Page content */
  children: React.ReactNode;
}

/**
 * PageScrollContainer:
 * Top-level page wrapper that guarantees:
 * 1. Safe horizontal containment (prevents wide tables from causing page-wide horizontal scrollbars).
 * 2. Seamless vertical scrolling flow without double scrollbars.
 * 3. Proper integration with sticky headers and fixed sidebars.
 */
export function PageScrollContainer({
  maxWidth = 'wide',
  spacing = 'normal',
  className,
  children,
  ...props
}: PageScrollContainerProps) {
  const maxWidthClasses = {
    standard: 'max-w-7xl mx-auto',
    wide: 'max-w-[1800px] mx-auto',
    fluid: 'max-w-full',
    full: 'w-full',
  }[maxWidth];

  const spacingClasses = {
    none: 'space-y-0',
    tight: 'space-y-3 sm:space-y-4',
    normal: 'space-y-4 sm:space-y-5',
    relaxed: 'space-y-6 sm:space-y-8',
  }[spacing];

  return (
    <div
      className={clsx(
        'w-full min-w-0 overflow-x-clip main-page-scroll overscroll-y-auto',
        maxWidthClasses,
        spacingClasses,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

