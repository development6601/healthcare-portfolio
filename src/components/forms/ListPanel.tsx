import { Search } from 'lucide-react'
import { useId, useMemo, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { OptionList } from './OptionList'
import { filterOptions, optionDomId, useListNavigation, type Option } from './options'

interface ListPanelProps {
  options: Option[]
  isSelected: (option: Option) => boolean
  onSelect: (option: Option) => void
  /** Accessible name of the list. */
  label: string
  /** Shows a search box (Select uses it above 8 options). */
  searchable?: boolean
  multiple?: boolean
  /** Rendered above the options, for example "Select all". */
  header?: ReactNode
  emptyMessage?: string
  className?: string
}

/**
 * The content of Select, MultiSelect, and TimePicker popovers: optional search box plus a listbox with
 * active-descendant keyboard navigation. It mounts when the popover opens, so search text and the
 * highlighted row reset every time.
 */
export function ListPanel({
  options,
  isSelected,
  onSelect,
  label,
  searchable = false,
  multiple,
  header,
  emptyMessage,
  className,
}: ListPanelProps) {
  const listId = useId()
  const [query, setQuery] = useState('')
  const filtered = useMemo(() => filterOptions(options, query), [options, query])
  const nav = useListNavigation(filtered, Math.max(0, options.findIndex(isSelected)))

  const onKeyDown = (event: KeyboardEvent) => {
    nav.handleKey(event, onSelect)
  }

  return (
    <div className={cn('flex min-h-0 flex-col', className)}>
      {searchable && (
        <div className="relative border-b p-2">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-5 top-1/2 size-4 -translate-y-1/2 text-ink-400"
          />
          <input
            type="search"
            role="combobox"
            aria-label={`Search ${label}`}
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={
              nav.activeIndex >= 0 ? optionDomId(listId, nav.activeIndex) : undefined
            }
            autoComplete="off"
            enterKeyHint="search"
            placeholder="Search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onKeyDown}
            className="h-control-md w-full rounded-md border border-ink-200 bg-ink-0 pl-8 pr-3 text-body focus-visible:border-primary-700"
          />
        </div>
      )}
      {header}
      <OptionList
        id={listId}
        aria-label={label}
        options={filtered}
        activeIndex={nav.activeIndex}
        onActiveChange={nav.setActive}
        isSelected={isSelected}
        onSelect={onSelect}
        query={query}
        multiple={multiple}
        emptyMessage={emptyMessage}
        focusable={!searchable}
        onKeyDown={searchable ? undefined : onKeyDown}
      />
    </div>
  )
}
