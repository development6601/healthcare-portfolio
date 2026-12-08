import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState, type ReactNode } from 'react'
import { ChartCard } from '@/components/charts'
import { FormStepper } from '@/components/forms'
import {
  Accordion,
  CountBadge,
  DescriptionList,
  ProgressBar,
  StatusBadge,
  Tabs,
} from '@/components/ui'
import { MotionMax } from '@/motion'
import { installMatchMedia } from '@/test/matchMedia'
import { DiffView } from './DiffView'
import { KanbanBoard, type KanbanColumn, type KanbanMove } from './KanbanBoard'
import { KpiCard } from './KpiCard'
import { StatusPipeline } from './StatusPipeline'
import { Timeline } from './Timeline'

const wrap = (node: ReactNode) => render(<MotionMax>{node}</MotionMax>)

describe('KpiCard', () => {
  it('shows the final value, spells out the delta, and flags a good decrease', () => {
    wrap(
      <KpiCard
        label="Denial rate"
        value={7.2}
        format={(value) => `${value.toFixed(1)}%`}
        delta={{ percent: -8.9, goodWhen: 'down' }}
      />,
    )
    expect(screen.getByText('7.2%')).toBeInTheDocument()
    expect(screen.getByText('Down 8.9 percent')).toBeInTheDocument()
  })

  it('shows target progress and a footnote', () => {
    wrap(
      <KpiCard
        label="On-time starts"
        value={91}
        format={(value) => `${value}%`}
        target={{ value: 85 }}
        footnote="As of 9:42 AM"
      />,
    )
    expect(screen.getByText(/Target/)).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: /of target/i })).toBeInTheDocument()
    expect(screen.getByText('As of 9:42 AM')).toBeInTheDocument()
  })

  it('offers Retry when it failed to load', async () => {
    const onRetry = vi.fn()
    wrap(<KpiCard label="Revenue" value={0} status="error" onRetry={onRetry} />)
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalled()
  })

  it('becomes a button when it has a click-through', async () => {
    const onClick = vi.fn()
    wrap(<KpiCard label="Waiting" value={14} onClick={onClick} />)
    await userEvent.click(screen.getByRole('button', { name: /waiting/i }))
    expect(onClick).toHaveBeenCalled()
  })
})

describe('Tabs', () => {
  const items = [
    { value: 'a', label: 'Overview', content: <p>Overview panel</p> },
    { value: 'b', label: 'Visits', count: 3, content: <p>Visits panel</p> },
  ]

  it('switches panels with the keyboard', async () => {
    wrap(<Tabs label="Chart sections" items={items} />)
    expect(screen.getByText('Overview panel')).toBeInTheDocument()
    screen.getByRole('tab', { name: /overview/i }).focus()
    await userEvent.keyboard('{ArrowRight}')
    await waitFor(() => expect(screen.getByText('Visits panel')).toBeInTheDocument())
    expect(screen.getByRole('tab', { name: /visits/i })).toHaveAttribute('aria-selected', 'true')
  })

  it('reports the count in the tab name', () => {
    wrap(<Tabs label="Chart sections" items={items} />)
    expect(screen.getByRole('tab', { name: /visits/i })).toHaveTextContent('3')
  })
})

