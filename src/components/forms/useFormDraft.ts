import { useCallback, useEffect, useRef, useState } from 'react'
import { STORAGE_PREFIX } from '@/config/app'

interface StoredDraft<T> {
  values: T
  savedAt: string
}

export interface FormDraft<T> {
  /** The draft found when the form opened, offered to the user as "Resume draft". */
  initialDraft: T | null
  savedAt: Date | null
  /** Removes the stored draft, for example after submit or "Discard draft". */
  clear: () => void
}

const draftKey = (key: string) => `${STORAGE_PREFIX}:drafts:${key}`

function readDraft<T>(storageKey: string): StoredDraft<T> | null {
  try {
    const raw = window.localStorage.getItem(storageKey)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'values' in parsed &&
      'savedAt' in parsed &&
      typeof parsed.savedAt === 'string'
    ) {
      return parsed as StoredDraft<T>
    }
    return null
  } catch {
    return null
  }
}

/**
 * Autosaves form values (JSON-serializable) to localStorage after they stop changing, so a wizard
 * can be resumed later. Values equal to the ones the form opened with are never saved.
 */
export function useFormDraft<T>(
  key: string,
  values: T,
  { enabled = true, delayMs = 800 }: { enabled?: boolean; delayMs?: number } = {},
): FormDraft<T> {
  const storageKey = draftKey(key)
  const [stored] = useState(() => readDraft<T>(storageKey))
  const [savedAt, setSavedAt] = useState<Date | null>(() =>
    stored ? new Date(stored.savedAt) : null,
  )
  const serialized = JSON.stringify(values)
  const opened = useRef(serialized)

  useEffect(() => {
    if (!enabled || serialized === opened.current) return
    const timer = window.setTimeout(() => {
      const at = new Date()
      try {
        window.localStorage.setItem(
          storageKey,
          JSON.stringify({ values: JSON.parse(serialized) as T, savedAt: at.toISOString() }),
        )
        setSavedAt(at)
      } catch {
        setSavedAt(null)
      }
    }, delayMs)
    return () => window.clearTimeout(timer)
  }, [enabled, serialized, storageKey, delayMs])

  const clear = useCallback(() => {
    window.localStorage.removeItem(storageKey)
    opened.current = serialized
    setSavedAt(null)
  }, [storageKey, serialized])

  return { initialDraft: stored?.values ?? null, savedAt, clear }
}
