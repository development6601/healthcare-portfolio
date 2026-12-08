import { act, render, renderHook, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { MotionProvider } from '@/motion'
import { Combobox } from './Combobox'
import { Input } from './Input'
import { applyMask, unmask } from './mask'
import { SSNInput } from './MaskedInput'
import { OTPInput } from './OTPInput'
import type { Option } from './options'
import { Select } from './Select'
import { useFormDraft } from './useFormDraft'

const PLANS: Option[] = [
  { value: 'ppo', label: 'PPO' },
  { value: 'hmo', label: 'HMO' },
  { value: 'epo', label: 'EPO' },
]

function renderWithMotion(ui: React.ReactElement) {
  return render(<MotionProvider>{ui}</MotionProvider>)
}

describe('mask utilities', () => {
  it('formats and unformats an SSN', () => {
    expect(applyMask('123456789', '###-##-####')).toBe('123-45-6789')
    expect(unmask('123-45-6789', '###-##-####')).toBe('123456789')
  })

  it('adds literals only when another character follows', () => {
    expect(applyMask('123', '###-##-####')).toBe('123')
    expect(applyMask('1234', '###-##-####')).toBe('123-4')
  })

  it('ignores characters that do not fit the slot', () => {
    expect(unmask('12a', '###')).toBe('12')
  })
})

describe('Input', () => {
  it('wires the label, helper text, and error to the control', () => {
    renderWithMotion(
      <Input
        label="First name"
        helperText="As on your ID"
        error="Enter a first name."
        value=""
        onChange={() => undefined}
      />,
    )
    const input = screen.getByLabelText('First name')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    const describedBy = input.getAttribute('aria-describedby') ?? ''
    expect(describedBy.split(' ').length).toBeGreaterThan(0)
    expect(screen.getByText('Enter a first name.')).toBeInTheDocument()
    expect(document.getElementById(describedBy.split(' ').at(-1) ?? '')).not.toBeNull()
  })

  it('marks required fields', () => {
    renderWithMotion(<Input label="Last name" required value="" onChange={() => undefined} />)
    expect(screen.getByLabelText(/Last name/)).toBeRequired()
  })
})

describe('SSNInput', () => {
  it('formats while typing', async () => {
    const user = userEvent.setup()
    function Harness() {
      const [value, setValue] = useState('')
      return <SSNInput label="SSN" value={value} onValueChange={setValue} />
    }
    renderWithMotion(<Harness />)
    await user.type(screen.getByLabelText('SSN'), '123456789')
    expect(screen.getByLabelText('SSN')).toHaveValue('123-45-6789')
  })
})

describe('OTPInput', () => {
  it('fills every box on paste and reports completion once', async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn()
    function Harness() {
      const [value, setValue] = useState('')
      return <OTPInput label="Code" value={value} onChange={setValue} onComplete={onComplete} />
    }
    renderWithMotion(<Harness />)
    const boxes = screen.getAllByRole('textbox')
    expect(boxes).toHaveLength(6)
    await user.click(boxes[0] as HTMLElement)
    await user.paste('482913')
    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(onComplete).toHaveBeenCalledWith('482913')
    expect(boxes.map((box) => (box as HTMLInputElement).value).join('')).toBe('482913')
  })

  it('advances focus as digits are typed', async () => {
    const user = userEvent.setup()
    function Harness() {
      const [value, setValue] = useState('')
      return <OTPInput label="Code" value={value} onChange={setValue} />
    }
    renderWithMotion(<Harness />)
    const boxes = screen.getAllByRole('textbox')
    await user.click(boxes[0] as HTMLElement)
    await user.keyboard('12')
    expect(boxes[2]).toHaveFocus()
  })
})

describe('Select', () => {
  it('opens with the keyboard and selects an option', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    renderWithMotion(
      <Select label="Plan type" value="" onValueChange={onValueChange} options={PLANS} />,
    )
    await user.tab()
    await user.keyboard('{Enter}')
    await user.keyboard('{ArrowDown}{Enter}')
    await waitFor(() => expect(onValueChange).toHaveBeenCalled())
  })
})

describe('Combobox', () => {
  it('filters as you type and selects with Enter while keeping focus in the input', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderWithMotion(<Combobox label="Plan" value={null} onChange={onChange} options={PLANS} />)
    const input = screen.getByRole('combobox')
    await user.click(input)
    await user.type(input, 'h')
    expect(await screen.findByRole('option', { name: /HMO/ })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: /PPO/ })).not.toBeInTheDocument()
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ value: 'hmo' }))
  })

  it('shows the empty message when nothing matches', async () => {
    const user = userEvent.setup()
    renderWithMotion(
      <Combobox
        label="Plan"
        value={null}
        onChange={() => undefined}
        options={PLANS}
        emptyMessage="No plans found"
      />,
    )
    await user.type(screen.getByRole('combobox'), 'zzz')
    expect(await screen.findByText('No plans found')).toBeInTheDocument()
  })
})

describe('useFormDraft', () => {
  beforeEach(() => window.localStorage.clear())

  it('saves changed values after a pause, offers them on the next open, and clears', () => {
    vi.useFakeTimers()
    try {
      const { result, rerender } = renderHook(({ step }) => useFormDraft('wizard', { step }), {
        initialProps: { step: 0 },
      })
      expect(result.current.initialDraft).toBeNull()
      act(() => vi.advanceTimersByTime(1000))
      expect(result.current.savedAt).toBeNull()

      rerender({ step: 2 })
      act(() => vi.advanceTimersByTime(1000))
      expect(result.current.savedAt).toBeInstanceOf(Date)

      const reopened = renderHook(() => useFormDraft('wizard', { step: 0 }))
      expect(reopened.result.current.initialDraft).toEqual({ step: 2 })

      act(() => reopened.result.current.clear())
      expect(window.localStorage.getItem('caresuite:v1:drafts:wizard')).toBeNull()
    } finally {
      vi.useRealTimers()
    }
  })
})
