import { useMemo, useSyncExternalStore } from 'react'
import { KEYBOARD_THRESHOLD } from '@/config/breakpoints'

function subscribe(onChange: () => void): () => void {
  const viewport = window.visualViewport
  if (!viewport) return () => {}
  viewport.addEventListener('resize', onChange)
  viewport.addEventListener('scroll', onChange)
  return () => {
    viewport.removeEventListener('resize', onChange)
    viewport.removeEventListener('scroll', onChange)
  }
}

/** Height in px covered by the on-screen keyboard, or 0 when it is closed or unsupported. */
function getKeyboardHeight(): number {
  const viewport = window.visualViewport
  if (!viewport) return 0
  const covered = window.innerHeight - viewport.height - viewport.offsetTop
  return covered > KEYBOARD_THRESHOLD ? Math.round(covered) : 0
}

/**
 * Detects the on-screen keyboard through `visualViewport` (the viewport meta uses
 * `interactive-widget=resizes-visual`, so the layout viewport keeps its height). Sticky footers use
 * `height` to sit above the keyboard; the staff bottom navigation hides while `isOpen` is true.
 */
export function useVirtualKeyboard() {
  const height = useSyncExternalStore(subscribe, getKeyboardHeight, () => 0)
  return useMemo(() => ({ isOpen: height > 0, height }), [height])
}
