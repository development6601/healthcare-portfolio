/**
 * Breakpoints, built mobile-first from a 320px minimum.
 * Source: docs/frontend/foundation/08-responsive-design.md section 1.
 * tailwind.config.ts imports SCREENS so CSS and hooks always agree.
 */
export const SCREENS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
  '3xl': 1920,
} as const

export type Breakpoint = 'base' | keyof typeof SCREENS

/** Smallest to largest. */
export const BREAKPOINT_ORDER: readonly Breakpoint[] = [
  'base',
  'sm',
  'md',
  'lg',
  'xl',
  '2xl',
  '3xl',
]

/** No horizontal page scroll is allowed at this width. */
export const MIN_SUPPORTED_WIDTH = 320

/** Minimum touch target on coarse pointers, in px. */
export const TOUCH_TARGET = 44

/** Keyboard detection: the visual viewport must shrink by more than this many px. */
export const KEYBOARD_THRESHOLD = 120
