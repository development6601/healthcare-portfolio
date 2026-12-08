import { Clock3, ListOrdered } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { m } from 'motion/react'
import { EmptyState } from '@/components/feedback'
import { PatientAvatar } from '@/components/patient'
import { Button, Skeleton } from '@/components/ui'
import { useMotionPrefs } from '@/motion'
import { formatTime } from '@/utils/format'
import { cn } from '@/utils/cn'
import type { WaitlistEntry } from './types'

export interface WaitlistPanelProps {
  entries: WaitlistEntry[]
  loading?: boolean
  onOfferSlot?: (entryId: string) => void
  className?: string
}

/**
 * Side panel of patients waiting for an earlier appointment slot. Offer slot notifies the
 * patient in the demo (toast from the caller).
 */
export function WaitlistPanel({
  entries,
  loading = false,
  onOfferSlot,
  className,
}: WaitlistPanelProps) {
  const { variants } = useMotionPrefs()

  if (loading) {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading waitlist"
        className={cn('flex flex-col gap-3 p-4', className)}
      >
        <span className="sr-only">Loading waitlist</span>
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="flex items-center gap-3 rounded-md border p-3">
            <Skeleton className="size-8 shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-2/3" />
            </div>
            <Skeleton className="h-control-sm w-24" />
          </div>
        ))}
      </div>
    )
  }

  if (entries.length === 0) {
    return (
      <EmptyState
        icon={ListOrdered}
        title="Waitlist is empty"
        description="Patients who want an earlier slot will appear here."
        compact
        className={className}
      />
    )
  }

  return (
    <div className={cn('flex flex-col', className)}>
      <header className="flex items-center justify-between gap-2 border-b px-4 py-3">
        <div>
          <h2 className="text-body font-semibold text-ink-900">Waitlist</h2>
          <p className="text-caption text-ink-500">Earlier openings offered first-come.</p>
        </div>
        <span className="rounded-full bg-primary-50 px-2 py-0.5 text-caption font-semibold text-primary-700">
          {entries.length}
        </span>
      </header>

      <ul aria-label="Patients on the waitlist" className="flex flex-col divide-y">
        {entries.map((entry, index) => {
          const preferred = parseISO(entry.preferredStart)
          return (
            <m.li
              key={entry.id}
              custom={index}
              variants={variants.listStagger}
              initial="hidden"
              animate="visible"
              className="flex flex-wrap items-center gap-3 px-4 py-3"
            >
              <PatientAvatar name={entry.patientName} size="md" decorative />
              <div className="min-w-0 flex-1">
                <p className="truncate text-body font-medium text-ink-900">{entry.patientName}</p>
                <p className="flex flex-wrap items-center gap-x-2 text-caption text-ink-500">
                  <span className="inline-flex items-center gap-1">
                    <Clock3 aria-hidden="true" className="size-4" />
                    Prefers {format(preferred, 'EEE MMM d')} · {formatTime(preferred)}
                  </span>
                  {entry.providerName && <span>· {entry.providerName}</span>}
                  {entry.reason && <span>· {entry.reason}</span>}
                </p>
              </div>
              <Button
                size="sm"
                variant="secondary"
                className="min-h-touch shrink-0"
                onClick={() => onOfferSlot?.(entry.id)}
              >
                Offer slot
              </Button>
            </m.li>
          )
        })}
      </ul>
    </div>
  )
}
