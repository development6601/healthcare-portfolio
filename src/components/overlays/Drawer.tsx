import * as Dialog from '@radix-ui/react-dialog'
import { ArrowUpRight, X } from 'lucide-react'
import { useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useBreakpoint } from '@/hooks'
import { IconButton } from '@/components/ui/IconButton'
import { Sheet } from '@/components/ui/Sheet'
import { cn } from '@/utils/cn'
import { focusFirstField, useFocusReturn } from './useFocusReturn'

export type DrawerSize = 'sm' | 'md' | 'lg'

const WIDTH: Record<DrawerSize, string> = {
  sm: 'sm:max-w-drawer-sm',
  md: 'sm:max-w-drawer-md',
  lg: 'sm:max-w-drawer-lg',
}

const PHONE_SNAP_POINTS = [0.5, 0.92]

interface DrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  /** Quick view 400, edit forms 560, detail with tabs 720. */
  size?: DrawerSize
  /** Shown beside the title, for example a `StatusBadge`. */
  badge?: ReactNode
  /** Adds "Open full page" (↗) when the record has a full page. */
  fullPageHref?: string
  footer?: ReactNode
  children: ReactNode
}

const fullPageLinkClass =
  'inline-flex min-h-control-sm items-center gap-1 rounded-md px-2 text-small font-medium text-primary-700 transition hover:bg-primary-50 coarse:min-h-touch'

/**
 * Side panel for quick views and edit-in-place forms while the list stays visible behind it. It slides
 * from the right on tablets and desktops and becomes a bottom sheet with 50% and 92% snap points on phones.
 */
export function Drawer({
  open,
  onOpenChange,
  title,
  description,
  size = 'md',
  badge,
  fullPageHref,
  footer,
  children,
}: DrawerProps) {
  const { isPhone } = useBreakpoint()
  const focus = useFocusReturn()
  const bodyRef = useRef<HTMLDivElement>(null)

  const fullPageLink = fullPageHref && (
    <Link to={fullPageHref} className={fullPageLinkClass} onClick={() => onOpenChange(false)}>
      Open full page
      <ArrowUpRight aria-hidden="true" className="size-4" strokeWidth={1.5} />
    </Link>
  )

  if (isPhone) {
    return (
      <Sheet
        open={open}
        onOpenChange={onOpenChange}
        title={title}
        description={description}
        snapPoints={PHONE_SNAP_POINTS}
        footer={footer}
      >
        {(badge || fullPageLink) && (
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {badge}
            {fullPageLink}
          </div>
        )}
        {children}
      </Sheet>
    )
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-overlay animate-fade-in bg-ink-900/40 data-[state=closed]:animate-fade-out" />
        <Dialog.Content
          {...(description ? {} : { 'aria-describedby': undefined })}
          onOpenAutoFocus={(event) => {
            focus.onOpenAutoFocus()
            focusFirstField(bodyRef.current, event)
          }}
          onCloseAutoFocus={focus.onCloseAutoFocus}
          className={cn(
            'fixed inset-y-0 right-0 z-overlay flex w-full flex-col border-l bg-ink-0 shadow-lg outline-none data-[state=closed]:animate-drawer-out data-[state=open]:animate-drawer-in',
            WIDTH[size],
          )}
        >
          <header className="flex shrink-0 items-start justify-between gap-3 border-b px-5 py-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Dialog.Title className="text-h3 text-ink-900">{title}</Dialog.Title>
                {badge}
              </div>
              {description && (
                <Dialog.Description className="mt-0.5 text-small text-ink-500">
                  {description}
                </Dialog.Description>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {fullPageLink}
              <Dialog.Close asChild>
                <IconButton icon={X} label="Close" size="sm" hideTooltip />
              </Dialog.Close>
            </div>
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
      </Dialog.Portal>
    </Dialog.Root>
  )
}
