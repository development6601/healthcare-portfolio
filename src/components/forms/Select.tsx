import { ChevronDown, X } from 'lucide-react'
import { useState, type KeyboardEvent } from 'react'
import { ResponsivePopover } from '@/components/ui/ResponsivePopover'
import { cn } from '@/utils/cn'
import { Checkbox } from './Checkbox'
import { shellClass } from './controlStyles'
import { Field, type FieldProps } from './Field'
import { ListPanel } from './ListPanel'
import type { Option } from './options'

/** Lists longer than this get a search box and open as a bottom sheet on phones. */
const SEARCH_THRESHOLD = 8

const openOnArrow = (event: KeyboardEvent, open: () => void) => {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    open()
  }
}

interface SelectBaseProps extends FieldProps {
  options: Option[]
  placeholder?: string
  disabled?: boolean
}

export interface SelectProps extends SelectBaseProps {
  value: string
  onValueChange: (value: string) => void
}

/** Single select. More than 8 options adds search, and phones get a bottom sheet. */
export function Select({
  label,
  helperText,
  error,
  required,
  hideLabel,
  submitCount,
  className,
  options,
  placeholder = 'Select…',
  disabled,
  value,
  onValueChange,
}: SelectProps) {
  const [open, setOpen] = useState(false)
  const selected = options.find((option) => option.value === value)
  const searchable = options.length > SEARCH_THRESHOLD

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
          onOpenChange={setOpen}
          title={label}
          sheetOnPhone={searchable}
          matchTriggerWidth
          trigger={
            <button
              type="button"
              role="combobox"
              aria-haspopup="listbox"
              aria-expanded={open}
              disabled={disabled}
              onKeyDown={(event) => openOnArrow(event, () => setOpen(true))}
              {...control}
              className={cn(shellClass, 'cursor-pointer justify-between text-left')}
            >
              <span className={cn('min-w-0 flex-1 truncate', !selected && 'text-ink-400')}>
                {selected?.label ?? placeholder}
              </span>
              <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-ink-500" />
            </button>
          }
        >
          <ListPanel
            label={label}
            options={options}
            searchable={searchable}
            isSelected={(option) => option.value === value}
            onSelect={(option) => {
              onValueChange(option.value)
              setOpen(false)
            }}
          />
        </ResponsivePopover>
      )}
    </Field>
  )
}

export interface MultiSelectProps extends SelectBaseProps {
  value: string[]
  onValueChange: (value: string[]) => void
}

/** Multiple choices shown as removable chips inside the field, with "Select all". */
export function MultiSelect({
  label,
  helperText,
  error,
  required,
  hideLabel,
  submitCount,
  className,
  options,
  placeholder = 'Select…',
  disabled,
  value,
  onValueChange,
}: MultiSelectProps) {
  const [open, setOpen] = useState(false)
  const searchable = options.length > SEARCH_THRESHOLD
  const selectable = options.filter((option) => !option.disabled)
  const allSelected =
    selectable.length > 0 && selectable.every((option) => value.includes(option.value))

  const toggle = (option: Option) =>
    onValueChange(
      value.includes(option.value)
        ? value.filter((item) => item !== option.value)
        : [...value, option.value],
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
        <div
          className={cn(shellClass, 'max-md:h-auto h-auto min-h-control-md flex-wrap py-1')}
          data-disabled={disabled || undefined}
          aria-invalid={control['aria-invalid']}
        >
          {value.map((item) => {
            const option = options.find((candidate) => candidate.value === item)
            return (
              <span
                key={item}
                className="inline-flex items-center gap-1 rounded-sm bg-ink-100 py-0.5 pl-2 pr-1 text-small text-ink-800"
              >
                {option?.label ?? item}
                <button
                  type="button"
                  disabled={disabled}
                  aria-label={`Remove ${option?.label ?? item}`}
                  onClick={() => onValueChange(value.filter((entry) => entry !== item))}
                  className="inline-flex size-5 items-center justify-center rounded-sm text-ink-500 hover:bg-ink-200"
                >
                  <X aria-hidden="true" className="size-3" />
                </button>
              </span>
            )
          })}
          <ResponsivePopover
            open={open}
            onOpenChange={setOpen}
            title={label}
            sheetOnPhone={searchable}
            contentClassName="w-[var(--radix-popover-trigger-width)] min-w-[16rem]"
            trigger={
              <button
                type="button"
                role="combobox"
                aria-haspopup="listbox"
                aria-expanded={open}
                disabled={disabled}
                onKeyDown={(event) => openOnArrow(event, () => setOpen(true))}
                {...control}
                className={cn(
                  'flex h-8 min-w-[6rem] flex-1 cursor-pointer items-center justify-between gap-2 text-left',
                  value.length > 0 && 'text-ink-500',
                  value.length === 0 && 'text-ink-400',
                )}
              >
                <span className="truncate">{value.length === 0 ? placeholder : 'Add more…'}</span>
                <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-ink-500" />
              </button>
            }
          >
            <ListPanel
              label={label}
              options={options}
              searchable={searchable}
              multiple
              isSelected={(option) => value.includes(option.value)}
              onSelect={toggle}
              header={
                <div className="border-b px-3 py-2">
                  <Checkbox
                    label="Select all"
                    checked={allSelected ? true : value.length > 0 ? 'indeterminate' : false}
                    onCheckedChange={() =>
                      onValueChange(allSelected ? [] : selectable.map((option) => option.value))
                    }
                  />
                </div>
              }
            />
          </ResponsivePopover>
        </div>
      )}
    </Field>
  )
}
