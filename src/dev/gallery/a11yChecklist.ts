/** Source: docs/frontend/foundation/03-component-library.md section 9. Applies to every component. */
export const A11Y_CHECKLIST = [
  'Keyboard reachable with visible focus; logical tab order; Esc closes overlays.',
  'ARIA roles from Radix; tables use <table> semantics with scope on headers.',
  'Icons that convey meaning have text labels or aria-label.',
  'Color contrast AA; status always has text, not only color.',
  'Live regions announce toasts and async results ("3 results found").',
  'Minimum touch target of 44×44px on touch devices.',
] as const
