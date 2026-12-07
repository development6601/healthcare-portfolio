/**
 * Shared status vocabulary: the tone of a status word is defined once and is identical in every module.
 * Source: docs/frontend/foundation/02-design-system.md section 8.
 */

export type StatusTone = 'success' | 'info' | 'warning' | 'neutral' | 'critical'

export const STATUSES_BY_TONE = {
  success: [
    'Active',
    'Verified',
    'Approved',
    'Paid',
    'Completed',
    'Dispensed',
    'Released',
    'Closed',
    'Accepted',
    'Signed',
    'Ready to Bill',
    'Clean',
    'Delivered',
    'Connected',
    'Met',
    'Coded',
    'Reconciled',
    'Visit Completed',
    'Promoter',
    'Graduated',
    'Stepped Down',
    'Overturned',
  ],
  info: [
    'Scheduled',
    'Booked',
    'Submitted',
    'In Progress',
    'Accessioned',
    'In Transit',
    'Admitted',
    'Checked-In',
    'Arrived',
    'Enrolled',
    'Open',
    'Sent',
    'Roomed',
    'With Provider',
    'Checkout',
    'Ordered',
    'Collected',
    'In Analysis',
    'Ready for Pickup',
    'Requested',
    'Contacted',
    'Queued',
    'In Process',
    'In Review',
  ],
  warning: [
    'Pending',
    'Pending Review',
    'Due Soon',
    'Expiring',
    'Low Stock',
    'On Hold',
    'Needs Info',
    'Partially Paid',
    'Rescheduled',
    'Awaiting Signature',
    'Retrying',
    'Moderate',
    'Pended',
    'Documented',
    'Near Target',
    'Contact Due',
    'Waiting External',
    'Not Ready',
  ],
  neutral: [
    'Draft',
    'Inactive',
    'Cancelled',
    'Discharged',
    'Vacant',
    'Archived',
    'Withdrawn',
    'No Show',
    'Not Started',
    'Excluded',
    'Not Supported',
    'Declined',
    'Lost',
    'Opted Out',
    'Passive',
    'Disenrolled',
    'Upheld',
  ],
  critical: [
    'Critical',
    'Severe',
    'Denied',
    'Rejected',
    'Failed',
    'Expired',
    'Overdue',
    'Blocked',
    'Sanctioned',
    'Break-Glass',
    'Suspended',
    'Out of Stock',
    'Rejected Claim',
    'Below Target',
    'Detractor',
  ],
} as const satisfies Record<StatusTone, readonly string[]>

const normalize = (status: string) => status.trim().toLowerCase()

const TONE_LOOKUP: ReadonlyMap<string, StatusTone> = new Map(
  (Object.keys(STATUSES_BY_TONE) as StatusTone[]).flatMap((tone) =>
    STATUSES_BY_TONE[tone].map((status) => [normalize(status), tone] as const),
  ),
)

/** Tone for a status word (case-insensitive). Unknown statuses are neutral. */
export function getStatusTone(status: string): StatusTone {
  return TONE_LOOKUP.get(normalize(status)) ?? 'neutral'
}

export function isKnownStatus(status: string): boolean {
  return TONE_LOOKUP.has(normalize(status))
}

/**
 * Tailwind classes per tone. Critical is the only filled style (section 2.4): filled `--critical`
 * background, white bold uppercase text, and an `AlertOctagon` icon, so it never relies on color alone.
 */
export const STATUS_TONE_STYLES: Record<StatusTone, { className: string; filled: boolean }> = {
  success: { className: 'border-success-border bg-success-bg text-success', filled: false },
  info: { className: 'border-info-border bg-info-bg text-info', filled: false },
  warning: { className: 'border-warning-border bg-warning-bg text-warning', filled: false },
  neutral: { className: 'border-neutral-border bg-neutral-bg text-neutral', filled: false },
  critical: {
    className: 'border-critical bg-critical font-bold uppercase text-ink-0',
    filled: true,
  },
}
