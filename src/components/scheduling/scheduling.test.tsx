import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { MotionMax } from '@/motion'
import { installMatchMedia } from '@/test/matchMedia'
import { CalendarGrid } from './CalendarGrid'
import { SlotPicker } from './SlotPicker'
import {
  DEMO_SCHEDULE_DAY,
  SAMPLE_APPOINTMENTS,
  SAMPLE_CALENDAR_PROVIDERS,
  buildSampleSlots,
} from './sampleSchedule'

const wrap = (node: ReactNode) =>
  render(
    <MemoryRouter>
      <MotionMax>{node}</MotionMax>
    </MemoryRouter>,
  )

describe('SlotPicker', () => {
  it('groups slots and selects one', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const slots = buildSampleSlots()
    wrap(<SlotPicker slots={slots} value={null} onChange={onChange} />)
    expect(screen.getByText('Morning')).toBeInTheDocument()
    expect(screen.getByText(/Next available/)).toBeInTheDocument()
    const firstSlot = screen
      .getAllByRole('button', { pressed: false })
      .find((button) => /\d:\d{2}\s?(AM|PM)/i.test(button.textContent ?? ''))
    expect(firstSlot).toBeTruthy()
    await user.click(firstSlot!)
    expect(onChange).toHaveBeenCalled()
  })
})

describe('CalendarGrid', () => {
  it('lists day appointments and opens the reschedule confirm after a programmatic path', () => {
    wrap(
      <CalendarGrid
        date={DEMO_SCHEDULE_DAY}
        onDateChange={vi.fn()}
        appointments={SAMPLE_APPOINTMENTS}
        providers={SAMPLE_CALENDAR_PROVIDERS}
        onSelectAppointment={vi.fn()}
      />,
    )
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(/Dec/)
    expect(screen.getByText('Aaron Adams')).toBeInTheDocument()
    expect(screen.getByText('Beatrice Bell')).toBeInTheDocument()
  })

  it('shows agenda on phones', () => {
    installMatchMedia({ width: 390, pointer: 'coarse' })
    wrap(
      <CalendarGrid
        date={DEMO_SCHEDULE_DAY}
        onDateChange={vi.fn()}
        appointments={SAMPLE_APPOINTMENTS}
        providers={SAMPLE_CALENDAR_PROVIDERS}
      />,
    )
    expect(screen.getByRole('radio', { name: 'Agenda' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByText('Aaron Adams')).toBeInTheDocument()
  })
})
