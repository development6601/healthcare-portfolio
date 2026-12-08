/**
 * Scrolls to and focuses the first invalid control inside `container` (the form element). Call it
 * after a failed submit; it waits one frame so error messages have rendered.
 */
export function focusFirstInvalid(container: HTMLElement | null) {
  requestAnimationFrame(() => {
    const target = container?.querySelector<HTMLElement>('[aria-invalid="true"]:not(div)')
    target?.scrollIntoView({ block: 'center' })
    target?.focus({ preventScroll: true })
  })
}
