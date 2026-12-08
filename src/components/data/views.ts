import { applyFilters, cellText } from './filtering'
import type { DataTableColumn, FilterDef, FilterValues, SavedView, SortRule } from './types'

export const ALL_VIEW: SavedView = { id: 'all', label: 'All' }

/** True when any column contains the query (case-insensitive). An empty query matches everything. */
export function matchesSearch<T>(row: T, columns: DataTableColumn<T>[], query: string): boolean {
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  return columns.some((column) => cellText(column.value(row)).toLowerCase().includes(needle))
}

/** Rows a view would show: its filters and search applied to the data. */
export function countView<T>(
  rows: T[],
  columns: DataTableColumn<T>[],
  defs: FilterDef<T>[],
  view: SavedView,
): number {
  return applyFilters(rows, defs, view.filters ?? {}).filter((row) =>
    matchesSearch(row, columns, view.search ?? ''),
  ).length
}

function normalizeFilters(values: FilterValues): string {
  const entries = Object.entries(values)
    .filter(([, selected]) => selected.length > 0)
    .map(([id, selected]) => [id, [...selected].sort()] as const)
    .sort(([a], [b]) => a.localeCompare(b))
  return JSON.stringify(entries)
}

/** True when the table's current search, filters, and sort are exactly the view's. */
export function viewMatches(
  view: SavedView,
  state: { search: string; filters: FilterValues; sort: SortRule[] },
): boolean {
  return (
    (view.search ?? '').trim() === state.search.trim() &&
    normalizeFilters(view.filters ?? {}) === normalizeFilters(state.filters) &&
    formatSort(view.sort ?? []) === formatSort(state.sort)
  )
}

/** "status:asc,date:desc" for the URL. */
export function formatSort(sort: SortRule[]): string {
  return sort.map((rule) => `${rule.id}:${rule.desc ? 'desc' : 'asc'}`).join(',')
}

export function parseSort(value: string | undefined): SortRule[] {
  if (!value) return []
  return value
    .split(',')
    .map((part) => part.split(':'))
    .filter(([id]) => Boolean(id))
    .map(([id, direction]) => ({ id: id as string, desc: direction === 'desc' }))
}

/**
 * Header click: cycles the column asc → desc → off. Without `additive` the column becomes the only
 * sort; with it (Shift+click) the other sorts stay and the column is added at the end.
 */
export function nextSort(sort: SortRule[], columnId: string, additive: boolean): SortRule[] {
  const current = sort.find((rule) => rule.id === columnId)
  const next: SortRule | null = !current
    ? { id: columnId, desc: false }
    : current.desc
      ? null
      : { id: columnId, desc: true }
  if (!additive) return next ? [next] : []
  if (!current) return [...sort, next as SortRule]
  return next
    ? sort.map((rule) => (rule.id === columnId ? next : rule))
    : sort.filter((rule) => rule.id !== columnId)
}

/** Columns in the user's order; columns missing from the saved order keep their place at the end. */
export function orderColumns<T>(
  columns: DataTableColumn<T>[],
  order: string[] | undefined,
): DataTableColumn<T>[] {
  if (!order?.length) return columns
  const rank = new Map(order.map((id, index) => [id, index]))
  return [...columns].sort(
    (a, b) =>
      (rank.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (rank.get(b.id) ?? Number.MAX_SAFE_INTEGER),
  )
}

/** Moves one id up or down by one place. */
export function moveId(order: string[], id: string, direction: -1 | 1): string[] {
  const index = order.indexOf(id)
  const target = index + direction
  if (index < 0 || target < 0 || target >= order.length) return order
  const next = [...order]
  next[index] = order[target] as string
  next[target] = id
  return next
}
