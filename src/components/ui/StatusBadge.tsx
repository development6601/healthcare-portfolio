import { AlertOctagon } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import { getStatusTone, STATUS_TONE_STYLES, type StatusTone } from '@/config/statuses'
import { duration, ease, useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'

interface StatusBadgeProps {
  status: string
  /** Overrides the tone looked up from the shared status vocabulary. */
  tone?: StatusTone
  className?: string
}

/**
 * Base status badge. Critical statuses use the filled style with an icon and uppercase label.
 * When the status changes it cross-fades to the new tone (200ms) with one subtle scale pop.
 */
export function StatusBadge({ status, tone, className }: StatusBadgeProps) {
  const { reduce } = useMotionPrefs()
  const resolved = tone ?? getStatusTone(status)
  const style = STATUS_TONE_STYLES[resolved]

  return (
    <span className="relative inline-flex">
      <AnimatePresence initial={false} mode="popLayout">
        <m.span
          key={`${resolved}:${status}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, scale: reduce ? 1 : [1, 1.06, 1] }}
          exit={{ opacity: 0 }}
          transition={{ duration: duration.base, ease: ease.standard }}
          className={cn(
            'inline-flex items-center gap-1 whitespace-nowrap rounded-sm border px-2 py-0.5 text-caption',
            style.className,
            className,
          )}
        >
          {style.filled && (
            <AlertOctagon aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.5} />
          )}
          {status}
        </m.span>
      </AnimatePresence>
    </span>
  )
}
