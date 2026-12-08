import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MotionProvider } from '@/motion'
import { KanbanBoard, type KanbanColumn } from './KanbanBoard'
import { Timeline, type TimelineEvent } from './Timeline'

interface Card {
  id: string
  name: string
  amount: number
}

const COLUMNS: KanbanColumn<Card>[] = [
  {
    id: 'open',
    title: 'Open',
    limit: 1,
    cards: [
      { id: 'c1', name: 'Aaron Adams', amount: 100 },
      { id: 'c2', name: 'Beatrice Bell', amount: 250 },
    ],
  },
  { id: 'done', title: 'Done', limit: 3, cards: [] },
]

describe('KanbanBoard advanced capabilities', () => {
  it('shows WIP limits, warns when a column is over, and renders column totals', () => {
    render(
      <MotionProvider>
        <KanbanBoard
          label="Claims"
          columns={COLUMNS}
          renderCard={(card) => card.name}
          cardLabel={(card) => card.name}
          onMove={() => undefined}
          columnSummary={(cards) => `$${cards.reduce((sum, card) => sum + card.amount, 0)}`}
        />
      </MotionProvider>,
    )
    const open = screen.getByRole('region', { name: 'Open, 2 cards of a limit of 1' })
    expect(within(open).getByText('2/1')).toBeInTheDocument()
    expect(within(open).getByText('Over limit by 1')).toBeInTheDocument()
    expect(within(open).getByText('$350')).toBeInTheDocument()

    const done = screen.getByRole('region', { name: 'Done, 0 cards of a limit of 3' })
    expect(within(done).getByText('0/3')).toBeInTheDocument()
    expect(within(done).queryByText(/Over limit/)).not.toBeInTheDocument()
  })
})

const EVENTS: TimelineEvent[] = [
  { id: 'e3', at: 'Today 09:45', title: 'Result verified', type: 'Results' },
  { id: 'e2', at: 'Today 08:10', title: 'Note added', type: 'Notes' },
  { id: 'e1', at: 'Yesterday', title: 'Order placed', type: 'Orders' },
]

describe('Timeline type filter', () => {
  it('filters events by type and returns to All', async () => {
    const user = userEvent.setup()
    render(
      <MotionProvider>
        <Timeline label="History" events={EVENTS} filterable />
      </MotionProvider>,
    )
    const list = screen.getByRole('list', { name: 'History' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(3)

    await user.click(screen.getByRole('button', { name: 'Notes (1)' }))
    expect(screen.getByRole('button', { name: 'Notes (1)' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(within(list).queryByText('Order placed')).not.toBeInTheDocument()
    expect(within(list).getByText('Note added')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'All (3)' }))
    expect(await within(list).findByText('Order placed')).toBeInTheDocument()
  })

  it('hides the filter when not requested', () => {
    render(
      <MotionProvider>
        <Timeline label="History" events={EVENTS} />
      </MotionProvider>,
    )
    expect(screen.queryByRole('group', { name: 'Filter events by type' })).not.toBeInTheDocument()
  })
})
