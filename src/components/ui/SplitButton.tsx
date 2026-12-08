import * as Dropdown from '@radix-ui/react-dropdown-menu'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/utils/cn'
import { MenuItems } from './ActionMenu'
import { Button, type ButtonProps } from './Button'
import { menuContentClass, type MenuAction } from './menuStyles'

interface SplitButtonProps extends Omit<ButtonProps, 'asChild' | 'children'> {
  /** Label of the primary action. */
  label: string
  /** Related actions behind the chevron, for example "Submit & Next" and "Save as Draft". */
  actions: MenuAction[]
  /** Accessible name of the chevron button. */
  menuLabel?: string
}

/** Primary action plus a chevron that opens related actions. */
export function SplitButton({
  label,
  actions,
  menuLabel = 'More options',
  variant = 'primary',
  size = 'md',
  className,
  disabled,
  ...rest
}: SplitButtonProps) {
  const chevronSize = size === 'sm' ? 'w-8 px-0' : size === 'lg' ? 'w-12 px-0' : 'w-10 px-0'

  return (
    <div className="inline-flex">
      <Button
        variant={variant}
        size={size}
        disabled={disabled}
        className={cn('rounded-r-none', className)}
        {...rest}
      >
        {label}
      </Button>
      <Dropdown.Root>
        <Dropdown.Trigger asChild>
          <Button
            variant={variant}
            size={size}
            disabled={disabled}
            aria-label={menuLabel}
            className={cn(
              '-ml-px rounded-l-none',
              chevronSize,
              variant === 'primary' && 'border-l-primary-800',
            )}
          >
            <ChevronDown aria-hidden="true" className="size-4" />
          </Button>
        </Dropdown.Trigger>
        <Dropdown.Portal>
          <Dropdown.Content
            align="end"
            sideOffset={4}
            collisionPadding={8}
            className={menuContentClass}
          >
            <MenuItems actions={actions} />
          </Dropdown.Content>
        </Dropdown.Portal>
      </Dropdown.Root>
    </div>
  )
}
