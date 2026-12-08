import { AlertOctagon, CheckCircle2 } from 'lucide-react'
import { cn } from '@/utils/cn'
import type { PatientAllergy } from './types'

interface AllergyChipsProps {
  allergies: PatientAllergy[]
  /** Cap visible chips; the rest collapse into "+N more". */
  max?: number
  className?: string
}

/**
 * Allergies always appear first on the patient banner. Severe uses the critical filled style;
 * NKDA (no known drug allergies) is a success badge.
 */
export function AllergyChips({ allergies, max = 4, className }: AllergyChipsProps) {
  if (allergies.length === 0) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-sm border border-success-border bg-success-bg px-2 py-0.5 text-caption text-success',
          className,
        )}
      >
        <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.5} />
        NKDA
      </span>
    )
  }

  const shown = allergies.slice(0, max)
  const rest = allergies.length - shown.length

  return (
    <span className={cn('inline-flex flex-wrap items-center gap-1', className)}>
      {shown.map((allergy) => {
        const severe = allergy.severity === 'severe'
        const label = severe
          ? `ALLERGY: ${allergy.substance}${allergy.reaction ? ` (${allergy.reaction.toLowerCase()})` : ' (severe)'}`
          : allergy.substance
        return (
          <span
            key={allergy.substance}
            className={cn(
              'inline-flex items-center gap-1 whitespace-nowrap rounded-sm border px-2 py-0.5 text-caption',
              severe
                ? 'border-critical bg-critical font-semibold uppercase text-ink-0'
                : 'border-warning-border bg-warning-bg text-warning',
            )}
          >
            {severe && (
              <AlertOctagon aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.5} />
            )}
            {label}
          </span>
        )
      })}
      {rest > 0 && (
        <span className="inline-flex items-center rounded-sm bg-ink-100 px-2 py-0.5 text-caption text-ink-600">
          +{rest} more
        </span>
      )}
    </span>
  )
}
