import { useRef } from 'react'

/**
 * Radix returns focus only to a `Trigger`. Overlays opened from state have none, so this remembers the
 * element that had focus when the overlay opened and restores it when it closes.
 */
export function useFocusReturn() {
  const opener = useRef<HTMLElement | null>(null)

  return {
    onOpenAutoFocus: () => {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    },
    onCloseAutoFocus: (event: Event) => {
      event.preventDefault()
      opener.current?.focus()
    },
  }
}

const FIELD_SELECTOR =
  'input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), select:not([disabled])'

/** Starts focus on the first form field in ody instead of the header's close button. No-op without a field. */
export function focusFirstField(body: HTMLElement | null, event: Event) {
  const field = body?.querySelector<HTMLElement>(FIELD_SELECTOR)
  if (!field) return
  event.preventDefault()
  field.focus()
}
