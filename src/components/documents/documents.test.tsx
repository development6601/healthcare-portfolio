import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { MotionMax } from '@/motion'
import { installMatchMedia } from '@/test/matchMedia'
import { DocumentPreview } from './DocumentPreview'
import { PrintLayout } from './PrintLayout'

const wrap = (node: ReactNode) => render(<MotionMax>{node}</MotionMax>)

const facility = {
  name: 'Sunrise Medical Center',
  address: '100 Care Way, Springfield',
}

describe('PrintLayout', () => {
  it('renders the facility header and title', () => {
    wrap(
      <PrintLayout facility={facility} title="Discharge summary" subtitle="Aaron Adams">
        <p>Body</p>
      </PrintLayout>,
    )
    expect(screen.getAllByText('Sunrise Medical Center').length).toBeGreaterThan(0)
    expect(screen.getByRole('heading', { name: 'Discharge summary' })).toBeInTheDocument()
    expect(screen.getByText('Aaron Adams')).toBeInTheDocument()
  })
})

describe('DocumentPreview', () => {
  it('zooms and switches pages from the thumbnail rail', async () => {
    const user = userEvent.setup()
    wrap(
      <DocumentPreview
        title="Packet"
        pages={[
          <PrintLayout key="1" facility={facility} title="Page one">
            One
          </PrintLayout>,
          <PrintLayout key="2" facility={facility} title="Page two">
            Two
          </PrintLayout>,
        ]}
      />,
    )
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Zoom in' }))
    expect(screen.getByText('110%')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Page 2/i }))
    expect(screen.getAllByRole('heading', { name: 'Page two' }).length).toBeGreaterThan(0)
  })

  it('opens the pages sheet on phones', async () => {
    installMatchMedia({ width: 390, pointer: 'coarse' })
    const user = userEvent.setup()
    wrap(
      <DocumentPreview
        title="Packet"
        pages={[
          <PrintLayout key="1" facility={facility} title="Page one">
            One
          </PrintLayout>,
          <PrintLayout key="2" facility={facility} title="Page two">
            Two
          </PrintLayout>,
        ]}
      />,
    )
    await user.click(screen.getByRole('button', { name: /Pages/ }))
    expect(await screen.findByRole('dialog', { name: 'Pages' })).toBeInTheDocument()
  })
})
