import { useId } from 'react'

/** Ids that tie a control to its helper text and error message through `aria-describedby`. */
export function useFieldWiring(helperText?: string, error?: string) {
  const id = useId()
  const helperId = `${id}-helper`
  const errorId = `${id}-error`
  const describedBy = [helperText ? helperId : null, error ? errorId : null]
    .filter(Boolean)
    .join(' ')
  return { id, helperId, errorId, describedBy: describedBy || undefined }
}
