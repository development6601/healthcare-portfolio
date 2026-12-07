import {
  differenceInCalendarDays,
  differenceInMinutes,
  differenceInYears,
  format,
  isValid,
  parseISO,
} from 'date-fns'

/**
 * Display formatting rules from docs/frontend/foundation/02-design-system.md section 9.
 * Every function returns EMPTY_VALUE for missing or invalid input so tables never show "undefined".
 */

export const EMPTY_VALUE = '—'

export type DateInput = Date | string | number | null | undefined

function toDate(input: DateInput): Date | null {
  if (input === null || input === undefined || input === '') return null
  const date = typeof input === 'string' ? parseISO(input) : new Date(input)
  return isValid(date) ? date : null
}

/** `Dec 7, 2026` */
export function formatDate(input: DateInput): string {
  const date = toDate(input)
  return date ? format(date, 'MMM d, yyyy') : EMPTY_VALUE
}

/** `9:45 AM` */
export function formatTime(input: DateInput): string {
  const date = toDate(input)
  return date ? format(date, 'h:mm a') : EMPTY_VALUE
}

/** `Dec 7, 2026 · 9:45 AM` */
export function formatDateTime(input: DateInput): string {
  const date = toDate(input)
  return date ? format(date, 'MMM d, yyyy · h:mm a') : EMPTY_VALUE
}

/**
 * Activity-feed time: `Just now`, `5 min ago`, `3 h ago`, `Yesterday`, then the absolute date.
 * Future dates fall back to the absolute date and time.
 */
export function formatRelative(input: DateInput, now: Date = new Date()): string {
  const date = toDate(input)
  if (!date) return EMPTY_VALUE
  const minutes = differenceInMinutes(now, date)
  if (minutes < 0) return formatDateTime(date)
  const days = differenceInCalendarDays(now, date)
  if (days === 0) {
    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes} min ago`
    return `${Math.floor(minutes / 60)} h ago`
  }
  if (days === 1) return 'Yesterday'
  return formatDate(date)
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** USD with 2 decimals and thousands separators: `$1,240.00` */
export function formatCurrency(amount: number | null | undefined): string {
  return typeof amount === 'number' && Number.isFinite(amount)
    ? currencyFormatter.format(amount)
    : EMPTY_VALUE
}

/**
 * Percent from percentage points (67 means 67%).
 * `rate` shows 1 decimal (`8.1%`), `completion` shows none (`67%`).
 */
export function formatPercent(
  value: number | null | undefined,
  kind: 'rate' | 'completion' = 'rate',
): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return EMPTY_VALUE
  return `${value.toFixed(kind === 'rate' ? 1 : 0)}%`
}

export interface PersonName {
  first: string
  last: string
}

/** Tables use `Brown, Alice`; banners and the Patient Portal use `Alice Brown`. */
export function formatPatientName(
  name: PersonName,
  style: 'table' | 'display' = 'display',
): string {
  return style === 'table' ? `${name.last}, ${name.first}` : `${name.first} ${name.last}`
}

/** Whole years between a date of birth and `now`. */
export function calculateAge(dateOfBirth: DateInput, now: Date = new Date()): number | null {
  const dob = toDate(dateOfBirth)
  return dob ? differenceInYears(now, dob) : null
}

export type Sex = 'M' | 'F' | 'O' | 'U'

/** `54 y · F` */
export function formatAgeSex(age: number | null | undefined, sex: Sex | null | undefined): string {
  if (typeof age !== 'number' || !sex) return EMPTY_VALUE
  return `${age} y · ${sex}`
}

/** Hospital ID: `HID-2026-004512` */
export function formatHospitalId(year: number, sequence: number): string {
  return `HID-${year}-${String(sequence).padStart(6, '0')}`
}

/** Practice MRN: `MRN-118204` */
export function formatMrn(sequence: number): string {
  return `MRN-${String(sequence).padStart(6, '0')}`
}

/** US phone as `(555) 012-3456`. Unrecognized shapes are returned unchanged. */
export function formatPhone(value: string | null | undefined): string {
  if (!value) return EMPTY_VALUE
  const digits = value.replace(/\D/g, '')
  const national = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits
  if (national.length !== 10) return value
  return `(${national.slice(0, 3)}) ${national.slice(3, 6)}-${national.slice(6)}`
}

/**
 * Masks PHI, keeping the last `visible` digits or characters and any separators:
 * `123-45-6789` becomes `•••-••-6789`. Pair with the `EyeOff` icon in the UI.
 */
export function maskPhi(value: string | null | undefined, visible = 4): string {
  if (!value) return EMPTY_VALUE
  const keepFrom = Math.max(0, value.replace(/[^A-Za-z0-9]/g, '').length - visible)
  let seen = 0
  return value.replace(/[A-Za-z0-9]/g, (char) => (seen++ < keepFrom ? '•' : char))
}
