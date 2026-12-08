import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { ActionMenu } from '@/components/ui/ActionMenu'
import type { MenuAction } from '@/components/ui/menuStyles'
import { Avatar } from '@/components/ui/Avatar'
import { Card } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { cn } from '@/utils/cn'

interface EntityCardProps {
  title: string
  subtitle?: string
  /** Shows initials; use for people. */
  avatarName?: string
  /** Shows an icon in a brand tint; use for things such as locations or devices. */
  icon?: LucideIcon
  status?: string
  /** Short label and value pairs, for example MRN or next visit. */
  facts?: { label: string; value: ReactNode }[]
  actions?: MenuAction[]
  /** Makes the title a link-style button that stretches over the whole card. */
  onOpen?: () => void
  className?: string
}

/** Summary card for a person or thing in a grid. Lifts on hover when it opens something. */
export function EntityCard({
  title,
  subtitle,
  avatarName,
  icon: Icon,
  status,
  facts,
  actions,
  onOpen,
  className,
}: EntityCardProps) {
  return (
    <Card as="article" interactive={Boolean(onOpen)} compact className={cn('relative', className)}>
      <div className="flex items-start gap-3">
        {avatarName ? (
          <Avatar name={avatarName} size="lg" decorative />
        ) : (
          Icon && (
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-700"
            >
              <Icon className="size-5" strokeWidth={1.5} />
            </span>
          )
        )}
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-h3 text-ink-900">
            {onOpen ? (
              <button
                type="button"
                onClick={onOpen}
                className="rounded-sm text-left after:absolute after:inset-0 after:content-[''] hover:text-primary-800 focus-visible:shadow-focus focus-visible:outline-none"
              >
                {title}
              </button>
            ) : (
              title
            )}
          </h3>
          {subtitle && <p className="truncate text-small text-ink-500">{subtitle}</p>}
        </div>
        {actions && actions.length > 0 && (
          <div className="relative z-10 shrink-0">
            <ActionMenu actions={actions} label={`Actions for ${title}`} />
          </div>
        )}
      </div>
      {(status || facts) && (
        <div className="mt-3 flex flex-col gap-2">
          {status && (
            <div>
              <StatusBadge status={status} />
            </div>
          )}
          {facts && (
            <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-small">
              {facts.map((fact) => (
                <div key={fact.label} className="min-w-0">
                  <dt className="text-caption uppercase text-ink-500">{fact.label}</dt>
                  <dd className="truncate text-ink-800">{fact.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}
    </Card>
  )
}

interface StatTileProps {
  label: string
  value: string
  icon?: LucideIcon
  className?: string
}

/** Small label and value tile for dense summary rows, for example "Beds free 12". */
export function StatTile({ label, value, icon: Icon, className }: StatTileProps) {
  return (
    <div className={cn('flex items-center gap-3 rounded-lg border bg-ink-0 px-3 py-2', className)}>
      {Icon && (
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary-50 text-primary-700"
        >
          <Icon className="size-4" strokeWidth={1.5} />
        </span>
      )}
      <div className="min-w-0">
        <p className="num text-h3 text-ink-900">{value}</p>
        <p className="truncate text-small text-ink-500">{label}</p>
      </div>
    </div>
  )
}
