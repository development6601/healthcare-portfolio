import { MessageSquare, Plus, Trash2, FileText, UserCheck } from 'lucide-react'
import { useMemo, useState } from 'react'
import { SearchInput } from '@/components/forms'
import {
  applyFilters,
  DataTable,
  FilterBar,
  type BulkAction,
  type DataTableColumn,
  type FilterDef,
  type FilterValues,
  type RowAction,
  type SavedView,
} from '@/components/data'
import { Button, StatusBadge } from '@/components/ui'
import { formatCurrency, formatDate } from '@/utils/format'
import { Demo, DemoStack } from '../DemoBlocks'
import { makePatientRows, type PatientRow } from '../tableSample'
import type { GalleryEntry } from '../types'

const COLUMNS: DataTableColumn<PatientRow>[] = [
  {
    id: 'name',
    header: 'Patient',
    value: (row) => row.name,
    cell: (row) => (
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="truncate font-medium text-ink-900">{row.name}</span>
        <span className="font-mono text-caption text-ink-500">{row.hid}</span>
      </span>
    ),
    priority: 1,
    card: 'title',
    widthClass: 'min-w-[14rem]',
  },
  {
    id: 'status',
    header: 'Status',
    value: (row) => row.status,
    cell: (row) => <StatusBadge status={row.status} />,
    priority: 1,
    card: 'badge',
    filter: true,
  },
  { id: 'provider', header: 'Provider', value: (row) => row.provider, priority: 2, filter: true },
  {
    id: 'lastVisit',
    header: 'Last visit',
    value: (row) => row.lastVisit,
    cell: (row) => formatDate(row.lastVisit),
    priority: 2,
  },
  {
    id: 'balance',
    header: 'Balance',
    value: (row) => row.balance,
    cell: (row) => formatCurrency(row.balance),
    footer: (rows) => formatCurrency(rows.reduce((sum, row) => sum + row.balance, 0)),
    align: 'end',
    priority: 2,
  },
  {
    id: 'department',
    header: 'Department',
    value: (row) => row.department,
    priority: 3,
    filter: true,
  },
  {
    id: 'age',
    header: 'Age / sex',
    value: (row) => row.age,
    cell: (row) => `${row.age} y · ${row.sex}`,
    priority: 3,
  },
]

const getPatientId = (row: PatientRow) => row.id

const BALANCE_FILTER: FilterDef<PatientRow> = {
  id: 'balance',
  label: 'Balance',
  options: [
    { value: 'due', label: 'Balance due' },
    { value: 'clear', label: 'No balance' },
  ],
  match: (row, [choice]) => (choice === 'due' ? row.balance > 0 : row.balance === 0),
}

const EXTRA_FILTERS = [BALANCE_FILTER]

const VIEWS: SavedView[] = [
  { id: 'admitted', label: 'Admitted', filters: { status: ['Admitted'] } },
  {
    id: 'overdue-balance',
    label: 'Overdue with balance',
    filters: { status: ['Overdue'], balance: ['due'] },
    sort: [{ id: 'balance', desc: true }],
  },
]

function PatientPreview({ row }: { row: PatientRow }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
      {[
        ['Hospital ID', row.hid],
        ['Department', row.department],
        ['Provider', row.provider],
        ['Age / sex', `${row.age} y · ${row.sex}`],
      ].map(([term, detail]) => (
        <div key={term} className="min-w-0">
          <dt className="text-caption uppercase text-ink-500">{term}</dt>
          <dd className="truncate text-small text-ink-800">{detail}</dd>
        </div>
      ))}
    </dl>
  )
}

const renderPreview = (row: PatientRow) => <PatientPreview row={row} />

function PatientsTable({ replayKey = 0 }: { replayKey?: number }) {
  const [rows, setRows] = useState(() => makePatientRows(60))
  const [nextIndex, setNextIndex] = useState(60)
  const [message, setMessage] = useState('Select a row, or open a row menu.')

  const remove = (ids: string[]) =>
    setRows((current) => current.filter((row) => !ids.includes(row.id)))

  const bulkActions: BulkAction<PatientRow>[] = [
    {
      id: 'activate',
      label: 'Mark active',
      icon: UserCheck,
      onRun: (selected) => {
        const ids = new Set(selected.map((row) => row.id))
        setRows((current) =>
          current.map((row) => (ids.has(row.id) ? { ...row, status: 'Active' } : row)),
        )
        setMessage(`Marked ${selected.length} patients active.`)
      },
    },
    {
      id: 'remove',
      label: 'Remove',
      icon: Trash2,
      destructive: true,
      onRun: (selected) => remove(selected.map((row) => row.id)),
    },
  ]

  const rowActions = (row: PatientRow): RowAction<PatientRow>[] => [
    {
      id: 'chart',
      label: 'Open chart',
      icon: FileText,
      quick: true,
      onSelect: () => setMessage(`Opened the chart for ${row.name}.`),
    },
    {
      id: 'message',
      label: 'Send message',
      icon: MessageSquare,
      quick: true,
      onSelect: () => setMessage(`Started a message to ${row.name}.`),
    },
    {
      id: 'remove',
      label: 'Remove',
      icon: Trash2,
      destructive: true,
      onSelect: () => remove([row.id]),
    },
  ]

  return (
    <div key={replayKey} className="flex flex-col gap-3">
      <DataTable
        id="gallery-patients"
        label="Patients"
        data={rows}
        columns={COLUMNS}
        getRowId={getPatientId}
        filters={EXTRA_FILTERS}
        views={VIEWS}
        selectable
        bulkActions={bulkActions}
        rowActions={rowActions}
        renderExpanded={renderPreview}
        onRowClick={(row) => setMessage(`Opened ${row.name}.`)}
        searchPlaceholder="Search patients"
        urlSync
        exportName="patients"
        primaryAction={
          <Button
            variant="primary"
            size="sm"
            leadingIcon={Plus}
            onClick={() => {
              setRows((current) => [...makePatientRows(1, nextIndex), ...current])
              setNextIndex((index) => index + 1)
            }}
          >
            Add patient
          </Button>
        }
      />
      <p aria-live="polite" className="text-small text-ink-500">
        {message}
      </p>
    </div>
  )
}

