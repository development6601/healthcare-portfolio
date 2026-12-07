# 13. Care Management System

| | |
|---|---|
| Route | `/solutions/care-management` |
| Title | `Care Management System | Healthcare Portfolio` |
| Group | Care |
| Position | Domain 13 of 19 (previous: ACO and Value-Based Care; next: Healthcare Analytics and Reporting) |
| Features | 6 |
| Structure | [Domain page template](../03-domain-page-template.md) |

## Purpose

Show individualised care plans, team coordination, chronic care programs, and post-discharge follow-up.

## Content

### Overview

Care Management supports individualized care plans, multidisciplinary teams, chronic care programs, care coordination, post-discharge follow-up, and progress tracking.

### Features (6)

| Feature | Details |
|---------|---------|
| Patient Care Plans | Create goals, interventions, and barriers for each enrolled patient. |
| Care Team Management | Assign care managers, nurses, PCPs, and specialists to the team. |
| Chronic Care Management | Document CCM activities, time tracking, and ongoing outreach. |
| Care Coordination | Coordinate referrals, social services, and cross-setting tasks. |
| Post-Discharge Follow-up | Call patients after discharge, reconcile meds, and schedule PCP follow-up. |
| Patient Progress Tracking | Track goal attainment, adherence, and outcome measures over time. |

### End-to-End Example: Post-Discharge Care Transition

Actors: hospital, care manager, coordinator, patient, PCP.

1. Hospital discharge alert enrolls the patient into transitional care management.
2. Care manager contacts patient within 48 hours and reconciles medications.
3. Care plan goals are set: attend PCP visit in 7 days, monitor weight daily.
4. Transportation barrier is logged; coordinator arranges ride assistance.
5. PCP follow-up is completed; progress notes update the care plan.
6. Patient is stepped down from high-touch follow-up after goals are met.

### Practical example

After CHF discharge, care management completes 48-hour call, books PCP follow-up, and documents CCM time for ongoing weekly check-ins.

## Page-specific notes

- Expand `CCM` once as "chronic care management" in the practical example context; it is already a feature name, so no separate glossary is required.

## Related solutions

`population-health`, `telehealth`, `healthcare-ai`

## Acceptance checklist

- [ ] 6 features and 6 steps, wording as above.
- [ ] Previous goes to `/solutions/value-based-care`; next to `/solutions/analytics`.
- [ ] Contact CTA opens `/contact?topic=care-management`.
