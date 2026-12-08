import { m } from 'motion/react'
import { duration, ease, useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'

interface AnimatedCheckProps {
  className?: string
  /** Seconds for the stroke to draw. Checkboxes use 80ms, button success uses 300ms. */
  drawDuration?: number
  strokeWidth?: number
}

/** A check mark that draws itself (SVG stroke only). Static under reduced motion. */
export function AnimatedCheck({
  className,
  drawDuration = duration.instant,
  strokeWidth = 2.5,
}: AnimatedCheckProps) {
  const { reduce } = useMotionPrefs()

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn('size-4 shrink-0', className)}
    >
      <m.path
        d="M5 12.5 10 17.5 19 7"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: drawDuration, ease: ease.standard }}
      />
    </svg>
  )
}
