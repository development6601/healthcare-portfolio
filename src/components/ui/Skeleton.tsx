import { cn } from '@/utils/cn'

/**
 * Placeholder block for content that is loading. Shape it with width, height, and radius classes so
 * it matches what will replace it. Hidden from assistive tech; the page announces loading itself.
 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn('relative block overflow-hidden rounded-md bg-ink-100', className)}
    >
      <span className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-ink-0/60 to-transparent" />
    </span>
  )
}
