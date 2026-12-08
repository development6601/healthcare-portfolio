import { addDays, addMinutes, format, setHours, setMinutes, startOfDay } from 'date-fns'
import type { CalendarAppointment, CalendarProvider, TimeSlot, WaitlistEntry } from './types'

export const SAMPLE_CALENDAR_PROVIDERS: CalendarProvider[] = [
  { id: 'prv-rao', name: 'Dr. Rao' },
  { id: 'prv-chen', name: 'Dr. Chen' },
  { id: 'prv-grant', name: 'Dr. Grant' },
]

/** Anchors sample appointments to a fixed demo day so the gallery is stable. */
export const DEMO_SCHEDULE_DAY = startOfDay(new Date('2026-12-08T08:00:00'))

function at(day: Date, hour: number, minute = 0): Date {
  return setMinutes(setHours(day, hour), minute)
}

function iso(date: Date): string {
  return date.toISOString()
}

export const SAMPLE_APPOINTMENTS: CalendarAppointment[] = [
  {
    id: 'appt-1',
    title: 'New patient visit',
    patientName: 'Aaron Adams',
    providerId: 'prv-rao',
    start: iso(at(DEMO_SCHEDULE_DAY, 9, 0)),
    end: iso(at(DEMO_SCHEDULE_DAY, 9, 30)),
    type: 'new-patient',
    status: 'Scheduled',
  },
  {
    id: 'appt-2',
    title: 'Follow-up',
    patientName: 'Beatrice Bell',
    providerId: 'prv-rao',
    start: iso(at(DEMO_SCHEDULE_DAY, 10, 0)),
    end: iso(at(DEMO_SCHEDULE_DAY, 10, 30)),
    type: 'follow-up',
    status: 'Checked-In',
  },
  {
    id: 'appt-3',
    title: 'Virtual visit',
    patientName: 'David Dunn',
    providerId: 'prv-chen',
    start: iso(at(DEMO_SCHEDULE_DAY, 9, 30)),
    end: iso(at(DEMO_SCHEDULE_DAY, 10, 0)),
    type: 'virtual',
    status: 'Scheduled',
  },
  {
    id: 'appt-4',
    title: 'Stress test',
    patientName: 'Julia Martin',
    providerId: 'prv-grant',
    start: iso(at(DEMO_SCHEDULE_DAY, 11, 0)),
    end: iso(at(DEMO_SCHEDULE_DAY, 12, 0)),
    type: 'procedure',
    status: 'Scheduled',
  },
  {
    id: 'appt-5',
    title: 'Follow-up',
    patientName: 'Nora Quinn',
    providerId: 'prv-chen',
    start: iso(at(DEMO_SCHEDULE_DAY, 14, 0)),
    end: iso(at(DEMO_SCHEDULE_DAY, 14, 30)),
    type: 'follow-up',
    status: 'Booked',
  },
  {
    id: 'appt-6',
    title: 'New patient visit',
    patientName: "Kevin O'Brien",
    providerId: 'prv-grant',
    start: iso(addDays(at(DEMO_SCHEDULE_DAY, 9, 0), 1)),
    end: iso(addDays(at(DEMO_SCHEDULE_DAY, 9, 45), 1)),
    type: 'new-patient',
    status: 'Scheduled',
  },
]

export const SAMPLE_WAITLIST: WaitlistEntry[] = [
  {
    id: 'wait-1',
    patientId: 'p-bell',
    patientName: 'Beatrice Bell',
    preferredStart: iso(at(DEMO_SCHEDULE_DAY, 9, 0)),
    providerId: 'prv-rao',
    providerName: 'Dr. Rao',
    reason: 'Needs morning',
  },
  {
    id: 'wait-2',
    patientId: 'p-dunn',
    patientName: 'David Dunn',
    preferredStart: iso(at(addDays(DEMO_SCHEDULE_DAY, 1), 10, 30)),
    providerId: 'prv-chen',
    providerName: 'Dr. Chen',
    reason: 'Earlier this week',
  },
  {
    id: 'wait-3',
    patientId: 'p-martin',
    patientName: 'Julia Martin',
    preferredStart: iso(at(DEMO_SCHEDULE_DAY, 14, 0)),
    providerId: 'prv-grant',
    providerName: 'Dr. Grant',
  },
  {
    id: 'wait-4',
    patientId: 'p-obrien',
    patientName: "Kevin O'Brien",
    preferredStart: iso(at(addDays(DEMO_SCHEDULE_DAY, 2), 8, 30)),
    providerId: 'prv-rao',
    providerName: 'Dr. Rao',
    reason: 'Work schedule',
  },
]

/** Builds morning/afternoon/evening slots for the next several days. */
export function buildSampleSlots(from: Date = DEMO_SCHEDULE_DAY, days = 5): TimeSlot[] {
  const slots: TimeSlot[] = []
  for (let dayOffset = 0; dayOffset < days; dayOffset += 1) {
    const day = addDays(from, dayOffset)
    const starts = [
      [8, 0],
      [8, 30],
      [9, 0],
      [9, 30],
      [10, 0],
      [11, 0],
      [13, 0],
      [13, 30],
      [14, 0],
      [15, 0],
      [16, 0],
      [16, 30],
    ] as const
    starts.forEach(([hour, minute], index) => {
      const start = at(day, hour, minute)
      const end = addMinutes(start, 30)
      const provider = SAMPLE_CALENDAR_PROVIDERS[index % SAMPLE_CALENDAR_PROVIDERS.length]
      slots.push({
        id: `slot-${format(day, 'yyyyMMdd')}-${hour}${minute}`,
        start: iso(start),
        end: iso(end),
        providerId: provider?.id,
        providerName: provider?.name,
        available: !(dayOffset === 0 && hour === 9 && minute === 0),
      })
    })
  }
  return slots
}
