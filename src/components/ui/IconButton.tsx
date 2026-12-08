import type { LucideIcon } from 'lucide-react'
import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'
import { Tooltip } from './Tooltip'
import type { ButtonVariant } from './Button'

type IconButtonSize = 'sm' | 'md' | 'lg'

const SIZE_CLASS: Record<IconButtonSize, string> = {
  sm: 'size-8',
  md: 'size-10',
  lg: 'size-12',
}

const VARIANT_CLASS: Record<Exclude<ButtonVariant, 'link'>, string> = {
  primary: 'btn-lift bg-primary-700 text-ink-0 hover:bg-primary-800',
  secondary: 'border border-ink-200 bg-ink-0 text-ink-800 hover:bg-ink-50',
  ghost: 'text-ink-600 hover:bg-ink-50 hover:text-ink-800',
  danger: 'border border-primary-900 bg-ink-0 text-primary-900 hover:bg-primary-50',
}

export interface IconButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'aria-label'
> {
  icon: LucideIcon
  /** Required accessible name; also shown as the tooltip. */
  label: string
  variant?: Exclude<ButtonVariant, 'link'>
  size?: IconButtonSize
  /** Skip the tooltip when the button already sits next to a visible label. */
  hideTooltip?: boolean
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  {
    icon: Icon,
    label,
    variant = 'ghost',
    size = 'md',
    hideTooltip = false,
    className,
    type = 'button',
    ...rest
  },
  ref,
) {
  const button = (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      className={cn(
        'btn-press inline-flex shrink-0 items-center justify-center rounded-md transition disabled:cursor-not-allowed disabled:opacity-50',
        SIZE_CLASS[size],
        VARIANT_CLASS[variant],
        className,
      )}
      {...rest}
    >
      <Icon aria-hidden="true" className="size-4" />
    </button>
  )

  return hideTooltip ? button : <Tooltip content={label}>{button}</Tooltip>
})
