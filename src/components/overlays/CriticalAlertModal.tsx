import * as Dialog from '@radix-ui/react-dialog'
import { AlertOctagon } from 'lucide-react'
import { m } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { Textarea } from '@/components/forms/Textarea'
import { Button, type ButtonVariant } from '@/components/ui/Button'
import { useMotionPrefs } from '@/motion'
import { useFocusReturn } from './useFocusReturn'

const MIN_REASON_LENGTH = 10

export interface CriticalAction {
  id: string
  label: string
  variant?: ButtonVariant
  /** The button stays disabled until the person has written a reason of at least 10 characters. */
  requiresReason?: boolean
}

interface CriticalAlertModalProps {
  open: boolean
  /** "Critical potassium: 6.8 mmol/L" */
  title: string
  /** What happened and what is at risk. */
  children: ReactNode
  actions: CriticalAction[]
  onAction: (actionId: string, reason: string) => void
}

/**
 * Blocks the screen for a critical clinical alert (critical lab value, severe interaction). It cannot be
 * dismissed with Esc, the scrim, or a close button: the person has to pick an action, and the Acknowledge
 * and Override actions need a written reason. The border pulses twice and the icon pops once, then both
 * stay still. Meaning is carried by the icon and the "Critical alert" label, not by color or motion.
 */
export function CriticalAlertModal({
  open,
  title,
  children,
  actions,
  onAction,
}: CriticalAlertModalProps) {
  const { variants } = useMotionPrefs()
  const focus = useFocusReturn()
  const [reason, setReason] = useState('')
  const needsReason = actions.some((action) => action.requiresReason)
  const reasonOk = reason.trim().length >= MIN_REASON_LENGTH

  const choose = (action: CriticalAction) => {
    onAction(action.id, reason.trim())
    setReason('')
  }

  return (
    <Dialog.Root open={open}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-overlay animate-fade-in bg-ink-900/60 data-[state=closed]:animate-fade-out" />
        <div className="pointer-events-none fixed inset-0 z-overlay flex items-end justify-center p-0 sm:items-center sm:p-4">
          <Dialog.Content
            role="alertdialog"
            onEscapeKeyDown={(event) => event.preventDefault()}
            onPointerDownOutside={(event) => event.preventDefault()}
            onInteractOutside={(event) => event.preventDefault()}
            onOpenAutoFocus={focus.onOpenAutoFocus}
            onCloseAutoFocus={focus.onCloseAutoFocus}
            className="pointer-events-auto relative flex max-h-dvh w-full flex-col overflow-hidden rounded-t-lg bg-ink-0 shadow-lg outline-none data-[state=closed]:animate-modal-out data-[state=open]:animate-modal-in sm:max-w-modal-sm sm:rounded-lg"
          >
            <header className="flex shrink-0 items-center gap-3 bg-critical px-5 py-3 text-ink-0">
              <m.span
                variants={variants.pulseCriticalIcon}
                initial="idle"
                animate="pulse"
                className="inline-flex"
              >
                <AlertOctagon aria-hidden="true" className="size-6" strokeWidth={1.5} />
              </m.span>
              <div className="min-w-0">
                <p className="text-caption font-medium uppercase tracking-wide">Critical alert</p>
                <Dialog.Title className="text-h3 text-ink-0">{title}</Dialog.Title>
              </div>
            </header>
            <Dialog.Description asChild>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 text-body text-ink-800">
                {children}
              </div>
            </Dialog.Description>
            <div className="shrink-0 border-t px-5 py-4 pb-safe-3">
              {needsReason && (
                <Textarea
                  label="Reason"
                  required
                  minRows={2}
                  helperText={`Required to acknowledge or override. At least ${MIN_REASON_LENGTH} characters; it is saved to the audit log.`}
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  className="mb-4"
                />
              )}
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                {actions.map((action) => (
                  <Button
                    key={action.id}
                    variant={action.variant ?? 'secondary'}
                    disabled={action.requiresReason && !reasonOk}
                    onClick={() => choose(action)}
                  >
                    {action.label}
                  </Button>
                ))}
              </div>
            </div>
            <m.div
              aria-hidden="true"
              variants={variants.pulseCritical}
              initial="idle"
              animate="pulse"
              className="pointer-events-none absolute inset-0 rounded-[inherit] border-2 border-primary-900"
            />
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
