import { useMemo, useState } from 'react'
import {
  CalendarGrid,
  DEMO_SCHEDULE_DAY,
  SAMPLE_APPOINTMENTS,
  SAMPLE_CALENDAR_PROVIDERS,
  SAMPLE_WAITLIST,
  SlotPicker,
  WaitlistPanel,
  buildSampleSlots,
  type CalendarAppointment,
} from '@/components/scheduling'
import { toast } from '@/components/feedback'
import { Demo, DemoStack } from '../DemoBlocks'
import type { GalleryEntry } from '../types'

function CalendarExamples() {
  const [date, setDate] = useState(DEMO_SCHEDULE_DAY)
  const [appointments, setAppointments] = useState(SAMPLE_APPOINTMENTS)

  return (
    <DemoStack>
      <Demo
        title="Calendar grid"
        note="Day view with provider columns on xl. Drag an appointment to reschedule (confirm first). Phones default to agenda; swipe changes day."
        className="w-full flex-col items-stretch"
      >
        <CalendarGrid
          date={date}
          onDateChange={setDate}
          appointments={appointments}
          providers={SAMPLE_CALENDAR_PROVIDERS}
          onSelectAppointment={(appointment) =>
            toast.info(appointment.patientName, { description: appointment.title })
          }
          onSelectSlot={(start) => toast.info('Book slot', { description: start.toLocaleString() })}
          onReschedule={(id, start, providerId) => {
            setAppointments((rows) =>
              rows.map((row) => {
                if (row.id !== id) return row
                const duration = new Date(row.end).getTime() - new Date(row.start).getTime()
                return {
                  ...row,
                  start,
                  end: new Date(new Date(start).getTime() + duration).toISOString(),
                  providerId,
                } satisfies CalendarAppointment
              }),
            )
            toast.success('Appointment rescheduled')
          }}
        />
      </Demo>
    </DemoStack>
  )
}

function SlotExamples() {
  const slots = useMemo(() => buildSampleSlots(), [])
  const [slotId, setSlotId] = useState<string | null>(null)
  return (
    <DemoStack>
      <Demo
        title="Slot picker"
        note="Date chips plus Morning / Afternoon / Evening groups. Next available jumps to the soonest open slot."
        className="w-full flex-col items-stretch"
      >
        <SlotPicker slots={slots} value={slotId} onChange={setSlotId} />
      </Demo>
    </DemoStack>
  )
}

function WaitlistExamples() {
  const [entries, setEntries] = useState(SAMPLE_WAITLIST)
  return (
    <DemoStack>
      <Demo
        title="Waitlist panel"
        note="Offer slot removes the patient and toasts confirmation in the demo."
        className="w-full max-w-md flex-col items-stretch"
      >
        <div className="overflow-hidden rounded-md border bg-ink-0">
          <WaitlistPanel
            entries={entries}
            onOfferSlot={(id) => {
              const entry = entries.find((row) => row.id === id)
              setEntries((rows) => rows.filter((row) => row.id !== id))
              toast.success(`Offered earlier slot to ${entry?.patientName ?? 'patient'}`)
            }}
          />
        </div>
      </Demo>
    </DemoStack>
  )
}

function WaitlistStates() {
  return (
    <DemoStack>
      <Demo title="Loading" className="w-full max-w-md flex-col items-stretch">
        <div className="overflow-hidden rounded-md border bg-ink-0">
          <WaitlistPanel entries={[]} loading />
        </div>
      </Demo>
      <Demo title="Empty" className="w-full max-w-md flex-col items-stretch">
        <div className="overflow-hidden rounded-md border bg-ink-0">
          <WaitlistPanel entries={[]} />
        </div>
      </Demo>
    </DemoStack>
  )
}

export const schedulingEntries: GalleryEntry[] = [
  {
    id: 'calendar-grid',
    name: 'CalendarGrid',
    group: 'Scheduling',
    description: 'Day, week, month, and agenda scheduling grid with drag to reschedule.',
    Examples: CalendarExamples,
  },
  {
    id: 'slot-picker',
    name: 'SlotPicker',
    group: 'Scheduling',
    description: 'Available slots grouped by date and time of day.',
    Examples: SlotExamples,
  },
  {
    id: 'waitlist-panel',
    name: 'WaitlistPanel',
    group: 'Scheduling',
    description: 'Patients waiting for earlier slots, with Offer slot.',
    Examples: WaitlistExamples,
    States: WaitlistStates,
    a11y: [
      'Offer slot buttons are full touch targets; the list announces patient count via the header badge.',
    ],
  },
]
