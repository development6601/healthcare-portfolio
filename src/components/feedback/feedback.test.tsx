import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { ILLUSTRATIONS } from '@/assets/illustrations'
import { MotionMax } from '@/motion'
import { AlertBanner } from './AlertBanner'
import { EmptyState } from './EmptyState'
import { PermissionState } from './PermissionState'
import { PageSkeleton } from './skeletons'
import { toast, useToastStore } from './toast'
import { Toaster } from './Toaster'
import { TopLoadingBar } from './TopLoadingBar'

const wrap = (node: ReactNode) => render(<MotionMax>{node}</MotionMax>)

afterEach(() => {
  act(() => useToastStore.setState({ toasts: [] }))
})

describe('Toaster', () => {
  it('announces a toast and closes it when its action runs', async () => {
    const user = userEvent.setup()
    const onUndo = vi.fn()
    wrap(<Toaster />)

    act(() => {
      toast.success('Appointment cancelled', { action: { label: 'Undo', onClick: onUndo } })
    })

    const title = await screen.findByText('Appointment cancelled', {
      exact: false,
      selector: 'div',
    })
    expect(title).toHaveTextContent('Success: Appointment cancelled')
    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(onUndo).toHaveBeenCalled()

    await waitFor(() => expect(screen.queryByText('Appointment cancelled')).not.toBeInTheDocument())
  })

  it('keeps errors until they are closed and gives them a longer timer than successes', () => {
    act(() => {
      toast.success('Saved')
      toast.error('Could not save')
    })
    const [saved, failed] = useToastStore.getState().toasts
    expect(saved?.duration).toBe(5000)
    expect(failed?.duration).toBeGreaterThan(60 * 60 * 1000)
  })

  it('shows at most four toasts', () => {
    act(() => {
      for (let index = 0; index < 6; index += 1) toast.info(`Message ${index}`)
    })
    expect(useToastStore.getState().toasts).toHaveLength(4)
  })
})

describe('AlertBanner', () => {
  it('spells out its tone and collapses when dismissed', async () => {
    const user = userEvent.setup()
    const onDismiss = vi.fn()
    wrap(
      <AlertBanner tone="warning" onDismiss={onDismiss}>
        Scheduled maintenance tonight.
      </AlertBanner>,
    )
    expect(screen.getByRole('status')).toHaveTextContent('Warning: Scheduled maintenance tonight.')
    await user.click(screen.getByRole('button', { name: 'Dismiss banner' }))
    expect(onDismiss).toHaveBeenCalled()
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument())
  })
})

describe('PermissionState', () => {
  it('names the missing permission and offers Request access', async () => {
    const onRequestAccess = vi.fn()
    wrap(<PermissionState permission="claims.read" onRequestAccess={onRequestAccess} />)
    expect(screen.getByText('claims.read')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Request access' }))
    expect(onRequestAccess).toHaveBeenCalled()
  })
})

describe('EmptyState illustrations', () => {
  it('has 20 decorative scenes and renders one without exposing it to screen readers', () => {
    expect(Object.keys(ILLUSTRATIONS)).toHaveLength(20)
    const { container } = wrap(<EmptyState illustration="no-patients" title="No patients yet" />)
    expect(screen.getByRole('heading', { name: 'No patients yet' })).toBeInTheDocument()
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })
})

describe('skeletons and loading bar', () => {
  it('announces loading once for a whole page skeleton', () => {
    wrap(<PageSkeleton />)
    expect(screen.getAllByText('Loading page')).toHaveLength(1)
  })

  it('shows the top bar only while active', () => {
    const { rerender } = wrap(<TopLoadingBar active />)
    expect(screen.getByRole('progressbar', { name: 'Loading', hidden: true })).toHaveAttribute(
      'aria-hidden',
      'false',
    )
    rerender(
      <MotionMax>
        <TopLoadingBar active={false} />
      </MotionMax>,
    )
    expect(screen.getByRole('progressbar', { hidden: true })).toHaveAttribute('aria-hidden', 'true')
  })
})
