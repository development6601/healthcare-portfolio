import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { Drawer } from 'vaul'
import { cn } from '@/utils/cn'
import { IconButton } from './IconButton'

export interface SheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Required: names the dialog for screen readers. */
  title: string
  description?: string
  /** Hides the visible title row when the content provides its own header. */
  hideTitle?: boolean
  children: ReactNode
  /** Sticky actions pinned to the bottom, above the home indicator. */
  footer?: ReactNode
  /** Fractions of the screen height, for example [0.5, 0.92]. Without them the sheet fits its content. */
  snapPoints?: number[]
  /** Fills the screen (full-screen sheet) instead of fitting its content. */
  fullScreen?: boolean
  className?: string
}

/**
 * Bottom sheet for phones: drag handle, drag-to-dismiss, optional snap points, and safe-area padding.
 * Focus is trapped and Esc closes it (vaul is built on Radix Dialog).
 */
export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  hideTitle = false,
  children,
  footer,
  snapPoints,
  fullScreen = false,
  className,
}: SheetProps) {
  const portal = (
    <Drawer.Portal>
      <Drawer.Overlay className="fixed inset-0 z-overlay bg-ink-900/40" />
      <Drawer.Content
        {...(description ? {} : { 'aria-describedby': undefined })}
        className={cn(
          'fixed inset-x-0 bottom-0 z-overlay flex flex-col rounded-t-lg border-t bg-ink-0 shadow-lg outline-none',
          fullScreen || snapPoints ? 'h-[92dvh]' : 'max-h-[92dvh]',
          fullScreen && 'h-dvh rounded-none',
          className,
        )}
      >
        <div
          aria-hidden="true"
          className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-ink-300"
        />
        <header
          className={cn(
            'flex shrink-0 items-start justify-between gap-2 border-b px-4 py-3',
            hideTitle && 'sr-only',
          )}
        >
          <div className="min-w-0">
            <Drawer.Title className="text-h3 text-ink-900">{title}</Drawer.Title>
            {description && (
              <Drawer.Description className="text-small text-ink-500">
                {description}
              </Drawer.Description>
            )}
          </div>
          <IconButton
            icon={X}
            label="Close"
            size="sm"
            hideTooltip
            onClick={() => onOpenChange(false)}
          />
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3">
          {children}
        </div>
        {footer && (
          <footer className="shrink-0 border-t bg-ink-0 px-4 pt-3 pb-safe-3">{footer}</footer>
        )}
        {!footer && <div className="shrink-0 pb-safe" />}
      </Drawer.Content>
    </Drawer.Portal>
  )

  // Without fadeFromIndex vaul shows no scrim until the last snap point.
  return snapPoints ? (
    <Drawer.Root open={open} onOpenChange={onOpenChange} snapPoints={snapPoints} fadeFromIndex={0}>
      {portal}
    </Drawer.Root>
  ) : (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      {portal}
    </Drawer.Root>
  )
}
