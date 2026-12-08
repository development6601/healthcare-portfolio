import type { Row } from '@tanstack/react-table'
import { ChevronDown } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import {
  useId,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { Checkbox } from '@/components/forms/Checkbox'
import { ActionMenu } from '@/components/ui/ActionMenu'
import { Skeleton } from '@/components/ui/Skeleton'
import { spring, useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'
import { cardLayout } from './cardLayout'
import { renderCell } from './renderCell'
import type { DataTableColumn, RowAction } from './types'

const SKELETON_CARDS = 5
const LONG_PRESS_MS = 450
const LONG_PRESS_SLOP = 8
const QUICK_ACTION_WIDTH = 72
const INTERACTIVE = 'button, a, input, [role="checkbox"], [role="menuitem"]'
const NEXT_KEYS = new Set(['j', 'ArrowDown'])
const PREVIOUS_KEYS = new Set(['k', 'ArrowUp'])
const CARD_FOCUS = '[data-card-focus]'

interface SwipeRevealProps<T> {
  actions: RowAction<T>[]
  rowValue: T
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
}

/** Card body that can be dragged left to reveal up to two quick actions. The "⋯" menu has them too. */
function SwipeReveal<T>({ actions, rowValue, open, onOpenChange, children }: SwipeRevealProps<T>) {
  const { reduce } = useMotionPrefs()
  const width = actions.length * QUICK_ACTION_WIDTH

  if (actions.length === 0) return <>{children}</>

  return (
    <div className="relative overflow-hidden rounded-lg">
      <div aria-hidden={!open} className="absolute inset-y-0 right-0 flex" style={{ width }}>
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            tabIndex={open ? 0 : -1}
            onClick={() => {
              onOpenChange(false)
              action.onSelect(rowValue)
            }}
            className={cn(
              'flex min-h-touch flex-1 flex-col items-center justify-center gap-1 text-caption font-medium text-ink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ink-0',
              action.destructive ? 'bg-primary-900' : 'bg-ink-800',
            )}
          >
            {action.icon && <action.icon aria-hidden="true" className="size-4" strokeWidth={1.5} />}
            {action.label}
          </button>
        ))}
      </div>
      <m.div
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: -width, right: 0 }}
        dragElastic={0.05}
        animate={{ x: open ? -width : 0 }}
        transition={reduce ? { duration: 0 } : spring.snappy}
        onDragEnd={(_, info) =>
          onOpenChange(info.offset.x < -width / 3 || (open && info.offset.x < width / 3))
        }
        className="relative touch-pan-y bg-ink-0"
      >
        {children}
      </m.div>
    </div>
  )
}

