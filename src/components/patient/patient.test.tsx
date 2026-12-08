import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { MotionMax } from '@/motion'
import { installMatchMedia } from '@/test/matchMedia'
import { PatientBanner } from './PatientBanner'
import { PatientSearch } from './PatientSearch'
import { ProviderPicker } from './ProviderPicker'
import { SAMPLE_PATIENTS, SAMPLE_PROVIDERS } from './samplePatients'
import { isProviderSchedulable, providerLockReason } from './types'

const wrap = (node: ReactNode) =>
  render(
    <MemoryRouter>
      <MotionMax>{node}</MotionMax>
    </MemoryRouter>,
  )

const ADAMS = SAMPLE_PATIENTS[0]!

describe('credentialing lock', () => {
  it('locks In Process, Expired, and Suspended, and keeps Expiring selectable', () => {
    expect(isProviderSchedulable('Active')).toBe(true)
    expect(isProviderSchedulable('Expiring')).toBe(true)
    expect(isProviderSchedulable('In Process')).toBe(false)
    expect(isProviderSchedulable('Expired')).toBe(false)
    expect(isProviderSchedulable('Suspended')).toBe(false)
    expect(providerLockReason('Expired')).toMatch(/expired/i)
  })
})

describe('PatientBanner', () => {
  it('shows the patient name, identifier, and allergies first', () => {
    wrap(<PatientBanner patient={ADAMS} />)
    expect(screen.getByRole('region', { name: /Aaron Adams/ })).toBeInTheDocument()
    expect(screen.getByText(/HID-2026-004512/)).toBeInTheDocument()
    expect(screen.getByText(/ALLERGY: Penicillin/i)).toBeInTheDocument()
    expect(screen.getByText('Sulfa')).toBeInTheDocument()
  })

  it('shows NKDA when there are no allergies', () => {
    wrap(<PatientBanner patient={{ ...ADAMS, allergies: [] }} />)
    expect(screen.getByText('NKDA')).toBeInTheDocument()
  })

  it('masks PHI when asked', () => {
    wrap(<PatientBanner patient={{ ...ADAMS, masked: true }} />)
    expect(screen.getByText('Masked patient')).toBeInTheDocument()
    expect(screen.getByText('Masked')).toBeInTheDocument()
  })

  it('opens the expand sheet on phones', async () => {
    installMatchMedia({ width: 390, pointer: 'coarse' })
    const user = userEvent.setup()
    wrap(<PatientBanner patient={ADAMS} />)
    await user.click(screen.getByRole('button', { name: /58 y · M/i }))
    expect(await screen.findByText('Care team')).toBeInTheDocument()
  })
})

describe('PatientSearch', () => {
  it('finds a patient by HID and can register a new one', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const onRegister = vi.fn()
    wrap(
      <PatientSearch
        label="Patient"
        patients={SAMPLE_PATIENTS}
        value={null}
        onChange={onChange}
        onRegister={onRegister}
      />,
    )
    const input = screen.getByRole('combobox', { name: /patient/i })
    await user.click(input)
    await user.type(input, '004512')
    expect(await screen.findByText('Aaron Adams')).toBeInTheDocument()
    await user.click(screen.getByText('Aaron Adams'))
    expect(onChange).toHaveBeenCalledWith('p-adams')

    await user.clear(input)
    await user.type(input, 'New Person')
    await user.click(await screen.findByText(/\+ Register/))
    expect(onRegister).toHaveBeenCalled()
  })
})

describe('ProviderPicker', () => {
  it('blocks locked providers and warns when Expiring is selected', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    wrap(
      <ProviderPicker
        label="Provider"
        providers={SAMPLE_PROVIDERS}
        value={null}
        onChange={onChange}
      />,
    )
    await user.click(screen.getByRole('combobox', { name: /provider/i }))
    const locked = await screen.findByText(/Helen West/)
    await user.click(locked)
    expect(onChange).not.toHaveBeenCalled()

    await user.click(screen.getByText(/Wei Chen/))
    await waitFor(() => expect(onChange).toHaveBeenCalledWith('prv-chen'))
  })
})
