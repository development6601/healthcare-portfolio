import { AnimatePresence, m } from 'motion/react'
import { duration, ease, spring, useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'

interface CountBadgeProps {
  count: number
  /** Counts above this show as "99+". */
  max?: number
  /** Names what is counted, for example "unread notifications". */
  label: string
  tone?: 'brand' | 'neutral'
  className?: string
}

/** Number that rolls vertically when it changes; a new non-zero badge pops in. Zero renders nothing. */
export function CountBadge({ count, max = 99, label, tone = 'brand', className }: CountBadgeProps) {
  const { reduce } = useMotionPrefs()
  const text = count > max ? `${max}+` : String(count)
  const offset = reduce ? 0 : 8

  return (
    <AnimatePresence initial={false}>
      {count > 0 && (
        <m.span
          key="badge"
          role="status"
          aria-label={`${count} ${label}`}
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, transition: { duration: duration.fast } }}
          transition={reduce ? { duration: duration.fast } : spring.snappy}
          className={cn(
            'num relative inline-flex h-5 min-w-5 items-center justify-center overflow-hidden rounded-full px-1 text-caption font-semibold tracking-normal',
            tone === 'brand' ? 'bg-primary-700 text-ink-0' : 'bg-ink-100 text-ink-600',
            className,
          )}
        >
          <AnimatePresence initial={false} mode="popLayout">
            <m.span
              key={text}
              aria-hidden="true"
              initial={{ opacity: 0, y: offset }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -offset }}
              transition={{ duration: duration.base, ease: ease.standard }}
            >
              {text}
            </m.span>
          </AnimatePresence>
        </m.span>
      )}
    </AnimatePresence>
  )
}
