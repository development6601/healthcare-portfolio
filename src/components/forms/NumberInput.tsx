import { Minus, Plus } from 'lucide-react'
import { forwardRef, useState, type KeyboardEvent } from 'react'
import { cn } from '@/utils/cn'
import { affixClass, bareInputClass, shellClass } from './controlStyles'
import { Field, type FieldProps } from './Field'

export interface NumberInputProps extends FieldProps {
  value: number | null
  onChange: (value: number | null) => void
  min?: number
  max?: number
  step?: number
  /** Unit after the value, for example `kg`, `mmHg`, or `mg`. */
  unit?: string
  /** Text before the value, for example `$`. */
  prefixText?: string
  /** Show − and + buttons. Hidden for currency. */
  steppers?: boolean
  /** How the committed value is shown when the field is not focused. */
  formatValue?: (value: number) => string
  placeholder?: string
  disabled?: boolean
  name?: string
}

function decimalsOf(step: number): number {
  const text = String(step)
  return text.includes('.') ? (text.split('.')[1]?.length ?? 0) : 0
}

const clamp = (value: number, min?: number, max?: number) =>
  Math.min(max ?? Number.POSITIVE_INFINITY, Math.max(min ?? Number.NEGATIVE_INFINITY, value))

/**
 * Numeric field with steppers and a unit. Arrow Up/Down step the value. It uses a numeric software
 * keyboard (`decimal` when the step has decimals) and clamps to min/max when the field loses focus.
 */
export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(
  {
    label,
    helperText,
    error,
    required,
    hideLabel,
    submitCount,
    className,
    value,
    onChange,
    min,
    max,
    step = 1,
    unit,
    prefixText,
    steppers = true,
    formatValue,
    placeholder,
    disabled,
    name,
  },
  ref,
) {
  const [draft, setDraft] = useState<string | null>(null)
  const decimals = decimalsOf(step)
  const committed = value === null ? '' : formatValue ? formatValue(value) : String(value)
  const shown = draft ?? committed

  const commit = (next: number) => {
    const rounded = Number(clamp(next, min, max).toFixed(decimals))
    onChange(rounded)
    setDraft(null)
  }

  const nudge = (direction: 1 | -1) => commit((value ?? 0) + direction * step)

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      nudge(1)
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      nudge(-1)
    }
  }

  const stepperClass =
    'inline-flex size-6 shrink-0 items-center justify-center rounded-md text-ink-600 hover:bg-ink-100 disabled:opacity-40 coarse:size-8'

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
          className={shellClass}
          data-disabled={disabled || undefined}
          aria-invalid={control['aria-invalid']}
        >
          {prefixText && <span className={affixClass}>{prefixText}</span>}
          <input
            ref={ref}
            type="text"
            name={name}
            inputMode={decimals > 0 || (min !== undefined && min < 0) ? 'decimal' : 'numeric'}
            autoComplete="off"
            enterKeyHint="next"
            disabled={disabled}
            placeholder={placeholder}
            value={shown}
            onFocus={() => setDraft(value === null ? '' : String(value))}
            onChange={(event) => {
              const text = event.target.value.replace(/,/g, '')
              if (!/^-?\d*\.?\d*$/.test(text)) return
              setDraft(text)
              const parsed = Number.parseFloat(text)
              onChange(Number.isNaN(parsed) ? null : parsed)
            }}
            onBlur={() => {
              if (value !== null) commit(value)
              else setDraft(null)
            }}
            onKeyDown={onKeyDown}
            {...control}
            className={cn(bareInputClass, 'num')}
          />
          {unit && <span className={affixClass}>{unit}</span>}
          {steppers && !disabled && (
            <span className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                aria-label={`Decrease ${label}`}
                className={stepperClass}
                disabled={min !== undefined && value !== null && value <= min}
                onClick={() => nudge(-1)}
              >
                <Minus aria-hidden="true" className="size-4" />
              </button>
              <button
                type="button"
                aria-label={`Increase ${label}`}
                className={stepperClass}
                disabled={max !== undefined && value !== null && value >= max}
                onClick={() => nudge(1)}
              >
                <Plus aria-hidden="true" className="size-4" />
              </button>
            </span>
          )}
        </div>
      )}
    </Field>
  )
})

const currencyFormat = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export type CurrencyInputProps = Omit<
  NumberInputProps,
  'steppers' | 'prefixText' | 'formatValue' | 'step'
>

/** US dollar amount: `$` prefix, thousands separators and two decimals when not focused. */
export const CurrencyInput = forwardRef<HTMLInputElement, CurrencyInputProps>(
  function CurrencyInput(props, ref) {
    return (
      <NumberInput
        ref={ref}
        prefixText="$"
        step={0.01}
        min={0}
        steppers={false}
        formatValue={(amount) => currencyFormat.format(amount)}
        {...props}
      />
    )
  },
)
