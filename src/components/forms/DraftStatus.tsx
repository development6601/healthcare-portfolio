import { format } from 'date-fns'
import { CloudCheck } from 'lucide-react'
import { cn } from '@/utils/cn'

/** "Draft saved 10:42 AM" next to wizard actions. Announced politely each time the draft saves. */
export function DraftStatus({ savedAt, className }: { savedAt: Date | null; className?: string }) {
  return (
    <p
      role="status"
      aria-live="polite"
      className={cn('gap-1.5 flex items-center text-small text-ink-500', className)}
    >
      {savedAt && (
        <>
          <CloudCheck aria-hidden="true" className="size-4" strokeWidth={1.5} />
          Draft saved {format(savedAt, 'h:mm a')}
        </>
      )}
    </p>
  )
}
