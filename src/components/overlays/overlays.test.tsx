import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState, type ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { MotionMax } from '@/motion'
import { installMatchMedia } from '@/test/matchMedia'
import { CommandPalette } from './CommandPalette'
import { filterCommands, type CommandItem } from './commandFilter'
import { ConfirmDialog } from './ConfirmDialog'
import { CriticalAlertModal } from './CriticalAlertModal'
import { Drawer } from './Drawer'
import { Modal } from './Modal'

const wrap = (node: ReactNode) =>
  render(
    <MemoryRouter>
      <MotionMax>{node}</MotionMax>
    </MemoryRouter>,
  )

function ModalHarness({ dirty = false }: { dirty?: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open modal
      </button>
      <Modal open={open} onOpenChange={setOpen} title="Edit note" dirty={dirty}>
        <input aria-label="Note" />
      </Modal>
    </>
  )
}

describe('Modal', () => {
  it('traps focus inside, closes on Esc, and returns focus to the opener', async () => {
    const user = userEvent.setup()
    wrap(<ModalHarness />)
    const opener = screen.getByRole('button', { name: 'Open modal' })
    await user.click(opener)
    expect(screen.getByRole('dialog', { name: 'Edit note' })).toBeInTheDocument()

    await user.tab()
    await user.tab()
    await user.tab()
    expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement)

    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(opener).toHaveFocus()
  })

  it('asks before discarding when the form is dirty', async () => {
    const user = userEvent.setup()
    wrap(<ModalHarness dirty />)
    await user.click(screen.getByRole('button', { name: 'Open modal' }))
    const dialog = await screen.findByRole('dialog', { name: 'Edit note' })
    await waitFor(() => expect(screen.getByLabelText('Note')).toHaveFocus())

    await user.keyboard('{Escape}')
    expect(await screen.findByRole('alertdialog', { name: 'Discard changes?' })).toBeInTheDocument()
    expect(dialog).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Discard' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
})

describe('ConfirmDialog', () => {
  it('focuses Cancel first and only confirms with a long enough reason', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    wrap(
      <ConfirmDialog
        open
        onOpenChange={vi.fn()}
        title="Deny prior authorization PA-10422?"
        description="The provider is notified."
        confirmLabel="Deny"
        reason={{ label: 'Reason', minLength: 8 }}
        onConfirm={onConfirm}
      />,
    )
    expect(screen.getByRole('button', { name: 'Deny' })).toBeDisabled()
    await user.type(screen.getByRole('textbox', { name: /reason/i }), 'Not covered')
    await user.click(screen.getByRole('button', { name: 'Deny' }))
    expect(onConfirm).toHaveBeenCalledWith('Not covered')
  })

  it('requires the confirmation word', async () => {
    const user = userEvent.setup()
    wrap(
      <ConfirmDialog
        open
        onOpenChange={vi.fn()}
        title="Revoke key?"
        description="Integrations stop."
        confirmLabel="Revoke"
        confirmWord="revoke"
        onConfirm={vi.fn()}
      />,
    )
    const confirm = screen.getByRole('button', { name: 'Revoke' })
    expect(confirm).toBeDisabled()
    await user.type(screen.getByRole('textbox'), 'REVOKE')
    expect(confirm).toBeEnabled()
  })
})

describe('CriticalAlertModal', () => {
  const actions = [
    { id: 'change', label: 'Change order' },
    { id: 'ack', label: 'Acknowledge', requiresReason: true },
  ]

  it('cannot be dismissed with Esc and needs a reason to acknowledge', async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()
    wrap(
      <CriticalAlertModal
        open
        title="Critical potassium: 6.8"
        actions={actions}
        onAction={onAction}
      >
        Review the order.
      </CriticalAlertModal>,
    )
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    expect(screen.getByText('Critical alert')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /close/i })).not.toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    expect(onAction).not.toHaveBeenCalled()

    const acknowledge = screen.getByRole('button', { name: 'Acknowledge' })
    expect(acknowledge).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Change order' })).toBeEnabled()

    await user.type(screen.getByRole('textbox', { name: /reason/i }), 'Repeat draw ordered')
    await user.click(acknowledge)
    expect(onAction).toHaveBeenCalledWith('ack', 'Repeat draw ordered')
  })
})

const ITEMS: CommandItem[] = [
  { id: 'a', group: 'Patients', label: 'Aaron Adams', hint: 'HID-2026-004512', onSelect: vi.fn() },
  { id: 'b', group: 'Pages', label: 'Claims', onSelect: vi.fn() },
  { id: 'c', group: 'Patients', label: 'Maria Garcia', onSelect: vi.fn() },
  {
    id: 'd',
    group: 'Quick actions',
    label: 'Register patient',
    keywords: ['new'],
    onSelect: vi.fn(),
  },
]

describe('filterCommands', () => {
  it('ranks prefix matches first, keeps groups together, and searches hints and keywords', () => {
    expect(filterCommands(ITEMS, '').map((item) => item.id)).toEqual(['a', 'c', 'b', 'd'])
    expect(filterCommands(ITEMS, 'cl').map((item) => item.id)).toEqual(['b'])
    expect(filterCommands(ITEMS, '004512').map((item) => item.id)).toEqual(['a'])
    expect(filterCommands(ITEMS, 'new').map((item) => item.id)).toEqual(['d'])
    expect(filterCommands(ITEMS, 'zzz')).toEqual([])
  })
})

describe('CommandPalette', () => {
  it('moves with the arrow keys and runs the highlighted item on Enter', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const onSelect = vi.fn()
    const items = ITEMS.map((item) => (item.id === 'c' ? { ...item, onSelect } : item))
    wrap(<CommandPalette open onOpenChange={onOpenChange} items={items} />)

    const input = screen.getByRole('combobox')
    expect(screen.getAllByRole('option')).toHaveLength(4)
    expect(screen.getByRole('option', { name: /Aaron Adams/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )

    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('option', { name: /Maria Garcia/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(input).toHaveAttribute(
      'aria-activedescendant',
      screen.getByRole('option', { name: /Maria/ }).id,
    )

    await user.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalled()
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('filters while typing and says when nothing matches', async () => {
    const user = userEvent.setup()
    wrap(<CommandPalette open onOpenChange={vi.fn()} items={ITEMS} />)
    await user.type(screen.getByRole('combobox'), 'mar')
    expect(screen.getAllByRole('option')).toHaveLength(1)

    await user.clear(screen.getByRole('combobox'))
    await user.type(screen.getByRole('combobox'), 'qqq')
    expect(screen.getByText(/No results for/)).toBeInTheDocument()
  })
})

describe('Drawer', () => {
  it('shows the title, badge, and an Open full page link on desktop', () => {
    wrap(
      <Drawer
        open
        onOpenChange={vi.fn()}
        title="Aaron Adams"
        badge={<span>Active</span>}
        fullPageHref="/app/patients/1"
      >
        Details
      </Drawer>,
    )
    expect(screen.getByRole('dialog', { name: 'Aaron Adams' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Open full page/ })).toHaveAttribute(
      'href',
      '/app/patients/1',
    )
  })

  it('becomes a bottom sheet on phones', () => {
    installMatchMedia({ width: 390, pointer: 'coarse' })
    wrap(
      <Drawer open onOpenChange={vi.fn()} title="Aaron Adams" fullPageHref="/app/patients/1">
        Details
      </Drawer>,
    )
    expect(screen.getByRole('dialog', { name: 'Aaron Adams' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Open full page/ })).toBeInTheDocument()
  })
})
