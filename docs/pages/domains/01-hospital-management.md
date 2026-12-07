# 1. Hospital Management System (HMS)

| | |
|---|---|
| Route | `/solutions/hospital-management` |
| Title | `Hospital Management System | Healthcare Portfolio` |
| Group | Clinical |
| Position | Domain 1 of 19 (no previous; next is Electronic Health Records) |
| Features | 6 |
| Structure | [Domain page template](../03-domain-page-template.md) |

## Purpose

Show how a hospital runs the whole patient journey in one system, from registration through admission, bed allocation, staffing, discharge, and billing.

## Content

### Overview

HMS manages the full hospital patient journey from registration through admission, bed allocation, clinical staffing, discharge, and billing. It is the operational backbone for inpatient and outpatient hospital services.

### Features (6)

| Feature | Details |
|---------|---------|
| Patient Registration and Management | Capture demographics, emergency contacts, insurance, and medical identifiers. Maintain active patient records across visits. |
| Appointment and Admission Management | Schedule OPD visits, manage elective/emergency admissions, and track patient status during the episode of care. |
| Bed and Room Management | Allocate wards, rooms, and beds; track occupancy, transfers, housekeeping readiness, and isolation needs. |
| Doctor and Staff Management | Maintain provider/staff profiles, specialties, duty rosters, and departmental assignments. |
| Discharge Management | Coordinate clinical clearance, discharge summary, medication list, follow-up instructions, and bed release. |
| Hospital Billing and Reports | Generate itemized charges, invoices, package billing, and operational/financial hospital reports. |

### End-to-end example: Emergency Admission to Discharge

Actors: front desk, ER physician, admission desk, attending doctor, nursing staff, billing.

1. Front desk registers a patient arriving at the ER and creates a unique hospital ID.
2. ER physician assesses the patient and recommends inpatient admission under Cardiology.
3. Admission desk confirms bed availability in CCU and assigns Room 204 / Bed B.
4. Attending doctor and nursing staff are assigned; orders and vitals begin in clinical systems.
5. After treatment, discharge checklist is completed (pharmacy return, billing clearance, summary).
6. Final bill is generated (room charges + procedures + pharmacy); bed is marked vacant; follow-up appointment is booked.

### Practical example

City General Hospital admits Mr. A for chest pain. HMS tracks registration → CCU bed assignment → 3-day stay → discharge summary → final invoice with room, ECG, and medication charges.

## Page-specific notes

- The practical example contains arrows (`→`); render them as plain text, not as a diagram.
- Feature order is the source order and must not be re-sorted.

## Related solutions

`ehr`, `practice-management`, `revenue-cycle`

## Acceptance checklist

- [ ] 6 features and 6 steps, wording as above.
- [ ] Breadcrumb: Solutions / Clinical / HMS.
- [ ] No previous link; next link goes to `/solutions/ehr`.
- [ ] Contact CTA opens `/contact?topic=hospital-management`.
