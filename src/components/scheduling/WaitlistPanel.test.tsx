import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MotionMax } from '@/motion'
import { SAMPLE_WAITLIST, WaitlistPanel } from '@/components/scheduling'

function wrap(ui: React.ReactNode) {
  return render(<MotionMax>{ui}</MotionMax>)
}

describe('WaitlistPanel', () => {
  it('lists waitlist patients and offers a slot', async () => {
    const user = userEvent.setup()
    const onOfferSlot = vi.fn()
    wrap(<WaitlistPanel entries={SAMPLE_WAITLIST} onOfferSlot={onOfferSlot} />)
    expect(screen.getByRole('heading', { name: 'Waitlist' })).toBeInTheDocument()
    expect(screen.getByText('Beatrice Bell')).toBeInTheDocument()
    await user.click(screen.getAllByRole('button', { name: 'Offer slot' })[0]!)
    expect(onOfferSlot).toHaveBeenCalledWith('wait-1')
  })

  it('shows empty and loading states', () => {
    const { rerender } = wrap(<WaitlistPanel entries={[]} loading />)
    expect(screen.getByRole('status', { name: 'Loading waitlist' })).toBeInTheDocument()
    rerender(
      <MotionMax>
        <WaitlistPanel entries={[]} />
      </MotionMax>,
    )
    expect(screen.getByText('Waitlist is empty')).toBeInTheDocument()
  })
})
