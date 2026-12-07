import { AlertOctagon } from 'lucide-react'
import { getStatusTone, STATUS_TONE_STYLES, type StatusTone } from '@/config/statuses'
import { cn } from '@/utils/cn'

interface StatusBadgeProps {
  status: string
  /** Overrides the tone looked up from the shared status vocabulary. */
  tone?: StatusTone
  className?: string
}

/** Base status badge. Critical statuses use the filled style with an icon and uppercase label. */
export function StatusBadge({ status, tone, className }: StatusBadgeProps) {
  const resolved = tone ?? getStatusTone(status)
  const style = STATUS_TONE_STYLES[resolved]

  return (
    <span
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
    </span>
  )
}
