import { useSyncExternalStore } from 'react'
import { useBreakpoint, usePointer, useVirtualKeyboard } from '@/hooks'

function subscribeToResize(onChange: () => void): () => void {
  window.addEventListener('resize', onChange)
  return () => window.removeEventListener('resize', onChange)
}

const getWindowSize = () => `${window.innerWidth}×${window.innerHeight}`

/**
 * Dev-only chip (bottom-left) showing the current breakpoint, window size, pointer type, and keyboard
 * state. Render it only when `import.meta.env.DEV` is true.
 */
export function ViewportIndicator() {
  const { breakpoint } = useBreakpoint()
  const { pointer } = usePointer()
  const { isOpen, height } = useVirtualKeyboard()
  const size = useSyncExternalStore(subscribeToResize, getWindowSize, () => '')

  return (
    <div
      aria-hidden="true"
      data-testid="viewport-indicator"
      className="no-print id-text pointer-events-none fixed z-50 flex items-center gap-2 rounded-full bg-ink-900/85 px-3 py-1 text-ink-0 shadow-md bottom-safe-2 left-safe-2"
    >
      <span className="font-bold uppercase">{breakpoint}</span>
      <span>{size}</span>
      <span className="text-ink-300">{pointer}</span>
      {isOpen && <span className="text-primary-300">kbd {height}px</span>}
    </div>
  )
}