function CardDetails({
  id,
  name,
  expanded,
  onToggle,
  children,
}: {
  id: string
  name: string
  expanded: boolean
  onToggle: (expanded: boolean) => void
  children: ReactNode
}) {
  const { variants } = useMotionPrefs()
  return (
    <div className="mt-2 border-t pt-1">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={expanded ? id : undefined}
        aria-label={`${expanded ? 'Hide' : 'Show'} details for ${name}`}
        onClick={() => onToggle(!expanded)}
        className="inline-flex min-h-touch items-center gap-1 text-small font-medium text-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
      >
        <ChevronDown
          aria-hidden="true"
          className={cn(
            'size-4 transition-transform duration-base ease-standard',
            expanded && 'rotate-180',
          )}
          strokeWidth={1.5}
        />
        {expanded ? 'Hide details' : 'Show details'}
      </button>
      <AnimatePresence initial={false}>
        {expanded && (
          <m.div
            id={id}
            key="details"
            variants={variants.fadeUp}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(event) => event.stopPropagation()}
            className="pb-1 text-small text-ink-800"
          >
            {children}
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}

interface CardListProps<T> {
  label: string
  columns: DataTableColumn<T>[]
  rows: Row<T>[]
  loading: boolean
  selectable: boolean
  /** True while the "Select" toggle is on or any card is selected: taps toggle selection. */
  selecting: boolean
  onStartSelecting: () => void
  onToggleRow: (rowId: string, selected: boolean) => void
  openCardId: string | null
  onOpenCardChange: (rowId: string | null) => void
  onRowClick?: (row: T) => void
  rowActions?: (row: T) => RowAction<T>[]
  rowLabel: (row: T, index: number) => string
  renderExpanded?: (row: T) => ReactNode
  expandedIds: ReadonlySet<string>
  onToggleExpanded: (rowId: string, expanded: boolean) => void
  flashIds: ReadonlySet<string>
  presenceKey: string
  staggerDone: boolean
}

/**
 * Phone version of the table: one card per row with a title, a status badge top-right, 2 to 4 label and
 * value pairs, and a "⋯" menu. Swipe left for quick actions; long-press (or the Select toggle) to select.
 */
export function CardList<T>({
  label,
  columns,
  rows,
  loading,
  selectable,
  selecting,
  onStartSelecting,
  onToggleRow,
  openCardId,
  onOpenCardChange,
  onRowClick,
  rowActions,
  rowLabel,
  renderExpanded,
  expandedIds,
  onToggleExpanded,
  flashIds,
  presenceKey,
  staggerDone,
}: CardListProps<T>) {
  const { variants } = useMotionPrefs()
  const idPrefix = useId()
  const layout = cardLayout(columns)
  const press = useRef<{ timer: number; x: number; y: number; fired: boolean } | null>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const expandable = Boolean(renderExpanded)

  const cancelPress = () => {
    if (press.current) window.clearTimeout(press.current.timer)
  }

  const startPress = (event: PointerEvent, rowId: string) => {
    if (!selectable || event.pointerType === 'mouse') return
    cancelPress()
    const timer = window.setTimeout(() => {
      if (!press.current) return
      press.current.fired = true
      navigator.vibrate?.(10)
      onStartSelecting()
      onToggleRow(rowId, true)
    }, LONG_PRESS_MS)
    press.current = { timer, x: event.clientX, y: event.clientY, fired: false }
  }

  const movePress = (event: PointerEvent) => {
    const current = press.current
    if (!current) return
    if (Math.hypot(event.clientX - current.x, event.clientY - current.y) > LONG_PRESS_SLOP) {
      window.clearTimeout(current.timer)
    }
  }

  if (!layout) return null

  const focusCard = (index: number) => {
    const targets = listRef.current?.querySelectorAll<HTMLElement>(CARD_FOCUS)
    if (!targets?.length) return
    targets[Math.max(0, Math.min(index, targets.length - 1))]?.focus()
  }

  const onCardKeyDown = (
    event: KeyboardEvent<HTMLDivElement>,
    row: Row<T>,
    index: number,
  ) => {
    if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey)
      return
    const expanded = expandedIds.has(row.id)
    if (NEXT_KEYS.has(event.key)) focusCard(index + 1)
    else if (PREVIOUS_KEYS.has(event.key)) focusCard(index - 1)
    else if (event.key === 'Home') focusCard(0)
    else if (event.key === 'End') focusCard(rows.length - 1)
    else if (event.key === 'x' && selectable) {
      onStartSelecting()
      onToggleRow(row.id, !row.getIsSelected())
    } else if (event.key === 'ArrowRight' && expandable && !expanded)
      onToggleExpanded(row.id, true)
    else if (event.key === 'ArrowLeft' && expandable && expanded) onToggleExpanded(row.id, false)
    else if ((event.key === 'Enter' || event.key === ' ') && onRowClick) onRowClick(row.original)
    else return
    event.preventDefault()
  }

  return (
    <ul
      ref={listRef}
      aria-label={label}
      aria-busy={loading || undefined}
      className="flex flex-col gap-3"
    >
      {loading &&
        Array.from({ length: SKELETON_CARDS }, (_, index) => (
          <li key={index} className="rounded-lg border bg-ink-0 p-4">
            <Skeleton className="h-5 w-2/3" />
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Skeleton className="h-8" />
              <Skeleton className="h-8" />
            </div>
          </li>
        ))}
      <AnimatePresence key={presenceKey} initial>
        {!loading &&
          rows.map((row, index) => {
            const selected = row.getIsSelected()
            const actions = rowActions?.(row.original) ?? []
            const quick = actions.filter((action) => action.quick).slice(0, 2)
            const name = rowLabel(row.original, index)
            const activate = () => {
              if (press.current?.fired) {
                press.current.fired = false
                return
              }
              if (selecting) onToggleRow(row.id, !selected)
              else onRowClick?.(row.original)
            }
            return (
              <m.li
                key={row.id}
                variants={variants.listStagger}
                custom={staggerDone ? 0 : index}
                initial="hidden"
                animate="visible"
                exit="exit"
                className={cn(
                  'overflow-hidden rounded-lg border bg-ink-0',
                  selected && 'border-primary-700 bg-primary-50',
                  flashIds.has(row.id) && 'row-flash',
                )}
              >
                <SwipeReveal
                  actions={quick}
                  rowValue={row.original}
                  open={openCardId === row.id}
                  onOpenChange={(open) => onOpenCardChange(open ? row.id : null)}
                >
                  <div
                    data-card-focus
                    tabIndex={0}
                    onKeyDown={(event) => onCardKeyDown(event, row, index)}
                    onPointerDown={(event) => startPress(event, row.id)}
                    onPointerMove={movePress}
                    onPointerUp={cancelPress}
                    onPointerCancel={cancelPress}
                    onClick={(event) => {
                      if (event.target instanceof Element && event.target.closest(INTERACTIVE))
                        return
                      activate()
                    }}
                    className={cn(
                      'p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-600',
                      selected && 'bg-primary-50',
                    )}
                  >
                    <div className="flex items-start gap-3">
                      {selecting && (
                        <Checkbox
                          label={`Select ${name}`}
                          hideLabel
                          checked={selected}
                          onCheckedChange={(checked) => onToggleRow(row.id, checked === true)}
                          className="pt-0.5"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={activate}
                          className="block min-h-touch max-w-full truncate text-left text-body font-semibold text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
                        >
                          {renderCell(layout.title, row.original)}
                        </button>
                      </div>
                      {layout.badge && (
                        <div className="shrink-0">{renderCell(layout.badge, row.original)}</div>
                      )}
                      {actions.length > 0 && (
                        <ActionMenu
                          label={`Actions for ${name}`}
                          actions={actions.map((action) => ({
                            id: action.id,
                            label: action.label,
                            icon: action.icon,
                            destructive: action.destructive,
                            onSelect: () => action.onSelect(row.original),
                          }))}
                        />
                      )}
                    </div>
                    <dl className="mt-1 grid grid-cols-2 gap-x-4 gap-y-2">
                      {layout.fields.map((field) => (
                        <div key={field.id} className="min-w-0">
                          <dt className="text-caption uppercase text-ink-500">{field.header}</dt>
                          <dd className="truncate text-small text-ink-800">
                            {renderCell(field, row.original)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    {renderExpanded && (
                      <CardDetails
                        id={`${idPrefix}-${row.id}-details`}
                        name={name}
                        expanded={expandedIds.has(row.id)}
                        onToggle={(expanded) => onToggleExpanded(row.id, expanded)}
                      >
                        {renderExpanded(row.original)}
                      </CardDetails>
                    )}
                  </div>
                </SwipeReveal>
              </m.li>
            )
          })}
      </AnimatePresence>
    </ul>
  )
}
