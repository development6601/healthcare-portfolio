# 5. Telehealth Platform

| | |
|---|---|
| Route | `/solutions/telehealth` |
| Title | `Telehealth Platform | Healthcare Portfolio` |
| Group | Clinical |
| Position | Domain 5 of 19 (previous: Patient Portal; next: Revenue Cycle Management) |
| Features | 6 |
| Structure | [Domain page template](../03-domain-page-template.md) |

## Purpose

Show virtual care end to end: scheduling, video visits, dashboards, remote monitoring, documentation, and follow-up.

## Content

### Overview

Telehealth enables virtual visits with video consultation, scheduling, dashboards, remote monitoring, documentation, and follow-up tracking.

### Features (6)

| Feature | Details |
|---------|---------|
| Online Video Consultations | Secure video visits between patients and providers. |
| Virtual Appointment Scheduling | Book and manage virtual visit slots and reminders. |
| Patient and Provider Dashboard | Show upcoming visits, waiting room status, and visit history. |
| Remote Patient Monitoring | Ingest device readings (BP, glucose, SpO2) for enrolled patients. |
| Consultation Notes | Document telehealth encounter notes and clinical decisions. |
| Follow-up Management | Schedule and track post-visit follow-ups and action items. |

### End-to-End Example: Virtual Follow-up with RPM

Actors: care manager, patient, nurse, cardiologist.

1. Care manager enrolls a heart-failure patient in RPM (home BP cuff).
2. Patient's dashboard shows rising BP readings over 3 days; alert is raised.
3. Nurse schedules a same-day virtual visit with the cardiologist.
4. Patient joins video consult from home; clinician reviews RPM trend.
5. Medication adjustment is documented; e-prescription is sent.
6. Follow-up virtual visit is scheduled in 7 days; RPM monitoring continues.

### Practical example

Mr. D's home BP averages 168/98. Telehealth schedules a video visit, the clinician adjusts therapy, and a 1-week follow-up is booked automatically.

## Page-specific notes

- Do not embed video, a fake call screen, or a live device chart. The page is descriptive.
- Spell out `RPM` as "remote patient monitoring" on first use in the page text if it appears outside the feature table.

## Related solutions

`care-management`, `patient-portal`, `ehr`

## Acceptance checklist

- [ ] 6 features and 6 steps, wording as above.
- [ ] Previous goes to `/solutions/patient-portal`; next to `/solutions/revenue-cycle`.
- [ ] Contact CTA opens `/contact?topic=telehealth`.
