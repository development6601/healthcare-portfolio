import { act, render, renderHook, screen } from '@testing-library/react'
import type { Variants } from 'motion/react'
import { useMotionPrefsStore } from './motionPrefsStore'
import { cssEase, duration, ease, stagger, toMs } from './tokens'
import { CountUp, DrawCheck } from './transitions'
import { useMotionPrefs } from './useMotionPrefs'
import { reducedVariants, variants, type VariantName } from './variants'

type VariantFn = (custom?: number) => Record<string, unknown>

const names = Object.keys(variants) as VariantName[]

beforeEach(() => {
  act(() => useMotionPrefsStore.getState().setReduceMotion(false))
})

describe('tokens', () => {
  it('converts seconds to milliseconds and easings to CSS', () => {
    expect(toMs(duration.moderate)).toBe(280)
    expect(toMs(duration.instant)).toBe(80)
    expect(cssEase(ease.standard)).toBe('cubic-bezier(0.2, 0.8, 0.2, 1)')
  })
})

describe('variants', () => {
  it('has a reduced counterpart for every variant', () => {
    expect(Object.keys(reducedVariants).sort()).toEqual([...names].sort())
  })

  it('never moves or scales in reduced variants', () => {
    const forbidden = ['x', 'y', 'scale', 'rotate']
    for (const name of names) {
      for (const state of Object.values(reducedVariants[name] as Variants)) {
        if (typeof state === 'function') continue
        const keys = Object.keys(state as object)
        expect(
          keys.filter((key) => forbidden.includes(key)),
          name,
        ).toEqual([])
      }
    }
  })

  it('staggers list items and caps the delay after the 8th item', () => {
    const visible = variants.listStagger.visible as VariantFn
    const delayOf = (index: number) => (visible(index).transition as { delay: number }).delay
    expect(delayOf(0)).toBe(0)
    expect(delayOf(3)).toBeCloseTo(3 * stagger.list)
    expect(delayOf(20)).toBeCloseTo(stagger.listMaxItems * stagger.list)
  })

  it('slides wizard steps in the direction of travel', () => {
    const hidden = variants.wizardStep.hidden as VariantFn
    const exit = variants.wizardStep.exit as VariantFn
    expect(hidden(1).x).toBe(24)
    expect(hidden(-1).x).toBe(-24)
    expect(exit(1).x).toBe(-24)
    expect(exit(-1).x).toBe(24)
  })

  it('pulses the critical border twice and never faster than 3 flashes per second', () => {
    const pulse = variants.pulseCritical.pulse as {
      opacity: number[]
      transition: { duration: number }
    }
    const lowPoints = pulse.opacity.filter((value) => value < 1).length
    expect(lowPoints).toBe(2)
    expect(lowPoints / pulse.transition.duration).toBeLessThanOrEqual(3)
  })
})

describe('useMotionPrefs', () => {
  it('uses full variants by default', () => {
    const { result } = renderHook(() => useMotionPrefs())
    expect(result.current.reduce).toBe(false)
    expect(result.current.variants).toBe(variants)
  })

  it('switches to reduced variants when the in-app preference is on', () => {
    const { result } = renderHook(() => useMotionPrefs())
    act(() => result.current.setUserReduce(true))
    expect(result.current.userReduce).toBe(true)
    expect(result.current.reduce).toBe(true)
    expect(result.current.variants).toBe(reducedVariants)
  })
})

describe('CountUp', () => {
  it('shows the final formatted value immediately with reduced motion', () => {
    act(() => useMotionPrefsStore.getState().setReduceMotion(true))
    const { container } = render(<CountUp value={1240} />)
    expect(container.querySelector('[aria-hidden="true"]')?.textContent).toBe('1,240')
    expect(screen.getByText('1,240', { selector: '.sr-only' })).toBeInTheDocument()
  })

  it('uses a custom formatter', () => {
    act(() => useMotionPrefsStore.getState().setReduceMotion(true))
    const { container } = render(<CountUp value={8.1} format={(n) => `${n.toFixed(1)}%`} />)
    expect(container.querySelector('[aria-hidden="true"]')?.textContent).toBe('8.1%')
  })
})

describe('DrawCheck', () => {
  it('is hidden from assistive tech without a label and named with one', () => {
    const { container, rerender } = render(<DrawCheck />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    rerender(<DrawCheck label="Payment received" />)
    expect(screen.getByRole('img', { name: 'Payment received' })).toBeInTheDocument()
  })
})
