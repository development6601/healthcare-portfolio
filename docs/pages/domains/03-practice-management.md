# 3. Practice Management System

| | |
|---|---|
| Route | `/solutions/practice-management` |
| Title | `Practice Management System | Healthcare Portfolio` |
| Group | Clinical |
| Position | Domain 3 of 19 (previous: EHR; next: Patient Portal) |
| Features | 6 |
| Structure | [Domain page template](../03-domain-page-template.md) |

## Purpose

Show how an ambulatory clinic runs day to day: providers, patients, scheduling, insurance, billing, and performance reporting.

## Content

### Overview

Practice Management supports ambulatory clinics: provider setup, patient panels, scheduling, insurance capture, billing, and practice performance reporting.

### Features (6)

| Feature | Details |
|---------|---------|
| Practice and Provider Management | Configure locations, provider schedules, specialties, and practice settings. |
| Patient Management | Maintain outpatient panels, demographics, preferred pharmacy, and visit history. |
| Appointment Scheduling | Book, reschedule, cancel, and track appointment slots and no-shows. |
| Insurance Management | Store payer details, plan info, and eligibility-related practice data. |
| Medical Billing | Create charges from visits, prepare claims, and manage patient balances. |
| Practice Performance Reports | Report visit volume, productivity, collections, and schedule utilization. |

### End-to-End Example: New Patient Clinic Visit

Actors: front office, scheduler, provider, billing, practice manager.

1. Front office creates a new patient in Practice Management and captures insurance card details.
2. Scheduler books a 30-minute new-patient slot with Dr. Chen next Tuesday at 10:00 AM.
3. Day of visit: eligibility is checked; patient arrives and is marked Arrived/Checked-In.
4. Visit is completed; CPT/ICD charges are posted from the encounter.
5. Claim is prepared and sent to the payer; patient copay is collected at checkout.
6. Weekly report shows provider productivity and outstanding balances for follow-up.

### Practical example

Sunrise Family Clinic schedules 18 patients for Dr. Chen. Practice Management tracks arrivals, posts visit charges, and produces an end-of-day collections report.

## Page-specific notes

- Keep `CPT/ICD` and `Arrived/Checked-In` exactly as written.

## Related solutions

`revenue-cycle`, `patient-portal`, `ehr`

## Acceptance checklist

- [ ] 6 features and 6 steps, wording as above.
- [ ] Previous goes to `/solutions/ehr`; next to `/solutions/patient-portal`.
- [ ] Contact CTA opens `/contact?topic=practice-management`.
