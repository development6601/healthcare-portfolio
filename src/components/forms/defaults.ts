import type { Address } from './AddressFields'
import type { InsuranceCoverage } from './InsuranceFields'
import type { Option } from './options'

export const EMPTY_ADDRESS: Address = { line1: '', line2: '', city: '', state: '', zip: '' }

export const EMPTY_COVERAGE: InsuranceCoverage = {
  payer: '',
  planName: '',
  memberId: '',
  groupNumber: '',
  subscriberName: '',
  relationship: 'self',
  effectiveDate: null,
}

export const PAYER_OPTIONS: Option[] = [
  { value: 'medicare', label: 'Medicare' },
  { value: 'medicaid', label: 'Medicaid' },
  { value: 'horizon', label: 'Horizon Health Plan' },
  { value: 'aetna', label: 'Aetna' },
  { value: 'bcbs', label: 'Blue Cross Blue Shield' },
  { value: 'united', label: 'UnitedHealthcare' },
  { value: 'cigna', label: 'Cigna' },
  { value: 'humana', label: 'Humana' },
  { value: 'self-pay', label: 'Self-pay (no insurance)' },
]

export const RELATIONSHIP_OPTIONS: Option[] = [
  { value: 'self', label: 'Self' },
  { value: 'spouse', label: 'Spouse' },
  { value: 'child', label: 'Child' },
  { value: 'other', label: 'Other' },
]
