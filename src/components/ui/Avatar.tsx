import { cn } from '@/utils/cn'

type AvatarSize = 'sm' | 'md' | 'lg'

const SIZE: Record<AvatarSize, string> = {
  sm: 'size-6 text-caption',
  md: 'size-8 text-small',
  lg: 'size-10 text-body',
}

/** Tint families from the semantic tokens; the name picks one so the same person always looks the same. */
const TINTS = [
  'bg-primary-100 text-primary-700',
  'bg-warning-bg text-warning',
  'bg-info-bg text-info',
  'bg-success-bg text-success',
  'bg-ink-100 text-ink-800',
]

function initialsOf(name: string): string {
  const parts = name
    .replace(/^(dr|mr|mrs|ms)\.?\s+/i, '')
    .trim()
    .split(/\s+/)
  const first = parts[0]?.[0] ?? ''
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : ''
  return (first + last).toUpperCase()
}

function tintOf(name: string): string {
  let hash = 0
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) % 997
  return TINTS[hash % TINTS.length] ?? TINTS[0] ?? ''
}

interface AvatarProps {
  name: string
  size?: AvatarSize
  /** Hide the name from assistive tech when it is shown next to the avatar. */
  decorative?: boolean
  className?: string
}

/** Initials on a tint derived from the name. */
export function Avatar({ name, size = 'md', decorative = false, className }: AvatarProps) {
  return (
    <span
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative || undefined}
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold',
        SIZE[size],
        tintOf(name),
        className,
      )}
    >
      {initialsOf(name)}
    </span>
  )
}

/** Overlapping avatars with a white ring and a "+N" remainder. */
export function AvatarGroup({
  names,
  max = 4,
  size = 'md',
}: {
  names: string[]
  max?: number
  size?: AvatarSize
}) {
  const shown = names.slice(0, max)
  const rest = names.length - shown.length
  return (
    <span role="group" aria-label={names.join(', ')} className="inline-flex -space-x-2">
      {shown.map((name) => (
        <Avatar key={name} name={name} size={size} decorative className="ring-2 ring-ink-0" />
      ))}
      {rest > 0 && (
        <span
          className={cn(
            'inline-flex shrink-0 items-center justify-center rounded-full bg-ink-100 font-semibold text-ink-800 ring-2 ring-ink-0',
            SIZE[size],
          )}
        >
          +{rest}
        </span>
      )}
    </span>
  )
}
