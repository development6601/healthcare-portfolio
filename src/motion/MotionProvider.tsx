import { domAnimation, LazyMotion, MotionConfig } from 'motion/react'
import { useEffect, type ReactNode } from 'react'
import { duration, ease } from './tokens'
import { useMotionPrefs } from './useMotionPrefs'

const loadMaxFeatures = () => import('./features-max').then((module) => module.default)

/**
 * App-level motion setup. Loads the small `domAnimation` feature set, applies the merged
 * reduced-motion preference to every animation, and mirrors it on `<html data-reduce-motion>`
 * so CSS (skeleton shimmer, live dots) can follow the in-app setting too.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  const { reduce } = useMotionPrefs()

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = String(reduce)
  }, [reduce])

  return (
    <MotionConfig
      reducedMotion={reduce ? 'always' : 'never'}
      transition={{ duration: duration.base, ease: ease.standard }}
    >
      <LazyMotion features={domAnimation} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  )
}

/**
 * Wrap only the subtrees that use drag or `layout` animation (Kanban, roster, shared-element drill-down,
 * sliding tab indicators). Loads `domMax` on demand.
 */
export function MotionMax({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadMaxFeatures} strict>
      {children}
    </LazyMotion>
  )
}
