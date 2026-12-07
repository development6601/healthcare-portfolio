# 6. Revenue Cycle Management (RCM)

| | |
|---|---|
| Route | `/solutions/revenue-cycle` |
| Title | `Revenue Cycle Management | Healthcare Portfolio` |
| Group | Revenue and network |
| Position | Domain 6 of 19 (previous: Telehealth; next: Healthcare CRM) |
| Features | 7 |
| Structure | [Domain page template](../03-domain-page-template.md) |

## Purpose

Show the financial lifecycle from eligibility through claim, payment, denial work, and reporting.

## Content

### Overview

RCM covers the financial lifecycle: insurance verification, charge capture, claims, payment posting, denial work, and revenue reporting.

### Features (7)

| Feature | Details |
|---------|---------|
| Patient Insurance Verification | Confirm coverage, benefits, and authorization needs before service. |
| Medical Charge Capture | Convert clinical services into accurate billable charges. |
| Claims Management | Edit, scrub, and manage claims through the billing lifecycle. |
| Claims Submission and Tracking | Submit claims electronically and track payer acknowledgments/status. |
| Payment Posting | Post ERA/EOB remittances and patient payments to accounts. |
| Denial Management | Queue, appeal, and resolve denied or rejected claims. |
| Revenue and Financial Reports | Produce aging, collection rate, denial rate, and revenue dashboards. |

### End-to-End Example: Claim from Visit to Payment

Actors: front desk, coder, biller, payer, patient.

1. Eligibility check confirms active commercial insurance with $40 specialist copay.
2. After visit, charges (99214 + labs) are captured and coded.
3. Claim scrubber flags a missing modifier; biller corrects and submits claim.
4. Payer accepts claim; remittance posts $180 payment and $40 patient responsibility.
5. Patient statement is generated; payment is posted when received.
6. If a similar claim is denied for coding, Denial Management creates an appeal task.

### Practical example

Ortho clinic submits a knee injection claim. RCM tracks submission, posts the ERA payment, and routes a coding denial to the appeals queue.

## Page-specific notes

- Keep `ERA/EOB` and the code `99214` verbatim.
- The dollar amounts are illustrative only; do not add totals, charts, or percentages not in the source.

## Related solutions

`practice-management`, `payer-management`, `healthcare-ai`

## Acceptance checklist

- [ ] 7 features and 6 steps, wording as above.
- [ ] Group label reads `Revenue and network`; breadcrumb group link filters the catalog to `revenue`.
- [ ] Previous goes to `/solutions/telehealth`; next to `/solutions/healthcare-crm`.
- [ ] Contact CTA opens `/contact?topic=revenue-cycle`.
