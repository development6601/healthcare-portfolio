import type { Transition, Variants } from 'motion/react'
import { distance, duration, EXIT_FACTOR, ease, spring, stagger } from './tokens'

/**
 * Animation variants. Source: docs/frontend/foundation/07-motion-and-animation.md sections 3 and 7.
 * Every variant has a reduced counterpart in `reducedVariants` that pages receive when motion is reduced.
 * Variants animate transform and opacity only.
 */

const enter = (seconds: number, curve = ease.standard): Transition => ({
  duration: seconds,
  ease: curve,
})

const leave = (seconds: number): Transition => ({
  duration: seconds * EXIT_FACTOR,
  ease: ease.exit,
})

/** Horizontal offset for wizard steps: forward enters from the right, back from the left. */
const WIZARD_OFFSET = 24

const CRITICAL_RING = '0 0 0 2px var(--primary-700)'
const NO_RING = '0 0 0 0px var(--primary-700)'

const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: enter(duration.base) },
  exit: { opacity: 0, transition: leave(duration.base) },
}

const fadeUp: Variants = {
  hidden: { opacity: 0, y: distance.md },
  visible: { opacity: 1, y: 0, transition: enter(duration.moderate) },
  exit: { opacity: 0, transition: leave(duration.base) },
}

/** Modals and dropdowns: fade, scale up from 96%, rise 8px. Exit fades and scales to 98%. */
const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.96, y: distance.md },
  visible: { opacity: 1, scale: 1, y: 0, transition: enter(duration.moderate, ease.emphasized) },
  exit: { opacity: 0, scale: 0.98, transition: leave(duration.moderate) },
}

/** Desktop and tablet drawers. */
const slideInRight: Variants = {
  hidden: { x: '100%' },
  visible: { x: 0, transition: enter(duration.moderate, ease.emphasized) },
  exit: { x: '100%', transition: leave(duration.moderate) },
}

/** Mobile off-canvas sidebar. */
const slideInLeft: Variants = {
  hidden: { x: '-100%' },
  visible: { x: 0, transition: enter(duration.moderate, ease.emphasized) },
  exit: { x: '-100%', transition: leave(duration.moderate) },
}

/** Toasts: slide up 16px and fade in. */
const slideUp: Variants = {
  hidden: { opacity: 0, y: distance.lg },
  visible: { opacity: 1, y: 0, transition: enter(duration.moderate) },
  exit: { opacity: 0, y: distance.lg, transition: leave(duration.base) },
}

/**
 * Item variant for staggered lists. Pass each item's index as `custom`; items after
 * `stagger.listMaxItems` share the last delay so long lists never feel slow.
 */
const listStagger: Variants = {
  hidden: { opacity: 0, y: distance.sm },
  visible: (index: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      ...enter(duration.base),
      delay: Math.min(index, stagger.listMaxItems) * stagger.list,
    },
  }),
  exit: { opacity: 0, transition: leave(duration.fast) },
}

/** Accordions and expandable rows. The wrapper must set `overflow: hidden`. */
const collapse: Variants = {
  hidden: { height: 0, opacity: 0, transition: enter(duration.base) },
  visible: { height: 'auto', opacity: 1, transition: enter(duration.base) },
  exit: { height: 0, opacity: 0, transition: leave(duration.base) },
}

/** Filter chips and badges appearing. */
const popIn: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: spring.snappy },
  exit: { opacity: 0, scale: 0.9, transition: leave(duration.fast) },
}

/** Validation error on submit: two quick left-right shakes of 4px over 200ms. Animate to `shake`. */
const shake: Variants = {
  idle: { x: 0 },
  shake: { x: [0, -4, 4, -4, 4, 0], transition: { duration: 0.2, ease: 'linear' } },
}

/**
 * Critical border: pulses twice (1 → 0.4 → 1, 400ms each) and then stays still.
 * Never flashes more than 3 times per second. Animate to `pulse`.
 */
