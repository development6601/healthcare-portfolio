export type AppointmentType = 'new-patient' | 'follow-up' | 'virtual' | 'procedure'

export type CalendarView = 'day' | 'week' | 'month' | 'agenda'

export interface CalendarAppointment {
  id: string
  title: string
  patientName: string
  providerId: string
  /** ISO start. */
  start: string
  /** ISO end. */
  end: string
  type: AppointmentType
  status: string
}

export interface CalendarProvider {
  id: string
  name: string
}

export interface TimeSlot {
  id: string
  /** ISO start. */
  start: string
  /** ISO end. */
  end: string
  providerId?: string
  providerName?: string
  available?: boolean
}

/** Patient waiting for an earlier appointment opening. */
export interface WaitlistEntry {
  id: string
  patientId: string
  patientName: string
  /** ISO preferred start the patient would take if offered. */
  preferredStart: string
  providerId?: string
  providerName?: string
  reason?: string
}

export const APPOINTMENT_TYPE_LABEL: Record<AppointmentType, string> = {
  'new-patient': 'New patient',
  'follow-up': 'Follow-up',
  virtual: 'Virtual',
  procedure: 'Procedure',
}

/** Left border / accent for appointment blocks. */
export const APPOINTMENT_TYPE_ACCENT: Record<AppointmentType, string> = {
  'new-patient': 'border-l-primary-700 bg-primary-50',
  'follow-up': 'border-l-info bg-info-bg',
  virtual: 'border-l-primary-400 bg-primary-50',
  procedure: 'border-l-warning bg-warning-bg',
}
