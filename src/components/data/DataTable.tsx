import {
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type Row,
  type RowSelectionState,
} from '@tanstack/react-table'
import { Inbox } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { SearchInput } from '@/components/forms/SearchInput'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Button } from '@/components/ui/Button'
import { useBreakpoint } from '@/hooks'
import type { LucideIcon } from 'lucide-react'
import { BulkActionBar } from './BulkActionBar'
import { CardList } from './CardList'
import { exportTable } from './exportTable'
import { applyFilters, cellText, columnFilters } from './filtering'
import { FilterBar } from './FilterBar'
import { SavedViewTabs } from './SavedViewTabs'
import { ColumnsMenu, DensityToggle, ExportMenu, SortMenu } from './TableControls'
import { LoadMore, TablePagination } from './TablePagination'
import { useTablePrefsStore } from './tablePrefsStore'
import { SelectionBanner, TotalsStrip } from './TableSummary'
import { TableView } from './TableView'
import type {
  BulkAction,
  DataTableColumn,
  DataTableStatus,
  ExportFormat,
  FilterDef,
  FilterValues,
  RowAction,
  SavedView,
  SortRule,
} from './types'
import { readUrlState, writeUrlState } from './urlState'
import {
  ALL_VIEW,
  countView,
  formatSort,
  moveId,
  nextSort,
  orderColumns,
  parseSort,
  viewMatches,
} from './views'

const DEFAULT_PAGE_SIZES = [10, 25, 50, 100]
const PHONE_BATCH = 10
const FLASH_MS = 3000
const STAGGER_MS = 800
const LAYOUT_ANIMATION_LIMIT = 50
const FORMAT_LABEL: Record<ExportFormat, string> = { csv: 'CSV', xlsx: 'Excel', pdf: 'PDF' }
const NO_USER_VIEWS: SavedView[] = []

export interface DataTableProps<T> {
  /** Stable key for saved preferences and URL parameters, for example "patients". */
  id: string
  /** Names the table for assistive tech. */
  label: string
  data: T[]
  /** Keep this array referentially stable (module constant or useMemo). */
  columns: DataTableColumn<T>[]
  getRowId: (row: T) => string
  /** Names a row for assistive tech. Defaults to the title column's text. */
  rowLabel?: (row: T) => string
  status?: DataTableStatus
  onRetry?: () => void
  errorTitle?: string
  empty?: { title: string; description?: string; action?: ReactNode; icon?: LucideIcon }
  /** Extra filters beyond the ones generated from columns marked `filter`. */
  filters?: FilterDef<T>[]
  /** Built-in views from the page spec, shown after "All". Keep the array referentially stable. */
  views?: SavedView[]
  /** Shows the view tabs and "Save view". Default true. */
  savedViews?: boolean
  selectable?: boolean
  bulkActions?: BulkAction<T>[]
  rowActions?: (row: T) => RowAction<T>[]
  onRowClick?: (row: T) => void
  /** Inline preview shown when a row is expanded (table) or "Show details" is tapped (cards). */
  renderExpanded?: (row: T) => ReactNode
  /** Right end of the toolbar, for example "Register patient". */
  primaryAction?: ReactNode
  searchPlaceholder?: string
  /** Mirrors search, filters, sort, and page in the URL as `<id>.q`, `<id>.f.status`, and so on. */
  urlSync?: boolean
  /** File name for exports (without extension). Defaults to `id`. */
  exportName?: string
  pageSizes?: number[]
  stickyFirstColumn?: boolean
  maxHeight?: string
  onExported?: (format: ExportFormat, count: number) => void
}

function textFilter<T>(row: Row<T>, columnId: string, filterValue: unknown): boolean {
  return cellText(row.getValue(columnId)).toLowerCase().includes(String(filterValue).toLowerCase())
}

function parseFilters(state: Record<string, string>): FilterValues {
  const values: FilterValues = {}
  for (const [key, value] of Object.entries(state)) {
    if (key.startsWith('f.')) values[key.slice(2)] = value.split(',').filter(Boolean)
  }
  return values
}

