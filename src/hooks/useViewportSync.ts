import { useEffect } from 'react'
import { useVirtualKeyboard } from './useVirtualKeyboard'

/**
 * Mirrors viewport state onto `<html>` so CSS can react without JavaScript per component:
 * `--keyboard-inset` (px covered by the keyboard) and `data-keyboard="open|closed"`.
 * Call once at the app root. Utilities: `bottom-keyboard`, `pb-keyboard`, `hide-on-keyboard`.
 */
export function useViewportSync() {
  const { isOpen, height } = useVirtualKeyboard()

  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--keyboard-inset', `${height}px`)
    root.dataset.keyboard = isOpen ? 'open' : 'closed'
  }, [isOpen, height])
}
