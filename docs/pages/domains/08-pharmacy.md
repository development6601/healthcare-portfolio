# 8. Pharmacy Management System

| | |
|---|---|
| Route | `/solutions/pharmacy` |
| Title | `Pharmacy Management System | Healthcare Portfolio` |
| Group | Clinical |
| Position | Domain 8 of 19 (previous: Healthcare CRM; next: Laboratory Information System) |
| Features | 6 |
| Structure | [Domain page template](../03-domain-page-template.md) |

## Purpose

Show how a pharmacy receives a prescription, checks safety, dispenses, manages stock, and bills.

## Content

### Overview

Pharmacy Management handles medication masters, prescription fulfillment, inventory, interaction alerts, refills, and pharmacy billing.

### Features (6)

| Feature | Details |
|---------|---------|
| Medication and Drug Management | Maintain drug catalog, strengths, forms, and formulary status. |
| Prescription Management | Receive, validate, fill, and dispense prescriptions. |
| Pharmacy Inventory | Track stock, expiry, receipts, issues, and reorder points. |
| Drug Interaction Alerts | Warn pharmacists of drug-drug or allergy interaction risks. |
| Refill Management | Manage refill eligibility, requests, and automatic refill workflows. |
| Pharmacy Billing | Bill insurance/patient for dispensed medications and track payments. |

### End-to-End Example: E-Prescription to Dispense

Actors: clinic, pharmacist, clinician, payer, patient.

1. Clinic sends e-prescription for atorvastatin 20 mg to the pharmacy.
2. Pharmacist verifies patient identity, insurance, and prescription details.
3. System alerts a potential interaction with the patient's existing medication.
4. Pharmacist consults clinician, proceeds with counseling note, and fills Rx.
5. Inventory quantity decreases; low-stock alert triggers reorder if needed.
6. Claim is billed to the payer; patient picks up medication with counseling.

### Practical example

Community Pharmacy receives an antibiotic Rx, catches an allergy alert, contacts the prescriber for an alternative, then dispenses and bills the claim.

## Page-specific notes

- Keep `Rx` as written. No medical advice or dosing guidance beyond the source text.

## Related solutions

`ehr`, `clinical-decision-support`, `interoperability`

## Acceptance checklist

- [ ] 6 features and 6 steps, wording as above.
- [ ] Group label reads `Clinical` even though the page sits between two Revenue pages in document order.
- [ ] Previous goes to `/solutions/healthcare-crm`; next to `/solutions/laboratory`.
- [ ] Contact CTA opens `/contact?topic=pharmacy`.
