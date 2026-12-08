import type { LucideIcon } from 'lucide-react'
import { m } from 'motion/react'
import type { ReactNode } from 'react'
import { Illustration, type IllustrationName } from '@/assets/illustrations'
import { useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'

interface EmptyStateProps {
  /** 24px icon in a brand-tint circle. Ignored when `illustration` is set. */
  icon?: LucideIcon
  /** A line-art illustration from `src/assets/illustrations`. */
  illustration?: IllustrationName
  title: string
  description?: string
  /** One primary action, for example "Admit patient". */
  action?: ReactNode
  /** Smaller padding for use inside a card or table. */
  compact?: boolean
  className?: string
}

/** "No data yet" or "No results" message with one next step. Fades up once when it appears. */
export function EmptyState({
  icon: Icon,
  illustration,
  title,
  description,
  action,
  compact = false,
  className,
}: EmptyStateProps) {
  const { variants } = useMotionPrefs()
  return (
    <m.div
      variants={variants.fadeUp}
      initial="hidden"
      animate="visible"
      className={cn(
        'flex flex-col items-center text-center',
        compact ? 'gap-2 px-4 py-8' : 'gap-3 px-6 py-12',
        className,
      )}
    >
      {illustration ? (
        <Illustration name={illustration} />
      ) : (
        Icon && (
          <span
            aria-hidden="true"
            className="flex size-12 items-center justify-center rounded-full bg-primary-50 text-primary-700"
          >
            <Icon className="size-6" strokeWidth={1.5} />
          </span>
        )
      )}
      <h3 className="text-h3 text-ink-900">{title}</h3>
      {description && <p className="max-w-prose text-body text-ink-600">{description}</p>}
      {action && <div className="mt-1">{action}</div>}
    </m.div>
  )
}
