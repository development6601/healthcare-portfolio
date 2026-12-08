import * as Dialog from '@radix-ui/react-dialog'
import { Search, X } from 'lucide-react'
import { m } from 'motion/react'
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { IconButton } from '@/components/ui/IconButton'
import { spring, useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'
import { filterCommands, type CommandItem } from './commandFilter'
import { useFocusReturn } from './useFocusReturn'

interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  items: CommandItem[]
  placeholder?: string
}

/** Inner part, mounted only while open so the query and highlight reset every time. */
function PaletteBody({
  items,
  placeholder,
  onClose,
}: Required<Pick<CommandPaletteProps, 'items' | 'placeholder'>> & { onClose: () => void }) {
  const { reduce } = useMotionPrefs()
  const listId = useId()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)

  const results = useMemo(() => filterCommands(items, query), [items, query])
  const groups = useMemo(() => [...new Set(results.map((item) => item.group))], [results])
  const activeItem = results[Math.min(active, results.length - 1)]
  const optionId = (item: CommandItem) => `${listId}-${item.id}`

  useEffect(() => {
    if (!activeItem) return
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [activeItem])

  const run = (item: CommandItem) => {
    onClose()
    item.onSelect()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return
    const last = results.length - 1
    const current = Math.min(active, last)
    if (event.key === 'ArrowDown') setActive(current === last ? 0 : current + 1)
    else if (event.key === 'ArrowUp') setActive(current === 0 ? last : current - 1)
    else if (event.key === 'Home') setActive(0)
    else if (event.key === 'End') setActive(last)
    else if (event.key === 'Enter' && activeItem) run(activeItem)
    else return
    event.preventDefault()
  }

  return (
    <>
      <div className="flex shrink-0 items-center gap-3 border-b px-4 pt-safe">
        <Search aria-hidden="true" className="size-4 shrink-0 text-ink-400" strokeWidth={1.5} />
        <input
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={activeItem ? optionId(activeItem) : undefined}
          aria-label="Search patients, pages, and actions"
          autoComplete="off"
          enterKeyHint="go"
          placeholder={placeholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActive(0)
          }}
          onKeyDown={onKeyDown}
          className="min-h-control-lg min-w-0 flex-1 bg-transparent text-body-lg text-ink-900 outline-none placeholder:text-ink-400 focus-visible:shadow-none"
        />
        <kbd className="rounded hidden border bg-ink-50 px-1 text-caption text-ink-500 fine:inline-block">
          Esc
        </kbd>
        <Dialog.Close asChild>
          <IconButton icon={X} label="Close search" size="sm" className="md:hidden" hideTooltip />
        </Dialog.Close>
      </div>

      <div
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label="Results"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2"
      >
        {results.length === 0 && (
          <p role="status" className="px-3 py-8 text-center text-small text-ink-500">
            No results for “{query.trim()}”. Try a name, an ID, or a page title.
          </p>
        )}
        {groups.map((group, groupIndex) => (
          <div key={group} role="group" aria-labelledby={`${listId}-group-${groupIndex}`}>
            <p
              id={`${listId}-group-${groupIndex}`}
              className="px-3 pb-1 pt-2 text-caption font-medium uppercase tracking-wide text-ink-500"
            >
              {group}
            </p>
            {results
              .filter((item) => item.group === group)
              .map((item) => {
                const selected = item === activeItem
                return (
                  <div
                    key={item.id}
                    id={optionId(item)}
                    role="option"
                    aria-selected={selected}
                    onPointerMove={() => setActive(results.indexOf(item))}
                    onClick={() => run(item)}
                    className="relative flex min-h-control-md cursor-pointer items-center gap-3 rounded-md px-3 py-1 text-body text-ink-800 coarse:min-h-touch"
                  >
                    {selected && (
                      <m.span
                        layoutId={`${listId}-highlight`}
                        aria-hidden="true"
                        transition={reduce ? { duration: 0 } : spring.snappy}
                        className="absolute inset-0 rounded-md bg-primary-50"
                      />
                    )}
                    {item.icon && (
                      <item.icon
                        aria-hidden="true"
                        className={cn(
                          'relative size-4 shrink-0',
                          selected ? 'text-primary-700' : 'text-ink-500',
                        )}
                        strokeWidth={1.5}
                      />
                    )}
                    <span className="relative min-w-0 flex-1 truncate">{item.label}</span>
                    {item.hint && (
                      <span className="relative shrink-0 truncate text-small text-ink-500">
                        {item.hint}
                      </span>
                    )}
                  </div>
                )
              })}
          </div>
        ))}
      </div>

      <p
        aria-hidden="true"
        className="hidden shrink-0 gap-4 border-t px-4 py-2 text-caption text-ink-500 fine:flex"
      >
        <span>↑ ↓ to navigate</span>
        <span>↵ to select</span>
        <span>Esc to close</span>
      </p>
      <p aria-live="polite" className="sr-only">
        {results.length} {results.length === 1 ? 'result' : 'results'}
      </p>
    </>
  )
}

/**
 * Global search and jump menu (Ctrl/⌘ K, see `useCommandShortcut`). Full screen on phones. Arrow keys move a
 * highlight that slides between rows, Enter runs the item, and Esc closes.
 */
export function CommandPalette({
  open,
  onOpenChange,
  items,
  placeholder = 'Search patients, pages, and actions…',
}: CommandPaletteProps) {
  const focus = useFocusReturn()

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-overlay animate-fade-in bg-ink-900/45 data-[state=closed]:animate-fade-out" />
        <div className="pointer-events-none fixed inset-0 z-overlay flex items-start justify-center md:p-4 md:pt-[12vh]">
          <Dialog.Content
            aria-describedby={undefined}
            onOpenAutoFocus={focus.onOpenAutoFocus}
            onCloseAutoFocus={focus.onCloseAutoFocus}
            className="pointer-events-auto flex h-dvh w-full max-w-palette flex-col overflow-hidden border bg-ink-0 shadow-lg outline-none data-[state=closed]:animate-modal-out data-[state=open]:animate-modal-in md:h-auto md:max-h-[min(480px,70dvh)] md:rounded-lg"
          >
            <Dialog.Title className="sr-only">Command palette</Dialog.Title>
            <PaletteBody
              items={items}
              placeholder={placeholder}
              onClose={() => onOpenChange(false)}
            />
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
