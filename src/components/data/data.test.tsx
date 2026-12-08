import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MotionProvider } from '@/motion'
import { installMatchMedia } from '@/test/matchMedia'
import { DataTable } from './DataTable'
import { applyFilters, columnFilters, describeFilter } from './filtering'
import { useTablePrefsStore } from './tablePrefsStore'
import type { DataTableColumn, FilterDef } from './types'
import { formatSort, moveId, nextSort, orderColumns, parseSort, viewMatches } from './views'

interface Row {
  id: string
  name: string
  status: string
  balance: number
}

const NAMES = ['Zed', 'Amy', 'Bob', 'Cara', 'Dan']
const ROWS: Row[] = Array.from({ length: 25 }, (_, index) => ({
  id: `r-${index}`,
  name: `${NAMES[index % NAMES.length]} ${index}`,
  status: index % 2 === 0 ? 'Active' : 'Pending',
  balance: index * 10,
}))

const COLUMNS: DataTableColumn<Row>[] = [
  { id: 'name', header: 'Patient', value: (row) => row.name, priority: 1, card: 'title' },
  {
    id: 'status',
    header: 'Status',
    value: (row) => row.status,
    priority: 1,
    card: 'badge',
    filter: true,
  },
  { id: 'balance', header: 'Balance', value: (row) => row.balance, priority: 2, align: 'end' },
]

const getRowId = (row: Row) => row.id

function renderTable(props: Partial<React.ComponentProps<typeof DataTable<Row>>> = {}) {
  return render(
    <MotionProvider>
      <DataTable
        id="test"
        label="Patients"
        data={ROWS}
        columns={COLUMNS}
        getRowId={getRowId}
        {...props}
      />
    </MotionProvider>,
  )
}

beforeEach(() => {
  window.localStorage.clear()
  useTablePrefsStore.setState({ density: {}, columns: {}, columnOrder: {}, views: {} })
})

describe('filtering helpers', () => {
  const defs = columnFilters(COLUMNS, ROWS)

  it('builds a filter per column marked filter, from distinct values', () => {
    expect(defs).toHaveLength(1)
    expect(defs[0]?.options.map((option) => option.value)).toEqual(['Active', 'Pending'])
  })

  it('keeps rows that pass every active filter and ignores empty ones', () => {
    expect(applyFilters(ROWS, defs, { status: ['Pending'] })).toHaveLength(12)
    expect(applyFilters(ROWS, defs, { status: [] })).toHaveLength(25)
  })

  it('describes an applied filter for its chip', () => {
    const def = defs[0] as FilterDef<Row>
    expect(describeFilter(def, ['Active', 'Pending'])).toBe('Status: Active, Pending')
  })
})

