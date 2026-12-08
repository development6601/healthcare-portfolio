import { DatePicker } from './DatePicker'
import { PAYER_OPTIONS, RELATIONSHIP_OPTIONS } from './defaults'
import { FieldRow } from './FormLayout'
import { Input } from './Input'
import { Select } from './Select'

export interface InsuranceCoverage {
  payer: string
  planName: string
  memberId: string
  groupNumber: string
  subscriberName: string
  relationship: string
  effectiveDate: Date | null
}

interface InsuranceFieldsProps {
  value: InsuranceCoverage
  onChange: (value: InsuranceCoverage) => void
  errors?: Partial<Record<keyof InsuranceCoverage, string>>
  submitCount?: number
  required?: boolean
}

/** Primary coverage: payer, plan, member and group IDs, subscriber, and effective date. */
export function InsuranceFields({
  value,
  onChange,
  errors,
  submitCount,
  required,
}: InsuranceFieldsProps) {
  const set = <K extends keyof InsuranceCoverage>(key: K, next: InsuranceCoverage[K]) =>
    onChange({ ...value, [key]: next })
  const selfPay = value.payer === 'self-pay'

  return (
    <div className="flex flex-col gap-4">
      <FieldRow columns={2}>
        <Select
          label="Insurance carrier"
          required={required}
          options={PAYER_OPTIONS}
          value={value.payer}
          error={errors?.payer}
          submitCount={submitCount}
          onValueChange={(next) => set('payer', next)}
        />
        <Input
          label="Plan name"
          autoComplete="off"
          disabled={selfPay}
          value={value.planName}
          error={errors?.planName}
          submitCount={submitCount}
          onChange={(event) => set('planName', event.target.value)}
        />
      </FieldRow>
      <FieldRow columns={3}>
        <Input
          label="Member ID"
          autoComplete="off"
          autoCapitalize="characters"
          required={required && !selfPay}
          disabled={selfPay}
          value={value.memberId}
          error={errors?.memberId}
          submitCount={submitCount}
          onChange={(event) => set('memberId', event.target.value.toUpperCase())}
        />
        <Input
          label="Group number"
          autoComplete="off"
          autoCapitalize="characters"
          disabled={selfPay}
          value={value.groupNumber}
          error={errors?.groupNumber}
          submitCount={submitCount}
          onChange={(event) => set('groupNumber', event.target.value.toUpperCase())}
        />
        <DatePicker
          label="Coverage effective date"
          disabled={selfPay}
          value={value.effectiveDate}
          error={errors?.effectiveDate}
          submitCount={submitCount}
          onChange={(next) => set('effectiveDate', next)}
        />
      </FieldRow>
      <FieldRow columns={2}>
        <Input
          label="Subscriber name"
          autoComplete="off"
          disabled={selfPay}
          value={value.subscriberName}
          error={errors?.subscriberName}
          submitCount={submitCount}
          onChange={(event) => set('subscriberName', event.target.value)}
        />
        <Select
          label="Relationship to subscriber"
          options={RELATIONSHIP_OPTIONS}
          disabled={selfPay}
          value={value.relationship}
          error={errors?.relationship}
          submitCount={submitCount}
          onValueChange={(next) => set('relationship', next)}
        />
      </FieldRow>
    </div>
  )
}
