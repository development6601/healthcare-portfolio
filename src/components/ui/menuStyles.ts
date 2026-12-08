import type { LucideIcon } from 'lucide-react'

/** One entry in an ActionMenu, SplitButton menu, or context menu. */
export interface MenuAction {
  id: string
  label: string
  icon?: LucideIcon
  onSelect: () => void
  disabled?: boolean
  /** Destructive items sit last, after a divider, and use the danger style. */
  destructive?: boolean
}

export const menuContentClass =
  'z-popover min-w-[12rem] max-w-[calc(100vw-2*var(--space-4))] origin-[var(--radix-popper-transform-origin)] rounded-lg border bg-ink-0 p-1 text-body text-ink-800 shadow-lg data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out'

export const menuItemClass =
  'flex min-h-control-sm w-full cursor-pointer select-none items-center gap-2 rounded-md px-3 py-1 text-left outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-ink-50 coarse:min-h-touch'

export const menuDestructiveClass = 'text-primary-900 data-[highlighted]:bg-primary-50'

export const menuSeparatorClass = 'my-1 h-px bg-ink-200'

/** Splits actions so destructive ones render last. */
export function orderActions(actions: MenuAction[]): {
  regular: MenuAction[]
  destructive: MenuAction[]
} {
  return {
    regular: actions.filter((action) => !action.destructive),
    destructive: actions.filter((action) => action.destructive),
  }
}
