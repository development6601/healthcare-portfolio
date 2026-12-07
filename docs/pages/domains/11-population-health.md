# 11. Population Health Management

| | |
|---|---|
| Route | `/solutions/population-health` |
| Title | `Population Health Management | Healthcare Portfolio` |
| Group | Care |
| Position | Domain 11 of 19 (previous: Clinical Decision Support; next: ACO and Value-Based Care) |
| Features | 6 |
| Structure | [Domain page template](../03-domain-page-template.md) |

## Purpose

Show how patient panels are segmented by risk, how care gaps are found and closed, and how quality is monitored.

## Content

### Overview

Population Health manages panels of patients for risk stratification, chronic disease programs, preventive tracking, care-gap closure, and quality monitoring.

### Features (6)

| Feature | Details |
|---------|---------|
| Patient Population Management | Define attributed/enrolled populations by practice, payer, or program. |
| Patient Risk Stratification | Segment patients by clinical, utilization, or cost risk tiers. |
| Chronic Disease Management | Run cohort programs for diabetes, CHF, COPD, and similar conditions. |
| Preventive Care Tracking | Track screenings, immunizations, and wellness services due/overdue. |
| Care Gap Identification | Identify missing services needed for quality and outcomes. |
| Quality Performance Monitoring | Monitor measure rates across the population and by provider. |

### End-to-End Example: Diabetes Care Gap Closure

Actors: population analyst, care managers, patients, laboratory.

1. Population filter selects attributed diabetics without A1C in 12 months.
2. Risk stratification marks uncontrolled or high-utilization patients as Priority 1.
3. Care managers receive a worklist of 120 patients with overdue A1C.
4. Outreach campaign books lab appointments; results flow back to the registry.
5. Closed gaps update quality measure performance (A1C completion rate).
6. Monthly dashboard shows gap closure %, remaining overdue patients, and outliers.

### Practical example

A 5,000-patient panel shows 640 diabetics overdue for eye exam. Population Health generates outreach lists and tracks completion to 78%.

## Page-specific notes

- Keep `A1C`, `CHF`, `COPD` as written; no glossary is required.
- Numbers (120, 5,000, 640, 78%) are from the source; do not add charts.

## Related solutions

`value-based-care`, `care-management`, `analytics`

## Acceptance checklist

- [ ] 6 features and 6 steps, wording as above.
- [ ] Group label reads `Care`; breadcrumb group link filters the catalog to `care`.
- [ ] Previous goes to `/solutions/clinical-decision-support`; next to `/solutions/value-based-care`.
- [ ] Contact CTA opens `/contact?topic=population-health`.
