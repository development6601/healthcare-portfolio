import { FieldRow } from './FormLayout'
import { Input } from './Input'
import { Select } from './Select'
import { US_STATE_OPTIONS } from './usStates'

export interface Address {
  line1: string
  line2: string
  city: string
  state: string
  zip: string
}

interface AddressFieldsProps {
  value: Address
  onChange: (value: Address) => void
  errors?: Partial<Record<keyof Address, string>>
  submitCount?: number
  /** Prefixes labels, for example "Billing" gives "Billing street address". */
  labelPrefix?: string
  required?: boolean
}

/** US mailing address with the right autofill tokens and a numeric ZIP keyboard. */
export function AddressFields({
  value,
  onChange,
  errors,
  submitCount,
  labelPrefix,
  required,
}: AddressFieldsProps) {
  const name = (text: string) => (labelPrefix ? `${labelPrefix} ${text.toLowerCase()}` : text)
  const set = <K extends keyof Address>(key: K, next: Address[K]) =>
    onChange({ ...value, [key]: next })

  return (
    <div className="flex flex-col gap-4">
      <FieldRow columns={2}>
        <Input
          label={name('Street address')}
          autoComplete="address-line1"
          required={required}
          value={value.line1}
          error={errors?.line1}
          submitCount={submitCount}
          onChange={(event) => set('line1', event.target.value)}
        />
        <Input
          label={name('Apt, suite, unit')}
          autoComplete="address-line2"
          value={value.line2}
          error={errors?.line2}
          submitCount={submitCount}
          onChange={(event) => set('line2', event.target.value)}
        />
      </FieldRow>
      <FieldRow columns={3}>
        <Input
          label={name('City')}
          autoComplete="address-level2"
          required={required}
          value={value.city}
          error={errors?.city}
          submitCount={submitCount}
          onChange={(event) => set('city', event.target.value)}
        />
        <Select
          label={name('State')}
          required={required}
          options={US_STATE_OPTIONS}
          value={value.state}
          error={errors?.state}
          submitCount={submitCount}
          onValueChange={(next) => set('state', next)}
        />
        <Input
          label={name('ZIP code')}
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={10}
          required={required}
          value={value.zip}
          error={errors?.zip}
          submitCount={submitCount}
          onChange={(event) => set('zip', event.target.value.replace(/[^\d-]/g, ''))}
        />
      </FieldRow>
    </div>
  )
}
