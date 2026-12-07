/**
 * Motion tokens. Source: docs/frontend/foundation/07-motion-and-animation.md section 2.1.
 * Durations are in seconds (the unit Motion expects). tailwind.config.ts mirrors them in milliseconds.
 */

type CubicBezier = [number, number, number, number]

export const duration = {
  /** Checkbox, toggle thumb, radio dot. */
  instant: 0.08,
  /** Hover, press, focus ring, color change. */
  fast: 0.12,
  /** Dropdowns, tooltips, tabs indicator, chips. */
  base: 0.2,
  /** Modals, drawers, page transitions, accordions. */
  moderate: 0.28,
  /** Chart draw-in, count-up, wizard step slide. */
  slow: 0.4,
  /** Success moments, empty-state illustration. */
  deliberate: 0.6,
} as const

/** Elements leaving the screen use `duration * EXIT_FACTOR` with `ease.exit`. */
export const EXIT_FACTOR = 0.75

export const ease = {
  /** Default for enter and move. */
  standard: [0.2, 0.8, 0.2, 1] as CubicBezier,
  /** Elements leaving. */
  exit: [0.4, 0, 1, 1] as CubicBezier,
  /** Modals, sheets, page transitions. */
  emphasized: [0.2, 0, 0, 1] as CubicBezier,
}

export const spring = {
  /** Kanban drop, toggles, popovers. */
  snappy: { type: 'spring' as const, stiffness: 520, damping: 38 },
  /** Portal cards, bottom sheets, success check. */
  gentle: { type: 'spring' as const, stiffness: 260, damping: 30 },
}

/** Offsets in px for fade-up and slide-in. */
export const distance = {
  sm: 4,
  md: 8,
  lg: 16,
} as const

export const stagger = {
  /** Delay per item in lists, KPI rows, and card grids. */
  list: 0.03,
  /** Items after this index appear together with the last staggered item. */
  listMaxItems: 8,
} as const

/** CSS `cubic-bezier()` string for an easing token. */
export const cssEase = (curve: CubicBezier): string => `cubic-bezier(${curve.join(', ')})`

/** Duration token in whole milliseconds, for Tailwind and CSS. */
export const toMs = (seconds: number): number => Math.round(seconds * 1000)
