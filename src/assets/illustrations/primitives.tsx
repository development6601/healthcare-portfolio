import { m } from 'motion/react'
import type { ReactNode } from 'react'
import { useMotionPrefs } from '@/motion'

type Tone = 'base' | 'accent'

interface StrokeProps {
  /** `accent` is the brand stroke (--primary-600); `base` is the neutral outline (--ink-300). */
  tone?: Tone
  /** Strokes draw one after another; later strokes start a little later. */
  order?: number
}

const TONE_CLASS: Record<Tone, string> = {
  base: 'stroke-ink-300',
  accent: 'stroke-primary-600',
}

const DRAW_SECONDS = 0.45
const MAX_STAGGER = 0.15

/** Each stroke draws itself with `pathLength` from 0 to 1. The whole drawing takes about 600ms and runs once. */
function useDraw(order: number) {
  const { reduce } = useMotionPrefs()
  if (reduce) return {}
  const delay = Math.min(order * 0.04, MAX_STAGGER)
  return {
    initial: { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: {
      pathLength: { duration: DRAW_SECONDS, delay, ease: [0.2, 0.8, 0.2, 1] as const },
      opacity: { duration: 0.01, delay },
    },
  }
}

export function Path({ d, tone = 'base', order = 0 }: StrokeProps & { d: string }) {
  return <m.path d={d} className={TONE_CLASS[tone]} {...useDraw(order)} />
}

export function Rect({
  x,
  y,
  width,
  height,
  rx = 0,
  tone = 'base',
  order = 0,
}: StrokeProps & { x: number; y: number; width: number; height: number; rx?: number }) {
  return (
    <m.rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={rx}
      className={TONE_CLASS[tone]}
      {...useDraw(order)}
    />
  )
}

export function Circle({
  cx,
  cy,
  r,
  tone = 'base',
  order = 0,
}: StrokeProps & { cx: number; cy: number; r: number }) {
  return <m.circle cx={cx} cy={cy} r={r} className={TONE_CLASS[tone]} {...useDraw(order)} />
}

/** Shared 160 × 120 canvas: 1.5px round strokes, no fill, decorative. */
export function Scene({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 160 120"
      aria-hidden="true"
      focusable="false"
      fill="none"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[120px] w-[160px] max-w-full shrink-0"
    >
      {children}
    </svg>
  )
}
