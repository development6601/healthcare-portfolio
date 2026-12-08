import { Lock } from 'lucide-react'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Tooltip } from '@/components/ui/Tooltip'
import { cn } from '@/utils/cn'
import { PatientAvatar } from './PatientAvatar'
import {
  isProviderSchedulable,
  providerLockReason,
  type CredentialingStatus,
  type ProviderRecord,
} from './types'

const DOT: Record<CredentialingStatus, string> = {
  Active: 'bg-success',
  Expiring: 'bg-warning',
  'In Process': 'bg-info',
  Expired: 'bg-critical',
  Suspended: 'bg-critical',
}

interface ProviderCellProps {
  provider: ProviderRecord
  /** Compact table cell: avatar + name + specialty on one line. */
  compact?: boolean
  className?: string
}

/**
 * Avatar, name, credentials, specialty, and a credentialing status dot. Locked statuses (In Process,
 * Expired, Suspended) show a Lock icon; Expiring stays selectable and uses a warning dot.
 */
export function ProviderCell({ provider, compact = false, className }: ProviderCellProps) {
  const locked = !isProviderSchedulable(provider.credentialingStatus)
  const reason = providerLockReason(provider.credentialingStatus)
  const displayName = `${provider.name}, ${provider.credentials}`

  return (
    <div className={cn('flex min-w-0 items-center gap-3', className)}>
      <span className="relative shrink-0">
        <PatientAvatar name={provider.name} size={compact ? 'sm' : 'md'} decorative />
        <span
          aria-hidden="true"
          title={provider.credentialingStatus}
          className={cn(
            'absolute -bottom-0.5 -right-0.5 size-2 rounded-full ring-2 ring-ink-0',
            DOT[provider.credentialingStatus],
          )}
        />
      </span>
      <div className="min-w-0 flex-1">
        <div className="gap-1.5 flex min-w-0 items-center">
          <p className="truncate text-body font-medium text-ink-900">{displayName}</p>
          {locked && (
            <Tooltip content={reason ?? 'Not schedulable'}>
              <span className="inline-flex text-ink-500" aria-label={reason ?? 'Not schedulable'}>
                <Lock aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.5} />
              </span>
            </Tooltip>
          )}
        </div>
        {!compact && (
          <p className="truncate text-small text-ink-500">
            {provider.specialty}
            {provider.npi ? ` · NPI ${provider.npi}` : ''}
          </p>
        )}
        {compact && <p className="truncate text-caption text-ink-500">{provider.specialty}</p>}
      </div>
      {!compact && <StatusBadge status={provider.credentialingStatus} />}
    </div>
  )
}