/**
 * The list component behind every worklist. Desktop and tablets get a sticky-header table with saved
 * views, multi-sort (Shift+click), search, filters, column order and visibility, density, row expansion,
 * keyboard row navigation, selection with "select all matching" and a bulk action bar, a totals footer,
 * pagination, and export. Phones get a card list with the same features in phone form: a Sort menu,
 * "Show details", a totals strip, "Load more", swipe quick actions, and long-press selection.
 * Rows use `layout` and drag, so render it inside `MotionMax`.
 */
export function DataTable<T>({
  id,
  label,
  data,
  columns,
  getRowId,
  rowLabel,
  status = 'ready',
  onRetry,
  errorTitle,
  empty,
  filters,
  views,
  savedViews = true,
  selectable = false,
  bulkActions = [],
  rowActions,
  onRowClick,
  renderExpanded,
  primaryAction,
  searchPlaceholder = 'Search',
  urlSync = false,
  exportName,
  pageSizes = DEFAULT_PAGE_SIZES,
  stickyFirstColumn = true,
  maxHeight = 'min(70dvh, 720px)',
  onExported,
}: DataTableProps<T>) {
  const device = useBreakpoint()
  const defaultPageSize = pageSizes[0] ?? 10
  const [initial] = useState(() => (urlSync ? readUrlState(id) : {}))

  const [search, setSearch] = useState(initial.q ?? '')
  const [searchKey, setSearchKey] = useState(0)
  const [filterValues, setFilterValues] = useState<FilterValues>(() => parseFilters(initial))
  const [sorting, setSorting] = useState<SortRule[]>(() => parseSort(initial.sort))
  const [page, setPage] = useState(Math.max(0, Number(initial.page ?? 1) - 1))
  const [pageSize, setPageSize] = useState(Number(initial.size ?? defaultPageSize))
  const [loaded, setLoaded] = useState(PHONE_BATCH)
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [selectMode, setSelectMode] = useState(false)
  const [openCardId, setOpenCardId] = useState<string | null>(null)
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(new Set())
  const [announcement, setAnnouncement] = useState('')

  const density = useTablePrefsStore((state) => state.density[id] ?? 'comfortable')
  const setDensity = useTablePrefsStore((state) => state.setDensity)
  const columnOverrides = useTablePrefsStore((state) => state.columns[id])
  const setColumnVisible = useTablePrefsStore((state) => state.setColumnVisible)
  const columnOrder = useTablePrefsStore((state) => state.columnOrder[id])
  const setColumnOrder = useTablePrefsStore((state) => state.setColumnOrder)
  const resetColumns = useTablePrefsStore((state) => state.resetColumns)
  const userViews = useTablePrefsStore((state) => state.views[id] ?? NO_USER_VIEWS)
  const storeView = useTablePrefsStore((state) => state.saveView)
  const removeView = useTablePrefsStore((state) => state.deleteView)

  const loading = status === 'loading'
  const orderedColumns = useMemo(() => orderColumns(columns, columnOrder), [columns, columnOrder])
  const filterDefs = useMemo(
    () => [...columnFilters(columns, data), ...(filters ?? [])],
    [columns, data, filters],
  )
  const filtered = useMemo(
    () => applyFilters(data, filterDefs, filterValues),
    [data, filterDefs, filterValues],
  )

  const builtInViews = useMemo(() => [ALL_VIEW, ...(views ?? [])], [views])
  const viewCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const view of [...builtInViews, ...userViews]) {
      counts[view.id] = countView(data, columns, filterDefs, view)
    }
    return counts
  }, [builtInViews, userViews, data, columns, filterDefs])
  const activeViewId =
    [...builtInViews, ...userViews].find((view) =>
      viewMatches(view, { search, filters: filterValues, sort: sorting }),
    )?.id ?? null

  const columnDefs = useMemo<ColumnDef<T>[]>(
    () =>
      columns.map((column) => ({
        id: column.id,
        header: column.header,
        accessorFn: (row) => column.value(row),
        enableSorting: column.sortable !== false,
        sortUndefined: 'last',
      })),
    [columns],
  )

  // TanStack Table returns unmemoizable functions; nothing here is passed to memoized children.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: filtered,
    columns: columnDefs,
    getRowId,
    state: { sorting, globalFilter: search, rowSelection },
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    globalFilterFn: textFilter,
    getColumnCanGlobalFilter: () => true,
    enableRowSelection: selectable,
    enableMultiSort: true,
    sortDescFirst: false,
    autoResetPageIndex: false,
  })

  const sortedRows = table.getRowModel().rows
  const total = sortedRows.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const pageIndex = Math.min(page, pageCount - 1)
  const pageRows = device.isPhone
    ? sortedRows.slice(0, loaded)
    : sortedRows.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize)

  const selectedRows = table.getSelectedRowModel().rows
  const selectedCount = selectedRows.length
  const allSelected = pageRows.length > 0 && pageRows.every((row) => row.getIsSelected())
  const someSelected = !allSelected && pageRows.some((row) => row.getIsSelected())

  const isVisible = useCallback(
    (column: DataTableColumn<T>) => {
      const priority = column.priority ?? 2
      if (priority === 1) return true
      const override = columnOverrides?.[column.id]
      if (override !== undefined) return override
      if (priority === 2) return true
      return priority === 3 ? device.isAtLeast('lg') : device.isAtLeast('xl')
    },
    [columnOverrides, device],
  )
  const visibleColumns = useMemo(
    () => orderedColumns.filter(isVisible),
    [orderedColumns, isVisible],
  )

  const matchingOriginals = useMemo(() => sortedRows.map((row) => row.original), [sortedRows])
  const footer = useMemo(() => {
    const totals = new Map<string, ReactNode>()
    for (const column of visibleColumns) {
      if (column.footer) totals.set(column.id, column.footer(matchingOriginals))
    }
    return totals
  }, [visibleColumns, matchingOriginals])

  const titleColumn = columns.find((column) => column.card === 'title') ?? columns[0]
  const nameOf = useCallback(
    (row: T, index: number) =>
      rowLabel?.(row) ?? (titleColumn ? cellText(titleColumn.value(row)) : `row ${index + 1}`),
    [rowLabel, titleColumn],
  )

  const getRowIdRef = useRef(getRowId)
  useEffect(() => {
    getRowIdRef.current = getRowId
  })

  const seenIds = useRef<Set<string> | null>(null)
  const [flashIds, setFlashIds] = useState<ReadonlySet<string>>(new Set())
  useEffect(() => {
    if (status !== 'ready') return
    const ids = data.map((row) => getRowIdRef.current(row))
    const seen = seenIds.current
    seenIds.current = new Set([...(seen ?? []), ...ids])
    if (!seen) return
    const fresh = ids.filter((rowId) => !seen.has(rowId))
    if (fresh.length === 0) return
    setFlashIds((current) => new Set([...current, ...fresh]))
    window.setTimeout(() => {
      setFlashIds((current) => new Set([...current].filter((rowId) => !fresh.includes(rowId))))
    }, FLASH_MS)
  }, [data, status])

  const [staggerDone, setStaggerDone] = useState(false)
  const hasRows = !loading && pageRows.length > 0
  useEffect(() => {
    if (!hasRows || staggerDone) return
    const timer = window.setTimeout(() => setStaggerDone(true), STAGGER_MS)
    return () => window.clearTimeout(timer)
  }, [hasRows, staggerDone])

  useEffect(() => {
    if (!urlSync) return
    const state: Record<string, string | undefined> = {
      q: search || undefined,
      sort: formatSort(sorting) || undefined,
      page: pageIndex > 0 ? String(pageIndex + 1) : undefined,
      size: pageSize === defaultPageSize ? undefined : String(pageSize),
    }
    for (const [filterId, selected] of Object.entries(filterValues)) {
      if (selected.length > 0) state[`f.${filterId}`] = selected.join(',')
    }
    writeUrlState(id, state)
  }, [urlSync, id, search, sorting, pageIndex, pageSize, defaultPageSize, filterValues])

  const backToStart = () => {
    setPage(0)
    setLoaded(PHONE_BATCH)
  }

  const applySort = (next: SortRule[]) => {
    setSorting(next)
    backToStart()
  }

  const setSelected = (rowIds: string[], selected: boolean) =>
    setRowSelection((current) => {
      const next = { ...current }
      for (const rowId of rowIds) {
        if (selected) next[rowId] = true
        else delete next[rowId]
      }
      return next
    })

  const clearSelection = () => {
    setRowSelection({})
    setSelectMode(false)
  }

  const toggleExpanded = (rowId: string, expanded: boolean) =>
    setExpandedIds((current) => {
      const next = new Set(current)
      if (expanded) next.add(rowId)
      else next.delete(rowId)
      return next
    })

  const replaceSearch = (query: string) => {
    setSearch(query)
    setSearchKey((key) => key + 1)
  }

  const clearFilters = () => {
    replaceSearch('')
    setFilterValues({})
    backToStart()
  }

  const applyView = (view: SavedView) => {
    replaceSearch(view.search ?? '')
    setFilterValues(view.filters ?? {})
    setSorting(view.sort ?? [])
    clearSelection()
    backToStart()
    setAnnouncement(`${view.label} view, ${viewCounts[view.id] ?? 0} rows.`)
  }

  const saveView = (viewLabel: string) => {
    storeView(id, {
      id: `user-${Date.now().toString(36)}`,
      label: viewLabel,
      search: search || undefined,
      filters: filterValues,
      sort: sorting,
    })
    setAnnouncement(`Saved view ${viewLabel}.`)
  }

  const deleteView = (view: SavedView) => {
    removeView(id, view.id)
    setAnnouncement(`Deleted view ${view.label}.`)
  }

  const moveColumn = (columnId: string, direction: -1 | 1) =>
    setColumnOrder(
      id,
      moveId(
        orderedColumns.map((column) => column.id),
        columnId,
        direction,
      ),
    )

  const onExport = async (format: ExportFormat) => {
    const rows = selectedCount > 0 ? selectedRows : sortedRows
    // Spec: export uses the current column order, limited to columns the user can see.
    const exportColumns = visibleColumns
    try {
      await exportTable(format, {
        fileName: exportName ?? id,
        headers: exportColumns.map((column) => column.header),
        rows: rows.map((row) =>
          exportColumns.map((column) => cellText(column.value(row.original))),
        ),
      })
      setAnnouncement(`Exported ${rows.length} rows as ${FORMAT_LABEL[format]}.`)
      onExported?.(format, rows.length)
    } catch {
      setAnnouncement(`Could not export ${FORMAT_LABEL[format]}. Try again.`)
    }
  }

  if (status === 'error') {
    return (
      <ErrorState
        title={errorTitle ?? `Something went wrong loading ${label.toLowerCase()}`}
        description="Check your connection and try again."
        onRetry={onRetry}
      />
    )
  }

  if (!loading && data.length === 0) {
    return (
      <EmptyState
        icon={empty?.icon ?? Inbox}
        title={empty?.title ?? `No ${label.toLowerCase()} yet`}
        description={empty?.description}
        action={empty?.action}
      />
    )
  }

  const presenceKey = [search, JSON.stringify(filterValues), pageIndex, pageSize].join('|')
  const selecting = selectMode || selectedCount > 0
  const showSelectionBanner =
    selectable && allSelected && total > pageRows.length && pageRows.length > 0
  const sortableColumns = orderedColumns
    .filter((column) => column.sortable !== false)
    .map(({ id: columnId, header }) => ({ id: columnId, header }))

  const searchField = (
    <SearchInput
      key={searchKey}
      label={`Search ${label.toLowerCase()}`}
      placeholder={searchPlaceholder}
      defaultValue={search}
      shortcut="/"
      className="w-full min-w-0 sm:w-[16rem]"
      onSearch={(query) => {
        setSearch(query)
        backToStart()
      }}
    />
  )

  const trailing = (
    <>
      {device.isPhone && selectable && (
        <Button
          size="sm"
          aria-pressed={selecting}
          onClick={() => (selecting ? clearSelection() : setSelectMode(true))}
        >
          {selecting ? 'Done' : 'Select'}
        </Button>
      )}
      {device.isPhone && sortableColumns.length > 0 && (
        <SortMenu columns={sortableColumns} sort={sorting} onSort={applySort} />
      )}
      <ColumnsMenu
        columns={orderedColumns.map((column) => ({
          id: column.id,
          header: column.header,
          visible: isVisible(column),
          locked: (column.priority ?? 2) === 1,
        }))}
        onToggle={(columnId, visible) => setColumnVisible(id, columnId, visible)}
        onMove={moveColumn}
        onReset={() => resetColumns(id)}
      />
      {!device.isPhone && (
        <DensityToggle density={density} onChange={(next) => setDensity(id, next)} />
      )}
      <ExportMenu disabled={loading || total === 0} onExport={(format) => void onExport(format)} />
      {primaryAction}
    </>
  )

  return (
    <section aria-label={label} className="flex flex-col gap-3">
      {savedViews && (
        <SavedViewTabs
          tableId={id}
          builtIn={builtInViews}
          userViews={userViews}
          counts={viewCounts}
          activeId={activeViewId}
          onApply={applyView}
          onSave={saveView}
          onDelete={deleteView}
        />
      )}
      <FilterBar
        filters={filterDefs}
        values={filterValues}
        onChange={(values) => {
          setFilterValues(values)
          backToStart()
        }}
        search={searchField}
        trailing={trailing}
      />
      <SelectionBanner
        visible={showSelectionBanner}
        pageCount={pageRows.length}
        selectedCount={selectedCount}
        total={total}
        onSelectAll={() => {
          setSelected(
            sortedRows.map((row) => row.id),
            true,
          )
          setAnnouncement(`Selected all ${total} matching rows.`)
        }}
        onClear={clearSelection}
      />
      {!loading && total === 0 ? (
        <EmptyState
          compact
          icon={Inbox}
          title="No results match your filters"
          action={
            <Button variant="link" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : device.isPhone ? (
        <>
          {!loading && (
            <TotalsStrip
              items={visibleColumns
                .filter((column) => footer.has(column.id))
                .map((column) => ({
                  id: column.id,
                  label: column.header,
                  value: footer.get(column.id),
                }))}
            />
          )}
          <CardList
            label={label}
            columns={visibleColumns}
            rows={pageRows}
            loading={loading}
            selectable={selectable}
            selecting={selecting}
            onStartSelecting={() => setSelectMode(true)}
            onToggleRow={(rowId, selected) => setSelected([rowId], selected)}
            openCardId={openCardId}
            onOpenCardChange={setOpenCardId}
            onRowClick={onRowClick}
            rowActions={rowActions}
            rowLabel={nameOf}
            renderExpanded={renderExpanded}
            expandedIds={expandedIds}
            onToggleExpanded={toggleExpanded}
            flashIds={flashIds}
            presenceKey={presenceKey}
            staggerDone={staggerDone}
          />
        </>
      ) : (
        <TableView
          label={label}
          columns={visibleColumns}
          rows={pageRows}
          loading={loading}
          selectable={selectable}
          density={density}
          sorting={sorting}
          onSort={(columnId, additive) => applySort(nextSort(sorting, columnId, additive))}
          allSelected={allSelected}
          someSelected={someSelected}
          onToggleAll={(selected) =>
            setSelected(
              pageRows.map((row) => row.id),
              selected,
            )
          }
          onToggleRow={(rowId, selected) => setSelected([rowId], selected)}
          onRowClick={onRowClick}
          rowActions={rowActions}
          rowLabel={nameOf}
          renderExpanded={renderExpanded}
          expandedIds={expandedIds}
          onToggleExpanded={toggleExpanded}
          footer={footer}
          flashIds={flashIds}
          presenceKey={presenceKey}
          staggerDone={staggerDone}
          animateLayout={pageRows.length < LAYOUT_ANIMATION_LIMIT}
          stickyFirstColumn={stickyFirstColumn}
          maxHeight={maxHeight}
        />
      )}
      {!loading &&
        total > 0 &&
        (device.isPhone ? (
          <LoadMore
            shown={loaded}
            total={total}
            onLoadMore={() => setLoaded((count) => count + PHONE_BATCH)}
          />
        ) : (
          <TablePagination
            total={total}
            pageIndex={pageIndex}
            pageSize={pageSize}
            pageSizes={pageSizes}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size)
              setPage(0)
            }}
          />
        ))}
      <AnimatePresence>
        {selectable && selectedCount > 0 && bulkActions.length > 0 && (
          <BulkActionBar
            count={selectedCount}
            actions={bulkActions}
            rows={selectedRows.map((row) => row.original)}
            onClear={clearSelection}
          />
        )}
      </AnimatePresence>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </section>
  )
}
