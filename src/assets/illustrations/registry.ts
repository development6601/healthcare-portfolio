import type { ComponentType } from 'react'
import {
  AccessDeniedScene,
  BookingConfirmedScene,
  ErrorScene,
  NoAppointmentsScene,
  NoBedsScene,
  NoClaimsScene,
  NoDataScene,
  NoDocumentsScene,
  NoLabResultsScene,
  NoMedicationsScene,
  NoMessagesScene,
  NoNotificationsScene,
  NoPatientsScene,
  NoReferralsScene,
  NoResultsScene,
  NoTasksScene,
  NotFoundScene,
  OfflineScene,
  PaymentCompleteScene,
  WelcomeScene,
} from './scenes'

/** The 20 line-art scenes. Each draws itself in once (about 600ms) with --primary-600 and --ink-300 strokes. */
export const ILLUSTRATIONS = {
  'no-patients': NoPatientsScene,
  'no-appointments': NoAppointmentsScene,
  'no-messages': NoMessagesScene,
  'no-documents': NoDocumentsScene,
  'no-results': NoResultsScene,
  'no-claims': NoClaimsScene,
  'no-lab-results': NoLabResultsScene,
  'no-medications': NoMedicationsScene,
  'no-tasks': NoTasksScene,
  'no-notifications': NoNotificationsScene,
  'no-data': NoDataScene,
  'no-referrals': NoReferralsScene,
  'no-beds': NoBedsScene,
  error: ErrorScene,
  offline: OfflineScene,
  'not-found': NotFoundScene,
  'access-denied': AccessDeniedScene,
  welcome: WelcomeScene,
  'booking-confirmed': BookingConfirmedScene,
  'payment-complete': PaymentCompleteScene,
} satisfies Record<string, ComponentType>

export type IllustrationName = keyof typeof ILLUSTRATIONS
