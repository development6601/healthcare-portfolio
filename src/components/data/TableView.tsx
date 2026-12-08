import type { Row } from '@tanstack/react-table'
import { ChevronDown, ChevronRight, ChevronsUpDown, ChevronUp } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import { useId, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { Checkbox } from '@/components/forms/Checkbox'
import { ActionMenu } from '@/components/ui/ActionMenu'
import { Skeleton } from '@/components/ui/Skeleton'
import { useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'
import { renderCell } from './renderCell'
import type { DataTableColumn, Density, RowAction, SortRule } from './types'

const INTERACTIVE = 'button, a, input, [role="checkbox"], [role="menuitem"]'
const SKELETON_ROWS = 8
const NEXT_KEYS = new Set(['j', 'ArrowDown'])
const PREVIOUS_KEYS = new Set(['k', 'ArrowUp'])

interface TableViewProps<T> {
  label: string
  columns: DataTableColumn<T>[]
  rows: Row<T>[]
  loading: boolean
  selectable: boolean
  density: Density
  sorting: SortRule[]
  /** `additive` is true for Shift+click, which adds a secondary sort. */
  onSort: (columnId: string, additive: boolean) => void
  allSelected: boolean
  someSelected: boolean
  onToggleAll: (selected: boolean) => void
  onToggleRow: (rowId: string, selected: boolean) => void
  onRowClick?: (row: T) => void
  rowActions?: (row: T) => RowAction<T>[]
  /** Names a row for assistive tech, for example the patient's name. */
  rowLabel: (row: T, index: number) => string
  renderExpanded?: (row: T) => ReactNode
  expandedIds: ReadonlySet<string>
  onToggleExpanded: (rowId: string, expanded: boolean) => void
  /** Totals per column id, shown in a sticky footer row. */
  footer: ReadonlyMap<string, ReactNode>
  flashIds: ReadonlySet<string>
  /** Changes when the visible set is replaced (search, filter, page); rows then swap without exit animations. */
  presenceKey: string
  staggerDone: boolean
  animateLayout: boolean
  stickyFirstColumn: boolean
  maxHeight: string
}

const checkboxCell = 'w-touch min-w-touch px-3'
const expandCell = 'w-touch min-w-touch px-1'

function SortIcon({ state }: { state: 'ascending' | 'descending' | 'none' }) {
  const Icon =
    state === 'ascending' ? ChevronUp : state === 'descending' ? ChevronDown : ChevronsUpDown
  return (
    <Icon
      aria-hidden="true"
      className={cn('size-4', state === 'none' ? 'text-ink-400' : 'text-primary-700')}
      strokeWidth={1.5}
    />
  )
}

/**
 * The table for tablets and desktops: sticky header, optional sticky first column, 44px or 56px rows,
 * and a left bar on selected rows. Rows stagger in on first load and fade in when inserted.
 * Keyboard: j/k or arrows move between rows, Home/End jump, x selects, Enter opens, →/← expand.
 */
export function TableView<T>({
  label,
  columns,
  rows,
  loading,
  selectable,
  density,
  sorting,
  onSort,
  allSelected,
  someSelected,
  onToggleAll,
  onToggleRow,
  onRowClick,
  rowActions,
  rowLabel,
  renderExpanded,
  expandedIds,
  onToggleExpanded,
  footer,
  flashIds,
  presenceKey,
  staggerDone,
  animateLayout,
  stickyFirstColumn,
  maxHeight,
}: TableViewProps<T>) {
  const { variants, reduce } = useMotionPrefs()
  const idPrefix = useId()
  const bodyRef = useRef<HTMLTableSectionElement>(null)
  const [focusedId, setFocusedId] = useState<string | null>(null)
  const rowHeight = density === 'compact' ? 'h-touch' : 'h-[56px]'
  const expandable = Boolean(renderExpanded)
  const leadingCells = (selectable ? 1 : 0) + (expandable ? 1 : 0)
  const firstColumnOffset =
    leadingCells === 2 ? 'left-[88px]' : leadingCells === 1 ? 'left-[44px]' : 'left-0'
  const expandOffset = selectable ? 'left-[44px]' : 'left-0'
  const columnCount = leadingCells + columns.length + (rowActions ? 1 : 0)
  const multiSort = sorting.length > 1
  const rovingId = rows.some((row) => row.id === focusedId) ? focusedId : (rows[0]?.id ?? null)

  const sortState = (columnId: string) => {
    const sort = sorting.find((item) => item.id === columnId)
    if (!sort) return 'none' as const
    return sort.desc ? ('descending' as const) : ('ascending' as const)
  }

  const focusRow = (index: number) => {
    const targets = bodyRef.current?.querySelectorAll<HTMLElement>('tr[data-row-id]')
    if (!targets?.length) return
    targets[Math.max(0, Math.min(index, targets.length - 1))]?.focus()
  }

  const onRowKeyDown = (event: KeyboardEvent<HTMLTableRowElement>, row: Row<T>, index: number) => {
    if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey)
      return
    const expanded = expandedIds.has(row.id)
    if (NEXT_KEYS.has(event.key)) focusRow(index + 1)
    else if (PREVIOUS_KEYS.has(event.key)) focusRow(index - 1)
    else if (event.key === 'Home') focusRow(0)
    else if (event.key === 'End') focusRow(rows.length - 1)
    else if (event.key === 'x' && selectable) onToggleRow(row.id, !row.getIsSelected())
    else if (event.key === 'ArrowRight' && expandable && !expanded) onToggleExpanded(row.id, true)
    else if (event.key === 'ArrowLeft' && expandable && expanded) onToggleExpanded(row.id, false)
    else if ((event.key === 'Enter' || event.key === ' ') && onRowClick) onRowClick(row.original)
    else return
    event.preventDefault()
  }

  const onRowClickHandler = (event: MouseEvent<HTMLTableRowElement>, row: T) => {
    if (event.target instanceof Element && event.target.closest(INTERACTIVE)) return
    onRowClick?.(row)
  }

  return (
    <div
      className="relative isolate overflow-auto rounded-lg border bg-ink-0"
      style={{ maxHeight }}
      tabIndex={0}
      role="region"
      aria-label={`${label} table`}
    >
      <table
        className="w-full min-w-max border-separate border-spacing-0 text-body"
        aria-busy={loading || undefined}
      >
        <caption className="sr-only">
          {label}
          {rows.length > 0 && '. Use J and K or the arrow keys to move between rows.'}
        </caption>
        <thead>
          <tr>
            {selectable && (
              <th
                scope="col"
                className={cn(checkboxCell, 'sticky left-0 top-0 z-30 border-b bg-ink-50')}
              >
                <Checkbox
                  label="Select all rows on this page"
                  hideLabel
                  checked={allSelected ? true : someSelected ? 'indeterminate' : false}
                  disabled={loading || rows.length === 0}
                  onCheckedChange={(checked) => onToggleAll(checked === true)}
                />
              </th>
            )}
            {expandable && (
              <th
                scope="col"
                className={cn(expandCell, expandOffset, 'sticky top-0 z-30 border-b bg-ink-50')}
              >
                <span className="sr-only">Expand row</span>
              </th>
            )}
            {columns.map((column, index) => {
              const sortable = column.sortable !== false
              const state = sortState(column.id)
              const order = sorting.findIndex((item) => item.id === column.id)
              const sticky = stickyFirstColumn && index === 0
              return (
                <th
                  key={column.id}
                  scope="col"
                  aria-sort={sortable ? state : undefined}
                  className={cn(
                    'sticky top-0 border-b bg-ink-50 px-3 py-0 text-caption font-semibold uppercase text-ink-600',
                    column.align === 'end' ? 'text-right' : 'text-left',
                    sticky ? cn('z-30', firstColumnOffset) : 'z-sticky',
                    column.widthClass,
                  )}
                >
                  {sortable ? (
                    <button
                      type="button"
                      onClick={(event) => onSort(column.id, event.shiftKey)}
                      className={cn(
                        'inline-flex h-control-md items-center gap-1 whitespace-nowrap uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600',
                        column.align === 'end' && 'flex-row-reverse',
                      )}
                    >
                      {column.header}
                      <SortIcon state={state} />
                      {multiSort && order >= 0 && (
                        <span className="num inline-flex size-4 items-center justify-center rounded-full bg-primary-50 text-[10px] text-primary-700">
                          <span className="sr-only">, sort priority </span>
                          {order + 1}
                        </span>
                      )}
                    </button>
                  ) : (
                    <span className="inline-flex h-control-md items-center whitespace-nowrap">
                      {column.header}
                    </span>
                  )}
                </th>
              )
            })}
            {rowActions && (
              <th
                scope="col"
                className="sticky right-0 top-0 z-sticky w-touch border-b bg-ink-50 px-2"
              >
                <span className="sr-only">Row actions</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody ref={bodyRef}>
          {loading &&
            Array.from({ length: SKELETON_ROWS }, (_, index) => (
              <tr key={index} className={rowHeight}>
                {Array.from({ length: leadingCells }, (_, cell) => (
                  <td key={`lead-${cell}`} className={cn(checkboxCell, 'border-b')}>
                    <Skeleton className="size-5" />
                  </td>
                ))}
                {columns.map((column) => (
                  <td key={column.id} className="border-b px-3">
                    <Skeleton className="h-4 w-full max-w-[10rem]" />
                  </td>
                ))}
                {rowActions && (
                  <td className="border-b px-2">
                    <Skeleton className="size-6" />
                  </td>
                )}
              </tr>
            ))}
          <AnimatePresence key={presenceKey} initial>
            {!loading &&
              rows.flatMap((row, index) => {
                const selected = row.getIsSelected()
                const expanded = expandable && expandedIds.has(row.id)
                const flashing = flashIds.has(row.id)
                const actions = rowActions?.(row.original) ?? []
                const name = rowLabel(row.original, index)
                const detailId = `${idPrefix}-${row.id}-details`
                const cells = [
                  <m.tr
                    key={row.id}
                    data-row-id={row.id}
                    layout={animateLayout && !reduce ? 'position' : false}
                    variants={variants.listStagger}
                    custom={staggerDone ? 0 : index}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    data-selected={selected || undefined}
                    tabIndex={row.id === rovingId ? 0 : -1}
                    onFocus={(event) => {
                      if (event.target === event.currentTarget) setFocusedId(row.id)
                    }}
                    onClick={
                      onRowClick ? (event) => onRowClickHandler(event, row.original) : undefined
                    }
                    onKeyDown={(event) => onRowKeyDown(event, row, index)}
                    className={cn(
                      'group bg-ink-0 hover:bg-ink-25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-600 data-[selected]:bg-primary-50',
                      rowHeight,
                      onRowClick && 'cursor-pointer',
                      flashing && 'row-flash',
                    )}
                  >
                    {selectable && (
                      <td
                        className={cn(
                          checkboxCell,
                          'bg-inherit sticky left-0 z-10 border-b group-data-[selected]:shadow-[inset_2px_0_0_var(--primary-700)]',
                        )}
                      >
                        <Checkbox
                          label={`Select ${name}`}
                          hideLabel
                          checked={selected}
                          onCheckedChange={(checked) => onToggleRow(row.id, checked === true)}
                        />
                      </td>
                    )}
                    {expandable && (
                      <td
                        className={cn(expandCell, expandOffset, 'bg-inherit sticky z-10 border-b')}
                      >
                        <button
                          type="button"
                          aria-expanded={expanded}
                          aria-controls={expanded ? detailId : undefined}
                          aria-label={`${expanded ? 'Collapse' : 'Expand'} ${name}`}
                          onClick={() => onToggleExpanded(row.id, !expanded)}
                          className="inline-flex size-8 items-center justify-center rounded-md text-ink-600 hover:bg-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
                        >
                          <ChevronRight
                            aria-hidden="true"
                            className={cn(
                              'size-4 transition-transform duration-base ease-standard',
                              expanded && 'rotate-90',
                            )}
                            strokeWidth={1.5}
                          />
                        </button>
                      </td>
                    )}
                    {columns.map((column, columnIndex) => {
                      const sticky = stickyFirstColumn && columnIndex === 0
                      return (
                        <td
                          key={column.id}
                          className={cn(
                            'border-b px-3',
                            column.align === 'end' && 'text-right',
                            sticky && cn('bg-inherit sticky z-10', firstColumnOffset),
                            !selectable &&
                              columnIndex === 0 &&
                              'group-data-[selected]:shadow-[inset_2px_0_0_var(--primary-700)]',
                          )}
                        >
                          {renderCell(column, row.original)}
                        </td>
                      )
                    })}
                    {rowActions && (
                      <td className="bg-inherit sticky right-0 z-10 w-touch border-b px-2">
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
                      </td>
                    )}
                  </m.tr>,
                ]
                if (expanded && renderExpanded) {
                  cells.push(
                    <m.tr
                      key={`${row.id}-details`}
                      variants={variants.fadeUp}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      className="bg-ink-25"
                    >
                      <td
                        id={detailId}
                        colSpan={columnCount}
                        className="sm:pl-14 border-b px-4 py-3"
                      >
                        {renderExpanded(row.original)}
                      </td>
                    </m.tr>,
                  )
                }
                return cells
              })}
          </AnimatePresence>
        </tbody>
        {footer.size > 0 && !loading && rows.length > 0 && (
          <tfoot>
            <tr>
              {Array.from({ length: leadingCells }, (_, cell) => (
                <td key={`lead-${cell}`} className="sticky bottom-0 z-sticky border-t bg-ink-50" />
              ))}
              {columns.map((column, index) => (
                <td
                  key={column.id}
                  className={cn(
                    'num sticky bottom-0 z-sticky h-touch border-t bg-ink-50 px-3 text-small font-semibold text-ink-900',
                    column.align === 'end' && 'text-right',
                  )}
                >
                  {footer.get(column.id) ??
                    (index === 0 ? (
                      <span className="text-caption uppercase text-ink-500">Totals</span>
                    ) : null)}
                </td>
              ))}
              {rowActions && <td className="sticky bottom-0 z-sticky border-t bg-ink-50" />}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  )
}
