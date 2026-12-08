import { AnimatePresence, m } from 'motion/react'
import { useMotionPrefs } from '@/motion'

/**
 * A 2px bar at the very top of the screen for route and data loads. It creeps toward 90% while `active`,
 * then snaps to 100% and fades. Under reduced motion it is a static bar that appears and disappears.
 */
export function TopLoadingBar({ active }: { active: boolean }) {
  const { reduce } = useMotionPrefs()

  return (
    <div
      role="progressbar"
      aria-label="Loading"
      aria-hidden={!active}
      className="pointer-events-none fixed inset-x-0 top-0 z-toast h-0.5"
    >
      <AnimatePresence>
        {active && (
          <m.div
            key="bar"
            initial={{ scaleX: reduce ? 1 : 0.05, opacity: 1 }}
            animate={{ scaleX: reduce ? 1 : 0.9, transition: { duration: 4, ease: 'easeOut' } }}
            exit={{ scaleX: 1, opacity: 0, transition: { duration: reduce ? 0.12 : 0.25 } }}
            style={{ transformOrigin: 'left' }}
            className="h-full w-full bg-primary-700"
          />
        )}
      </AnimatePresence>
    </div>
  )
}
