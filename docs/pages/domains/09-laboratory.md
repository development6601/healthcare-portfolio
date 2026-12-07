# 9. Laboratory Information System (LIS)

| | |
|---|---|
| Route | `/solutions/laboratory` |
| Title | `Laboratory Information System | Healthcare Portfolio` |
| Group | Clinical |
| Position | Domain 9 of 19 (previous: Pharmacy; next: Clinical Decision Support) |
| Features | 6 |
| Structure | [Domain page template](../03-domain-page-template.md) |

## Purpose

Show the lab order-to-result workflow: test catalog, orders, sample tracking, validation, and reporting.

## Content

### Overview

LIS manages the laboratory order-to-result workflow: test catalog, orders, sample tracking, result validation, reporting, and lab operations.

### Features (6)

| Feature | Details |
|---------|---------|
| Lab Test Management | Define test panels, specimen types, turnaround times, and reference ranges. |
| Test Order Management | Receive/create orders from EHR or walk-in registration. |
| Sample Tracking | Track collection, accessioning, custody, and processing status. |
| Lab Result Management | Enter/import results, validate, and release to ordering clinicians. |
| Laboratory Reports | Produce patient result reports and lab operational metrics. |
| Laboratory Workflow Management | Coordinate worklists across accessioning, analyzers, and verification. |

### End-to-End Example: Blood Test Order to Result

Actors: physician, phlebotomist, technologist, pathologist.

1. Physician orders CBC + Basic Metabolic Panel from EHR; order arrives in LIS.
2. Phlebotomist collects sample; barcode label links specimen to order.
3. Sample is accessioned and routed to hematology/chemistry analyzers.
4. Analyzer results import into LIS; critical potassium value triggers alert.
5. Technologist verifies results; pathologist reviews critical value protocol.
6. Final report is released to EHR and available for clinician action.

### Practical example

LIS tracks specimen LAB-78421 from draw at 8:10 AM to verified CBC result at 9:45 AM, then posts the report to the ordering physician.

## Page-specific notes

- Keep `CBC`, `LAB-78421`, and the times verbatim.
- No lab result values or charts beyond the source.

## Related solutions

`ehr`, `interoperability`, `clinical-decision-support`

## Acceptance checklist

- [ ] 6 features and 6 steps, wording as above.
- [ ] Previous goes to `/solutions/pharmacy`; next to `/solutions/clinical-decision-support`.
- [ ] Contact CTA opens `/contact?topic=laboratory`.
