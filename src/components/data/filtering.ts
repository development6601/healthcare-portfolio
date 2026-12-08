import { formatDate } from '@/utils/format'
import type { CellValue, DataTableColumn, FilterDef, FilterValues } from './types'

/** Text form of a cell value, used by search and export. */
export function cellText(value: CellValue): string {
  if (value === null || value === undefined) return ''
  if (value instanceof Date) return formatDate(value)
  return String(value)
}

/** Rows that pass every active filter. Filters with no selection are ignored. */
export function applyFilters<T>(rows: T[], defs: FilterDef<T>[], values: FilterValues): T[] {
  const active = defs.filter((def) => (values[def.id]?.length ?? 0) > 0)
  if (active.length === 0) return rows
  return rows.filter((row) => active.every((def) => def.match(row, values[def.id] ?? [])))
}

/** Filters for every column marked `filter`, using its distinct values as options. */
export function columnFilters<T>(columns: DataTableColumn<T>[], rows: T[]): FilterDef<T>[] {
  return columns
    .filter((column) => column.filter)
    .map((column) => {
      const distinct = [
        ...new Set(rows.map((row) => cellText(column.value(row))).filter(Boolean)),
      ].sort((a, b) => a.localeCompare(b))
      return {
        id: column.id,
        label: column.header,
        multiple: true,
        options: distinct.map((value) => ({ value, label: value })),
        match: (row, selected) => selected.includes(cellText(column.value(row))),
      }
    })
}

export function countActiveFilters(values: FilterValues): number {
  return Object.values(values).filter((selected) => selected.length > 0).length
}

/** Short chip text, for example "Status: Active, Pending". */
export function describeFilter<T>(def: FilterDef<T>, selected: string[]): string {
  const labels = selected.map(
    (value) => def.options.find((option) => option.value === value)?.label ?? value,
  )
  return `${def.label}: ${labels.join(', ')}`
}
