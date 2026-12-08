import {
  addDays,
  addMonths,
  endOfWeek,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  setMonth,
  setYear,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { IconButton } from '@/components/ui/IconButton'
import { cn } from '@/utils/cn'

export interface DateRangeValue {
  from: Date | null
  to: Date | null
}

interface CalendarProps {
  /** Any date inside the month being shown. */
  month: Date
  onMonthChange: (month: Date) => void
  selected?: Date | null
  range?: DateRangeValue
  onSelect: (date: Date) => void
  minDate?: Date
  maxDate?: Date
  /** Hide a navigation arrow, for the inner edges of a two-month range view. */
  hidePrev?: boolean
  hideNext?: boolean
  /** Month and year pickers in the header (useful for dates of birth). */
  jumpControls?: boolean
  className?: string
}

const MONTHS = Array.from({ length: 12 }, (_, index) => format(new Date(2026, index, 1), 'MMMM'))
const DATE_KEY = 'yyyy-MM-dd'

/**
 * Month grid with roving focus: arrows move by day or week, Page Up/Down by month, Home/End to the
 * week edges, Enter or Space selects. Days are buttons, so touch targets grow to 44px on touch screens.
 */
export function Calendar({
  month,
  onMonthChange,
  selected,
  range,
  onSelect,
  minDate,
  maxDate,
  hidePrev,
  hideNext,
  jumpControls = true,
  className,
}: CalendarProps) {
  const [focus, setFocus] = useState<Date>(selected ?? range?.from ?? month)
  const gridRef = useRef<HTMLDivElement>(null)
  const refocus = useRef(false)
  const today = startOfDay(new Date())

  const focusInMonth = isSameMonth(focus, month) ? focus : startOfMonth(month)
  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(month))
    const end = endOfWeek(addDays(startOfMonth(addMonths(month, 1)), -1))
    const list: Date[] = []
    for (let day = start; !isAfter(day, end); day = addDays(day, 1)) list.push(day)
    return list
  }, [month])

  const isDisabled = (day: Date) =>
    Boolean((minDate && isBefore(day, startOfDay(minDate))) || (maxDate && isAfter(day, maxDate)))

  useEffect(() => {
    if (!refocus.current) return
    refocus.current = false
    gridRef.current
      ?.querySelector<HTMLButtonElement>(`[data-date="${format(focus, DATE_KEY)}"]`)
      ?.focus()
  })

  const moveFocus = (next: Date) => {
    setFocus(next)
    refocus.current = true
    if (!isSameMonth(next, month)) onMonthChange(startOfMonth(next))
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const keys: Record<string, Date> = {
      ArrowLeft: addDays(focusInMonth, -1),
      ArrowRight: addDays(focusInMonth, 1),
      ArrowUp: addDays(focusInMonth, -7),
      ArrowDown: addDays(focusInMonth, 7),
      PageUp: addMonths(focusInMonth, -1),
      PageDown: addMonths(focusInMonth, 1),
      Home: startOfWeek(focusInMonth),
      End: endOfWeek(focusInMonth),
    }
    const next = keys[event.key]
    if (!next) return
    event.preventDefault()
    moveFocus(next)
  }

  const years = useMemo(() => {
    const current = month.getFullYear()
    const from = minDate?.getFullYear() ?? current - 100
    const to = maxDate?.getFullYear() ?? current + 10
    return Array.from({ length: to - from + 1 }, (_, index) => from + index)
  }, [month, minDate, maxDate])

  const selectClass =
    'h-8 rounded-md border border-transparent bg-transparent px-1 text-body font-semibold text-ink-900 hover:bg-ink-50 focus-visible:border-primary-700 max-md:h-10'

  const inRange = (day: Date) =>
    Boolean(
      range?.from && range.to && !isBefore(day, startOfDay(range.from)) && !isAfter(day, range.to),
    )

  return (
    <div className={cn('w-full min-w-[280px] p-3', className)}>
      <div className="mb-2 flex items-center justify-between gap-1">
        {hidePrev ? (
          <span className="size-8" />
        ) : (
          <IconButton
            icon={ChevronLeft}
            label="Previous month"
            size="sm"
            hideTooltip
            onClick={() => onMonthChange(addMonths(month, -1))}
          />
        )}
        {jumpControls ? (
          <div className="flex items-center gap-1">
            <select
              aria-label="Month"
              value={month.getMonth()}
              onChange={(event) => onMonthChange(setMonth(month, Number(event.target.value)))}
              className={selectClass}
            >
              {MONTHS.map((name, index) => (
                <option key={name} value={index}>
                  {name}
                </option>
              ))}
            </select>
            <select
              aria-label="Year"
              value={month.getFullYear()}
              onChange={(event) => onMonthChange(setYear(month, Number(event.target.value)))}
              className={selectClass}
            >
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <p aria-live="polite" className="text-body font-semibold text-ink-900">
            {format(month, 'MMMM yyyy')}
          </p>
        )}
        {hideNext ? (
          <span className="size-8" />
        ) : (
          <IconButton
            icon={ChevronRight}
            label="Next month"
            size="sm"
            hideTooltip
            onClick={() => onMonthChange(addMonths(month, 1))}
          />
        )}
      </div>
      <div role="grid" aria-label={format(month, 'MMMM yyyy')} ref={gridRef} onKeyDown={onKeyDown}>
        <div role="row" className="grid grid-cols-7">
          {days.slice(0, 7).map((day) => (
            <span
              key={format(day, 'EEE')}
              role="columnheader"
              aria-label={format(day, 'EEEE')}
              className="flex h-8 items-center justify-center text-caption text-ink-500"
            >
              {format(day, 'EEEEEE')}
            </span>
          ))}
        </div>
        {Array.from({ length: days.length / 7 }, (_, week) => (
          <div key={week} role="row" className="grid grid-cols-7">
            {days.slice(week * 7, week * 7 + 7).map((day) => {
              const outside = !isSameMonth(day, month)
              const isSelected = Boolean(
                (selected && isSameDay(day, selected)) ||
                (range?.from && isSameDay(day, range.from)) ||
                (range?.to && isSameDay(day, range.to)),
              )
              const disabled = isDisabled(day)
              return (
                <div
                  key={format(day, DATE_KEY)}
                  role="gridcell"
                  aria-selected={isSelected}
                  className="flex justify-center py-0.5"
                >
                  <button
                    type="button"
                    data-date={format(day, DATE_KEY)}
                    tabIndex={isSameDay(day, focusInMonth) ? 0 : -1}
                    disabled={disabled}
                    aria-current={isSameDay(day, today) ? 'date' : undefined}
                    aria-label={format(day, 'EEEE, MMMM d, yyyy')}
                    onClick={() => {
                      setFocus(day)
                      onSelect(day)
                    }}
                    className={cn(
                      'num inline-flex size-10 items-center justify-center rounded-full text-body transition-colors disabled:cursor-not-allowed disabled:text-ink-300',
                      outside ? 'text-ink-400' : 'text-ink-800',
                      !isSelected && 'hover:bg-ink-50',
                      !isSelected && inRange(day) && 'rounded-none bg-primary-50',
                      isSameDay(day, today) &&
                        !isSelected &&
                        'font-semibold text-primary-700 ring-1 ring-primary-300',
                      isSelected && 'bg-primary-700 font-semibold text-ink-0 hover:bg-primary-800',
                    )}
                  >
                    {format(day, 'd')}
                  </button>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
