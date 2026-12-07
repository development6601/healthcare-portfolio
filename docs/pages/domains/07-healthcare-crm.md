# 7. Healthcare CRM

| | |
|---|---|
| Route | `/solutions/healthcare-crm` |
| Title | `Healthcare CRM | Healthcare Portfolio` |
| Group | Revenue and network |
| Position | Domain 7 of 19 (previous: Revenue Cycle Management; next: Pharmacy Management System) |
| Features | 6 |
| Structure | [Domain page template](../03-domain-page-template.md) |

## Purpose

Show how patient relationships, outreach, referrals, follow-ups, campaigns, and feedback are managed.

## Content

### Overview

Healthcare CRM manages patient relationships, communications, referrals, follow-ups, engagement campaigns, and satisfaction feedback.

### Features (6)

| Feature | Details |
|---------|---------|
| Patient Relationship Management | Maintain relationship profiles, preferences, and interaction history. |
| Patient Communication | Send SMS/email/call outreach and log responses. |
| Referral Management | Track inbound/outbound referrals from request through completion. |
| Patient Follow-up | Create and monitor follow-up tasks after visits or outreach. |
| Patient Engagement Campaigns | Run targeted campaigns for recalls, education, and preventive care. |
| Feedback and Satisfaction Tracking | Collect surveys/NPS and report satisfaction trends. |

### End-to-End Example: Referral Conversion Campaign

Actors: PCP, patient, coordinator, Orthopedics.

1. PCP refers a patient to Orthopedics; CRM creates an open referral record.
2. Automated SMS invites the patient to schedule with Orthopedics.
3. Patient schedules; CRM marks referral as Accepted/Scheduled.
4. After visit, CRM sends a satisfaction survey.
5. If no appointment in 7 days, follow-up task is assigned to a coordinator.
6. Campaign dashboard shows conversion rate and average time-to-schedule.

### Practical example

40 specialist referrals are entered. CRM outreach converts 28 to scheduled visits and flags 12 for coordinator call-back.

## Page-specific notes

- Source order of steps 4 and 5 is kept as written (survey, then the 7-day follow-up rule); do not reorder.
- Do not compute or display a conversion percentage; the source gives counts only (28 of 40).

## Related solutions

`patient-portal`, `population-health`, `care-management`

## Acceptance checklist

- [ ] 6 features and 6 steps, wording as above.
- [ ] Previous goes to `/solutions/revenue-cycle`; next to `/solutions/pharmacy`.
- [ ] Contact CTA opens `/contact?topic=healthcare-crm`.