function TableExamples() {
  return (
    <DemoStack>
      <Demo
        title="Patients worklist (60 rows)"
        note="Saved views with live counts (persisted in caresuite:v1:tables). Shift+click headers for multi-sort with order numbers (URL sync on). Columns menu reorders and hides; export uses the visible order. Expand rows, select all N matching, sticky totals footer. Focus a row: J/K, arrows, Home/End, X, Enter. Add patient flashes new rows. Phones: cards with Sort (including Then by…), Columns sheet, totals strip, keyboard on cards, swipe / long-press."
        className="w-full flex-col"
      >
        <div className="w-full min-w-0">
          <PatientsTable />
        </div>
      </Demo>
    </DemoStack>
  )
}

function TableMotion({ replayKey }: { replayKey: number }) {
  return (
    <DemoStack>
      <Demo
        title="First-load stagger and row insert"
        note="Replay remounts the table. Then use Add patient to see the 3-second highlight."
        className="w-full flex-col"
      >
        <div className="w-full min-w-0">
          <PatientsTable replayKey={replayKey} />
        </div>
      </Demo>
    </DemoStack>
  )
}

const SAMPLE_ROWS = makePatientRows(5)

function TableStates() {
  return (
    <DemoStack>
      <Demo title="Loading (skeleton rows)" className="w-full flex-col">
        <div className="w-full min-w-0">
          <DataTable
            id="state-loading"
            label="Patients"
            data={[]}
            columns={COLUMNS}
            getRowId={getPatientId}
            status="loading"
          />
        </div>
      </Demo>
      <Demo title="Empty" className="w-full flex-col">
        <div className="w-full min-w-0">
          <DataTable
            id="state-empty"
            label="Admissions"
            data={[]}
            columns={COLUMNS}
            getRowId={getPatientId}
            empty={{
              title: 'No admissions yet',
              description: 'Admitted patients appear here.',
              action: <Button variant="primary">Admit patient</Button>,
            }}
          />
        </div>
      </Demo>
      <Demo title="Error with Retry" className="w-full flex-col">
        <div className="w-full min-w-0">
          <DataTable
            id="state-error"
            label="Claims"
            data={[]}
            columns={COLUMNS}
            getRowId={getPatientId}
            status="error"
            onRetry={() => undefined}
          />
        </div>
      </Demo>
      <Demo title="No results after filtering" note="Search for “zzz”." className="w-full flex-col">
        <div className="w-full min-w-0">
          <DataTable
            id="state-filtered"
            label="Patients"
            data={SAMPLE_ROWS}
            columns={COLUMNS}
            getRowId={getPatientId}
          />
        </div>
      </Demo>
    </DemoStack>
  )
}

const FILTER_ROWS = makePatientRows(60)
const FILTER_DEFS: FilterDef<PatientRow>[] = [
  ...['status', 'provider', 'department'].map((id) => {
    const key = id as 'status' | 'provider' | 'department'
    const options = [...new Set(FILTER_ROWS.map((row) => row[key]))]
      .sort()
      .map((value) => ({ value, label: value }))
    return {
      id,
      label: id.charAt(0).toUpperCase() + id.slice(1),
      multiple: true,
      options,
      match: (row: PatientRow, selected: string[]) => selected.includes(row[key]),
    }
  }),
  BALANCE_FILTER,
]

function FilterBarDemo() {
  const [values, setValues] = useState<FilterValues>({})
  const [query, setQuery] = useState('')
  const matches = useMemo(
    () =>
      applyFilters(FILTER_ROWS, FILTER_DEFS, values).filter((row) =>
        row.name.toLowerCase().includes(query.toLowerCase()),
      ),
    [values, query],
  )
  return (
    <DemoStack>
      <Demo
        title="FilterBar"
        note="Desktop: inline filters with More filters overflow. Tablet: two inline plus a popover. Phone: Filters (n) opens a bottom sheet with Apply and Reset."
        className="w-full flex-col"
      >
        <FilterBar
          filters={FILTER_DEFS}
          values={values}
          onChange={setValues}
          search={
            <SearchInput
              label="Search patients"
              placeholder="Search patients"
              onSearch={setQuery}
              className="w-full sm:w-[16rem]"
            />
          }
          className="w-full"
        />
        <p aria-live="polite" className="text-small text-ink-600">
          {matches.length} of {FILTER_ROWS.length} patients match.
        </p>
      </Demo>
    </DemoStack>
  )
}

export const dataEntries: GalleryEntry[] = [
  {
    id: 'data-table',
    name: 'DataTable',
    group: 'Data display',
    description:
      'Worklists with sorting, filters, selection, bulk actions, and a card list on phones.',
    Examples: TableExamples,
    States: TableStates,
    Motion: TableMotion,
    a11y: [
      'Sortable headers are buttons with aria-sort; rows open with Enter; the scroll region is keyboard focusable.',
      'Card list mode keeps every action reachable without swipe or long-press.',
    ],
  },
  {
    id: 'filter-bar',
    name: 'FilterBar',
    group: 'Data display',
    description: 'Inline filters that become a popover on tablets and a bottom sheet on phones.',
    Examples: FilterBarDemo,
  },
]
