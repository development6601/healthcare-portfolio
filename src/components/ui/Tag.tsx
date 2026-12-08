import { AlertOctagon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

/** Neutral label for categories and attributes. Not a status: use StatusBadge for workflow states. */
export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-sm bg-ink-100 px-2 py-0.5 text-caption text-ink-600',
        className,
      )}
    >
      {children}
    </span>
  )
}

export type RiskTier = 1 | 2 | 3 | 4

const RISK_STYLES: Record<RiskTier, { label: string; className: string }> = {
  1: { label: 'Tier 1 · Highest', className: 'bg-risk-1 text-ink-0' },
  2: { label: 'Tier 2 · High', className: 'bg-risk-2 text-ink-0' },
  3: { label: 'Tier 3 · Moderate', className: 'bg-risk-3 text-ink-900' },
  4: { label: 'Tier 4 · Low', className: 'bg-risk-4 text-ink-900' },
}

/** Risk tier on the red ramp. The tier is always spelled out so color is never the only signal. */
export function RiskBadge({ tier, className }: { tier: RiskTier; className?: string }) {
  const style = RISK_STYLES[tier]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-sm px-2 py-0.5 text-caption',
        style.className,
        className,
      )}
    >
      {tier === 1 && (
        <AlertOctagon aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.5} />
      )}
      {style.label}
    </span>
  )
}
