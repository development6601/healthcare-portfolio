import { Check } from 'lucide-react'
import { useEffect, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { optionDomId, type Option } from './options'

/** Bold-highlights the part of `text` that matches `query`. */
export function HighlightedText({ text, query }: { text: string; query: string }) {
  const trimmed = query.trim()
  if (!trimmed) return <>{text}</>
  const index = text.toLowerCase().indexOf(trimmed.toLowerCase())
  if (index < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded-sm bg-primary-100 px-0 font-semibold text-primary-900">
        {text.slice(index, index + trimmed.length)}
      </mark>
      {text.slice(index + trimmed.length)}
    </>
  )
}

interface OptionListProps {
  id: string
  options: Option[]
  activeIndex: number
  onActiveChange: (index: number) => void
  isSelected: (option: Option) => boolean
  onSelect: (option: Option) => void
  query?: string
  multiple?: boolean
  loading?: boolean
  emptyMessage?: string
  /** Return `undefined` to fall back to the default row. */
  renderOption?: (option: Option, query: string) => ReactNode
  /** Makes the list itself the focus target (Select without a search box). */
  focusable?: boolean
  onKeyDown?: (event: KeyboardEvent<HTMLUListElement>) => void
  'aria-label': string
  className?: string
}

/** A listbox of options with a highlighted active row, check marks, and a live "n results found" message. */
export function OptionList({
  id,
  options,
  activeIndex,
  onActiveChange,
  isSelected,
  onSelect,
  query = '',
  multiple,
  loading,
  emptyMessage = 'No results',
  renderOption,
  focusable,
  onKeyDown,
  'aria-label': ariaLabel,
  className,
}: OptionListProps) {
  useEffect(() => {
    if (activeIndex < 0) return
    document.getElementById(optionDomId(id, activeIndex))?.scrollIntoView({ block: 'nearest' })
  }, [id, activeIndex])

  return (
    <>
      <ul
        id={id}
        role="listbox"
        aria-label={ariaLabel}
        aria-multiselectable={multiple || undefined}
        aria-busy={loading || undefined}
        tabIndex={focusable ? 0 : undefined}
        aria-activedescendant={
          focusable && activeIndex >= 0 ? optionDomId(id, activeIndex) : undefined
        }
        onKeyDown={onKeyDown}
        className={cn('max-h-[min(320px,50dvh)] overflow-y-auto p-1 outline-none', className)}
      >
        {options.map((option, index) => {
          const selected = isSelected(option)
          return (
            <li
              key={option.value}
              id={optionDomId(id, index)}
              role="option"
              aria-selected={selected}
              aria-disabled={option.disabled || undefined}
              data-active={index === activeIndex || undefined}
              onMouseMove={() => index !== activeIndex && onActiveChange(index)}
              onClick={() => !option.disabled && onSelect(option)}
              className={cn(
                'flex min-h-control-md cursor-pointer items-center gap-2 rounded-md px-3 py-1 text-body text-ink-800 coarse:min-h-touch',
                'aria-disabled:cursor-not-allowed aria-disabled:opacity-50 data-[active]:bg-ink-50',
              )}
            >
              <span className="min-w-0 flex-1">
                {renderOption?.(option, query) ?? (
                  <>
                    <span className="block truncate">
                      {option.code && (
                        <span className="id-text mr-2 text-ink-500">{option.code}</span>
                      )}
                      <HighlightedText text={option.label} query={query} />
                    </span>
                    {option.description && (
                      <span className="block truncate text-small text-ink-500">
                        {option.description}
                      </span>
                    )}
                  </>
                )}
              </span>
              {selected && (
                <Check aria-hidden="true" className="size-4 shrink-0 text-primary-700" />
              )}
            </li>
          )
        })}
      </ul>
      {!loading && options.length === 0 && (
        <p className="px-3 py-3 text-small text-ink-500">{emptyMessage}</p>
      )}
      <p className="sr-only" aria-live="polite">
        {loading
          ? 'Searching'
          : `${options.length} ${options.length === 1 ? 'result' : 'results'} found`}
      </p>
    </>
  )
}
