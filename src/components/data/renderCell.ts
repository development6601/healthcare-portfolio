import type { ReactNode } from 'react'
import { EMPTY_VALUE } from '@/utils/format'
import { cellText } from './filtering'
import type { DataTableColumn } from './types'

/** The column's rich cell, or its plain value as text (an em dash when empty). */
export function renderCell<T>(column: DataTableColumn<T>, row: T): ReactNode {
  if (column.cell) return column.cell(row)
  return cellText(column.value(row)) || EMPTY_VALUE
}
