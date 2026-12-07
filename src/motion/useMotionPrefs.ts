import { useReducedMotion } from 'motion/react'
import { useMemo } from 'react'
import { useMotionPrefsStore } from './motionPrefsStore'
import { reducedVariants, variants } from './variants'

/**
 * Merges the OS `prefers-reduced-motion` setting with the persisted in-app "Reduce motion" preference.
 * Components use `variants` (already switched to the reduced set when needed) and check `reduce`
 * for behavior that variants cannot express, such as count-up or looping pulses.
 */
export function useMotionPrefs() {
  const osReduce = useReducedMotion() ?? false
  const userReduce = useMotionPrefsStore((state) => state.reduceMotion)
  const setUserReduce = useMotionPrefsStore((state) => state.setReduceMotion)
  const reduce = osReduce || userReduce

  return useMemo(
    () => ({
      reduce,
      osReduce,
      userReduce,
      setUserReduce,
      variants: reduce ? reducedVariants : variants,
    }),
    [reduce, osReduce, userReduce, setUserReduce],
  )
}
