import { useCallback, useEffect, useRef, useState } from 'react'
import type { ButtonStatus } from './Button'

/**
 * Drives a button through loading, success (held 600ms after the 300ms morph), and back to idle.
 * `run` resolves with the task result; a rejection returns the button to idle and rethrows.
 */
export function useButtonStatus() {
  const [status, setStatus] = useState<ButtonStatus>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const run = useCallback(async <T>(task: () => Promise<T>): Promise<T> => {
    clearTimeout(timer.current)
    setStatus('loading')
    try {
      const result = await task()
      setStatus('success')
      timer.current = setTimeout(() => setStatus('idle'), 900)
      return result
    } catch (error) {
      setStatus('idle')
      throw error
    }
  }, [])

  return { status, run }
}
