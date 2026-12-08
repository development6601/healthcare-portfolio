import { X } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import { useRef, useState, type KeyboardEvent } from 'react'
import { useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'
import { bareInputClass, shellClass } from './controlStyles'
import { Field, type FieldProps } from './Field'

export interface TagInputProps extends FieldProps {
  value: string[]
  onChange: (value: string[]) => void
  placeholder?: string
  maxTags?: number
  disabled?: boolean
}

/** Free-form tags (allergies, keywords). Enter or comma adds, Backspace on an empty field removes the last. */
export function TagInput({
  label,
  helperText,
  error,
  required,
  hideLabel,
  submitCount,
  className,
  value,
  onChange,
  placeholder = 'Type and press Enter',
  maxTags,
  disabled,
}: TagInputProps) {
  const [text, setText] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const { variants } = useMotionPrefs()
  const full = maxTags !== undefined && value.length >= maxTags

  const add = (raw: string) => {
    const incoming = raw
      .split(/[,\n]/)
      .map((tag) => tag.trim())
      .filter(
        (tag) => tag && !value.some((existing) => existing.toLowerCase() === tag.toLowerCase()),
      )
    if (incoming.length === 0) return
    onChange(maxTags ? [...value, ...incoming].slice(0, maxTags) : [...value, ...incoming])
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if ((event.key === 'Enter' || event.key === ',') && text.trim()) {
      event.preventDefault()
      add(text)
      setText('')
    } else if (event.key === 'Backspace' && !text && value.length > 0) {
      onChange(value.slice(0, -1))
    }
  }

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
          onClick={() => inputRef.current?.focus()}
        >
          <AnimatePresence initial={false}>
            {value.map((tag) => (
              <m.span
                key={tag}
                variants={variants.popIn}
                initial="hidden"
                animate="visible"
                exit="exit"
                layout="position"
                className="inline-flex items-center gap-1 rounded-sm bg-ink-100 py-0.5 pl-2 pr-1 text-small text-ink-800"
              >
                {tag}
                <button
                  type="button"
                  disabled={disabled}
                  aria-label={`Remove ${tag}`}
                  onClick={() => onChange(value.filter((existing) => existing !== tag))}
                  className="inline-flex size-5 items-center justify-center rounded-sm text-ink-500 hover:bg-ink-200"
                >
                  <X aria-hidden="true" className="size-3" />
                </button>
              </m.span>
            ))}
          </AnimatePresence>
          <input
            ref={inputRef}
            type="text"
            enterKeyHint="enter"
            autoComplete="off"
            disabled={disabled || full}
            placeholder={value.length === 0 ? placeholder : full ? '' : undefined}
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={onKeyDown}
            onPaste={(event) => {
              const pasted = event.clipboardData.getData('text')
              if (/[,\n]/.test(pasted)) {
                event.preventDefault()
                add(pasted)
              }
            }}
            onBlur={() => {
              add(text)
              setText('')
            }}
            {...control}
            className={cn(bareInputClass, 'h-8 min-w-[8rem]')}
          />
        </div>
      )}
    </Field>
  )
}
