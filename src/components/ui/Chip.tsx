import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface ChipProps {
  children: ReactNode
  /** Filled brand tint for an applied filter or an on state. */
  selected?: boolean
  /** Makes the chip a button, for example a quick filter. */
  onClick?: () => void
  /** Adds a remove (✕) button. */
  onRemove?: () => void
  /** Accessible name for the remove button, for example "Remove filter Status: Active". */
  removeLabel?: string
  className?: string
}

const base =
  'inline-flex h-8 max-w-full items-center gap-1 whitespace-nowrap rounded-full border px-3 text-small'
const tone = (selected: boolean) =>
  selected
    ? 'border-primary-200 bg-primary-50 text-primary-700'
    : 'border-ink-200 bg-ink-0 text-ink-800'

/** Compact pill for filters and tags. Never the only carrier of meaning: always has text. */
export function Chip({
  children,
  selected = false,
  onClick,
  onRemove,
  removeLabel,
  className,
}: ChipProps) {
  const label = onClick ? (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className="-mx-3 flex h-full items-center rounded-full px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
    >
      {children}
    </button>
  ) : (
    <span className="min-w-0 truncate">{children}</span>
  )

  return (
    <span className={cn(base, tone(selected), onRemove && 'pr-1', className)}>
      {label}
      {onRemove && (
        <button
          type="button"
          aria-label={removeLabel ?? 'Remove'}
          onClick={onRemove}
          className="inline-flex size-6 shrink-0 items-center justify-center rounded-full hover:bg-primary-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
        >
          <X aria-hidden="true" className="size-4" strokeWidth={1.5} />
        </button>
      )}
    </span>
  )
}
