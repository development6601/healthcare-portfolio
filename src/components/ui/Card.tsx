import type { ElementType, ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface CardProps {
  title?: string
  subtitle?: string
  /** Right side of the header, for example a period selector or a "View all" link. */
  actions?: ReactNode
  footer?: ReactNode
  /** Lifts 2px with a shadow on hover. Use for cards that open something. */
  interactive?: boolean
  /** 16px padding instead of 20px. */
  compact?: boolean
  /** Heading level for the title. Default 3. */
  headingLevel?: 2 | 3 | 4
  as?: ElementType
  className?: string
  bodyClassName?: string
  children?: ReactNode
}

/** White surface with a 1px border, 12px radius, and optional header and footer. */
export function Card({
  title,
  subtitle,
  actions,
  footer,
  interactive = false,
  compact = false,
  headingLevel = 3,
  as: Tag = 'section',
  className,
  bodyClassName,
  children,
}: CardProps) {
  const Heading = `h${headingLevel}` as const
  const padding = compact ? 'p-4' : 'p-5'
  return (
    <Tag
      className={cn(
        'flex min-w-0 flex-col rounded-lg border bg-ink-0 shadow-xs',
        interactive && 'card-lift',
        className,
      )}
    >
      {(title || actions) && (
        <header className={cn('flex items-start justify-between gap-3', padding, 'pb-0')}>
          <div className="min-w-0">
            {title && <Heading className="text-h3 text-ink-900">{title}</Heading>}
            {subtitle && <p className="text-small text-ink-500">{subtitle}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={cn('min-w-0 flex-1', padding, bodyClassName)}>{children}</div>
      {footer && <footer className={cn('border-t', padding, 'py-3')}>{footer}</footer>}
    </Tag>
  )
}
