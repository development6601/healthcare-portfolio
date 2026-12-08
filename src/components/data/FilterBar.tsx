import { ChevronDown, SlidersHorizontal, X } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { Checkbox } from '@/components/forms/Checkbox'
import { RadioGroup } from '@/components/forms/RadioGroup'
import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { ResponsivePopover } from '@/components/ui/ResponsivePopover'
import { Sheet } from '@/components/ui/Sheet'
import { useBreakpoint } from '@/hooks'
import { useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'
import { countActiveFilters, describeFilter } from './filtering'
import type { FilterDef, FilterValues } from './types'

const ANY = '__any__'

interface FilterBarProps<T> {
  filters: FilterDef<T>[]
  values: FilterValues
  onChange: (values: FilterValues) => void
  /** Rendered first, for example a SearchInput. */
  search?: ReactNode
  /** Rendered last on the same row, for example Columns, density, and Export controls. */
  trailing?: ReactNode
  className?: string
}

function FilterOptions<T>({
  def,
  selected,
  onChange,
}: {
  def: FilterDef<T>
  selected: string[]
  onChange: (selected: string[]) => void
}) {
  if (def.multiple) {
    return (
      <fieldset className="flex flex-col gap-1">
        <legend className="sr-only">{def.label}</legend>
        {def.options.map((option) => (
          <Checkbox
            key={option.value}
            label={option.label}
            checked={selected.includes(option.value)}
            onCheckedChange={(checked) =>
              onChange(
                checked === true
                  ? [...selected, option.value]
                  : selected.filter((value) => value !== option.value),
              )
            }
          />
        ))}
      </fieldset>
    )
  }
  return (
    <RadioGroup
      label={def.label}
      hideLabel
      value={selected[0] ?? ANY}
      onValueChange={(value) => onChange(value === ANY ? [] : [value])}
      options={[
        { value: ANY, label: 'Any' },
        ...def.options.map(({ value, label }) => ({ value, label })),
      ]}
    />
  )
}

function FilterPopoverButton<T>({
  def,
  selected,
  onChange,
}: {
  def: FilterDef<T>
  selected: string[]
  onChange: (selected: string[]) => void
}) {
  const [open, setOpen] = useState(false)
  const applied = selected.length > 0
  const text = applied ? describeFilter(def, selected) : def.label

  return (
    <span
      className={cn(
        'inline-flex h-control-sm max-w-full items-center rounded-md border text-small',
        applied
          ? 'border-primary-200 bg-primary-50 text-primary-700'
          : 'border-ink-200 bg-ink-0 text-ink-800',
      )}
    >
      <ResponsivePopover
        open={open}
        onOpenChange={setOpen}
        title={def.label}
        sheetOnPhone={false}
        contentClassName="min-w-[14rem] max-w-[20rem] p-3"
        trigger={
          <button
            type="button"
            className="inline-flex h-full min-w-0 items-center gap-1 rounded-md px-3 hover:bg-ink-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
          >
            <span className="truncate">{text}</span>
            <ChevronDown aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.5} />
          </button>
        }
      >
        <FilterOptions def={def} selected={selected} onChange={onChange} />
      </ResponsivePopover>
      {applied && (
        <button
          type="button"
          aria-label={`Remove filter ${def.label}`}
          onClick={() => onChange([])}
          className="mr-1 inline-flex size-6 shrink-0 items-center justify-center rounded-full hover:bg-primary-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
        >
          <X aria-hidden="true" className="size-4" strokeWidth={1.5} />
        </button>
      )}
    </span>
  )
}

function FilterSections<T>({
  defs,
  values,
  onChange,
}: {
  defs: FilterDef<T>[]
  values: FilterValues
  onChange: (id: string, selected: string[]) => void
}) {
  return (
    <div className="flex flex-col gap-4">
      {defs.map((def) => (
        <section key={def.id} aria-label={def.label}>
          <h3 className="mb-1 text-small font-semibold text-ink-900">{def.label}</h3>
          <FilterOptions
            def={def}
            selected={values[def.id] ?? []}
            onChange={(selected) => onChange(def.id, selected)}
          />
        </section>
      ))}
    </div>
  )
}

