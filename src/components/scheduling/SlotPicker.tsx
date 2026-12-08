import { addDays, format, isSameDay, parseISO, startOfDay } from 'date-fns'
import { useMemo, useState } from 'react'
import { Chip } from '@/components/ui/Chip'
import { useBreakpoint } from '@/hooks'
import { formatTime } from '@/utils/format'
import { cn } from '@/utils/cn'
import type { TimeSlot } from './types'

type DayPart = 'Morning' | 'Afternoon' | 'Evening'

function dayPart(date: Date): DayPart {
  const hour = date.getHours()
  if (hour < 12) return 'Morning'
  if (hour < 17) return 'Afternoon'
  return 'Evening'
}

interface SlotPickerProps {
  slots: TimeSlot[]
  value?: string | null
  onChange: (slotId: string | null) => void
  /** Number of date chips to show starting from the earliest slot day. */
  dayCount?: number
  className?: string
}

/**
 * Available slots for booking. Phones: horizontal date chips + vertical list grouped by part of day.
 * Tablets: date chips + 3-column grid. Desktop: same with a denser grid.
 */
export function SlotPicker({
  slots,
  value = null,
  onChange,
  dayCount = 7,
  className,
}: SlotPickerProps) {
  const { isPhone, isDesktop } = useBreakpoint()
  const available = useMemo(() => slots.filter((slot) => slot.available !== false), [slots])

  const days = useMemo(() => {
    const first = available[0] ? startOfDay(parseISO(available[0].start)) : startOfDay(new Date())
    return Array.from({ length: dayCount }, (_, index) => addDays(first, index))
  }, [available, dayCount])

  const [selectedDay, setSelectedDay] = useState<Date>(days[0] ?? startOfDay(new Date()))

  const daySlots = useMemo(
    () =>
      available
        .filter((slot) => isSameDay(parseISO(slot.start), selectedDay))
        .sort((a, b) => a.start.localeCompare(b.start)),
    [available, selectedDay],
  )

  const grouped = useMemo(() => {
    const groups: Record<DayPart, TimeSlot[]> = {
      Morning: [],
      Afternoon: [],
      Evening: [],
    }
    daySlots.forEach((slot) => {
      groups[dayPart(parseISO(slot.start))].push(slot)
    })
    return groups
  }, [daySlots])

  const nextAvailable = available.find((slot) => parseISO(slot.start) >= new Date()) ?? available[0]

  const columns = isPhone ? 1 : isDesktop ? 4 : 3

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-small font-semibold text-ink-800">Pick a time</p>
        {nextAvailable && (
          <button
            type="button"
            className="text-small font-semibold text-primary-700 underline-offset-2 hover:underline"
            onClick={() => {
              const day = startOfDay(parseISO(nextAvailable.start))
              setSelectedDay(day)
              onChange(nextAvailable.id)
            }}
          >
            Next available · {format(parseISO(nextAvailable.start), 'EEE MMM d')}{' '}
            {formatTime(nextAvailable.start)}
          </button>
        )}
      </div>

      <div
        role="listbox"
        aria-label="Dates"
        className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]"
      >
        {days.map((day) => {
          const count = available.filter((slot) => isSameDay(parseISO(slot.start), day)).length
          const selected = isSameDay(day, selectedDay)
          return (
            <Chip
              key={day.toISOString()}
              selected={selected}
              onClick={count === 0 ? undefined : () => setSelectedDay(day)}
              className={cn('shrink-0', count === 0 && 'opacity-40')}
            >
              <span className="flex flex-col items-start leading-tight">
                <span>{format(day, 'EEE')}</span>
                <span className="font-semibold">{format(day, 'MMM d')}</span>
                <span className="text-caption opacity-80">{count} open</span>
              </span>
            </Chip>
          )
        })}
      </div>

      {daySlots.length === 0 ? (
        <p className="text-small text-ink-500">No open slots on this day.</p>
      ) : (
        (['Morning', 'Afternoon', 'Evening'] as const).map((part) => {
          const partSlots = grouped[part]
          if (partSlots.length === 0) return null
          return (
            <section key={part}>
              <h3 className="mb-2 text-caption font-semibold uppercase tracking-wide text-ink-500">
                {part}
              </h3>
              <div
                className="grid gap-2"
                style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
              >
                {partSlots.map((slot) => {
                  const selected = slot.id === value
                  const start = parseISO(slot.start)
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onChange(selected ? null : slot.id)}
                      className={cn(
                        'flex min-h-touch flex-col items-start rounded-md border px-3 py-2 text-left transition',
                        selected
                          ? 'border-primary-700 bg-primary-50 text-primary-800'
                          : 'border-ink-200 bg-ink-0 text-ink-800 hover:border-primary-400',
                      )}
                    >
                      <span className="text-body font-semibold">{formatTime(start)}</span>
                      {slot.providerName && (
                        <span className="text-caption text-ink-500">{slot.providerName}</span>
                      )}
                    </button>
                  )
                })}
              </div>
            </section>
          )
        })
      )}
    </div>
  )
}