describe('DataTable on a desktop', () => {
  it('shows the first page and the range', () => {
    renderTable()
    expect(screen.getByText('1–10 of 25')).toBeInTheDocument()
    expect(screen.getAllByRole('row')).toHaveLength(11)
  })

  it('cycles sorting asc, desc, none from the header', async () => {
    const user = userEvent.setup()
    renderTable()
    const header = screen.getByRole('columnheader', { name: /Patient/ })
    await user.click(within(header).getByRole('button'))
    expect(header).toHaveAttribute('aria-sort', 'ascending')
    await user.click(within(header).getByRole('button'))
    expect(header).toHaveAttribute('aria-sort', 'descending')
    await user.click(within(header).getByRole('button'))
    expect(header).toHaveAttribute('aria-sort', 'none')
  })

  it('pages forward', async () => {
    const user = userEvent.setup()
    renderTable()
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(screen.getByText('11–20 of 25')).toBeInTheDocument()
  })

  it('searches across columns', async () => {
    const user = userEvent.setup()
    renderTable()
    await user.type(screen.getByRole('searchbox', { name: /search patients/i }), 'Zed 0')
    expect(await screen.findByText('1–1 of 1')).toBeInTheDocument()
  })

  it('shows the bulk action bar for selected rows and clears it', async () => {
    const user = userEvent.setup()
    const onRun = vi.fn()
    renderTable({ selectable: true, bulkActions: [{ id: 'assign', label: 'Assign', onRun }] })
    await user.click(screen.getByRole('checkbox', { name: 'Select Zed 0' }))
    await user.click(screen.getByRole('checkbox', { name: 'Select Amy 1' }))
    expect(screen.getByText('2 selected')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Assign' }))
    expect(onRun).toHaveBeenCalledWith([
      expect.objectContaining({ id: 'r-0' }),
      expect.objectContaining({ id: 'r-1' }),
    ])
    await user.click(screen.getByRole('button', { name: 'Clear' }))
    await waitFor(() => expect(screen.queryByText('2 selected')).not.toBeInTheDocument())
  })

  it('opens a row with Enter', async () => {
    const user = userEvent.setup()
    const onRowClick = vi.fn()
    renderTable({ onRowClick })
    const row = screen.getAllByRole('row')[1] as HTMLElement
    row.focus()
    await user.keyboard('{Enter}')
    expect(onRowClick).toHaveBeenCalledWith(expect.objectContaining({ id: 'r-0' }))
  })
})

describe('view and sort helpers', () => {
  it('replaces the sort on click and adds a secondary sort on Shift+click', () => {
    const first = nextSort([], 'name', false)
    expect(first).toEqual([{ id: 'name', desc: false }])
    const both = nextSort(first, 'balance', true)
    expect(both).toEqual([
      { id: 'name', desc: false },
      { id: 'balance', desc: false },
    ])
    expect(nextSort(both, 'balance', true)).toEqual([
      { id: 'name', desc: false },
      { id: 'balance', desc: true },
    ])
    expect(nextSort(nextSort(both, 'balance', true), 'balance', true)).toEqual(first)
    expect(nextSort(both, 'balance', false)).toEqual([{ id: 'balance', desc: true }])
  })

  it('round-trips multi-sort through the URL format', () => {
    const sort = [
      { id: 'status', desc: false },
      { id: 'balance', desc: true },
    ]
    expect(formatSort(sort)).toBe('status:asc,balance:desc')
    expect(parseSort('status:asc,balance:desc')).toEqual(sort)
  })

  it('matches a view regardless of filter value order', () => {
    const view = { id: 'v', label: 'V', filters: { status: ['Pending', 'Active'] } }
    expect(
      viewMatches(view, { search: '', filters: { status: ['Active', 'Pending'] }, sort: [] }),
    ).toBe(true)
    expect(viewMatches(view, { search: 'x', filters: view.filters, sort: [] })).toBe(false)
  })

  it('moves a column id up or down and keeps unknown columns at the end', () => {
    expect(moveId(['a', 'b', 'c'], 'c', -1)).toEqual(['a', 'c', 'b'])
    expect(moveId(['a', 'b', 'c'], 'a', -1)).toEqual(['a', 'b', 'c'])
    expect(orderColumns(COLUMNS, ['balance']).map((column) => column.id)).toEqual([
      'balance',
      'name',
      'status',
    ])
  })
})

describe('DataTable advanced capabilities', () => {
  const views = [{ id: 'pending', label: 'Pending', filters: { status: ['Pending'] } }]

  it('shows built-in views with counts and applies one', async () => {
    const user = userEvent.setup()
    renderTable({ views })
    const group = screen.getByRole('list', { name: 'Saved views' })
    const pending = within(group).getByRole('button', { name: /Pending/ })
    expect(pending).toHaveTextContent('12')
    await user.click(pending)
    expect(pending).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('1–10 of 12')).toBeInTheDocument()
  })

  it('saves the current search as a user view and deletes it', async () => {
    const user = userEvent.setup()
    renderTable()
    await user.type(screen.getByRole('searchbox', { name: /search patients/i }), 'Zed')
    await screen.findByText('1–5 of 5')
    await user.click(screen.getByRole('button', { name: 'Save view' }))
    await user.type(await screen.findByRole('textbox', { name: 'View name' }), 'Zeds')
    await user.keyboard('{Enter}')
    const tab = await screen.findByRole('button', { name: /^Zeds/ })
    expect(tab).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: 'Delete view Zeds' }))
    expect(screen.queryByRole('button', { name: /^Zeds/ })).not.toBeInTheDocument()
  })

  it('sorts by two columns with Shift+click and numbers them', async () => {
    const user = userEvent.setup()
    renderTable()
    const status = screen.getByRole('columnheader', { name: /Status/ })
    const balance = screen.getByRole('columnheader', { name: /Balance/ })
    await user.click(within(status).getByRole('button'))
    await user.keyboard('{Shift>}')
    await user.click(within(balance).getByRole('button'))
    await user.keyboard('{/Shift}')
    expect(status).toHaveAttribute('aria-sort', 'ascending')
    expect(balance).toHaveAttribute('aria-sort', 'ascending')
    expect(within(balance).getByText(/sort priority/)).toBeInTheDocument()
  })

  it('offers to select every matching row after selecting the page', async () => {
    const user = userEvent.setup()
    const onRun = vi.fn()
    renderTable({ selectable: true, bulkActions: [{ id: 'assign', label: 'Assign', onRun }] })
    await user.click(screen.getByRole('checkbox', { name: 'Select all rows on this page' }))
    await user.click(await screen.findByRole('button', { name: 'Select all 25 matching' }))
    expect(screen.getByText('25 selected')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Assign' }))
    expect(onRun.mock.calls[0]?.[0]).toHaveLength(25)
  })

  it('moves between rows with j and k and selects with x', async () => {
    const user = userEvent.setup()
    renderTable({ selectable: true })
    const rows = screen.getAllByRole('row')
    ;(rows[1] as HTMLElement).focus()
    await user.keyboard('j')
    expect(rows[2]).toHaveFocus()
    await user.keyboard('x')
    expect(screen.getByRole('checkbox', { name: 'Select Amy 1' })).toBeChecked()
    await user.keyboard('k')
    expect(rows[1]).toHaveFocus()
  })

  it('jumps with Home and End and expands with ArrowRight', async () => {
    const user = userEvent.setup()
    renderTable({ renderExpanded: (row) => <p>Preview of {row.name}</p> })
    const rows = screen.getAllByRole('row')
    ;(rows[1] as HTMLElement).focus()
    await user.keyboard('{End}')
    expect(rows[10]).toHaveFocus()
    await user.keyboard('{Home}')
    expect(rows[1]).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByText('Preview of Zed 0')).toBeInTheDocument()
    ;(rows[1] as HTMLElement).focus()
    await user.keyboard('{ArrowLeft}')
    await waitFor(() =>
      expect(screen.queryByText('Preview of Zed 0')).not.toBeInTheDocument(),
    )
  })

  it('expands a row to show its inline preview', async () => {
    const user = userEvent.setup()
    renderTable({ renderExpanded: (row) => <p>Preview of {row.name}</p> })
    await user.click(screen.getByRole('button', { name: 'Expand Zed 0' }))
    expect(screen.getByText('Preview of Zed 0')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Collapse Zed 0' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })

  it('reorders columns from the Columns menu', async () => {
    const user = userEvent.setup()
    renderTable()
    await user.click(screen.getByRole('button', { name: 'Columns' }))
    await user.click(await screen.findByRole('button', { name: 'Move Balance up' }))
    const headers = screen.getAllByRole('columnheader').map((header) => header.textContent)
    const balanceAt = headers.findIndex((text) => text?.includes('Balance'))
    const statusAt = headers.findIndex((text) => text?.includes('Status'))
    expect(balanceAt).toBeGreaterThan(-1)
    expect(statusAt).toBeGreaterThan(-1)
    expect(balanceAt).toBeLessThan(statusAt)
  })

  it('exports visible columns in the current order', async () => {
    const user = userEvent.setup()
    const onExported = vi.fn()
    const exportSpy = vi.spyOn(await import('./exportTable'), 'exportTable').mockResolvedValue()
    renderTable({ onExported, exportName: 'patients' })
    await user.click(screen.getByRole('button', { name: 'Columns' }))
    await user.click(screen.getByRole('checkbox', { name: 'Balance' }))
    await user.keyboard('{Escape}')
    await user.click(screen.getByRole('button', { name: 'Export' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Export as CSV' }))
    await waitFor(() => expect(exportSpy).toHaveBeenCalled())
    const payload = exportSpy.mock.calls[0]?.[1] as { headers: string[]; rows: string[][] }
    expect(payload.headers).not.toContain('Balance')
    expect(payload.headers[0]).toBe('Patient')
    expect(onExported).toHaveBeenCalledWith('csv', 25)
    exportSpy.mockRestore()
  })

  it('persists user views under caresuite:v1:tables', async () => {
    const user = userEvent.setup()
    renderTable()
    await user.type(screen.getByRole('searchbox', { name: /search patients/i }), 'Amy')
    await screen.findByText(/of 5/)
    await user.click(screen.getByRole('button', { name: 'Save view' }))
    await user.type(await screen.findByRole('textbox', { name: 'View name' }), 'Amys')
    await user.keyboard('{Enter}')
    await screen.findByRole('button', { name: /^Amys/ })
    const raw = window.localStorage.getItem('caresuite:v1:tables')
    expect(raw).toBeTruthy()
    expect(raw).toContain('Amys')
  })

  it('totals the filtered rows in the footer', async () => {
    const user = userEvent.setup()
    const columns: DataTableColumn<Row>[] = COLUMNS.map((column) =>
      column.id === 'balance'
        ? { ...column, footer: (rows) => rows.reduce((sum, row) => sum + row.balance, 0) }
        : column,
    )
    renderTable({ columns })
    expect(screen.getByText('3000')).toBeInTheDocument()
    await user.type(screen.getByRole('searchbox', { name: /search patients/i }), 'Zed')
    expect(await screen.findByText('500')).toBeInTheDocument()
  })
})

describe('DataTable states', () => {
  it('shows an empty state', () => {
    renderTable({ data: [], empty: { title: 'No patients yet' } })
    expect(screen.getByText('No patients yet')).toBeInTheDocument()
  })

  it('shows an error with Retry', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    renderTable({ status: 'error', onRetry })
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalled()
  })

  it('shows "no results" with a way to clear when filters match nothing', async () => {
    const user = userEvent.setup()
    renderTable()
    await user.type(
      screen.getByRole('searchbox', { name: /search patients/i }),
      'nothing like this',
    )
    expect(await screen.findByText('No results match your filters')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(await screen.findByText('1–10 of 25')).toBeInTheDocument()
  })
})

describe('DataTable on a phone', () => {
  it('switches to cards with Load more', async () => {
    installMatchMedia({ width: 360, pointer: 'coarse' })
    const user = userEvent.setup()
    renderTable()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.getByText('Showing 10 of 25')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Load more' }))
    expect(screen.getByText('Showing 20 of 25')).toBeInTheDocument()
  })

  it('offers a Filters button that opens a sheet', async () => {
    installMatchMedia({ width: 360, pointer: 'coarse' })
    const user = userEvent.setup()
    renderTable()
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    expect(await screen.findByRole('dialog', { name: 'Filters' })).toBeInTheDocument()
  })

  it('exposes Columns and multi-sort Then by actions on cards', async () => {
    installMatchMedia({ width: 360, pointer: 'coarse' })
    const user = userEvent.setup()
    renderTable()
    expect(screen.getByRole('button', { name: 'Columns' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Sort' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Status, ascending' }))
    await user.click(screen.getByRole('button', { name: /Sort:/ }))
    expect(await screen.findByRole('menuitem', { name: /Then by Balance, ascending/ })).toBeInTheDocument()
  })

  it('navigates cards with j and expands details with ArrowRight', async () => {
    installMatchMedia({ width: 360, pointer: 'coarse' })
    const user = userEvent.setup()
    renderTable({ renderExpanded: (row) => <p>Card preview {row.name}</p> })
    const cards = document.querySelectorAll<HTMLElement>('[data-card-focus]')
    cards[0]?.focus()
    await user.keyboard('j')
    expect(cards[1]).toHaveFocus()
    cards[0]?.focus()
    await user.keyboard('{ArrowRight}')
    expect(await screen.findByText('Card preview Zed 0')).toBeInTheDocument()
  })
})
