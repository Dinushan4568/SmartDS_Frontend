import React from 'react';
import { clsx } from 'clsx';
import {
  CONTAINER_MAX_WIDTHS,
  ContainerMaxWidth,
  FLUID_PADDINGS,
} from '@/lib/responsive';

export interface ResponsivePageContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  maxWidth?: ContainerMaxWidth;
  padding?: 'none' | 'page' | 'horizontal' | 'vertical' | 'compact';
  as?: React.ElementType;
  children: React.ReactNode;
}

const PADDING_MAP = {
  none: '',
  page: FLUID_PADDINGS.page,
  horizontal: FLUID_PADDINGS.pageHorizontal,
  vertical: FLUID_PADDINGS.pageVertical,
  compact: 'px-3 sm:px-4 py-3 sm:py-4',
};

/**
 * Intelligent outer page container.
 * Eliminates awkward static margins by dynamically adapting horizontal & vertical gutters
 * from 800x600 laptops up to 1920x1200+ widescreen monitors.
 */
export function ResponsivePageContainer({
  maxWidth = 'fluid',
  padding = 'page',
  as: Component = 'div',
  className,
  children,
  ...props
}: ResponsivePageContainerProps) {
  return (
    <Component
      className={clsx(
        CONTAINER_MAX_WIDTHS[maxWidth],
        PADDING_MAP[padding],
        'w-full transition-all duration-150',
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}

