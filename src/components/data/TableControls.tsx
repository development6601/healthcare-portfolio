import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  Columns3,
  Download,
  Rows3,
  StretchHorizontal,
} from 'lucide-react'
import { useState } from 'react'
import { Checkbox } from '@/components/forms/Checkbox'
import { ActionMenu } from '@/components/ui/ActionMenu'
import { Button } from '@/components/ui/Button'
import { IconButton } from '@/components/ui/IconButton'
import { ResponsivePopover } from '@/components/ui/ResponsivePopover'
import type { Density, ExportFormat, SortRule } from './types'
import { nextSort } from './views'

interface ColumnToggle {
  id: string
  header: string
  visible: boolean
  locked: boolean
}

/** "Columns" menu: show, hide, and reorder columns. Priority 1 columns stay on. */
export function ColumnsMenu({
  columns,
  onToggle,
  onMove,
  onReset,
}: {
  columns: ColumnToggle[]
  onToggle: (columnId: string, visible: boolean) => void
  onMove: (columnId: string, direction: -1 | 1) => void
  onReset: () => void
}) {
  const [open, setOpen] = useState(false)
  const [moved, setMoved] = useState('')
  const move = (column: ColumnToggle, index: number, direction: -1 | 1) => {
    onMove(column.id, direction)
    setMoved(`${column.header} moved to position ${index + direction + 1} of ${columns.length}.`)
  }

  return (
    <ResponsivePopover
      open={open}
      onOpenChange={setOpen}
      title="Columns"
      align="end"
      contentClassName="w-[18rem] p-3"
      trigger={
        <Button variant="secondary" size="sm" leadingIcon={Columns3}>
          Columns
        </Button>
      }
      sheetFooter={
        <Button className="w-full" onClick={onReset}>
          Restore default columns
        </Button>
      }
    >
      <fieldset className="flex flex-col gap-1">
        <legend className="mb-1 text-caption uppercase text-ink-500">Show and order columns</legend>
        {columns.map((column, index) => (
          <div key={column.id} className="flex items-center gap-1">
            <Checkbox
              label={column.header}
              checked={column.visible}
              disabled={column.locked}
              onCheckedChange={(checked) => onToggle(column.id, checked === true)}
              className="min-w-0 flex-1"
            />
            <IconButton
              icon={ArrowUp}
              size="sm"
              hideTooltip
              label={`Move ${column.header} up`}
              disabled={index === 0}
              onClick={() => move(column, index, -1)}
            />
            <IconButton
              icon={ArrowDown}
              size="sm"
              hideTooltip
              label={`Move ${column.header} down`}
              disabled={index === columns.length - 1}
              onClick={() => move(column, index, 1)}
            />
          </div>
        ))}
      </fieldset>
      <p role="status" className="sr-only">
        {moved}
      </p>
      <Button variant="link" size="sm" className="mt-3" onClick={onReset}>
        Restore default columns
      </Button>
    </ResponsivePopover>
  )
}

interface SortColumn {
  id: string
  header: string
}

/** Sorting for card mode on phones, where there are no column headers to click. Supports multi-sort. */
export function SortMenu({
  columns,
  sort,
  onSort,
}: {
  columns: SortColumn[]
  sort: SortRule[]
  onSort: (sort: SortRule[]) => void
}) {
  const primary = sort[0]
  const current = primary && columns.find((column) => column.id === primary.id)
  const labelFor = (rule: SortRule) => {
    const column = columns.find((item) => item.id === rule.id)
    return `${column?.header ?? rule.id} ${rule.desc ? '↓' : '↑'}`
  }
  const sortedIds = new Set(sort.map((rule) => rule.id))
  const secondaryColumns = columns.filter((column) => !sortedIds.has(column.id))

  return (
    <ActionMenu
      label="Sort"
      align="end"
      actions={[
        ...columns.flatMap((column) => [
          {
            id: `${column.id}:asc`,
            label: `${column.header}, ascending`,
            onSelect: () => onSort([{ id: column.id, desc: false }]),
          },
          {
            id: `${column.id}:desc`,
            label: `${column.header}, descending`,
            onSelect: () => onSort([{ id: column.id, desc: true }]),
          },
        ]),
        ...(sort.length > 0
          ? secondaryColumns.flatMap((column) => [
              {
                id: `then:${column.id}:asc`,
                label: `Then by ${column.header}, ascending`,
                onSelect: () => onSort(nextSort(sort, column.id, true)),
              },
              {
                id: `then:${column.id}:desc`,
                label: `Then by ${column.header}, descending`,
                onSelect: () => {
                  const added = nextSort(sort, column.id, true)
                  onSort(nextSort(added, column.id, true))
                },
              },
            ])
          : []),
        ...(sort.length > 0
          ? [{ id: 'clear', label: 'Clear sorting', onSelect: () => onSort([]) }]
          : []),
      ]}
      trigger={
        <Button variant="secondary" size="sm" leadingIcon={ArrowUpDown}>
          {sort.length === 0
            ? 'Sort'
            : sort.length === 1
              ? `Sort: ${current?.header ?? primary?.id}`
              : `Sort: ${sort.map(labelFor).join(', ')}`}
        </Button>
      }
    />
  )
}

/** Toggles between compact (44px) and comfortable (56px) rows. */
export function DensityToggle({
  density,
  onChange,
}: {
  density: Density
  onChange: (density: Density) => void
}) {
  const compact = density === 'compact'
  return (
    <IconButton
      icon={compact ? StretchHorizontal : Rows3}
      label={compact ? 'Use comfortable rows' : 'Use compact rows'}
      variant="secondary"
      size="sm"
      onClick={() => onChange(compact ? 'comfortable' : 'compact')}
    />
  )
}

const FORMATS: Array<{ id: ExportFormat; label: string }> = [
  { id: 'csv', label: 'CSV' },
  { id: 'xlsx', label: 'Excel (.xlsx)' },
  { id: 'pdf', label: 'PDF' },
]

/** Export menu: CSV, Excel, and PDF of the selected rows, or all rows that match the filters. */
export function ExportMenu({
  disabled,
  onExport,
}: {
  disabled?: boolean
  onExport: (format: ExportFormat) => void
}) {
  return (
    <ActionMenu
      label="Export"
      actions={FORMATS.map(({ id, label }) => ({
        id,
        label: `Export as ${label}`,
        onSelect: () => onExport(id),
      }))}
      trigger={
        <Button variant="secondary" size="sm" leadingIcon={Download} disabled={disabled}>
          Export
          <ChevronDown aria-hidden="true" className="size-4" strokeWidth={1.5} />
        </Button>
      }
    />
  )
}
