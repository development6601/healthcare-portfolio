import { formatHospitalId } from '@/utils/format'

export interface PatientRow {
  id: string
  name: string
  hid: string
  age: number
  sex: 'M' | 'F'
  provider: string
  department: string
  status: string
  lastVisit: Date
  balance: number
}

const FIRST_NAMES = [
  'Aaron',
  'Beatrice',
  'Carol',
  'David',
  'Ethan',
  'Fiona',
  'Grace',
  'Hannah',
  'Ivan',
  'Julia',
  'Kevin',
  'Laura',
]
const LAST_NAMES = [
  'Adams',
  'Bell',
  'Chambers',
  'Dunn',
  'Ford',
  'Grant',
  'Hayes',
  'Lee',
  'Petrov',
  'Martin',
  "O'Brien",
  'Quinn',
  'Reed',
]
const PROVIDERS = ['Dr. Priya Rao', 'Dr. Marcus Chen', 'Dr. Elena Garcia', 'Dr. Samuel Okafor']
const DEPARTMENTS = ['Cardiology', 'Family medicine', 'Neurology', 'Orthopedics', 'Pediatrics']
const STATUSES = ['Active', 'Admitted', 'Pending', 'Discharged', 'Overdue', 'Inactive']

const REFERENCE_DATE = new Date(2026, 11, 7)
const DAY_MS = 86_400_000

/** Deterministic demo rows: the same data every time, so screenshots and tests stay stable. */
export function makePatientRows(count: number, startAt = 0): PatientRow[] {
  return Array.from({ length: count }, (_, offset) => {
    const index = startAt + offset
    const first = FIRST_NAMES[index % FIRST_NAMES.length] ?? 'Aaron'
    const last = LAST_NAMES[(index * 7 + 3) % LAST_NAMES.length] ?? 'Adams'
    return {
      id: `p-${String(index + 1).padStart(3, '0')}`,
      name: `${first} ${last}`,
      hid: formatHospitalId(2026, 4512 + index * 37),
      age: 24 + ((index * 13) % 60),
      sex: index % 3 === 0 ? 'M' : index % 3 === 1 ? 'F' : 'M',
      provider: PROVIDERS[index % PROVIDERS.length] ?? 'Dr. Priya Rao',
      department: DEPARTMENTS[(index * 3) % DEPARTMENTS.length] ?? 'Cardiology',
      status: STATUSES[(index * 5) % STATUSES.length] ?? 'Active',
      lastVisit: new Date(REFERENCE_DATE.getTime() - ((index * 11) % 120) * DAY_MS),
      balance: ((index * 137) % 1800) + (index % 4 === 0 ? 0 : 25),
    }
  })
}
