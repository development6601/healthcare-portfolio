import { Search, X } from 'lucide-react'
import { forwardRef, useEffect, useRef, useState } from 'react'
import { useMergedRef } from '@/hooks/useMergedRef'
import { cn } from '@/utils/cn'
import { bareInputClass, shellClass } from './controlStyles'

interface SearchInputProps {
  /** Accessible name; hidden visually because the magnifier icon and placeholder carry the meaning. */
  label?: string
  placeholder?: string
  defaultValue?: string
  /** Called 300ms after typing stops, and immediately on Enter or clear. */
  onSearch: (query: string) => void
  /** Focuses this field when the key is pressed outside a text field. Use on one field per page. */
  shortcut?: '/'
  debounceMs?: number
  disabled?: boolean
  className?: string
}

/** Search field with a 300ms debounce, a clear button, and an optional `/` shortcut. */
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  {
    label = 'Search',
    placeholder = 'Search',
    defaultValue = '',
    onSearch,
    shortcut,
    debounceMs = 300,
    disabled,
    className,
  },
  ref,
) {
  const [text, setText] = useState(defaultValue)
  const inputRef = useRef<HTMLInputElement>(null)
  const mergedRef = useMergedRef(ref, inputRef)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  useEffect(() => {
    if (!shortcut) return
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target
      const typing =
        target instanceof HTMLElement &&
        (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
      if (event.key === shortcut && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault()
        inputRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [shortcut])

  const schedule = (next: string) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => onSearch(next), debounceMs)
  }

  const flush = (next: string) => {
    clearTimeout(timer.current)
    onSearch(next)
  }

  return (
    <div
      role="search"
      className={cn(shellClass, 'max-w-full', className)}
      data-disabled={disabled || undefined}
    >
      <Search aria-hidden="true" className="size-4 shrink-0 text-ink-500" />
      <input
        ref={mergedRef}
        type="search"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        aria-label={label}
        aria-keyshortcuts={shortcut}
        placeholder={placeholder}
        disabled={disabled}
        value={text}
        onChange={(event) => {
          setText(event.target.value)
          schedule(event.target.value)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') flush(text)
          if (event.key === 'Escape' && text) {
            setText('')
            flush('')
          }
        }}
        className={cn(bareInputClass, '[&::-webkit-search-cancel-button]:hidden')}
      />
      {text && !disabled && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setText('')
            flush('')
            inputRef.current?.focus()
          }}
          className="inline-flex size-6 shrink-0 items-center justify-center rounded-full text-ink-500 hover:bg-ink-100"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      )}
      {shortcut && !text && (
        <kbd className="hidden rounded-sm border bg-ink-50 px-1 text-caption text-ink-500 fine:inline-block">
          {shortcut}
        </kbd>
      )}
    </div>
  )
})
