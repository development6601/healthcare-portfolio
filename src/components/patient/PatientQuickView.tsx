import type { ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import { DescriptionList } from '@/components/ui/DescriptionList'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Tabs } from '@/components/ui/Tabs'
import { Drawer } from '@/components/overlays/Drawer'
import { calculateAge, formatAgeSex, formatDate, formatPhone, maskPhi } from '@/utils/format'
import { AllergyChips } from './AllergyChips'
import { PatientAvatar } from './PatientAvatar'
import type { PatientRecord } from './types'

export interface PatientQuickViewLinks {
  chartHref?: string
  hmsHref?: string
  carePlanHref?: string
}

interface PatientQuickViewProps {
  patient: PatientRecord | null
  open: boolean
  onOpenChange: (open: boolean) => void
  links?: PatientQuickViewLinks
  /** Optional encounter / appointment / billing / care-gap rows until module services exist. */
  encounters?: { id: string; label: string; when: string; status: string }[]
  appointments?: { id: string; label: string; when: string; status: string }[]
  billing?: { id: string; label: string; amount: string; status: string }[]
  careGaps?: { id: string; label: string; due: string }[]
}

function ListBlock({ empty, items }: { empty: string; items: ReactNode[] }) {
  if (items.length === 0) {
    return <p className="text-small text-ink-500">{empty}</p>
  }
  return <ul className="divide-y rounded-md border">{items}</ul>
}

/**
 * 560px patient drawer (bottom sheet on phones) with Summary, Encounters, Appointments, Billing,
 * and Care gaps tabs. Footer links open the chart, HMS, or care plan when those routes exist.
 */
export function PatientQuickView({
  patient,
  open,
  onOpenChange,
  links = {},
  encounters = [],
  appointments = [],
  billing = [],
  careGaps = [],
}: PatientQuickViewProps) {
  if (!patient) return null

  const age = calculateAge(patient.dateOfBirth)
  const displayName = patient.masked ? 'Masked patient' : patient.name
  const idLabel = patient.hospitalId ?? patient.mrn
  const idValue = patient.masked && idLabel ? maskPhi(idLabel) : idLabel

  const summary = (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <PatientAvatar name={patient.name} size="lg" masked={patient.masked} decorative />
        <div className="min-w-0">
          <p className="text-h3 text-ink-900">{displayName}</p>
          <p className="text-small text-ink-500">
            {formatAgeSex(age, patient.sex)} · DOB{' '}
            {patient.masked ? '••••' : formatDate(patient.dateOfBirth)}
            {idValue ? ` · ${idValue}` : ''}
          </p>
        </div>
      </div>

      <section>
        <h3 className="mb-2 text-small font-semibold text-ink-800">Demographics</h3>
        <DescriptionList
          columns={1}
          items={[
            { label: 'Phone', value: patient.masked ? '••••' : formatPhone(patient.phone) },
            { label: 'Email', value: patient.masked ? '••••' : (patient.email ?? '—') },
            { label: 'Address', value: patient.masked ? '••••' : (patient.address ?? '—') },
            { label: 'PCP', value: patient.pcpName ?? '—' },
            { label: 'Coverage', value: patient.coverage ?? '—' },
          ]}
        />
      </section>

      <section>
        <h3 className="mb-2 text-small font-semibold text-ink-800">Allergies</h3>
        <AllergyChips allergies={patient.allergies} />
      </section>

      {patient.problems && patient.problems.length > 0 && (
        <section>
          <h3 className="mb-2 text-small font-semibold text-ink-800">Active problems</h3>
          <ul className="list-inside list-disc text-small text-ink-800">
            {patient.problems.map((problem) => (
              <li key={problem}>{problem}</li>
            ))}
          </ul>
        </section>
      )}

      {patient.medications && patient.medications.length > 0 && (
        <section>
          <h3 className="mb-2 text-small font-semibold text-ink-800">Medications</h3>
          <ul className="list-inside list-disc text-small text-ink-800">
            {patient.medications.map((med) => (
              <li key={med}>{med}</li>
            ))}
          </ul>
        </section>
      )}

      {patient.careTeam && patient.careTeam.length > 0 && (
        <section>
          <h3 className="mb-2 text-small font-semibold text-ink-800">Care team</h3>
          <DescriptionList
            columns={1}
            items={patient.careTeam.map((member) => ({
              label: member.role,
              value: member.name,
            }))}
          />
        </section>
      )}

      {patient.contacts && patient.contacts.length > 0 && (
        <section>
          <h3 className="mb-2 text-small font-semibold text-ink-800">Contacts</h3>
          <DescriptionList
            columns={1}
            items={patient.contacts.map((contact) => ({
              label: contact.relation,
              value: `${contact.name} · ${formatPhone(contact.phone)}`,
            }))}
          />
        </section>
      )}

      {patient.insurance && patient.insurance.length > 0 && (
        <section>
          <h3 className="mb-2 text-small font-semibold text-ink-800">Insurance</h3>
          <DescriptionList
            columns={1}
            items={patient.insurance.flatMap((plan) => [
              { label: 'Payer', value: plan.payer },
              { label: 'Plan', value: plan.plan },
              {
                label: 'Member ID',
                value: patient.masked ? maskPhi(plan.memberId) : plan.memberId,
              },
            ])}
          />
        </section>
      )}
    </div>
  )

  const row = (key: string, title: string, meta: string, status?: string) => (
    <li key={key} className="flex items-start justify-between gap-3 px-3 py-3">
      <div className="min-w-0">
        <p className="truncate text-body text-ink-900">{title}</p>
        <p className="text-small text-ink-500">{meta}</p>
      </div>
      {status && <StatusBadge status={status} />}
    </li>
  )

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      size="md"
      title={displayName}
      description={idValue ? String(idValue) : undefined}
      fullPageHref={links.chartHref}
      footer={
        <div className="flex w-full flex-wrap gap-2">
          {links.chartHref && (
            <Button variant="primary" onClick={() => onOpenChange(false)}>
              Open chart
            </Button>
          )}
          {links.hmsHref && (
            <Button variant="secondary" onClick={() => onOpenChange(false)}>
              Open in HMS
            </Button>
          )}
          {links.carePlanHref && (
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              Open care plan
            </Button>
          )}
        </div>
      }
    >
      <Tabs
        label="Patient quick view"
        items={[
          { value: 'summary', label: 'Summary', content: summary },
          {
            value: 'encounters',
            label: 'Encounters',
            count: encounters.length || undefined,
            content: (
              <ListBlock
                empty="No encounters on file."
                items={encounters.map((item) => row(item.id, item.label, item.when, item.status))}
              />
            ),
          },
          {
            value: 'appointments',
            label: 'Appointments',
            count: appointments.length || undefined,
            content: (
              <ListBlock
                empty="No upcoming appointments."
                items={appointments.map((item) => row(item.id, item.label, item.when, item.status))}
              />
            ),
          },
          {
            value: 'billing',
            label: 'Billing',
            count: billing.length || undefined,
            content: (
              <ListBlock
                empty="No billing activity."
                items={billing.map((item) => row(item.id, item.label, item.amount, item.status))}
              />
            ),
          },
          {
            value: 'gaps',
            label: 'Care gaps',
            count: careGaps.length || undefined,
            content: (
              <ListBlock
                empty="No open care gaps."
                items={careGaps.map((item) => row(item.id, item.label, `Due ${item.due}`))}
              />
            ),
          },
        ]}
      />
    </Drawer>
  )
}
