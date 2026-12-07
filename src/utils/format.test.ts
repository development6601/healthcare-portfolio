import {
  calculateAge,
  EMPTY_VALUE,
  formatAgeSex,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatHospitalId,
  formatMrn,
  formatPatientName,
  formatPercent,
  formatPhone,
  formatRelative,
  formatTime,
  maskPhi,
} from './format'

describe('date formatting', () => {
  it('formats dates, times, and date-times', () => {
    expect(formatDate('2026-12-07')).toBe('Dec 7, 2026')
    expect(formatTime(new Date(2026, 11, 7, 9, 45))).toBe('9:45 AM')
    expect(formatDateTime(new Date(2026, 11, 7, 9, 45))).toBe('Dec 7, 2026 · 9:45 AM')
  })

  it('returns a placeholder for missing or invalid input', () => {
    expect(formatDate(null)).toBe(EMPTY_VALUE)
    expect(formatDate('not a date')).toBe(EMPTY_VALUE)
    expect(formatDateTime(undefined)).toBe(EMPTY_VALUE)
  })

  it('formats relative time then falls back to the absolute date', () => {
    const now = new Date(2026, 11, 7, 15, 0)
    expect(formatRelative(new Date(2026, 11, 7, 14, 59, 30), now)).toBe('Just now')
    expect(formatRelative(new Date(2026, 11, 7, 14, 55), now)).toBe('5 min ago')
    expect(formatRelative(new Date(2026, 11, 7, 12, 0), now)).toBe('3 h ago')
    expect(formatRelative(new Date(2026, 11, 6, 23, 0), now)).toBe('Yesterday')
    expect(formatRelative(new Date(2026, 11, 1, 9, 0), now)).toBe('Dec 1, 2026')
  })
})

describe('numbers', () => {
  it('formats currency in USD with two decimals', () => {
    expect(formatCurrency(1240)).toBe('$1,240.00')
    expect(formatCurrency(0.5)).toBe('$0.50')
    expect(formatCurrency(null)).toBe(EMPTY_VALUE)
  })

  it('formats percent as rate (1 decimal) or completion (0 decimals)', () => {
    expect(formatPercent(8.1)).toBe('8.1%')
    expect(formatPercent(67, 'completion')).toBe('67%')
    expect(formatPercent(undefined)).toBe(EMPTY_VALUE)
  })
})

describe('patient identity', () => {
  it('formats names for tables and banners', () => {
    const name = { first: 'Alice', last: 'Brown' }
    expect(formatPatientName(name, 'table')).toBe('Brown, Alice')
    expect(formatPatientName(name)).toBe('Alice Brown')
  })

  it('formats age and sex', () => {
    expect(formatAgeSex(54, 'F')).toBe('54 y · F')
    expect(formatAgeSex(null, 'F')).toBe(EMPTY_VALUE)
  })

  it('calculates age from date of birth', () => {
    expect(calculateAge('1974-03-03', new Date(2026, 11, 7))).toBe(52)
    expect(calculateAge('1974-03-03', new Date(2026, 1, 1))).toBe(51)
  })

  it('formats hospital IDs and MRNs', () => {
    expect(formatHospitalId(2026, 4512)).toBe('HID-2026-004512')
    expect(formatMrn(118204)).toBe('MRN-118204')
  })

  it('formats US phone numbers', () => {
    expect(formatPhone('5550123456')).toBe('(555) 012-3456')
    expect(formatPhone('+1 555-012-3456')).toBe('(555) 012-3456')
    expect(formatPhone('12345')).toBe('12345')
  })

  it('masks PHI keeping the last four characters', () => {
    expect(maskPhi('123-45-6789')).toBe('•••-••-6789')
    expect(maskPhi('4111222233334444', 4)).toBe('••••••••••••4444')
    expect(maskPhi('12')).toBe('12')
  })
})
