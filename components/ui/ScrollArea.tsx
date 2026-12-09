import React from 'react';
import { clsx } from 'clsx';

interface ScrollAreaProps {
  children: React.ReactNode;
  /** Max-height utility class (static string so Tailwind can detect it). Default: "max-h-[60vh]" */
  maxHeightClass?: string;
  /** Accessible name for the scrollable region (enables keyboard scrolling) */
  label?: string;
  className?: string;
}

/**
 * Reusable scroll container with BOTH horizontal and vertical scrollbars.
 * Uses the `.scrollbar-visible` style (defined in globals.css) so the bars are
 * thick and clearly visible. Focusable so it can be scrolled with arrow keys.
 */
export function ScrollArea({
  children,
  maxHeightClass = 'max-h-[60vh]',
  label,
  className,
}: ScrollAreaProps) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={clsx(
        'scrollbar-visible relative w-full overflow-auto overscroll-contain',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500',
        maxHeightClass,
        className
      )}
    >
      {children}
    </div>
  );
}

