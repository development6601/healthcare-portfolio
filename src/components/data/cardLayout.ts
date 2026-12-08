import type { DataTableColumn } from './types'

const MAX_FIELDS = 4

export interface CardLayout<T> {
  title: DataTableColumn<T>
  badge?: DataTableColumn<T>
  fields: DataTableColumn<T>[]
}

/** Title column, optional badge column, and the 2 to 4 highest-priority remaining columns. */
export function cardLayout<T>(columns: DataTableColumn<T>[]): CardLayout<T> | null {
  const title = columns.find((column) => column.card === 'title') ?? columns[0]
  if (!title) return null
  const badge = columns.find((column) => column.card === 'badge')
  const ranked = columns
    .filter((column) => column !== title && column !== badge)
    .sort((a, b) => (a.priority ?? 2) - (b.priority ?? 2))
  const important = ranked.filter((column) => (column.priority ?? 2) <= 2).slice(0, MAX_FIELDS)
  return { title, badge, fields: important.length >= 2 ? important : ranked.slice(0, 2) }
}
