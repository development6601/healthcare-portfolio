import { AlertOctagon, Circle, type LucideIcon } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { Avatar } from '@/components/ui/Avatar'
import { Chip } from '@/components/ui/Chip'
import { distance, duration, ease, useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'

type TimelineTone = 'default' | 'success' | 'warning' | 'critical'

export interface TimelineEvent {
  id: string
  /** Display time, for example "Today 09:12" or "3 min ago". */
  at: string
  title: string
  description?: ReactNode
  icon?: LucideIcon
  tone?: TimelineTone
  /** Event category for the type filter, for example "Orders" or "Notes". */
  type?: string
}

const DOT_TONE: Record<TimelineTone, string> = {
  default: 'bg-ink-100 text-ink-600',
  success: 'bg-success-bg text-success',
  warning: 'bg-warning-bg text-warning',
  critical: 'bg-critical text-ink-0',
}

function useEnter() {
  const { reduce } = useMotionPrefs()
  return {
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: -distance.lg },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? duration.fast : duration.moderate, ease: ease.standard },
  }
}

function TypeFilter({
  types,
  counts,
  selected,
  onSelect,
}: {
  types: string[]
  counts: Record<string, number>
  selected: string | null
  onSelect: (type: string | null) => void
}) {
  return (
    <div
      role="group"
      aria-label="Filter events by type"
      className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1"
    >
      <Chip selected={selected === null} onClick={() => onSelect(null)}>
        All ({Object.values(counts).reduce((sum, count) => sum + count, 0)})
      </Chip>
      {types.map((type) => (
        <Chip key={type} selected={selected === type} onClick={() => onSelect(type)}>
          {type} ({counts[type] ?? 0})
        </Chip>
      ))}
    </div>
  )
}

/**
 * Vertical event history, newest first. A new event slides in at the top and its dot pulses once.
 * With `filterable`, chips above the list filter events by their `type`.
 */
export function Timeline({
  events,
  label,
  filterable = false,
}: {
  events: TimelineEvent[]
  label: string
  filterable?: boolean
}) {
  const { reduce } = useMotionPrefs()
  const enter = useEnter()
  const [type, setType] = useState<string | null>(null)
  const counts: Record<string, number> = {}
  for (const event of events) {
    if (event.type) counts[event.type] = (counts[event.type] ?? 0) + 1
  }
  const types = Object.keys(counts)
  const activeType = type && types.includes(type) ? type : null
  const shown = activeType ? events.filter((event) => event.type === activeType) : events

  return (
    <div>
      {filterable && types.length > 1 && (
        <TypeFilter types={types} counts={counts} selected={activeType} onSelect={setType} />
      )}
      <ol aria-label={label} className="relative flex flex-col">
        <AnimatePresence initial={false}>
          {shown.map((event, index) => {
            const tone = event.tone ?? 'default'
            const Icon = tone === 'critical' ? AlertOctagon : (event.icon ?? Circle)
            return (
              <m.li
                key={event.id}
                layout={reduce ? false : 'position'}
                {...enter}
                className="relative flex gap-3 pb-5 last:pb-0"
              >
                {index < shown.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-4 top-8 -ml-px w-px bg-ink-200"
                  />
                )}
                <m.span
                  aria-hidden="true"
                  animate={reduce ? undefined : { scale: [1, 1.25, 1] }}
                  transition={{ duration: duration.moderate }}
                  className={cn(
                    'relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full',
                    DOT_TONE[tone],
                  )}
                >
                  <Icon className="size-4" strokeWidth={1.5} />
                </m.span>
                <div className="min-w-0 flex-1 pt-1">
                  <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-body text-ink-900">
                    <span className="font-medium">
                      {tone === 'critical' && <span className="sr-only">Critical: </span>}
                      {event.title}
                    </span>
                    <time className="text-small text-ink-500">{event.at}</time>
                  </p>
                  {event.description && (
                    <div className="mt-0.5 text-small text-ink-600">{event.description}</div>
                  )}
                </div>
              </m.li>
            )
          })}
        </AnimatePresence>
      </ol>
    </div>
  )
}

export interface ActivityItem {
  id: string
  actor: string
  /** What happened, for example "signed the discharge summary for Priya Nair". */
  text: ReactNode
  at: string
}

/** Compact "who did what" list for dashboards. New items slide in at the top. */
export function ActivityFeed({ items, label }: { items: ActivityItem[]; label: string }) {
  const { reduce } = useMotionPrefs()
  const enter = useEnter()

  return (
    <ul aria-label={label} className="flex flex-col divide-y">
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <m.li
            key={item.id}
            layout={reduce ? false : 'position'}
            {...enter}
            className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
          >
            <Avatar name={item.actor} size="md" decorative />
            <p className="min-w-0 flex-1 text-small text-ink-800">
              <span className="font-semibold text-ink-900">{item.actor}</span> {item.text}
            </p>
            <time className="shrink-0 text-caption normal-case text-ink-500">{item.at}</time>
          </m.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}
