import {
  addMonths,
  endOfDay,
  endOfMonth,
  endOfYear,
  isBefore,
  startOfDay,
  startOfMonth,
  startOfYear,
  subDays,
  subMonths,
} from 'date-fns'
import { CalendarDays, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { useBreakpoint } from '@/hooks'
import { cn } from '@/utils/cn'
import { formatDate } from '@/utils/format'
import { Calendar, type DateRangeValue } from './Calendar'
import { shellClass } from './controlStyles'
import { Field, type FieldProps } from './Field'
import { ResponsivePopover } from '@/components/ui/ResponsivePopover'

interface PickerBaseProps extends FieldProps {
  placeholder?: string
  disabled?: boolean
  minDate?: Date
  maxDate?: Date
}

export interface DatePickerProps extends PickerBaseProps {
  value: Date | null
  onChange: (value: Date | null) => void
  /** Show a clear button while a date is chosen. */
  clearable?: boolean
}

/** Single date. A popover calendar on tablets and desktops, a bottom sheet on phones. */
export function DatePicker({
  label,
  helperText,
  error,
  required,
  hideLabel,
  submitCount,
  className,
  placeholder = 'Select date',
  disabled,
  minDate,
  maxDate,
  value,
  onChange,
  clearable,
}: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState(value ?? new Date())

  return (
    <Field
      label={label}
      helperText={helperText}
      error={error}
      required={required}
      hideLabel={hideLabel}
      submitCount={submitCount}
      className={className}
    >
      {(control) => (
        <div className="relative">
          <ResponsivePopover
            open={open}
            onOpenChange={(next) => {
              if (next) setMonth(value ?? new Date())
              setOpen(next)
            }}
            title={label}
            trigger={
              <button
                type="button"
                aria-haspopup="dialog"
                disabled={disabled}
                {...control}
                className={cn(
                  shellClass,
                  'cursor-pointer text-left',
                  clearable && value && 'pr-10',
                )}
              >
                <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-ink-500" />
                <span className={cn('min-w-0 flex-1 truncate', !value && 'text-ink-400')}>
                  {value ? formatDate(value) : placeholder}
                </span>
              </button>
            }
          >
            <Calendar
              month={month}
              onMonthChange={setMonth}
              selected={value}
              minDate={minDate}
              maxDate={maxDate}
              onSelect={(date) => {
                onChange(date)
                setOpen(false)
              }}
            />
          </ResponsivePopover>
          {clearable && value && !disabled && (
            <button
              type="button"
              aria-label={`Clear ${label}`}
              onClick={() => onChange(null)}
              className="absolute right-2 top-1/2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-ink-500 hover:bg-ink-100"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          )}
        </div>
      )}
    </Field>
  )
}

interface RangePreset {
  id: string
  label: string
  range: () => DateRangeValue
}

const today = () => startOfDay(new Date())

/** Quick ranges from the design spec. "Custom" lets the user pick two dates on the calendar. */
const PRESETS: RangePreset[] = [
  { id: 'today', label: 'Today', range: () => ({ from: today(), to: endOfDay(new Date()) }) },
  {
    id: '7d',
    label: 'Last 7 days',
    range: () => ({ from: subDays(today(), 6), to: endOfDay(new Date()) }),
  },
  {
    id: '30d',
    label: 'Last 30 days',
    range: () => ({ from: subDays(today(), 29), to: endOfDay(new Date()) }),
  },
  {
    id: 'month',
    label: 'This month',
    range: () => ({ from: startOfMonth(new Date()), to: endOfMonth(new Date()) }),
  },
  {
    id: 'last-month',
    label: 'Last month',
    range: () => {
      const previous = subMonths(new Date(), 1)
      return { from: startOfMonth(previous), to: endOfMonth(previous) }
    },
  },
  {
    id: 'year',
    label: 'This year',
    range: () => ({ from: startOfYear(new Date()), to: endOfYear(new Date()) }),
  },
]

export interface DateRangePickerProps extends PickerBaseProps {
  value: DateRangeValue
  onChange: (value: DateRangeValue) => void
}

function formatRange(value: DateRangeValue, placeholder: string) {
  if (!value.from) return placeholder
  return value.to
    ? `${formatDate(value.from)} – ${formatDate(value.to)}`
    : `${formatDate(value.from)} – …`
}

/**
 * Date range with presets. Desktop shows two months beside the presets; phones get a bottom sheet
 * with preset chips, one month, and an Apply button.
 */
export function DateRangePicker({
  label,
  helperText,
  error,
  required,
  hideLabel,
  submitCount,
  className,
  placeholder = 'Select dates',
  disabled,
  minDate,
  maxDate,
  value,
  onChange,
}: DateRangePickerProps) {
  const { isPhone } = useBreakpoint()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<DateRangeValue>(value)
  const [month, setMonth] = useState(value.from ?? new Date())

  const pick = (date: Date) => {
    if (!draft.from || draft.to) {
      setDraft({ from: startOfDay(date), to: null })
    } else if (isBefore(date, draft.from)) {
      setDraft({ from: startOfDay(date), to: endOfDay(draft.from) })
    } else {
      setDraft({ from: draft.from, to: endOfDay(date) })
    }
  }

  const apply = (next: DateRangeValue) => {
    onChange(next)
    setOpen(false)
  }

  const presets = (
    <div
      className={cn(
        isPhone
          ? '-mx-4 flex gap-2 overflow-x-auto px-4 pb-2'
          : 'flex w-[160px] shrink-0 flex-col gap-1 border-r p-2',
      )}
    >
      {PRESETS.map((preset) => (
        <button
          key={preset.id}
          type="button"
          onClick={() => {
            const next = preset.range()
            setDraft(next)
            if (next.from) setMonth(next.from)
            if (!isPhone) apply(next)
          }}
          className={cn(
            'whitespace-nowrap rounded-md text-left text-body text-ink-800 hover:bg-ink-50',
            isPhone ? 'min-h-touch shrink-0 border px-3' : 'min-h-control-sm px-3',
          )}
        >
          {preset.label}
        </button>
      ))}
    </div>
  )

  return (
    <Field
      label={label}
      helperText={helperText}
      error={error}
      required={required}
      hideLabel={hideLabel}
      submitCount={submitCount}
      className={className}
    >
      {(control) => (
        <ResponsivePopover
          open={open}
          onOpenChange={(next) => {
            if (next) {
              setDraft(value)
              setMonth(value.from ?? new Date())
            }
            setOpen(next)
          }}
          title={label}
          sheetFooter={
            <div className="flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                className="flex-1"
                disabled={!draft.from || !draft.to}
                onClick={() => apply(draft)}
              >
                Apply
              </Button>
            </div>
          }
          trigger={
            <button
              type="button"
              aria-haspopup="dialog"
              disabled={disabled}
              {...control}
              className={cn(shellClass, 'cursor-pointer text-left')}
            >
              <CalendarDays aria-hidden="true" className="size-4 shrink-0 text-ink-500" />
              <span className={cn('min-w-0 flex-1 truncate', !value.from && 'text-ink-400')}>
                {formatRange(value, placeholder)}
              </span>
            </button>
          }
        >
          {isPhone ? (
            <div className="flex flex-col gap-2">
              {presets}
              <Calendar
                month={month}
                onMonthChange={setMonth}
                range={draft}
                minDate={minDate}
                maxDate={maxDate}
                onSelect={pick}
                className="px-0"
              />
              <p aria-live="polite" className="text-small text-ink-500">
                {formatRange(draft, 'Pick a start date')}
              </p>
            </div>
          ) : (
            <div className="flex">
              {presets}
              <div className="flex flex-col">
                <div className="flex">
                  <Calendar
                    month={month}
                    onMonthChange={setMonth}
                    range={draft}
                    minDate={minDate}
                    maxDate={maxDate}
                    onSelect={pick}
                    hideNext
                    jumpControls={false}
                  />
                  <Calendar
                    month={addMonths(month, 1)}
                    onMonthChange={(next) => setMonth(addMonths(next, -1))}
                    range={draft}
                    minDate={minDate}
                    maxDate={maxDate}
                    onSelect={pick}
                    hidePrev
                    jumpControls={false}
                  />
                </div>
                <div className="flex items-center justify-between gap-2 border-t p-2">
                  <p aria-live="polite" className="px-1 text-small text-ink-500">
                    {formatRange(draft, 'Pick a start date')}
                  </p>
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={!draft.from || !draft.to}
                    onClick={() => apply(draft)}
                  >
                    Apply
                  </Button>
                </div>
              </div>
            </div>
          )}
        </ResponsivePopover>
      )}
    </Field>
  )
}
