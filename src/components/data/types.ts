import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Option } from '@/components/forms/options'

/** 1 is always visible; higher numbers drop out first on narrower screens. */
export type ColumnPriority = 1 | 2 | 3 | 4

export type CellValue = string | number | boolean | Date | null | undefined

export interface DataTableColumn<T> {
  id: string
  header: string
  /** Plain value used for sorting, search, filters, and export. */
  value: (row: T) => CellValue
  /** Rich cell content. Defaults to the plain value as text. */
  cell?: (row: T) => ReactNode
  /** Default 2. Phones show cards instead; tablets hide 3 and 4; laptops hide 4. */
  priority?: ColumnPriority
  align?: 'start' | 'end'
  /** Default true. */
  sortable?: boolean
  /** Adds a filter built from this column's distinct values. */
  filter?: boolean
  /** In card list mode: the card title, or the badge shown top-right. */
  card?: 'title' | 'badge'
  /** Minimum width class, for example "min-w-[12rem]". */
  widthClass?: string
  /** Summary of the filtered rows (sum, average, count) for the totals footer. */
  footer?: (rows: T[]) => ReactNode
}

export interface SortRule {
  id: string
  desc: boolean
}

/** A named combination of search, filters, and sort shown as a tab above the table. */
export interface SavedView {
  id: string
  label: string
  search?: string
  filters?: FilterValues
  sort?: SortRule[]
}

export interface RowAction<T> {
  id: string
  label: string
  icon?: LucideIcon
  onSelect: (row: T) => void
  destructive?: boolean
  /** Also revealed by swiping a card left (at most two per row). */
  quick?: boolean
}

export interface BulkAction<T> {
  id: string
  label: string
  icon?: LucideIcon
  onRun: (rows: T[]) => void
  destructive?: boolean
}

export interface FilterDef<T> {
  id: string
  label: string
  options: Option[]
  /** Several values can be selected. Default false (single choice). */
  multiple?: boolean
  /** True when the row passes with the selected values. */
  match: (row: T, selected: string[]) => boolean
}

export type FilterValues = Record<string, string[]>

export type Density = 'compact' | 'comfortable'

export type DataTableStatus = 'ready' | 'loading' | 'error'

export type ExportFormat = 'csv' | 'xlsx' | 'pdf'
