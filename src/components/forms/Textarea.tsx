import { forwardRef, useLayoutEffect, useRef, type TextareaHTMLAttributes } from 'react'
import { useMergedRef } from '@/hooks/useMergedRef'
import { cn } from '@/utils/cn'
import { controlClass } from './controlStyles'
import { Field, type FieldProps } from './Field'

const MAX_ROWS = 12

export interface TextareaProps
  extends FieldProps, Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  /** Minimum visible rows before it starts growing. */
  minRows?: number
}

/** Multi-line notes field that grows with its content up to 12 rows, then scrolls. */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    label,
    helperText,
    error,
    required,
    hideLabel,
    submitCount,
    className,
    minRows = 3,
    onInput,
    ...rest
  },
  ref,
) {
  const innerRef = useRef<HTMLTextAreaElement>(null)
  const mergedRef = useMergedRef(ref, innerRef)

  const resize = () => {
    const node = innerRef.current
    if (!node) return
    const style = getComputedStyle(node)
    const lineHeight = Number.parseFloat(style.lineHeight) || 20
    const chrome = Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom) + 2
    node.style.height = 'auto'
    node.style.height = `${Math.min(node.scrollHeight + 2, lineHeight * MAX_ROWS + chrome)}px`
  }

  useLayoutEffect(resize, [rest.value])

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
        <textarea
          ref={mergedRef}
          rows={minRows}
          {...rest}
          {...control}
          onInput={(event) => {
            resize()
            onInput?.(event)
          }}
          className={cn(controlClass, 'max-md:h-auto h-auto resize-none py-2')}
        />
      )}
    </Field>
  )
})
