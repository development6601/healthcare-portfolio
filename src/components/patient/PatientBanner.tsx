import { EyeOff } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ActionMenu } from '@/components/ui/ActionMenu'
import { Sheet } from '@/components/ui/Sheet'
import { RiskBadge, Tag } from '@/components/ui/Tag'
import type { MenuAction } from '@/components/ui/menuStyles'
import { useBreakpoint } from '@/hooks'
import { calculateAge, formatAgeSex, formatDate, maskPhi } from '@/utils/format'
import { cn } from '@/utils/cn'
import { AllergyChips } from './AllergyChips'
import { PatientAvatar } from './PatientAvatar'
import type { PatientRecord } from './types'

const SCROLL_CONDENSE_AT = 80

interface PatientBannerProps {
  patient: PatientRecord
  /** Opens PatientQuickView when the name is activated. */
  onOpenQuickView?: () => void
  /** Extra menu actions; Open chart / Book / Message / Task / Print are defaults when omitted. */
  actions?: MenuAction[]
  className?: string
}

const DEFAULT_ACTIONS = (patientId: string): MenuAction[] => [
  { id: 'chart', label: 'Open chart', onSelect: () => undefined },
  { id: 'book', label: 'Book appointment', onSelect: () => undefined },
  { id: 'message', label: 'Send message', onSelect: () => undefined },
  { id: 'task', label: 'Create task', onSelect: () => undefined },
  { id: 'print', label: 'Print face sheet', onSelect: () => undefined },
  // patientId kept for callers that replace the defaults
  ...(patientId ? [] : []),
]

/**
 * Sticky patient context bar. Desktop: 72px, condenses to 48px after 80px of scroll (allergies stay
 * visible). Phones: 56px condensed; tap expands a sheet with full demographics. Short viewports stay
 * condensed.
 */
