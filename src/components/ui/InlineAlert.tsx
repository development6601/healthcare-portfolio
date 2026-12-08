import { AlertOctagon, AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

export type InlineAlertTone = 'info' | 'warning' | 'success' | 'critical'

const TONE: Record<InlineAlertTone, { box: string; icon: typeof Info }> = {
  info: { box: 'border-info-border bg-info-bg text-info', icon: Info },
  warning: { box: 'border-warning-border bg-warning-bg text-warning', icon: AlertTriangle },
  success: { box: 'border-success-border bg-success-bg text-success', icon: CheckCircle2 },
  critical: { box: 'border-critical-border bg-critical-bg text-critical-fg', icon: AlertOctagon },
}

interface InlineAlertProps {
  tone?: InlineAlertTone
  title?: string
  children?: ReactNode
  /** Right-aligned action such as a Retry button. */
  action?: ReactNode
  className?: string
  /** Focus target for form summaries that move focus to the alert. */
  tabIndex?: number
}

/** A message inside a page or form. Tone is always carried by an icon and text, never color alone. */
export function InlineAlert({
  tone = 'info',
  title,
  children,
  action,
  className,
  tabIndex,
}: InlineAlertProps) {
  const { box, icon: Icon } = TONE[tone]
  return (
    <div
      role={tone === 'critical' || tone === 'warning' ? 'alert' : 'status'}
      tabIndex={tabIndex}
      className={cn('flex items-start gap-3 rounded-md border p-3', box, className)}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
      <div className="min-w-0 flex-1 text-small text-ink-800">
        {title && <p className="text-inherit font-semibold">{title}</p>}
        {children && <div className={cn(title && 'mt-0.5')}>{children}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
