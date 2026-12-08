import * as Dropdown from '@radix-ui/react-dropdown-menu'
import { MoreHorizontal } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { IconButton } from './IconButton'
import {
  menuContentClass,
  menuDestructiveClass,
  menuItemClass,
  menuSeparatorClass,
  orderActions,
  type MenuAction,
} from './menuStyles'

/** Renders menu entries; destructive actions go last, after a divider. */
export function MenuItems({ actions }: { actions: MenuAction[] }) {
  const { regular, destructive } = orderActions(actions)
  const renderItem = (action: MenuAction) => (
    <Dropdown.Item
      key={action.id}
      disabled={action.disabled}
      onSelect={action.onSelect}
      className={cn(menuItemClass, action.destructive && menuDestructiveClass)}
    >
      {action.icon && <action.icon aria-hidden="true" className="size-4 shrink-0" />}
      {action.label}
    </Dropdown.Item>
  )

  return (
    <>
      {regular.map(renderItem)}
      {regular.length > 0 && destructive.length > 0 && (
        <Dropdown.Separator className={menuSeparatorClass} />
      )}
      {destructive.map(renderItem)}
    </>
  )
}

interface ActionMenuProps {
  actions: MenuAction[]
  /** Accessible name for the trigger, for example "Actions for claim CLM-20931". */
  label?: string
  /** Replaces the default kebab trigger. Must be a single focusable element. */
  trigger?: ReactNode
  align?: 'start' | 'center' | 'end'
  className?: string
}

/** The `⋯` button on table rows and cards that opens a list of row actions. */
export function ActionMenu({
  actions,
  label = 'More actions',
  trigger,
  align = 'end',
  className,
}: ActionMenuProps) {
  return (
    <Dropdown.Root>
      <Dropdown.Trigger asChild>
        {trigger ?? (
          <IconButton icon={MoreHorizontal} label={label} size="sm" className={className} />
        )}
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content
          align={align}
          sideOffset={4}
          collisionPadding={8}
          className={menuContentClass}
        >
          <MenuItems actions={actions} />
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  )
}