export function PatientBanner({
  patient,
  onOpenQuickView,
  actions,
  className,
}: PatientBannerProps) {
  const { isPhone } = useBreakpoint()
  const [scrolled, setScrolled] = useState(false)
  const [short, setShort] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-height: 599px)')
    const sync = () => setShort(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (isPhone || short) return
    const onScroll = () => setScrolled(window.scrollY > SCROLL_CONDENSE_AT)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [isPhone, short])

  const condensed = isPhone || short || scrolled
  const age = calculateAge(patient.dateOfBirth)
  const displayName = patient.masked ? 'Masked patient' : patient.name
  const idLabel = patient.hospitalId ?? patient.mrn
  const idValue = patient.masked && idLabel ? maskPhi(idLabel) : idLabel
  const dobValue = patient.masked ? '••••' : formatDate(patient.dateOfBirth)
  const menu = actions ?? DEFAULT_ACTIONS(patient.id)

  const identity = (
    <div className="flex min-w-0 items-center gap-3">
      <PatientAvatar
        name={patient.name}
        size={condensed && !isPhone ? 'sm' : 'md'}
        masked={patient.masked}
        decorative
      />
      <div className="min-w-0">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {onOpenQuickView ? (
            <button
              type="button"
              onClick={onOpenQuickView}
              className={cn(
                'truncate text-left font-semibold text-ink-900 underline-offset-2 hover:underline',
                condensed ? 'text-body' : 'text-h3',
              )}
            >
              {displayName}
            </button>
          ) : (
            <p
              className={cn(
                'truncate font-semibold text-ink-900',
                condensed ? 'text-body' : 'text-h3',
              )}
            >
              {displayName}
            </p>
          )}
          {patient.masked && (
            <span className="inline-flex items-center gap-1 rounded-sm bg-ink-100 px-2 py-0.5 text-caption text-ink-600">
              <EyeOff aria-hidden="true" className="size-4" strokeWidth={1.5} />
              Masked
            </span>
          )}
        </div>
        {!isPhone && (
          <p className="truncate text-small text-ink-500">
            {formatAgeSex(age, patient.sex)}
            <span className="text-ink-300"> · </span>
            DOB {dobValue}
            {idValue && (
              <>
                <span className="text-ink-300"> · </span>
                <span className="font-mono text-mono">{idValue}</span>
              </>
            )}
            {!condensed && patient.pcpName && (
              <>
                <span className="text-ink-300"> · </span>
                PCP {patient.pcpName}
              </>
            )}
            {!condensed && patient.coverage && (
              <>
                <span className="text-ink-300"> · </span>
                {patient.coverage}
              </>
            )}
          </p>
        )}
        {isPhone && (
          <p className="truncate text-small text-ink-500">
            {formatAgeSex(age, patient.sex)}
            {idValue && (
              <>
                <span className="text-ink-300"> · </span>
                <span className="font-mono text-mono">{idValue}</span>
              </>
            )}
          </p>
        )}
      </div>
    </div>
  )

  const chips = (
    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
      <AllergyChips allergies={patient.allergies} max={isPhone ? 1 : condensed ? 2 : 4} />
      {!isPhone && patient.flags?.map((flag) => <Tag key={flag}>{flag}</Tag>)}
      {!isPhone && !condensed && patient.riskTier && <RiskBadge tier={patient.riskTier} />}
      {isPhone && patient.allergies.length > 0 && (
        <span className="text-caption text-ink-500">
          {patient.allergies.length} {patient.allergies.length === 1 ? 'allergy' : 'allergies'}
        </span>
      )}
    </div>
  )

  return (
    <>
      <div
        role="region"
        aria-label={`Patient context: ${displayName}`}
        className={cn(
          'duration-200 sticky top-0 z-sticky border-b bg-ink-0 transition-[height,box-shadow]',
          condensed ? 'shadow-xs' : '',
          className,
        )}
      >
        {isPhone ? (
          <div className="flex h-[56px] w-full items-center gap-2 px-4">
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="flex min-w-0 flex-1 items-center gap-3 text-left"
              aria-expanded={sheetOpen}
            >
              {identity}
              {chips}
            </button>
            <ActionMenu actions={menu} label={`Actions for ${displayName}`} />
          </div>
        ) : (
          <div
            className={cn(
              'duration-200 flex items-center gap-4 px-4 transition-[min-height] lg:px-6',
              condensed ? 'min-h-[48px] py-1' : 'min-h-[72px] py-2',
            )}
          >
            {identity}
            {chips}
            <ActionMenu actions={menu} label={`Actions for ${displayName}`} />
          </div>
        )}
      </div>

      {isPhone && (
        <Sheet
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          title={displayName}
          description={`${formatAgeSex(age, patient.sex)} · DOB ${dobValue}`}
          snapPoints={[0.5, 0.92]}
        >
          <div className="space-y-4">
            <dl className="grid grid-cols-1 gap-3 text-small">
              {idValue && (
                <div>
                  <dt className="text-ink-500">Identifier</dt>
                  <dd className="font-mono text-mono text-ink-900">{idValue}</dd>
                </div>
              )}
              {patient.pcpName && (
                <div>
                  <dt className="text-ink-500">PCP</dt>
                  <dd className="text-ink-900">{patient.pcpName}</dd>
                </div>
              )}
              {patient.coverage && (
                <div>
                  <dt className="text-ink-500">Coverage</dt>
                  <dd className="text-ink-900">{patient.coverage}</dd>
                </div>
              )}
            </dl>
            <div>
              <p className="mb-2 text-small font-semibold text-ink-800">Allergies</p>
              <AllergyChips allergies={patient.allergies} />
            </div>
            {patient.flags && patient.flags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {patient.flags.map((flag) => (
                  <Tag key={flag}>{flag}</Tag>
                ))}
                {patient.riskTier && <RiskBadge tier={patient.riskTier} />}
              </div>
            )}
            {patient.careTeam && patient.careTeam.length > 0 && (
              <div>
                <p className="mb-2 text-small font-semibold text-ink-800">Care team</p>
                <ul className="space-y-1 text-small text-ink-800">
                  {patient.careTeam.map((member) => (
                    <li key={`${member.name}-${member.role}`}>
                      {member.name} · {member.role}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {onOpenQuickView && (
              <button
                type="button"
                className="text-small font-semibold text-primary-700"
                onClick={() => {
                  setSheetOpen(false)
                  onOpenQuickView()
                }}
              >
                Open quick view
              </button>
            )}
          </div>
        </Sheet>
      )}
    </>
  )
}