const pulseCritical: Variants = {
  idle: { opacity: 1 },
  pulse: {
    opacity: [1, 0.4, 1, 0.4, 1],
    transition: { duration: 0.8, times: [0, 0.25, 0.5, 0.75, 1], ease: 'easeInOut' },
  },
}

/** Critical icon: scales 1 → 1.15 → 1 once alongside the border pulse. Animate to `pulse`. */
const pulseCriticalIcon: Variants = {
  idle: { scale: 1 },
  pulse: { scale: [1, 1.15, 1], transition: { duration: 0.4, ease: 'easeInOut' } },
}

/** Tab panel cross-fade: 120ms out, 200ms in. */
const tabPanel: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: enter(duration.base) },
  exit: { opacity: 0, transition: { duration: duration.fast, ease: ease.exit } },
}

/** Wizard step slide. Pass the direction (1 forward, -1 back) as `custom` on both the step and AnimatePresence. */
const wizardStep: Variants = {
  hidden: (direction: number = 1) => ({
    opacity: 0,
    x: direction > 0 ? WIZARD_OFFSET : -WIZARD_OFFSET,
  }),
  visible: { opacity: 1, x: 0, transition: enter(duration.slow) },
  exit: (direction: number = 1) => ({
    opacity: 0,
    x: direction > 0 ? -WIZARD_OFFSET : WIZARD_OFFSET,
    transition: leave(duration.moderate),
  }),
}

/** Route change: the incoming page fades in and rises 8px; the outgoing page fades out in 120ms. */
const pageTransition: Variants = {
  hidden: { opacity: 0, y: distance.md },
  visible: { opacity: 1, y: 0, transition: enter(duration.moderate, ease.emphasized) },
  exit: { opacity: 0, transition: { duration: duration.fast, ease: ease.exit } },
}

export const variants = {
  fadeIn,
  fadeUp,
  scaleIn,
  slideInRight,
  slideInLeft,
  slideUp,
  listStagger,
  collapse,
  popIn,
  shake,
  pulseCritical,
  pulseCriticalIcon,
  tabPanel,
  wizardStep,
  pageTransition,
} satisfies Record<string, Variants>

export type VariantName = keyof typeof variants

/** Reduced motion: a 120ms opacity fade replaces every slide, scale, and stagger (section 7). */
const reducedFade: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: duration.fast } },
  exit: { opacity: 0, transition: { duration: duration.fast } },
}

/** Reduced collapse changes height instantly. */
const reducedCollapse: Variants = {
  hidden: { height: 0, opacity: 0, transition: { duration: 0 } },
  visible: { height: 'auto', opacity: 1, transition: { duration: 0 } },
  exit: { height: 0, opacity: 0, transition: { duration: 0 } },
}

/** Reduced shake is a static red outline for 1 second instead of movement. */
const reducedShake: Variants = {
  idle: { boxShadow: NO_RING },
  shake: {
    boxShadow: [CRITICAL_RING, CRITICAL_RING, NO_RING],
    transition: { duration: 1, times: [0, 0.99, 1], ease: 'linear' },
  },
}

/** Reduced pulses keep the element static; the critical badge and icon still carry the meaning. */
const reducedPulse: Variants = {
  idle: { opacity: 1 },
  pulse: { opacity: 1 },
}

const reducedPulseIcon: Variants = reducedPulse

export const reducedVariants: Record<VariantName, Variants> = {
  fadeIn: reducedFade,
  fadeUp: reducedFade,
  scaleIn: reducedFade,
  slideInRight: reducedFade,
  slideInLeft: reducedFade,
  slideUp: reducedFade,
  listStagger: reducedFade,
  collapse: reducedCollapse,
  popIn: reducedFade,
  shake: reducedShake,
  pulseCritical: reducedPulse,
  pulseCriticalIcon: reducedPulseIcon,
  tabPanel: reducedFade,
  wizardStep: reducedFade,
  pageTransition: reducedFade,
}
