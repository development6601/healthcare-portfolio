import { AlertOctagon, AlertTriangle, Info, X, type LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { IconButton } from '@/components/ui/IconButton'
import { Collapse } from '@/motion'
import { cn } from '@/utils/cn'

export type AlertBannerTone = 'info' | 'warning' | 'critical'

const TONE: Record<AlertBannerTone, { box: string; icon: LucideIcon; label: string }> = {
  info: { box: 'border-info-border bg-info-bg text-ink-800', icon: Info, label: 'Notice' },
  warning: {
    box: 'border-warning-border bg-warning-bg text-ink-800',
    icon: AlertTriangle,
    label: 'Warning',
  },
  critical: {
    box: 'border-critical bg-critical text-ink-0',
    icon: AlertOctagon,
    label: 'Critical',
  },
}

interface AlertBannerProps {
  tone?: AlertBannerTone
  children: ReactNode
  /** A link or button such as "View status". */
  action?: ReactNode
  /** Adds a close button. The banner collapses; remember the choice in the caller if it should stay hidden. */
  onDismiss?: () => void
  className?: string
}

/**
 * Full-width message under the top bar for system-wide news, such as "Demo mode: all data is fictional" or
 * scheduled maintenance. The tone is always spelled out for screen readers and carried by an icon.
 */
export function AlertBanner({
  tone = 'info',
  children,
  action,
  onDismiss,
  className,
}: AlertBannerProps) {
  const [open, setOpen] = useState(true)
  const { box, icon: Icon, label } = TONE[tone]

  return (
    <Collapse open={open}>
      <div
        role={tone === 'critical' ? 'alert' : 'status'}
        className={cn('flex items-center gap-3 border-b px-4 py-2 text-small', box, className)}
      >
        <Icon aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.5} />
        <p className="min-w-0 flex-1">
          <span className="sr-only">{label}: </span>
          {children}
        </p>
        {action && <div className="shrink-0 font-semibold">{action}</div>}
        {onDismiss && (
          <IconButton
            icon={X}
            label="Dismiss banner"
            size="sm"
            className={tone === 'critical' ? 'text-ink-0 hover:bg-ink-0/15' : undefined}
            onClick={() => {
              setOpen(false)
              onDismiss()
            }}
          />
        )}
      </div>
    </Collapse>
  )
}
