import { useSyncExternalStore } from 'react'

function subscribeTo(query: string, onChange: () => void): () => void {
  const list = window.matchMedia(query)
  list.addEventListener('change', onChange)
  return () => list.removeEventListener('change', onChange)
}

/** Subscribes to a CSS media query and re-renders when it starts or stops matching. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => subscribeTo(query, onChange),
    () => window.matchMedia(query).matches,
    () => false,
  )
}
