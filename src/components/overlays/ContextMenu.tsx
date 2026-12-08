import * as Context from '@radix-ui/react-context-menu'
import type { ReactNode } from 'react'
import {
  menuContentClass,
  menuDestructiveClass,
  menuItemClass,
  menuSeparatorClass,
  orderActions,
  type MenuAction,
} from '@/components/ui/menuStyles'
import { cn } from '@/utils/cn'

interface ContextMenuProps {
  actions: MenuAction[]
  /** The area that opens the menu on right-click, long-press, or the Menu key. */
  children: ReactNode
  className?: string
}

/**
 * Shortcut menu for rows and cards. It is never the only way to reach an action: every item must also be in
 * the row's visible `ActionMenu` (⋯), because right-click and long-press are not discoverable.
 */
export function ContextMenu({ actions, children, className }: ContextMenuProps) {
  const { regular, destructive } = orderActions(actions)

  const renderItem = (action: MenuAction) => (
    <Context.Item
      key={action.id}
      disabled={action.disabled}
      onSelect={action.onSelect}
      className={cn(menuItemClass, action.destructive && menuDestructiveClass)}
    >
      {action.icon && <action.icon aria-hidden="true" className="size-4 shrink-0" />}
      {action.label}
    </Context.Item>
  )

  return (
    <Context.Root>
      <Context.Trigger className={className}>{children}</Context.Trigger>
      <Context.Portal>
        <Context.Content collisionPadding={8} className={menuContentClass}>
          {regular.map(renderItem)}
          {regular.length > 0 && destructive.length > 0 && (
            <Context.Separator className={menuSeparatorClass} />
          )}
          {destructive.map(renderItem)}
        </Context.Content>
      </Context.Portal>
    </Context.Root>
  )
}
