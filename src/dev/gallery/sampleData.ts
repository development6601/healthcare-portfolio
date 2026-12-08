import type { Option } from '@/components/forms'

/** Demo cast and IDs from docs/frontend/foundation/05-mock-data-and-frontend-state.md. */
const PATIENTS: Option[] = [
  {
    value: 'p-adams',
    label: 'Aaron Adams',
    code: 'HID-2026-004512',
    description: '58 y · M · DOB Jun 14, 1968',
  },
  {
    value: 'p-bell',
    label: 'Beatrice Bell',
    code: 'MRN-118204',
    description: '52 y · F · DOB Mar 3, 1974',
  },
  {
    value: 'p-chambers',
    label: 'Carol Chambers',
    code: 'MRN-118377',
    description: '61 y · F · DOB Aug 9, 1965',
  },
  {
    value: 'p-dunn',
    label: 'David Dunn',
    code: 'HID-2026-003318',
    description: '67 y · M · DOB Jan 22, 1959',
  },
  {
    value: 'p-ford',
    label: 'Ethan Ford',
    code: 'MRN-118391',
    description: '34 y · M · DOB Nov 2, 1991',
  },
  {
    value: 'p-lee',
    label: 'Hannah Lee',
    code: 'MRN-118455',
    description: '44 y · F · DOB Feb 17, 1982',
  },
  {
    value: 'p-petrov',
    label: 'Ivan Petrov',
    code: 'MRN-120377',
    description: '71 y · M · DOB Apr 30, 1955',
  },
  {
    value: 'p-martin',
    label: 'Julia Martin',
    code: 'HID-2026-006204',
    description: '63 y · F · DOB Jul 11, 1963',
  },
  {
    value: 'p-obrien',
    label: "Kevin O'Brien",
    code: 'HID-2026-005871',
    description: '74 y · M · DOB Sep 5, 1952',
  },
  {
    value: 'p-quinn',
    label: 'Nora Quinn',
    code: 'HID-2026-007316',
    description: '57 y · F · DOB Dec 1, 1969',
  },
]

const DIAGNOSES: Option[] = [
  { value: 'I10', label: 'Essential (primary) hypertension', code: 'I10' },
  { value: 'E11.9', label: 'Type 2 diabetes mellitus without complications', code: 'E11.9' },
  { value: 'I50.9', label: 'Heart failure, unspecified', code: 'I50.9' },
  { value: 'I48.91', label: 'Unspecified atrial fibrillation', code: 'I48.91' },
  { value: 'E78.5', label: 'Hyperlipidemia, unspecified', code: 'E78.5' },
  { value: 'R07.9', label: 'Chest pain, unspecified', code: 'R07.9' },
]

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function matches(option: Option, query: string) {
  const needle = query.trim().toLowerCase()
  return (
    !needle ||
    [option.label, option.code, option.description].some((part) =>
      part?.toLowerCase().includes(needle),
    )
  )
}

/** Simulated async patient search (300–900ms latency in the real services). Type "error" to see the failure state. */
export async function searchPatients(query: string): Promise<Option[]> {
  await delay(450)
  if (query.trim().toLowerCase() === 'error') throw new Error('Search failed')
  return PATIENTS.filter((patient) => matches(patient, query))
}

export async function searchDiagnoses(query: string): Promise<Option[]> {
  await delay(350)
  return DIAGNOSES.filter((diagnosis) => matches(diagnosis, query))
}

export const SPECIALTY_OPTIONS: Option[] = [
  { value: 'cardiology', label: 'Cardiology' },
  { value: 'endocrinology', label: 'Endocrinology' },
  { value: 'family', label: 'Family medicine' },
  { value: 'neurology', label: 'Neurology' },
  { value: 'oncology', label: 'Oncology' },
  { value: 'ortho', label: 'Orthopedics' },
  { value: 'pediatrics', label: 'Pediatrics' },
  { value: 'psychiatry', label: 'Psychiatry' },
  { value: 'pulmonology', label: 'Pulmonology' },
  { value: 'urology', label: 'Urology' },
]

export const VISIT_TYPE_OPTIONS: Option[] = [
  { value: 'new', label: 'New patient' },
  { value: 'follow-up', label: 'Follow-up' },
  { value: 'virtual', label: 'Virtual visit' },
]
