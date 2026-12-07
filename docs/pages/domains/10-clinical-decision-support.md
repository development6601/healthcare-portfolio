# 10. Clinical Decision Support System (CDSS)

| | |
|---|---|
| Route | `/solutions/clinical-decision-support` |
| Title | `Clinical Decision Support | Healthcare Portfolio` |
| Group | Clinical |
| Position | Domain 10 of 19 (previous: Laboratory; next: Population Health Management) |
| Features | 6 |
| Structure | [Domain page template](../03-domain-page-template.md) |

## Purpose

Show real-time safety alerts, guideline prompts, and preventive recommendations at the point of care.

## Content

### Overview

CDSS provides real-time clinical alerts, guideline prompts, diagnosis support, preventive recommendations, and patient risk notifications at the point of care.

### Features (6)

| Feature | Details |
|---------|---------|
| Clinical Alerts and Notifications | Trigger alerts based on vitals, labs, orders, or chart context. |
| Drug Interaction Alerts | Warn about unsafe medication combinations or allergy conflicts. |
| Clinical Guidelines | Surface evidence-based pathways and order-set recommendations. |
| Diagnosis Support | Suggest differential considerations from symptoms and findings. |
| Preventive Care Recommendations | Recommend screenings/immunizations based on age and conditions. |
| Patient Risk Alerts | Highlight high-risk patients for deterioration, readmission, or gaps. |

### End-to-End Example: Point-of-Care Safety Alert

Actors: physician, CDSS, care team.

1. Physician starts an order for warfarin for an atrial fibrillation patient.
2. CDSS detects an active antibiotic that increases bleeding risk.
3. Alert explains interaction severity and recommends monitoring/alternative.
4. Physician acknowledges alert, adjusts therapy, and documents rationale.
5. Separately, CDSS recommends overdue colonoscopy based on age/guidelines.
6. Preventive order is placed; risk dashboard updates the care gap as addressed.

### Practical example

Ordering a QT-prolonging drug with an elevated QTc triggers a CDSS alert; the clinician chooses an alternative medication before signing the order.

## Page-specific notes

- Page text must not read as clinical guidance. The footer disclaimer (illustrative content) covers this; do not add extra medical claims.
- Step 5 starts a separate thread ("Separately"); keep that word.

## Related solutions

`ehr`, `pharmacy`, `healthcare-ai`

## Acceptance checklist

- [ ] 6 features and 6 steps, wording as above.
- [ ] Previous goes to `/solutions/laboratory`; next to `/solutions/population-health`.
- [ ] Contact CTA opens `/contact?topic=clinical-decision-support`.
