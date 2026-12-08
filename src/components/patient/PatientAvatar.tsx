import { Avatar } from '@/components/ui/Avatar'
import { cn } from '@/utils/cn'

type AvatarSize = 'sm' | 'md' | 'lg'

interface PatientAvatarProps {
  name: string
  size?: AvatarSize
  /** When PHI is masked, initials become "··" and the label says "Masked patient". */
  masked?: boolean
  decorative?: boolean
  className?: string
}

/** Patient-scoped avatar: initials on a name-derived tint, or a masked placeholder. */
export function PatientAvatar({
  name,
  size = 'md',
  masked = false,
  decorative = false,
  className,
}: PatientAvatarProps) {
  if (masked) {
    return (
      <span
        role={decorative ? undefined : 'img'}
        aria-label={decorative ? undefined : 'Masked patient'}
        aria-hidden={decorative || undefined}
        className={cn(
          'inline-flex shrink-0 select-none items-center justify-center rounded-full bg-ink-100 font-semibold text-ink-500',
          size === 'sm' && 'size-6 text-caption',
          size === 'md' && 'size-8 text-small',
          size === 'lg' && 'size-10 text-body',
          className,
        )}
      >
        ··
      </span>
    )
  }

  return <Avatar name={name} size={size} decorative={decorative} className={className} />
}
