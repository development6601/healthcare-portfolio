import { cn } from './cn'

describe('cn', () => {
  it('lets the last conflicting class win', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4')
  })

  it('keeps custom font sizes and text colors together', () => {
    expect(cn('text-small', 'text-ink-500')).toBe('text-small text-ink-500')
  })

  it('replaces a conflicting custom font size', () => {
    expect(cn('text-body', 'text-small')).toBe('text-small')
  })

  it('skips falsy values', () => {
    const hidden = Math.random() > 2
    expect(cn('a', hidden && 'b', undefined, 'c')).toBe('a c')
  })
})
