/**
 * Global Scroll Configuration Presets & Thresholds
 */

export const SCROLL_CONFIG = {
  /** Maximum heights for scrollable panels and cards */
  maxHeights: {
    compact: '320px',
    medium: '480px',
    tall: '580px',
    spacious: '720px',
    screenMinusNav: 'calc(100vh - 5rem)',
  },

  /** Standard table minimum widths before horizontal scrolling kicks in */
  tableMinWidths: {
    narrow: 'min-w-[540px]',
    normal: 'min-w-[680px]',
    wide: 'min-w-[820px]',
    extraWide: 'min-w-[1100px]',
    matrix: 'min-w-[1180px]',
  },

  /** Scrollbar styling variants */
  scrollbarVariants: {
    thin: 'scrollbar-thin',
    visible: 'scrollbar-visible',
    none: 'scrollbar-none',
    default: '',
  },

  /** Overscroll behavior configurations */
  overscrollModes: {
    contain: 'overscroll-contain',
    xContain: 'overscroll-x-contain',
    yContain: 'overscroll-y-contain',
    auto: 'overscroll-auto',
    none: 'overscroll-none',
  },
} as const;

