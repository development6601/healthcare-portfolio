import * as Popover from '@radix-ui/react-popover'
import { Slot } from '@radix-ui/react-slot'
import type { ReactElement, ReactNode } from 'react'
import { useBreakpoint } from '@/hooks'
import { cn } from '@/utils/cn'
import { Sheet } from './Sheet'

interface ResponsivePopoverProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The element that opens it (a single focusable element). */
  trigger: ReactElement
  /** Names the sheet on phones. */
  title: string
  children: ReactNode
  /** Phones get a bottom sheet instead of a popover. */
  sheetOnPhone?: boolean
  /** Sticky actions inside the sheet (for example Apply / Reset). */
  sheetFooter?: ReactNode
  align?: 'start' | 'center' | 'end'
  /** Match the popover width to the trigger. */
  matchTriggerWidth?: boolean
  contentClassName?: string
}

/** A popover on tablets and desktops that becomes a bottom sheet on phones when `sheetOnPhone` is set. */
export function ResponsivePopover({
  open,
  onOpenChange,
  trigger,
  title,
  children,
  sheetOnPhone = true,
  sheetFooter,
  align = 'start',
  matchTriggerWidth = false,
  contentClassName,
}: ResponsivePopoverProps) {
  const { isPhone } = useBreakpoint()

  if (isPhone && sheetOnPhone) {
    return (
      <>
        <Slot aria-haspopup="dialog" aria-expanded={open} onClick={() => onOpenChange(!open)}>
          {trigger}
        </Slot>
        <Sheet open={open} onOpenChange={onOpenChange} title={title} footer={sheetFooter}>
          {children}
        </Sheet>
      </>
    )
  }

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align={align}
          sideOffset={4}
          collisionPadding={8}
          aria-label={title}
          className={cn(
            'z-popover origin-[var(--radix-popper-transform-origin)] rounded-lg border bg-ink-0 shadow-lg outline-none data-[state=closed]:animate-pop-out data-[state=open]:animate-pop-in',
            matchTriggerWidth && 'w-[var(--radix-popover-trigger-width)]',
            contentClassName,
          )}
        >
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
