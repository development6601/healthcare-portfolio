import { Lock } from 'lucide-react'
import { m } from 'motion/react'
import { Button } from '@/components/ui/Button'
import { useMotionPrefs } from '@/motion'
import { cn } from '@/utils/cn'

interface PermissionStateProps {
  /** The permission the page needs, for example `claims.read`. */
  permission: string
  title?: string
  /** Shows "Request access"; the caller opens the prefilled request modal. */
  onRequestAccess?: () => void
  compact?: boolean
  className?: string
}

/** Shown in place of a page or section the signed-in role is not allowed to see. */
export function PermissionState({
  permission,
  title = 'You don’t have access to this page',
  onRequestAccess,
  compact = false,
  className,
}: PermissionStateProps) {
  const { variants } = useMotionPrefs()
  return (
    <m.div
      variants={variants.fadeUp}
      initial="hidden"
      animate="visible"
      className={cn(
        'flex flex-col items-center text-center',
        compact ? 'gap-2 px-4 py-8' : 'gap-3 px-6 py-12',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="flex size-12 items-center justify-center rounded-full bg-ink-100 text-ink-600"
      >
        <Lock className="size-6" strokeWidth={1.5} />
      </span>
      <h3 className="text-h3 text-ink-900">{title}</h3>
      <p className="max-w-prose text-body text-ink-600">
        This needs the{' '}
        <code className="rounded bg-ink-100 px-1 font-mono text-mono text-ink-800">
          {permission}
        </code>{' '}
        permission. Ask an administrator to grant it to your role.
      </p>
      {onRequestAccess && (
        <Button variant="secondary" className="mt-1" onClick={onRequestAccess}>
          Request access
        </Button>
      )}
    </m.div>
  )
}
