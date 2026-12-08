import { useEffect } from 'react'

/** Calls `onTrigger` for Ctrl+K or ⌘K anywhere in the app, and stops the browser's own handling of it. */
export function useCommandShortcut(onTrigger: () => void) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        onTrigger()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onTrigger])
}
