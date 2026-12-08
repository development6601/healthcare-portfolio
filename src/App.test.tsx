import { render, screen } from '@testing-library/react'
import App from '@/App'

describe('App', () => {
  it('opens the component gallery at /app/dev/components by default', () => {
    window.history.pushState({}, '', '/app/dev/components')
    render(<App />)
    expect(screen.getByRole('navigation', { name: 'Dev pages' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Components' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByText(/doc 03 coverage/i)).toBeInTheDocument()
  })
})
