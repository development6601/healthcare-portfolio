import { getStatusTone, isKnownStatus, STATUS_TONE_STYLES, STATUSES_BY_TONE } from './statuses'

describe('status vocabulary', () => {
  it('assigns each status word to exactly one tone', () => {
    const all = Object.values(STATUSES_BY_TONE).flatMap((list) => list.map((s) => s.toLowerCase()))
    expect(new Set(all).size).toBe(all.length)
  })

  it('looks up tones case-insensitively', () => {
    expect(getStatusTone('paid')).toBe('success')
    expect(getStatusTone('IN PROGRESS')).toBe('info')
    expect(getStatusTone('Expiring')).toBe('warning')
    expect(getStatusTone('Expired')).toBe('critical')
    expect(getStatusTone('Draft')).toBe('neutral')
  })

  it('treats unknown statuses as neutral', () => {
    expect(isKnownStatus('Something else')).toBe(false)
    expect(getStatusTone('Something else')).toBe('neutral')
  })

  it('uses the filled style only for critical', () => {
    expect(STATUS_TONE_STYLES.critical.filled).toBe(true)
    expect(STATUS_TONE_STYLES.success.filled).toBe(false)
  })
})
