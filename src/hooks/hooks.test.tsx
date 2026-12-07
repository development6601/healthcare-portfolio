import { act, render, renderHook, screen } from '@testing-library/react'
import { installMatchMedia } from '@/test/matchMedia'
import { ViewportIndicator } from '@/components/dev/ViewportIndicator'
import { useBreakpoint, useMediaQuery, usePointer, useViewportSync, useVirtualKeyboard } from '.'

describe('useBreakpoint', () => {
  const cases = [
    { width: 320, breakpoint: 'base', device: 'isPhone' },
    { width: 639, breakpoint: 'base', device: 'isPhone' },
    { width: 640, breakpoint: 'sm', device: 'isPhone' },
    { width: 767, breakpoint: 'sm', device: 'isPhone' },
    { width: 768, breakpoint: 'md', device: 'isTablet' },
    { width: 1023, breakpoint: 'md', device: 'isTablet' },
    { width: 1024, breakpoint: 'lg', device: 'isDesktop' },
    { width: 1280, breakpoint: 'xl', device: 'isDesktop' },
    { width: 1536, breakpoint: '2xl', device: 'isDesktop' },
    { width: 1920, breakpoint: '3xl', device: 'isDesktop' },
  ] as const

  it.each(cases)('maps $width px to $breakpoint ($device)', ({ width, breakpoint, device }) => {
    installMatchMedia({ width })
    const { result } = renderHook(() => useBreakpoint())
    expect(result.current.breakpoint).toBe(breakpoint)
    expect(result.current.isPhone).toBe(device === 'isPhone')
    expect(result.current.isTablet).toBe(device === 'isTablet')
    expect(result.current.isDesktop).toBe(device === 'isDesktop')
  })

  it('updates when the viewport is resized', () => {
    const media = installMatchMedia({ width: 360 })
    const { result } = renderHook(() => useBreakpoint())
    expect(result.current.breakpoint).toBe('base')

    act(() => media.set({ width: 900 }))
    expect(result.current.breakpoint).toBe('md')

    act(() => media.set({ width: 1920 }))
    expect(result.current.breakpoint).toBe('3xl')
    expect(result.current.isAtLeast('xl')).toBe(true)
    expect(result.current.isAtLeast('3xl')).toBe(true)

    act(() => media.set({ width: 320 }))
    expect(result.current.isAtLeast('sm')).toBe(false)
  })
})

describe('useMediaQuery', () => {
  it('follows the query result', () => {
    const media = installMatchMedia({ width: 500 })
    const { result } = renderHook(() => useMediaQuery('(min-width: 600px)'))
    expect(result.current).toBe(false)
    act(() => media.set({ width: 700 }))
    expect(result.current).toBe(true)
  })
})

describe('usePointer', () => {
  it('reports fine by default and coarse on touch devices', () => {
    const media = installMatchMedia()
    const { result } = renderHook(() => usePointer())
    expect(result.current).toMatchObject({ pointer: 'fine', isFine: true, isCoarse: false })
    act(() => media.set({ pointer: 'coarse' }))
    expect(result.current).toMatchObject({ pointer: 'coarse', isFine: false, isCoarse: true })
  })
})

describe('useVirtualKeyboard and useViewportSync', () => {
  class FakeViewport extends EventTarget {
    height = 800
    offsetTop = 0
  }
  let viewport: FakeViewport

  beforeEach(() => {
    viewport = new FakeViewport()
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 })
    Object.defineProperty(window, 'visualViewport', { configurable: true, value: viewport })
  })

  afterEach(() => {
    Reflect.deleteProperty(window, 'visualViewport')
    document.documentElement.removeAttribute('data-keyboard')
    document.documentElement.style.removeProperty('--keyboard-inset')
  })

  const resizeViewport = (height: number, offsetTop = 0) =>
    act(() => {
      viewport.height = height
      viewport.offsetTop = offsetTop
      viewport.dispatchEvent(new Event('resize'))
    })

  it('detects the keyboard and ignores small browser-chrome changes', () => {
    const { result } = renderHook(() => useVirtualKeyboard())
    expect(result.current).toEqual({ isOpen: false, height: 0 })

    resizeViewport(500)
    expect(result.current).toEqual({ isOpen: true, height: 300 })

    resizeViewport(740)
    expect(result.current).toEqual({ isOpen: false, height: 0 })
  })

  it('is closed when visualViewport is not supported', () => {
    Reflect.deleteProperty(window, 'visualViewport')
    const { result } = renderHook(() => useVirtualKeyboard())
    expect(result.current.isOpen).toBe(false)
  })

  it('mirrors keyboard state onto the root element', () => {
    renderHook(() => useViewportSync())
    const root = document.documentElement
    expect(root.dataset.keyboard).toBe('closed')
    expect(root.style.getPropertyValue('--keyboard-inset')).toBe('0px')

    resizeViewport(480)
    expect(root.dataset.keyboard).toBe('open')
    expect(root.style.getPropertyValue('--keyboard-inset')).toBe('320px')
  })
})

describe('ViewportIndicator', () => {
  it('shows the current breakpoint and follows resizes', () => {
    const media = installMatchMedia({ width: 360, pointer: 'coarse' })
    render(<ViewportIndicator />)
    const chip = screen.getByTestId('viewport-indicator')
    expect(chip).toHaveTextContent('base')
    expect(chip).toHaveTextContent('coarse')

    act(() => media.set({ width: 1920, pointer: 'fine' }))
    expect(chip).toHaveTextContent('3xl')
    expect(chip).toHaveTextContent('fine')
  })
})
