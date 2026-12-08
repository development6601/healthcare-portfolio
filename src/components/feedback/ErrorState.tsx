import { AlertTriangle } from 'lucide-react'
import { m } from 'motion/react'
import { Button } from '@/components/ui/Button'
import { useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'

interface ErrorStateProps {
  /** For example "Something went wrong loading claims". */
  title: string
  description?: string
  /** Shows a Retry button when provided. */
  onRetry?: () => void
  compact?: boolean
  className?: string
}

/** A failed load with a Retry action. Announced to assistive tech when it appears. */
export function ErrorState({
  title,
  description,
  onRetry,
  compact = false,
  className,
}: ErrorStateProps) {
  const { variants } = useMotionPrefs()
  return (
    <m.div
      role="alert"
      variants={variants.fadeUp}
      initial="hidden"
      animate="visible"
      className={cn(
        'flex flex-col items-center text-center',
        compact ? 'gap-2 px-4 py-8' : 'gap-3 px-6 py-12',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="flex size-12 items-center justify-center rounded-full bg-warning-bg text-warning"
      >
        <AlertTriangle className="size-6" strokeWidth={1.5} />
      </span>
      <h3 className="text-h3 text-ink-900">{title}</h3>
      {description && <p className="max-w-prose text-body text-ink-600">{description}</p>}
      {onRetry && (
        <Button variant="secondary" onClick={onRetry} className="mt-1">
          Retry
        </Button>
      )}
    </m.div>
  )
}
