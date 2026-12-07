import { render, screen } from '@testing-library/react'
import App from '@/App'

describe('App', () => {
  it('renders the token preview page', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'CareSuite design tokens' })).toBeInTheDocument()
    expect(screen.getByText(/CareSuite is running/)).toBeInTheDocument()
  })
})
