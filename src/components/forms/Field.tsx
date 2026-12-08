import { AlertCircle } from 'lucide-react'
import { AnimatePresence, m, useAnimationControls } from 'motion/react'
import { useEffect, useRef, type ReactNode } from 'react'
import { useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'
import { useFieldWiring } from './useFieldWiring'

export interface FieldProps {
  /** Every input has a visible label; use `hideLabel` only where context already names it. */
  label: string
  helperText?: string
  error?: string
  required?: boolean
  hideLabel?: boolean
  /** Pass `formState.submitCount`: a field with an error shakes once per submit attempt, never while typing. */
  submitCount?: number
  className?: string
}

/** What a control needs to be wired to its label, helper text, and error message. */
export interface FieldControlProps {
  id: string
  required?: boolean
  'aria-invalid'?: true
  'aria-describedby'?: string
}

/** Helper text plus an error that slides down 4px and fades in. The live region stays mounted. */
export function FieldMessages({
  helperId,
  errorId,
  helperText,
  error,
}: {
  helperId: string
  errorId: string
  helperText?: string
  error?: string
}) {
  const { reduce } = useMotionPrefs()
  return (
    <>
      {helperText && (
        <p id={helperId} className="text-small text-ink-500">
          {helperText}
        </p>
      )}
      <div aria-live="polite">
        <AnimatePresence initial={false}>
          {error && (
            <m.p
              id={errorId}
              key="error"
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-start gap-1 text-small text-primary-800"
            >
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
                strokeWidth={1.5}
              />
              {error}
            </m.p>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}

/** Shakes its children once when `submitCount` increases while an error is present. */
function SubmitShake({
  submitCount = 0,
  hasError,
  children,
}: {
  submitCount?: number
  hasError: boolean
  children: ReactNode
}) {
  const { variants } = useMotionPrefs()
  const controls = useAnimationControls()
  const hasErrorRef = useRef(hasError)

  useEffect(() => {
    hasErrorRef.current = hasError
  })

  useEffect(() => {
    if (submitCount > 0 && hasErrorRef.current) void controls.start('shake')
  }, [submitCount, controls])

  return (
    <m.div variants={variants.shake} initial="idle" animate={controls} className="rounded-md">
      {children}
    </m.div>
  )
}

/**
 * Label above, control, helper text, and error with an icon. The control receives the ids it needs
 * through the render prop so `aria-describedby` and `aria-invalid` are always correct.
 */
export function Field({
  label,
  helperText,
  error,
  required,
  hideLabel,
  submitCount,
  className,
  children,
}: FieldProps & { children: (control: FieldControlProps) => ReactNode }) {
  const { id, helperId, errorId, describedBy } = useFieldWiring(helperText, error)

  return (
    <div className={cn('flex min-w-0 flex-col gap-1', className)}>
      <label
        htmlFor={id}
        className={cn(
          'text-caption normal-case tracking-normal text-ink-600',
          hideLabel && 'sr-only',
        )}
      >
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-primary-700">
            *
          </span>
        )}
      </label>
      <SubmitShake submitCount={submitCount} hasError={Boolean(error)}>
        {children({
          id,
          required,
          'aria-invalid': error ? true : undefined,
          'aria-describedby': describedBy,
        })}
      </SubmitShake>
      <FieldMessages helperId={helperId} errorId={errorId} helperText={helperText} error={error} />
    </div>
  )
}

/** Grouped controls (radio groups, checkbox lists, OTP) under one legend. */
export function FieldGroup({
  label,
  helperText,
  error,
  required,
  hideLabel,
  submitCount,
  className,
  children,
}: FieldProps & { children: (control: Omit<FieldControlProps, 'id'>) => ReactNode }) {
  const { helperId, errorId, describedBy } = useFieldWiring(helperText, error)

  return (
    <fieldset
      className={cn('flex min-w-0 flex-col gap-1 border-0 p-0', className)}
      aria-describedby={describedBy}
    >
      <legend
        className={cn(
          'mb-1 p-0 text-caption normal-case tracking-normal text-ink-600',
          hideLabel && 'sr-only',
        )}
      >
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-primary-700">
            *
          </span>
        )}
      </legend>
      <SubmitShake submitCount={submitCount} hasError={Boolean(error)}>
        {children({
          required,
          'aria-invalid': error ? true : undefined,
          'aria-describedby': describedBy,
        })}
      </SubmitShake>
      <FieldMessages helperId={helperId} errorId={errorId} helperText={helperText} error={error} />
    </fieldset>
  )
}
