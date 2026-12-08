import { useId } from 'react'
import { cn } from '@/utils/cn'
import { FieldMessages } from './Field'
import { useFieldWiring } from './useFieldWiring'

export interface SliderProps {
  label: string
  value: number
  onValueChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  /** Unit shown after the value, for example "/10" for a pain score. */
  unit?: string
  helperText?: string
  error?: string
  disabled?: boolean
  className?: string
}

/** Single-value range slider (pain score, risk threshold). The native control keeps touch and keyboard support. */
export function Slider({
  label,
  value,
  onValueChange,
  min = 0,
  max = 10,
  step = 1,
  unit,
  helperText,
  error,
  disabled,
  className,
}: SliderProps) {
  const { id, helperId, errorId, describedBy } = useFieldWiring(helperText, error)
  const outputId = useId()
  const percent = ((value - min) / (max - min)) * 100

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-caption normal-case tracking-normal text-ink-600">
          {label}
        </label>
        <output id={outputId} htmlFor={id} className="num text-body font-semibold text-ink-900">
          {value}
          {unit}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        onChange={(event) => onValueChange(Number(event.target.value))}
        style={{
          background: `linear-gradient(to right, var(--primary-700) ${percent}%, var(--ink-200) ${percent}%)`,
        }}
        className="h-2 w-full cursor-pointer appearance-none rounded-full accent-primary-700 disabled:cursor-not-allowed disabled:opacity-50 [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-ink-0 [&::-moz-range-thumb]:bg-primary-700 [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-ink-0 [&::-webkit-slider-thumb]:bg-primary-700 [&::-webkit-slider-thumb]:shadow-md"
      />
      <FieldMessages helperId={helperId} errorId={errorId} helperText={helperText} error={error} />
    </div>
  )
}
