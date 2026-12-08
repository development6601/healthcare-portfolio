import { X } from 'lucide-react'
import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { affixClass, bareInputClass, shellClass } from './controlStyles'
import { Field, type FieldProps } from './Field'

export interface InputProps
  extends FieldProps, Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'prefix' | 'size'> {
  /** Text before the value, for example `$`. */
  prefixText?: ReactNode
  /** Text after the value, for example `mg` or `kg`. */
  suffixText?: ReactNode
  /** Shows a clear button while the (controlled) value is not empty. */
  onClear?: () => void
  /** Shows "n/max" when `maxLength` and a controlled `value` are set. */
  showCount?: boolean
}

/** Single-line text field (TextInput). Pass `type`, `inputMode`, `autoComplete`, and `enterKeyHint` per field. */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    helperText,
    error,
    hideLabel,
    submitCount,
    required,
    className,
    prefixText,
    suffixText,
    onClear,
    showCount,
    disabled,
    ...inputProps
  },
  ref,
) {
  const value = inputProps.value === undefined ? undefined : String(inputProps.value)
  const counter = showCount && inputProps.maxLength && value !== undefined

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
          className={cn(shellClass)}
          data-disabled={disabled || undefined}
          aria-invalid={control['aria-invalid']}
        >
          {prefixText && <span className={affixClass}>{prefixText}</span>}
          <input
            ref={ref}
            type="text"
            disabled={disabled}
            enterKeyHint="next"
            {...inputProps}
            {...control}
            className={bareInputClass}
          />
          {onClear && value && !disabled && (
            <button
              type="button"
              onClick={onClear}
              aria-label={`Clear ${label}`}
              className="inline-flex size-6 shrink-0 items-center justify-center rounded-full text-ink-500 hover:bg-ink-100"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          )}
          {suffixText && <span className={affixClass}>{suffixText}</span>}
          {counter && (
            <span className={cn(affixClass, 'num')} aria-hidden="true">
              {value.length}/{inputProps.maxLength}
            </span>
          )}
        </div>
      )}
    </Field>
  )
})

/** Email field with format-friendly keyboard and autofill. */
export const EmailInput = forwardRef<HTMLInputElement, InputProps>(function EmailInput(props, ref) {
  return (
    <Input
      ref={ref}
      type="email"
      inputMode="email"
      autoComplete="email"
      autoCapitalize="none"
      spellCheck={false}
      {...props}
    />
  )
})
