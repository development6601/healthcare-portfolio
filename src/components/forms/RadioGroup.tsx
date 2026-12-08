import * as RadixRadio from '@radix-ui/react-radio-group'
import type { LucideIcon } from 'lucide-react'
import { m } from 'motion/react'
import { useId } from 'react'
import { spring, useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'
import { FieldGroup, type FieldProps } from './Field'

export interface RadioOption {
  value: string
  label: string
  description?: string
  disabled?: boolean
  /** Used by `RadioCards`. */
  icon?: LucideIcon
}

interface RadioGroupBaseProps extends FieldProps {
  options: RadioOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  name?: string
  disabled?: boolean
  orientation?: 'vertical' | 'horizontal'
}

function RadioDot() {
  const { reduce } = useMotionPrefs()
  return (
    <RadixRadio.Indicator asChild>
      <m.span
        className="block size-2 rounded-full bg-primary-700"
        initial={reduce ? false : { scale: 0 }}
        animate={{ scale: 1 }}
        transition={reduce ? { duration: 0 } : spring.snappy}
      />
    </RadixRadio.Indicator>
  )
}

/** Single choice from a short list. Arrow keys move and select; Tab leaves the group. */
export function RadioGroup({
  label,
  helperText,
  error,
  required,
  hideLabel,
  submitCount,
  className,
  options,
  orientation = 'vertical',
  ...rootProps
}: RadioGroupBaseProps) {
  const groupId = useId()

  return (
    <FieldGroup
      label={label}
      helperText={helperText}
      error={error}
      required={required}
      hideLabel={hideLabel}
      submitCount={submitCount}
      className={className}
    >
      {(control) => (
        <RadixRadio.Root
          {...rootProps}
          required={required}
          orientation={orientation}
          aria-invalid={control['aria-invalid']}
          className={cn(
            'flex gap-3',
            orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap gap-x-6',
          )}
        >
          {options.map((option) => {
            const id = `${groupId}-${option.value}`
            return (
              <div key={option.value} className="flex items-start gap-2">
                <RadixRadio.Item
                  id={id}
                  value={option.value}
                  disabled={option.disabled}
                  className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full border border-ink-300 bg-ink-0 transition disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary-700"
                >
                  <RadioDot />
                </RadixRadio.Item>
                <label htmlFor={id} className="flex min-w-0 flex-col text-body text-ink-800">
                  {option.label}
                  {option.description && (
                    <span className="text-small text-ink-500">{option.description}</span>
                  )}
                </label>
              </div>
            )
          })}
        </RadixRadio.Root>
      )}
    </FieldGroup>
  )
}

/** Bordered choice cards with an icon, for choices such as Admission Type (Elective / Emergency). */
export function RadioCards({
  label,
  helperText,
  error,
  required,
  hideLabel,
  submitCount,
  className,
  options,
  orientation = 'horizontal',
  ...rootProps
}: RadioGroupBaseProps) {
  return (
    <FieldGroup
      label={label}
      helperText={helperText}
      error={error}
      required={required}
      hideLabel={hideLabel}
      submitCount={submitCount}
      className={className}
    >
      {(control) => (
        <RadixRadio.Root
          {...rootProps}
          required={required}
          orientation={orientation}
          aria-invalid={control['aria-invalid']}
          className={cn(
            'grid gap-3',
            orientation === 'horizontal' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1',
          )}
        >
          {options.map((option) => (
            <RadixRadio.Item
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              className="group flex min-h-touch items-start gap-3 rounded-lg border border-ink-200 bg-ink-0 p-3 text-left transition hover:bg-ink-25 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary-700 data-[state=checked]:bg-primary-50"
            >
              {option.icon && (
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-ink-50 text-ink-600 group-data-[state=checked]:bg-primary-100 group-data-[state=checked]:text-primary-700">
                  <option.icon aria-hidden="true" className="size-4" />
                </span>
              )}
              <span className="flex min-w-0 flex-col">
                <span className="text-body font-medium text-ink-900">{option.label}</span>
                {option.description && (
                  <span className="text-small text-ink-500">{option.description}</span>
                )}
              </span>
            </RadixRadio.Item>
          ))}
        </RadixRadio.Root>
      )}
    </FieldGroup>
  )
}
