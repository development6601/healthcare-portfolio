import * as RadixCheckbox from '@radix-ui/react-checkbox'
import { Minus } from 'lucide-react'
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { AnimatedCheck } from '@/components/ui/AnimatedCheck'
import { cn } from '@/utils/cn'
import { FieldMessages } from './Field'
import { useFieldWiring } from './useFieldWiring'

export interface CheckboxProps extends Omit<
  ComponentPropsWithoutRef<typeof RadixCheckbox.Root>,
  'id' | 'children'
> {
  label: ReactNode
  description?: string
  error?: string
  /** Visually hides the label while keeping it for screen readers. */
  hideLabel?: boolean
}

/** Checkbox with an 80ms drawn check. Supports the indeterminate state for "select all". */
export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(function Checkbox(
  { label, description, error, hideLabel, className, required, ...rest },
  ref,
) {
  const { id, helperId, errorId, describedBy } = useFieldWiring(description, error)

  return (
    <div className={cn('flex min-w-0 flex-col gap-1', className)}>
      <div className="flex items-start gap-2">
        <RadixCheckbox.Root
          ref={ref}
          id={id}
          required={required}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-sm border border-ink-300 bg-ink-0 text-ink-0 transition disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-primary-700 data-[state=checked]:border-primary-700 data-[state=indeterminate]:border-primary-700 data-[state=checked]:bg-primary-700 data-[state=indeterminate]:bg-primary-700"
          {...rest}
        >
          <RadixCheckbox.Indicator className="inline-flex">
            {rest.checked === 'indeterminate' ? (
              <Minus aria-hidden="true" className="size-4" strokeWidth={3} />
            ) : (
              <AnimatedCheck />
            )}
          </RadixCheckbox.Indicator>
        </RadixCheckbox.Root>
        <label
          htmlFor={id}
          className={cn('flex min-w-0 flex-col text-body text-ink-800', hideLabel && 'sr-only')}
        >
          <span>
            {label}
            {required && (
              <span aria-hidden="true" className="ml-0.5 text-primary-700">
                *
              </span>
            )}
          </span>
        </label>
      </div>
      <div className="pl-7">
        <FieldMessages
          helperId={helperId}
          errorId={errorId}
          helperText={description}
          error={error}
        />
      </div>
    </div>
  )
})
