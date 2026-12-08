import type { RiskTier } from '@/components/ui/Tag'
import type { Sex } from '@/utils/format'

export interface PatientAllergy {
  substance: string
  /** Severe allergies use the critical badge. */
  severity: 'mild' | 'moderate' | 'severe'
  reaction?: string
}

export interface PatientContact {
  name: string
  relation: string
  phone: string
}

export interface PatientInsurance {
  payer: string
  plan: string
  memberId: string
}

export interface CareTeamMember {
  name: string
  role: string
}

/**
 * The fields every patient-scoped surface needs. Extra Quick View tabs can take optional arrays;
 * pages that do not have them yet leave them empty.
 */
export interface PatientRecord {
  id: string
  name: string
  /** ISO date of birth. */
  dateOfBirth: string
  sex: Sex
  hospitalId?: string
  mrn?: string
  phone?: string
  email?: string
  address?: string
  pcpName?: string
  coverage?: string
  allergies: PatientAllergy[]
  /** Flags such as "Fall risk" or "Care gap: 2". */
  flags?: string[]
  riskTier?: RiskTier
  contacts?: PatientContact[]
  insurance?: PatientInsurance[]
  careTeam?: CareTeamMember[]
  problems?: string[]
  medications?: string[]
  /** When true, name, DOB, and identifiers are masked and a Masked badge is shown. */
  masked?: boolean
}

export type CredentialingStatus = 'Active' | 'Expiring' | 'In Process' | 'Expired' | 'Suspended'

export interface ProviderRecord {
  id: string
  name: string
  /** Credentials after the name, for example "MD" or "DO, FACC". */
  credentials: string
  specialty: string
  credentialingStatus: CredentialingStatus
  npi?: string
}

/** Statuses that block scheduling until credentialing is Active again. */
export const LOCKED_CREDENTIALING: ReadonlySet<CredentialingStatus> = new Set([
  'In Process',
  'Expired',
  'Suspended',
])

export function isProviderSchedulable(status: CredentialingStatus): boolean {
  return !LOCKED_CREDENTIALING.has(status)
}

export function providerLockReason(status: CredentialingStatus): string | null {
  if (status === 'In Process') return 'Credentialing is still in process'
  if (status === 'Expired') return 'Credentials have expired'
  if (status === 'Suspended') return 'Credentials are suspended'
  return null
}
