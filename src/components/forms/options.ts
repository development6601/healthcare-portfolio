import { useEffect, useMemo, useState, type KeyboardEvent } from 'react'

export interface Option {
  value: string
  label: string
  /** Second line: a code description, a specialty, or a date of birth. */
  description?: string
  /** Short code shown before the label (ICD-10, CPT, MRN). */
  code?: string
  disabled?: boolean
}

export const optionDomId = (listId: string, index: number) => `${listId}-opt-${index}`

export function filterOptions(options: Option[], query: string, limit?: number): Option[] {
  const needle = query.trim().toLowerCase()
  const matches = needle
    ? options.filter((option) =>
        [option.label, option.code, option.description].some((part) =>
          part?.toLowerCase().includes(needle),
        ),
      )
    : options
  return limit ? matches.slice(0, limit) : matches
}

interface UseAsyncOptionsArgs {
  query: string
  /** Static options, filtered locally. */
  options?: Option[]
  /**
   * Async lookup (patients, providers, drugs, ICD-10, CPT), called after a 250ms pause in typing.
   * Must be a stable reference (module-level or `useCallback`), otherwise it re-runs every render.
   */
  loadOptions?: (query: string) => Promise<Option[]>
  /** Only look up while the list is open. */
  enabled: boolean
  limit?: number
  delay?: number
}

/** Local filtering for static options, or debounced async lookup with stale-response protection. */
export function useAsyncOptions({
  query,
  options,
  loadOptions,
  enabled,
  limit = 8,
  delay = 250,
}: UseAsyncOptionsArgs) {
  const [debounced, setDebounced] = useState(query)
  const [result, setResult] = useState<{
    query: string
    options: Option[]
    failed: boolean
  } | null>(null)

  useEffect(() => {
    if (!loadOptions) return
    const timer = setTimeout(() => setDebounced(query), delay)
    return () => clearTimeout(timer)
  }, [query, delay, loadOptions])

  useEffect(() => {
    if (!loadOptions || !enabled) return
    let stale = false
    loadOptions(debounced)
      .then((found) => {
        if (!stale) setResult({ query: debounced, options: found.slice(0, limit), failed: false })
      })
      .catch(() => {
        if (!stale) setResult({ query: debounced, options: [], failed: true })
      })
    return () => {
      stale = true
    }
  }, [debounced, enabled, loadOptions, limit])

  const local = useMemo(() => filterOptions(options ?? [], query, limit), [options, query, limit])

  if (!loadOptions) return { options: local, loading: false, failed: false }
  return {
    options: result?.options ?? [],
    loading: !result || result.query !== debounced || debounced !== query,
    failed: result?.failed ?? false,
  }
}

/** Active-descendant keyboard navigation shared by Select, MultiSelect, and Combobox. */
export function useListNavigation(options: Option[], initialIndex = 0) {
  const [active, setActive] = useState(initialIndex)
  const count = options.length
  const activeIndex = count === 0 ? -1 : Math.min(active, count - 1)

  const step = (from: number, delta: 1 | -1) => {
    for (let offset = 1; offset <= count; offset += 1) {
      const next = (from + delta * offset + count * offset) % count
      if (!options[next]?.disabled) return next
    }
    return from
  }

  /** Returns true when the key was handled. `onSelect` receives the active option on Enter. */
  const handleKey = (event: KeyboardEvent, onSelect: (option: Option) => void): boolean => {
    if (count === 0) return false
    switch (event.key) {
      case 'ArrowDown':
        setActive(step(activeIndex, 1))
        break
      case 'ArrowUp':
        setActive(step(activeIndex, -1))
        break
      case 'Home':
        if (event.currentTarget instanceof HTMLInputElement) return false
        setActive(step(-1, 1))
        break
      case 'End':
        if (event.currentTarget instanceof HTMLInputElement) return false
        setActive(step(0, -1))
        break
      case 'Enter': {
        const option = options[activeIndex]
        if (!option || option.disabled) return false
        onSelect(option)
        break
      }
      default:
        return false
    }
    event.preventDefault()
    return true
  }

  return { activeIndex, setActive, handleKey }
}