describe('Accordion', () => {
  it('expands and collapses a section', async () => {
    wrap(<Accordion items={[{ value: 'x', title: 'Allergies', content: 'Penicillin' }]} />)
    const trigger = screen.getByRole('button', { name: 'Allergies' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Penicillin')).toBeVisible()
  })
})

describe('small display components', () => {
  it('ProgressBar exposes its value and clamps', () => {
    wrap(<ProgressBar label="Intake" value={140} />)
    expect(screen.getByRole('progressbar', { name: 'Intake' })).toHaveAttribute(
      'aria-valuenow',
      '100',
    )
  })

  it('CountBadge caps large numbers and hides zero', () => {
    const { rerender } = wrap(<CountBadge count={120} label="open denials" />)
    expect(screen.getByRole('status', { name: '120 open denials' })).toHaveTextContent('99+')
    rerender(
      <MotionMax>
        <CountBadge count={0} label="open denials" />
      </MotionMax>,
    )
    return waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument())
  })

  it('StatusBadge swaps to the new status', async () => {
    function Harness() {
      const [status, setStatus] = useState('Pending')
      return (
        <>
          <StatusBadge status={status} />
          <button type="button" onClick={() => setStatus('Approved')}>
            Approve
          </button>
        </>
      )
    }
    wrap(<Harness />)
    await userEvent.click(screen.getByRole('button', { name: 'Approve' }))
    await waitFor(() => expect(screen.getByText('Approved')).toBeInTheDocument())
    await waitFor(() => expect(screen.queryByText('Pending')).not.toBeInTheDocument())
  })

  it('DescriptionList shows a placeholder for empty values', () => {
    wrap(<DescriptionList items={[{ label: 'Pharmacy', value: '' }]} />)
    expect(screen.getByLabelText('Not provided')).toBeInTheDocument()
  })
})

describe('Timeline and StatusPipeline', () => {
  it('Timeline marks critical events for screen readers', () => {
    wrap(
      <Timeline
        label="History"
        events={[{ id: '1', at: '09:45', title: 'Potassium verified', tone: 'critical' }]}
      />,
    )
    expect(screen.getByText('Critical:')).toBeInTheDocument()
  })

  it('StatusPipeline marks the current and completed stages', () => {
    const stages = [
      { id: 'a', label: 'Ordered' },
      { id: 'b', label: 'Collected' },
      { id: 'c', label: 'Released' },
    ]
    wrap(<StatusPipeline label="Lab order" stages={stages} current={1} />)
    const items = screen.getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('completed')
    expect(items[1]).toHaveAttribute('aria-current', 'step')
    expect(items[2]).toHaveTextContent('upcoming')
  })
})

describe('FormStepper', () => {
  const steps = [
    { id: 'a', label: 'Demographics' },
    { id: 'b', label: 'Insurance' },
    { id: 'c', label: 'Consent' },
  ]

  it('shows the full track on desktop and lets people go back', async () => {
    const onSelect = vi.fn()
    wrap(<FormStepper label="Registration" steps={steps} current={2} onSelect={onSelect} />)
    await userEvent.click(screen.getByRole('button', { name: 'Go back to Demographics' }))
    expect(onSelect).toHaveBeenCalledWith(0)
  })

  it('collapses to "Step 2 of 3" on phones', () => {
    installMatchMedia({ width: 360, pointer: 'coarse' })
    wrap(<FormStepper label="Registration" steps={steps} current={1} />)
    expect(screen.getByText('Step 2 of 3')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '67')
  })
})

interface Card {
  id: string
  name: string
}

const COLUMNS: KanbanColumn<Card>[] = [
  { id: 'new', title: 'New', cards: [{ id: 'c1', name: 'Beatrice Bell' }] },
  { id: 'seen', title: 'Seen', cards: [] },
  { id: 'closed', title: 'Closed', cards: [] },
]

describe('KanbanBoard', () => {
  const renderBoard = (onMove: (move: KanbanMove) => void) =>
    wrap(
      <KanbanBoard
        label="Referrals"
        columns={COLUMNS}
        cardLabel={(card) => card.name}
        renderCard={(card) => <span>{card.name}</span>}
        onMove={onMove}
        canMove={(_card, _from, to) =>
          to === 'closed' ? 'Only seen referrals can be closed.' : null
        }
      />,
    )

  it('moves a card through its "Move to" menu', async () => {
    const onMove = vi.fn()
    renderBoard(onMove)
    await userEvent.click(
      screen.getByRole('button', { name: 'Move Beatrice Bell to another column' }),
    )
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Move to Seen' }))
    expect(onMove).toHaveBeenCalledWith({
      cardId: 'c1',
      fromColumnId: 'new',
      toColumnId: 'seen',
      toIndex: 0,
    })
  })

  it('explains why a move is not allowed and does not move the card', async () => {
    const onMove = vi.fn()
    renderBoard(onMove)
    await userEvent.click(
      screen.getByRole('button', { name: 'Move Beatrice Bell to another column' }),
    )
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Move to Closed' }))
    expect(await screen.findByText(/Only seen referrals can be closed/)).toBeInTheDocument()
    expect(onMove).not.toHaveBeenCalled()
  })

  it('shows one column at a time on phones with a column switcher', () => {
    installMatchMedia({ width: 360, pointer: 'coarse' })
    renderBoard(vi.fn())
    expect(screen.getByRole('button', { name: 'New (1)' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Reorder/ })).not.toBeInTheDocument()
  })

  it('shows Retry when the board fails to load', () => {
    wrap(
      <KanbanBoard
        label="Referrals"
        columns={COLUMNS}
        status="error"
        onRetry={vi.fn()}
        cardLabel={(card) => card.name}
        renderCard={(card) => <span>{card.name}</span>}
        onMove={vi.fn()}
      />,
    )
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument()
  })
})

describe('DiffView', () => {
  it('marks added and removed lines with text, not only color', () => {
    wrap(<DiffView label="Changes" before={'a\nb'} after={'a\nc'} />)
    expect(screen.getByText('Before:')).toBeInTheDocument()
    expect(screen.getByText('After:')).toBeInTheDocument()
    expect(screen.getByText('2 changed lines')).toBeInTheDocument()
  })
})

describe('ChartCard', () => {
  const table = { columns: ['Month', 'Admissions'], rows: [['Jul', 412]] }

  it('toggles between the chart and a table of the same data', async () => {
    wrap(
      <ChartCard title="Admissions" table={table}>
        <div>chart goes here</div>
      </ChartCard>,
    )
    expect(screen.getByText('chart goes here')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'View as table' }))
    expect(await screen.findByRole('table')).toHaveTextContent('412')
    await userEvent.click(screen.getByRole('button', { name: 'View as chart' }))
    await waitFor(() => expect(screen.getByText('chart goes here')).toBeInTheDocument())
  })

  it('shows an insight line and downloads CSV of the table data', async () => {
    const exportSpy = vi.spyOn(await import('./exportTable'), 'exportTable').mockResolvedValue()
    wrap(
      <ChartCard
        title="Admissions"
        table={table}
        insight="ED visits up 18% vs last month"
        exportName="admissions"
      >
        <div>chart goes here</div>
      </ChartCard>,
    )
    expect(screen.getByText(/ED visits up 18%/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /download data/i }))
    await waitFor(() => expect(exportSpy).toHaveBeenCalled())
    expect(exportSpy.mock.calls[0]?.[0]).toBe('csv')
    exportSpy.mockRestore()
  })

  it('shows Retry on error and an empty message when there is no data', async () => {
    const onRetry = vi.fn()
    const { rerender } = wrap(
      <ChartCard title="Admissions" table={table} status="error" onRetry={onRetry}>
        <div />
      </ChartCard>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalled()
    await act(async () => {
      rerender(
        <MotionMax>
          <ChartCard title="Admissions" table={table} empty>
            <div />
          </ChartCard>
        </MotionMax>,
      )
    })
    expect(screen.getByText('No data for this period')).toBeInTheDocument()
  })
})
