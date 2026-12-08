import * as Dialog from '@radix-ui/react-dialog'
import { useState } from 'react'
import { Input } from '@/components/forms/Input'
import { Textarea } from '@/components/forms/Textarea'
import { Button } from '@/components/ui/Button'
import { useFocusReturn } from './useFocusReturn'

interface ConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** States the action: "Deny prior authorization PA-10422?" */
  title: string
  /** Explains the consequence. */
  description: string
  /** Repeats the verb: "Deny", "Delete provider". */
  confirmLabel: string
  cancelLabel?: string
  /** `default` for reversible confirmations; `danger` (default) for destructive or irreversible actions. */
  tone?: 'default' | 'danger'
  /** Asks for a reason; the button stays disabled until it has at least `minLength` characters. */
  reason?: { label: string; minLength?: number }
  /** High-risk actions: the person must type this word before the button enables. */
  confirmWord?: string
  onConfirm: (reason: string) => void
}

/**
 * Every destructive or irreversible action goes through this. Focus starts on the reason or
 * confirmation field when there is one, otherwise on Cancel, so a stray Enter never destroys anything.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  tone = 'danger',
  reason,
  confirmWord,
  onConfirm,
}: ConfirmDialogProps) {
  const [reasonText, setReasonText] = useState('')
  const [typed, setTyped] = useState('')
  const focus = useFocusReturn()

  const reasonOk = !reason || reasonText.trim().length >= (reason.minLength ?? 5)
  const wordOk = !confirmWord || typed.trim().toLowerCase() === confirmWord.toLowerCase()

  const close = (next: boolean) => {
    if (!next) {
      setReasonText('')
      setTyped('')
    }
    onOpenChange(next)
  }

  return (
    <Dialog.Root open={open} onOpenChange={close}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-overlay animate-fade-in bg-ink-900/45 data-[state=closed]:animate-fade-out" />
        <div className="pointer-events-none fixed inset-0 z-overlay flex items-center justify-center p-4">
          <Dialog.Content
            role="alertdialog"
            onOpenAutoFocus={focus.onOpenAutoFocus}
            onCloseAutoFocus={focus.onCloseAutoFocus}
            className="pointer-events-auto w-full max-w-[90vw] rounded-lg border bg-ink-0 p-5 shadow-lg outline-none data-[state=closed]:animate-modal-out data-[state=open]:animate-modal-in sm:max-w-modal-xs"
          >
            <Dialog.Title className="text-h3 text-ink-900">{title}</Dialog.Title>
            <Dialog.Description className="mt-2 text-body text-ink-600">
              {description}
            </Dialog.Description>
            {reason && (
              <Textarea
                label={reason.label}
                required
                minRows={2}
                value={reasonText}
                onChange={(event) => setReasonText(event.target.value)}
                className="mt-4"
              />
            )}
            {confirmWord && (
              <Input
                label={`Type “${confirmWord}” to confirm`}
                required
                autoComplete="off"
                value={typed}
                onChange={(event) => setTyped(event.target.value)}
                className="mt-4"
              />
            )}
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Dialog.Close asChild>
                <Button variant="secondary">{cancelLabel}</Button>
              </Dialog.Close>
              <Button
                variant={tone === 'danger' ? 'danger' : 'primary'}
                disabled={!reasonOk || !wordOk}
                onClick={() => {
                  onConfirm(reasonText.trim())
                  close(false)
                }}
              >
                {confirmLabel}
              </Button>
            </div>
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
