# 2. Electronic Health Records (EHR/EMR)

| | |
|---|---|
| Route | `/solutions/ehr` |
| Title | `Electronic Health Records | Healthcare Portfolio` |
| Group | Clinical |
| Position | Domain 2 of 19 (previous: Hospital Management; next: Practice Management) |
| Features | 6 |
| Structure | [Domain page template](../03-domain-page-template.md) |

## Purpose

Show the single longitudinal clinical chart that care teams share, and how a visit turns into documented, prescribed, and planned care.

## Content

### Overview

EHR/EMR stores the longitudinal clinical chart: history, diagnoses, medications, allergies, notes, labs, imaging, and e-prescriptions so care teams share one source of clinical truth.

### Features (6)

| Feature | Details |
|---------|---------|
| Patient Medical Records | Maintain the complete electronic chart across encounters and care settings. |
| Medical History and Diagnosis | Document past history, problem list, ICD diagnoses, and clinical assessments. |
| Medication and Allergy Management | Track active medications, allergies, adverse reactions, and reconciliation status. |
| Clinical Notes and Care Plans | Capture SOAP/progress notes, procedure notes, and structured care plans. |
| Lab and Imaging Results | Receive, display, and trend laboratory and radiology results inside the chart. |
| Electronic Prescriptions | Create and transmit e-prescriptions to internal or external pharmacies. |

### End-to-end example: Clinic Visit Documentation

Actors: patient, nurse, physician, pharmacy.

1. Patient checks in; EHR opens the chart with prior diagnoses, meds, and allergies.
2. Nurse records vitals and updates allergy list (new penicillin allergy).
3. Physician documents visit note, adds hypertension diagnosis, and orders A1C lab.
4. Lab result returns into EHR; physician reviews and adjusts medication.
5. E-prescription for amlodipine is sent to the preferred pharmacy.
6. Care plan goals (BP target, follow-up in 90 days) are saved for the next visit.

### Practical example

Dr. Rao opens Ms. B's chart, sees prior diabetes history, documents today's visit, reviews A1C 8.1%, updates metformin dose, and e-prescribes the refill.

## Page-specific notes

- Use the heading `Electronic Health Records (EHR/EMR)` as the h1; use `EHR` as the short name.
- The apostrophe in "Ms. B's" must be a typographic or straight apostrophe consistently with the rest of the site.

## Related solutions

`laboratory`, `pharmacy`, `clinical-decision-support`

## Acceptance checklist

- [ ] 6 features and 6 steps, wording as above.
- [ ] Previous goes to `/solutions/hospital-management`; next to `/solutions/practice-management`.
- [ ] Contact CTA opens `/contact?topic=ehr`.
