/**
 * Centralized Responsive Layout Tokens & Configuration
 * Provides unified spacing, container widths, breakpoints, and grid presets
 * to ensure consistent, adaptive layouts across all screen resolutions (800x600 to 1920x1200+).
 */

export const BREAKPOINTS = {
  xs: 480,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
  '3xl': 1920,
} as const;

export type BreakpointKey = keyof typeof BREAKPOINTS;

export const CONTAINER_MAX_WIDTHS = {
  full: 'w-full',
  fluid: 'w-full max-w-[1920px] mx-auto',
  wide: 'w-full max-w-[1600px] mx-auto',
  standard: 'w-full max-w-[1440px] mx-auto',
  compact: 'w-full max-w-[1200px] mx-auto',
  narrow: 'w-full max-w-[1024px] mx-auto',
} as const;

export type ContainerMaxWidth = keyof typeof CONTAINER_MAX_WIDTHS;

export const FLUID_PADDINGS = {
  /** Outer page gutter: tightly padded on mobile/small resolutions, spacious on large screens */
  page: 'px-3 sm:px-5 md:px-7 lg:px-8 xl:px-10 2xl:px-12 py-3 sm:py-5 lg:py-6 2xl:py-8',
  /** Page horizontal gutter only */
  pageHorizontal: 'px-3 sm:px-5 md:px-7 lg:px-8 xl:px-10 2xl:px-12',
  /** Page vertical gutter only */
  pageVertical: 'py-3 sm:py-5 lg:py-6 2xl:py-8',
  /** Card internal padding */
  card: 'p-3.5 sm:p-4 md:p-5 lg:p-6',
  cardCompact: 'p-2.5 sm:p-3 md:p-4',
  cardSpacious: 'p-4 sm:p-6 lg:p-8',
  /** Modal internal padding */
  modal: 'p-4 sm:p-6',
} as const;

export const FLUID_GAPS = {
  tight: 'gap-2 sm:gap-2.5 lg:gap-3',
  normal: 'gap-3 sm:gap-4 lg:gap-5 xl:gap-6',
  spacious: 'gap-4 sm:gap-6 lg:gap-8 xl:gap-10',
  verticalNormal: 'space-y-4 sm:space-y-5 lg:space-y-6 xl:space-y-7',
  verticalSpacious: 'space-y-6 sm:space-y-8 lg:space-y-10 xl:space-y-12',
} as const;

export const GRID_PRESETS = {
  /** 1 col mobile, 2 col tablet/compact-laptop, 4 col standard desktop */
  kpi: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4',
  /** 1 col mobile, 2 col tablet, 3 col desktop, 4 col ultrawide */
  cards: 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4',
  /** 1 col mobile, 2 col desktop (50/50 split) */
  split: 'grid-cols-1 lg:grid-cols-2',
  /** 1 col mobile, 2 col tablet/desktop */
  twoCol: 'grid-cols-1 sm:grid-cols-2',
  /** 1 col mobile, 2 col tablet, 3 col desktop */
  threeCol: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  /** Auto-fit with minimum card width (approx 280px) */
  autoFit: 'grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))]',
  autoFitSmall: 'grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))]',
  autoFitLarge: 'grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))]',
} as const;

