import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { STORAGE_PREFIX } from '@/config/app'
import type { Density, SavedView } from './types'

interface TablePrefsState {
  density: Record<string, Density>
  /** Columns the user turned on or off, per table. Absent means "use the priority default". */
  columns: Record<string, Record<string, boolean>>
  /** Column ids in the user's order, per table. Absent means "use the column definition order". */
  columnOrder: Record<string, string[]>
  /** Views the user saved, per table. Built-in views come from the page and are not stored. */
  views: Record<string, SavedView[]>
  setDensity: (tableId: string, density: Density) => void
  setColumnVisible: (tableId: string, columnId: string, visible: boolean) => void
  setColumnOrder: (tableId: string, order: string[]) => void
  resetColumns: (tableId: string) => void
  saveView: (tableId: string, view: SavedView) => void
  deleteView: (tableId: string, viewId: string) => void
}

function without<V>(record: Record<string, V>, key: string): Record<string, V> {
  const next = { ...record }
  delete next[key]
  return next
}

export const useTablePrefsStore = create<TablePrefsState>()(
  persist(
    (set) => ({
      density: {},
      columns: {},
      columnOrder: {},
      views: {},
      setDensity: (tableId, density) =>
        set((state) => ({ density: { ...state.density, [tableId]: density } })),
      setColumnVisible: (tableId, columnId, visible) =>
        set((state) => ({
          columns: {
            ...state.columns,
            [tableId]: { ...state.columns[tableId], [columnId]: visible },
          },
        })),
      setColumnOrder: (tableId, order) =>
        set((state) => ({ columnOrder: { ...state.columnOrder, [tableId]: order } })),
      resetColumns: (tableId) =>
        set((state) => ({
          columns: without(state.columns, tableId),
          columnOrder: without(state.columnOrder, tableId),
        })),
      saveView: (tableId, view) =>
        set((state) => ({
          views: {
            ...state.views,
            [tableId]: [...(state.views[tableId] ?? []).filter((v) => v.id !== view.id), view],
          },
        })),
      deleteView: (tableId, viewId) =>
        set((state) => ({
          views: {
            ...state.views,
            [tableId]: (state.views[tableId] ?? []).filter((view) => view.id !== viewId),
          },
        })),
    }),
    { name: `${STORAGE_PREFIX}:tables`, version: 1 },
  ),
)
