import React from 'react';
import { clsx } from 'clsx';
import { CONTAINER_MAX_WIDTHS, ContainerMaxWidth } from '@/lib/responsive';

export interface ResponsiveContentProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: ContainerMaxWidth | 'prose';
  centered?: boolean;
  as?: React.ElementType;
  children: React.ReactNode;
}

const SIZE_MAP: Record<ContainerMaxWidth | 'prose', string> = {
  ...CONTAINER_MAX_WIDTHS,
  prose: 'max-w-prose',
};

/**
 * Adaptive content width wrapper.
 * Prevents text and cards from stretching beyond readable lengths on 1920px+ monitors
 * while maximizing usable space on 800px-1366px viewports.
 */
export function ResponsiveContent({
  size = 'standard',
  centered = true,
  as: Component = 'div',
  className,
  children,
  ...props
}: ResponsiveContentProps) {
  return (
    <Component
      className={clsx(
        'w-full min-w-0',
        SIZE_MAP[size],
        centered && 'mx-auto',
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}

