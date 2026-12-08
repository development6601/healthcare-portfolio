import { useState } from 'react'
import {
  PatientBanner,
  PatientQuickView,
  PatientSearch,
  ProviderCell,
  ProviderPicker,
  SAMPLE_PATIENTS,
  SAMPLE_PROVIDERS,
} from '@/components/patient'
import { Button } from '@/components/ui'
import { toast } from '@/components/feedback'
import { Demo, DemoStack } from '../DemoBlocks'
import type { GalleryEntry } from '../types'

const ADAMS = SAMPLE_PATIENTS[0]!

function BannerExamples() {
  const [open, setOpen] = useState(false)
  const [masked, setMasked] = useState(false)

  return (
    <DemoStack>
      <Demo
        title="Sticky banner"
        note="Scroll the page past 80px to watch it condense from 72px to 48px. Allergies stay visible. On phones it is 56px and expands into a sheet."
      >
        <div className="w-full">
          <PatientBanner
            patient={{ ...ADAMS, masked }}
            onOpenQuickView={() => setOpen(true)}
            actions={[
              {
                id: 'chart',
                label: 'Open chart',
                onSelect: () => toast.info('Open chart (demo)'),
              },
              {
                id: 'book',
                label: 'Book appointment',
                onSelect: () => toast.info('Book appointment (demo)'),
              },
            ]}
          />
          <div className="space-y-3 p-4 text-body text-ink-600">
            <p>Scroll this area on a tall page to condense the banner.</p>
            {Array.from({ length: 12 }, (_, index) => (
              <p key={index}>
                Clinical note line {index + 1}. The banner above stays sticky while this content
                scrolls beneath it.
              </p>
            ))}
          </div>
        </div>
      </Demo>
      <Demo title="Masked PHI">
        <Button variant="secondary" size="sm" onClick={() => setMasked((value) => !value)}>
          {masked ? 'Show PHI' : 'Mask PHI'}
        </Button>
      </Demo>
      <PatientQuickView
        patient={{ ...ADAMS, masked }}
        open={open}
        onOpenChange={setOpen}
        links={{
          chartHref: '/app/dev/components',
          hmsHref: '/app/dev/components',
          carePlanHref: '/app/dev/components',
        }}
        encounters={[
          {
            id: 'enc-1',
            label: 'ED visit · Chest pain',
            when: 'Dec 5, 2026 · 7:12 AM',
            status: 'Admitted',
          },
        ]}
        appointments={[
          {
            id: 'appt-1',
            label: 'Cardiology follow-up',
            when: 'Dec 12, 2026 · 10:00 AM',
            status: 'Scheduled',
          },
        ]}
        billing={[
          { id: 'inv-1', label: 'Hospital invoice', amount: '$4,280.00', status: 'Pending' },
        ]}
        careGaps={[
          { id: 'gap-1', label: 'A1C overdue', due: 'Nov 30, 2026' },
          { id: 'gap-2', label: 'Flu vaccine', due: 'Dec 31, 2026' },
        ]}
      />
    </DemoStack>
  )
}

function SearchExamples() {
  const [patientId, setPatientId] = useState<string | null>(null)
  return (
    <DemoStack>
      <Demo
        title="Patient search"
        note="Search by name, HID/MRN, DOB, or phone. The last row registers a new patient."
        className="w-full max-w-modal-md flex-col items-stretch"
      >
        <PatientSearch
          label="Patient"
          patients={SAMPLE_PATIENTS}
          value={patientId}
          onChange={setPatientId}
          onRegister={(name) =>
            toast.success('Open registration', { description: name || 'New patient' })
          }
        />
      </Demo>
    </DemoStack>
  )
}

function ProviderExamples() {
  const [providerId, setProviderId] = useState<string | null>('prv-rao')
  return (
    <DemoStack>
      <Demo title="Provider cells" note="Lock icon on In Process, Expired, and Suspended.">
        <div className="flex w-full flex-col gap-3">
          {SAMPLE_PROVIDERS.map((provider) => (
            <ProviderCell key={provider.id} provider={provider} />
          ))}
        </div>
      </Demo>
      <Demo
        title="Provider picker"
        note="Locked providers cannot be selected. Expiring shows a warning."
        className="w-full max-w-modal-md flex-col items-stretch"
      >
        <ProviderPicker
          label="Rendering provider"
          providers={SAMPLE_PROVIDERS}
          value={providerId}
          onChange={setProviderId}
        />
      </Demo>
    </DemoStack>
  )
}

export const patientEntries: GalleryEntry[] = [
  {
    id: 'patient-banner',
    name: 'PatientBanner / PatientQuickView',
    group: 'Patient context',
    description: 'Sticky patient context bar and 560px quick-view drawer.',
    Examples: BannerExamples,
    a11y: ['Allergies are always visible; severe allergies use the critical style with an icon.'],
  },
  {
    id: 'patient-search',
    name: 'PatientSearch / PatientAvatar',
    group: 'Patient context',
    description: 'Combobox search by name, HID/MRN, DOB, or phone.',
    Examples: SearchExamples,
  },
  {
    id: 'provider-picker',
    name: 'ProviderCell / ProviderPicker',
    group: 'Patient context',
    description: 'Credentialing lock rule for scheduling.',
    Examples: ProviderExamples,
  },
]
