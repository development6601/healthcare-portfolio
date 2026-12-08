import { m, useAnimationControls } from 'motion/react'
import { useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from 'react'
import { spring, useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'
import { FieldGroup, type FieldProps } from './Field'

export interface OTPInputProps extends FieldProps {
  /** The digits entered so far (a string of 0..length digits). */
  value: string
  onChange: (value: string) => void
  /** Called once when every box is filled. */
  onComplete?: (value: string) => void
  length?: number
  /** `error` shakes the group once; `success` turns the boxes green in a 30ms stagger. */
  status?: 'idle' | 'error' | 'success'
  disabled?: boolean
}

/**
 * One-time code entry (MFA) in separate boxes: auto-advance, Backspace walks back, arrow keys move,
 * and pasting a full code fills every box. The first box carries `autocomplete="one-time-code"`.
 */
export function OTPInput({
  label,
  helperText,
  error,
  required,
  hideLabel,
  submitCount,
  className,
  value,
  onChange,
  onComplete,
  length = 6,
  status = 'idle',
  disabled,
}: OTPInputProps) {
  const { variants, reduce } = useMotionPrefs()
  const controls = useAnimationControls()
  const refs = useRef<Array<HTMLInputElement | null>>([])
  const digits = Array.from({ length }, (_, index) => value[index] ?? '')

  useEffect(() => {
    if (status === 'error') void controls.start('shake')
  }, [status, controls])

  const focusBox = (index: number) =>
    refs.current[Math.max(0, Math.min(length - 1, index))]?.focus()

  const commit = (next: string) => {
    onChange(next)
    if (next.length === length) onComplete?.(next)
  }

  const onInput = (index: number, raw: string) => {
    const typed = raw.replace(/\D/g, '')
    if (!typed) return
    if (typed.length > 1) {
      const filled = (value.slice(0, index) + typed).slice(0, length)
      commit(filled)
      focusBox(filled.length >= length ? length - 1 : filled.length)
      return
    }
    const next = (value.slice(0, index) + typed + value.slice(index + 1)).slice(0, length)
    commit(next)
    focusBox(index + 1)
  }

  const onKeyDown = (index: number, event: KeyboardEvent) => {
    if (event.key === 'Backspace') {
      event.preventDefault()
      if (digits[index]) {
        onChange(value.slice(0, index) + value.slice(index + 1))
      } else if (index > 0) {
        onChange(value.slice(0, index - 1) + value.slice(index))
        focusBox(index - 1)
      }
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      focusBox(index - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      focusBox(index + 1)
    }
  }

  const onPaste = (event: ClipboardEvent) => {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    if (!pasted) return
    event.preventDefault()
    commit(pasted)
    focusBox(pasted.length >= length ? length - 1 : pasted.length)
  }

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
        <m.div
          role="group"
          aria-label={label}
          variants={variants.shake}
          initial="idle"
          animate={controls}
          className="flex w-fit gap-2 rounded-md"
        >
          {digits.map((digit, index) => (
            <div key={index} className="relative">
              <input
                ref={(node) => {
                  refs.current[index] = node
                }}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete={index === 0 ? 'one-time-code' : 'off'}
                enterKeyHint={index === length - 1 ? 'done' : 'next'}
                aria-label={`Digit ${index + 1} of ${length}`}
                aria-invalid={control['aria-invalid'] ?? (status === 'error' ? true : undefined)}
                disabled={disabled}
                maxLength={index === 0 ? length : 1}
                value={digit}
                onChange={(event) => onInput(index, event.target.value)}
                onKeyDown={(event) => onKeyDown(index, event)}
                onPaste={onPaste}
                onFocus={(event) => event.target.select()}
                style={status === 'success' ? { transitionDelay: `${index * 30}ms` } : undefined}
                className={cn(
                  'num max-sm:size-10 size-12 rounded-md border bg-ink-0 text-center text-h2 text-ink-900 transition-colors focus-visible:border-primary-700 disabled:cursor-not-allowed disabled:bg-ink-50',
                  status === 'success'
                    ? 'border-success bg-success-bg text-success'
                    : 'border-ink-200 aria-[invalid=true]:border-primary-700',
                )}
              />
              {digit && !reduce && (
                <m.span
                  key={digit}
                  aria-hidden="true"
                  initial={{ scale: 1.18, opacity: 0.8 }}
                  animate={{ scale: 1, opacity: 0 }}
                  transition={spring.snappy}
                  className="pointer-events-none absolute inset-0 rounded-md border-2 border-primary-300"
                />
              )}
            </div>
          ))}
        </m.div>
      )}
    </FieldGroup>
  )
}
