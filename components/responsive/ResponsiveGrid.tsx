import React from 'react';
import { clsx } from 'clsx';
import { GRID_PRESETS, FLUID_GAPS } from '@/lib/responsive';

export interface ResponsiveGridProps extends React.HTMLAttributes<HTMLDivElement> {
  preset?: keyof typeof GRID_PRESETS;
  gap?: keyof typeof FLUID_GAPS;
  as?: React.ElementType;
  children: React.ReactNode;
}

/**
 * Smart responsive grid container.
 * Automatically organizes items into balanced columns depending on viewport size,
 * preventing compressed cards on 1024x768 screens and empty gutters on 1920x1080 screens.
 */
export function ResponsiveGrid({
  preset = 'cards',
  gap = 'normal',
  as: Component = 'div',
  className,
  children,
  ...props
}: ResponsiveGridProps) {
  return (
    <Component
      className={clsx(
        'grid w-full',
        GRID_PRESETS[preset],
        FLUID_GAPS[gap],
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}