function FiltersSheetButton<T>({
  defs,
  values,
  onChange,
}: {
  defs: FilterDef<T>[]
  values: FilterValues
  onChange: (values: FilterValues) => void
}) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<FilterValues>(values)
  const count = countActiveFilters(values)

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        leadingIcon={SlidersHorizontal}
        aria-haspopup="dialog"
        onClick={() => {
          setDraft(values)
          setOpen(true)
        }}
      >
        Filters{count > 0 ? ` (${count})` : ''}
      </Button>
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="Filters"
        footer={
          <div className="flex gap-2">
            <Button className="flex-1" onClick={() => setDraft({})}>
              Reset
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              onClick={() => {
                onChange(draft)
                setOpen(false)
              }}
            >
              Apply
            </Button>
          </div>
        }
      >
        <FilterSections
          defs={defs}
          values={draft}
          onChange={(id, selected) => setDraft((current) => ({ ...current, [id]: selected }))}
        />
      </Sheet>
    </>
  )
}

function inlineFilterCount(device: {
  isPhone: boolean
  isTablet: boolean
  isAtLeast: (bp: 'xl') => boolean
}) {
  if (device.isPhone) return 0
  if (device.isTablet) return 2
  return device.isAtLeast('xl') ? 4 : 3
}

/**
 * Filters above a list. Desktop shows them inline (overflow goes into "More filters"), tablets show two
 * inline plus "More filters", and phones show one "Filters (n)" button that opens a bottom sheet with
 * Apply and Reset. Applied filters become removable chips.
 */
export function FilterBar<T>({
  filters,
  values,
  onChange,
  search,
  trailing,
  className,
}: FilterBarProps<T>) {
  const device = useBreakpoint()
  const { variants } = useMotionPrefs()
  const [moreOpen, setMoreOpen] = useState(false)

  const inlineCount = inlineFilterCount(device)
  const inline = filters.slice(0, inlineCount)
  const overflow = filters.slice(inlineCount)
  const active = filters.filter((def) => (values[def.id]?.length ?? 0) > 0)
  const chipFilters = active.filter((def) => !inline.includes(def))
  const overflowActive = overflow.filter((def) => (values[def.id]?.length ?? 0) > 0).length
  const setOne = (id: string, selected: string[]) => onChange({ ...values, [id]: selected })

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex flex-wrap items-center gap-2">
        {search}
        {device.isPhone && filters.length > 0 && (
          <FiltersSheetButton defs={filters} values={values} onChange={onChange} />
        )}
        {inline.map((def) => (
          <FilterPopoverButton
            key={def.id}
            def={def}
            selected={values[def.id] ?? []}
            onChange={(s) => setOne(def.id, s)}
          />
        ))}
        {!device.isPhone && overflow.length > 0 && (
          <ResponsivePopover
            open={moreOpen}
            onOpenChange={setMoreOpen}
            title="More filters"
            sheetOnPhone={false}
            contentClassName="max-h-[70dvh] w-[20rem] overflow-y-auto p-4"
            trigger={
              <Button variant="secondary" size="sm" leadingIcon={SlidersHorizontal}>
                More filters{overflowActive > 0 ? ` (${overflowActive})` : ''}
              </Button>
            }
          >
            <FilterSections defs={overflow} values={values} onChange={setOne} />
          </ResponsivePopover>
        )}
        {active.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => onChange({})}>
            Reset
          </Button>
        )}
        {trailing && <div className="ml-auto flex items-center gap-2">{trailing}</div>}
      </div>
      {chipFilters.length > 0 && (
        <ul aria-label="Applied filters" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          <AnimatePresence initial={false}>
            {chipFilters.map((def) => (
              <m.li
                key={def.id}
                variants={variants.popIn}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="shrink-0"
              >
                <Chip
                  selected
                  onRemove={() => setOne(def.id, [])}
                  removeLabel={`Remove filter ${def.label}`}
                >
                  {describeFilter(def, values[def.id] ?? [])}
                </Chip>
              </m.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  )
}
