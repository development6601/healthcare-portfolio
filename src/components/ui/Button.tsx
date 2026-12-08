import { Slot } from '@radix-ui/react-slot'
import type { LucideIcon } from 'lucide-react'
import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'
import { AnimatedCheck } from './AnimatedCheck'
import { Spinner } from './Spinner'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'link'
export type ButtonSize = 'sm' | 'md' | 'lg'
export type ButtonStatus = 'idle' | 'loading' | 'success'

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary:
    'btn-lift border border-transparent bg-primary-700 text-ink-0 hover:bg-primary-800 hover:text-ink-0',
  secondary: 'border border-ink-200 bg-ink-0 text-ink-800 hover:bg-ink-50 hover:text-ink-800',
  ghost: 'border border-transparent bg-transparent text-ink-600 hover:bg-ink-50 hover:text-ink-800',
  danger:
    'border border-primary-900 bg-ink-0 text-primary-900 hover:bg-primary-50 hover:text-primary-900',
  link: 'h-auto border-0 bg-transparent p-0 text-primary-700 hover:text-primary-700 hover:underline',
}

const SIZE_CLASS: Record<ButtonSize, string> = {
  sm: 'h-control-sm gap-1 px-3 text-small font-medium',
  md: 'h-control-md gap-2 px-4 text-body font-medium',
  lg: 'h-control-lg gap-2 px-6 text-body-lg font-medium',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Leading 16px icon. */
  leadingIcon?: LucideIcon
  /** `loading` swaps the label for a spinner plus `loadingLabel`; `success` morphs into a check. */
  status?: ButtonStatus
  /** Present-progressive verb shown while loading, for example "Saving…". */
  loadingLabel?: string
  /** Renders the single child element (such as a router link) with button styles. */
  asChild?: boolean
}

/**
 * The single main action uses `primary`; allow at most one per page header, modal footer, and form.
 * The width never changes while loading or showing success, so the layout does not jump.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'secondary',
    size = 'md',
    leadingIcon: LeadingIcon,
    status = 'idle',
    loadingLabel = 'Working…',
    asChild = false,
    className,
    children,
    disabled,
    type = 'button',
    ...rest
  },
  ref,
) {
  const busy = status === 'loading'
  const done = status === 'success'
  const Component = asChild ? Slot : 'button'

  return (
    <Component
      ref={ref}
      {...(asChild ? {} : { type, disabled: disabled || busy })}
      aria-busy={busy || undefined}
      className={cn(
        'btn-press relative inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-md transition disabled:cursor-not-allowed disabled:opacity-50',
        VARIANT_CLASS[variant],
        variant !== 'link' && SIZE_CLASS[size],
        variant === 'link' && 'text-body',
        className,
      )}
      {...rest}
    >
      {asChild ? (
        children
      ) : (
        <>
          <span
            className={cn('inline-flex items-center gap-[inherit]', (busy || done) && 'invisible')}
          >
            {LeadingIcon && <LeadingIcon aria-hidden="true" className="size-4 shrink-0" />}
            {children}
          </span>
          {busy && (
            <span
              className="absolute inset-0 inline-flex items-center justify-center gap-2"
              role="status"
            >
              <Spinner />
              <span>{loadingLabel}</span>
            </span>
          )}
          {done && (
            <span
              className="absolute inset-0 inline-flex items-center justify-center"
              role="status"
            >
              <AnimatedCheck drawDuration={0.3} />
              <span className="sr-only">Done</span>
            </span>
          )}
        </>
      )}
    </Component>
  )
})
