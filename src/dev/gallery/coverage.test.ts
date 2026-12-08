import { describe, expect, it } from 'vitest'
import { coverageSummary, DOC_03_COMPONENTS, getCoverage } from './coverage'
import { GALLERY_ENTRIES, findEntry } from './registry'

describe('component gallery coverage', () => {
  it('maps every doc 03 component to a registered gallery entry', () => {
    const missing = getCoverage().filter((row) => !row.present)
    expect(missing, missing.map((row) => `${row.name} → ${row.entryId}`).join(', ')).toEqual([])
  })

  it('gives every gallery entry Examples, States, and Motion panels', () => {
    for (const entry of GALLERY_ENTRIES) {
      expect(entry.Examples, entry.id).toBeTypeOf('function')
      expect(entry.States, `${entry.id} States`).toBeTypeOf('function')
      expect(entry.Motion, `${entry.id} Motion`).toBeTypeOf('function')
    }
  })

  it('keeps the doc 03 catalog in sync with unique component names', () => {
    const names = DOC_03_COMPONENTS.map((item) => item.name)
    expect(new Set(names).size).toBe(names.length)
    const summary = coverageSummary()
    expect(summary.present).toBe(summary.total)
    expect(summary.entryCount).toBeGreaterThan(40)
    expect(findEntry('button')).toBeTruthy()
    expect(findEntry('spinner')).toBeTruthy()
    expect(findEntry('sheet')).toBeTruthy()
  })
})
