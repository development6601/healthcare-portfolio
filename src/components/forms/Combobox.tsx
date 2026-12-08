import * as Popover from '@radix-ui/react-popover'
import { ChevronDown, Loader2, Plus } from 'lucide-react'
import { useId, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { bareInputClass, shellClass } from './controlStyles'
import { Field, type FieldProps } from './Field'
import { OptionList } from './OptionList'
import { optionDomId, useAsyncOptions, useListNavigation, type Option } from './options'

export interface ComboboxProps extends FieldProps {
  value: Option | null
  onChange: (option: Option | null) => void
  /** Static options, filtered as you type. */
  options?: Option[]
  /** Async search. Must be a stable reference. Shows the top 8 results. */
  loadOptions?: (query: string) => Promise<Option[]>
  placeholder?: string
  disabled?: boolean
  maxResults?: number
  /** Custom row, for example avatar + name + age/sex + MRN for patients. */
  renderOption?: (option: Option, query: string) => ReactNode
  /** Last row, for example "+ Register new patient". Receives the typed text. */
  footerAction?: { label: (query: string) => string; onSelect: (query: string) => void }
  emptyMessage?: string
  inputMode?: 'text' | 'search'
}

const FOOTER_VALUE = '__footer__'

/**
 * Searchable single choice with WAI-ARIA combobox behavior: focus stays in the input, arrows move
 * the highlighted result, Enter selects, Esc closes. Results are announced in a live region.
 */
export function Combobox({
  label,
  helperText,
  error,
  required,
  hideLabel,
  submitCount,
  className,
  value,
  onChange,
  options,
  loadOptions,
  placeholder = 'Search…',
  disabled,
  maxResults = 8,
  renderOption,
  footerAction,
  emptyMessage = 'No results',
  inputMode = 'search',
}: ComboboxProps) {
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState<string | null>(null)
  const query = typed ?? ''
  const text = typed ?? value?.label ?? ''

  const found = useAsyncOptions({ query, options, loadOptions, enabled: open, limit: maxResults })
  const rows: Option[] = footerAction
    ? [...found.options, { value: FOOTER_VALUE, label: footerAction.label(query) }]
    : found.options
  const nav = useListNavigation(rows)

  const choose = (option: Option) => {
    if (option.value === FOOTER_VALUE) {
      footerAction?.onSelect(query)
    } else {
      onChange(option)
    }
    setTyped(null)
    setOpen(false)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' && !open) {
      setOpen(true)
      event.preventDefault()
      return
    }
    if (event.key === 'Escape' && open) {
      setOpen(false)
      setTyped(null)
      event.stopPropagation()
      return
    }
    if (open) nav.handleKey(event, choose)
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
        <Popover.Root open={open} onOpenChange={setOpen}>
          <Popover.Anchor asChild>
            <div
              className={shellClass}
              data-disabled={disabled || undefined}
              aria-invalid={control['aria-invalid']}
            >
              <input
                type="text"
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={open}
                aria-controls={open ? listId : undefined}
                aria-activedescendant={
                  open && nav.activeIndex >= 0 ? optionDomId(listId, nav.activeIndex) : undefined
                }
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="search"
                inputMode={inputMode}
                disabled={disabled}
                placeholder={placeholder}
                value={text}
                onFocus={() => setOpen(true)}
                onBlur={() => {
                  setTyped(null)
                  setOpen(false)
                }}
                onChange={(event) => {
                  setTyped(event.target.value)
                  setOpen(true)
                  nav.setActive(0)
                  if (event.target.value === '' && value) onChange(null)
                }}
                onKeyDown={onKeyDown}
                {...control}
                className={bareInputClass}
              />
              {found.loading && open ? (
                <Loader2 aria-hidden="true" className="size-4 shrink-0 animate-spin text-ink-400" />
              ) : (
                <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-ink-500" />
              )}
            </div>
          </Popover.Anchor>
          <Popover.Portal>
            <Popover.Content
              align="start"
              sideOffset={4}
              collisionPadding={8}
              onOpenAutoFocus={(event) => event.preventDefault()}
              // Keeps focus in the input while a result is pressed, so blur does not close the list first.
              onMouseDown={(event) => event.preventDefault()}
              onInteractOutside={(event) => {
                if (
                  event.target instanceof Node &&
                  document.getElementById(control.id)?.contains(event.target)
                ) {
                  event.preventDefault()
                }
              }}
              className={cn(
                'z-popover w-[var(--radix-popover-trigger-width)] origin-[var(--radix-popper-transform-origin)] rounded-lg border bg-ink-0 shadow-lg outline-none data-[state=closed]:animate-pop-out data-[state=open]:animate-pop-in',
              )}
            >
              {found.failed && (
                <p className="px-3 py-3 text-small text-primary-800">
                  Search failed. Keep typing to try again.
                </p>
              )}
              <OptionList
                id={listId}
                aria-label={label}
                options={rows}
                activeIndex={nav.activeIndex}
                onActiveChange={nav.setActive}
                isSelected={(option) => option.value === value?.value}
                onSelect={choose}
                query={query}
                loading={found.loading}
                emptyMessage={emptyMessage}
                renderOption={(option, highlight) =>
                  option.value === FOOTER_VALUE ? (
                    <span className="flex items-center gap-2 font-medium text-primary-700">
                      <Plus aria-hidden="true" className="size-4" />
                      {option.label}
                    </span>
                  ) : (
                    renderOption?.(option, highlight)
                  )
                }
              />
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      )}
    </Field>
  )
}
