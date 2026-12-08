import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { IconButton } from '@/components/ui/IconButton'
import { cn } from '@/utils/cn'
import { ConfirmDialog } from './ConfirmDialog'
import { focusFirstField, useFocusReturn } from './useFocusReturn'

export type ModalSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

const WIDTH: Record<ModalSize, string> = {
  xs: 'max-w-modal-xs',
  sm: 'max-w-modal-sm',
  md: 'max-w-modal-md',
  lg: 'max-w-modal-lg',
  xl: 'max-w-modal-xl',
}

interface ModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  /** xs 400, sm 480, md 640, lg 880, xl 1120. Every size except xs is a full-screen sheet on phones. */
  size?: ModalSize
  /** Actions, secondary on the left of the primary. Sticky on phones. */
  footer?: ReactNode
  /** Esc, the scrim, and ✕ ask before discarding when there are unsaved changes. */
  dirty?: boolean
  children: ReactNode
  className?: string
}

/**
 * Centered dialog with a scrim. Focus is trapped, Esc closes it, and focus returns to the control that
 * opened it. With `dirty` set, leaving asks "Discard changes?" first.
 */
export function Modal({
  open,
  onOpenChange,
  title,
  description,
  size = 'md',
  footer,
  dirty = false,
  children,
  className,
}: ModalProps) {
  const [confirming, setConfirming] = useState(false)
  const focus = useFocusReturn()
  const bodyRef = useRef<HTMLDivElement>(null)
  const fullScreenOnPhone = size !== 'xs'

  const requestClose = () => {
    if (dirty) setConfirming(true)
    else onOpenChange(false)
  }

  return (
    <>
      <Dialog.Root
        open={open}
        onOpenChange={(next) => (next ? onOpenChange(true) : requestClose())}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-overlay animate-fade-in bg-ink-900/45 data-[state=closed]:animate-fade-out" />
          <div
            className={cn(
              'pointer-events-none fixed inset-0 z-overlay flex items-center justify-center',
              fullScreenOnPhone ? 'p-0 md:p-4' : 'p-4',
            )}
          >
            <Dialog.Content
              {...(description ? {} : { 'aria-describedby': undefined })}
              onOpenAutoFocus={(event) => {
                focus.onOpenAutoFocus()
                focusFirstField(bodyRef.current, event)
              }}
              onCloseAutoFocus={focus.onCloseAutoFocus}
              className={cn(
                'pointer-events-auto flex max-h-full w-full flex-col overflow-hidden border bg-ink-0 shadow-lg outline-none data-[state=closed]:animate-modal-out data-[state=open]:animate-modal-in',
                WIDTH[size],
                fullScreenOnPhone
                  ? 'max-md:h-dvh max-md:max-w-none max-md:rounded-none md:rounded-lg'
                  : 'max-w-[90vw] rounded-lg',
                className,
              )}
            >
              <header className="flex shrink-0 items-start justify-between gap-3 border-b px-5 py-4 pt-safe">
                <div className="min-w-0">
                  <Dialog.Title className="text-h3 text-ink-900">{title}</Dialog.Title>
                  {description && (
                    <Dialog.Description className="mt-0.5 text-small text-ink-500">
                      {description}
                    </Dialog.Description>
                  )}
                </div>
                <IconButton icon={X} label="Close" size="sm" hideTooltip onClick={requestClose} />
              </header>
              <div
                ref={bodyRef}
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4"
              >
                {children}
              </div>
              {footer && (
                <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t bg-ink-0 px-5 py-3 pb-safe-3">
                  {footer}
                </footer>
              )}
            </Dialog.Content>
          </div>
        </Dialog.Portal>
      </Dialog.Root>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Discard changes?"
        description="You have unsaved changes. If you leave now they will be lost."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        onConfirm={() => {
          setConfirming(false)
          onOpenChange(false)
        }}
      />
    </>
  )
}
