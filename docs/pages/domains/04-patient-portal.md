# 4. Patient Portal

| | |
|---|---|
| Route | `/solutions/patient-portal` |
| Title | `Patient Portal | Healthcare Portfolio` |
| Group | Clinical |
| Position | Domain 4 of 19 (previous: Practice Management; next: Telehealth) |
| Features | 7 |
| Structure | [Domain page template](../03-domain-page-template.md) |

## Purpose

Show the patient-facing side: secure self-service for records, appointments, prescriptions, results, messaging, and payments.

## Content

### Overview

The Patient Portal gives patients secure self-service access to records, appointments, prescriptions, lab results, messaging, and bill payment.

### Features (7)

| Feature | Details |
|---------|---------|
| Patient Registration and Login | Secure account creation, identity verification, and authenticated login. |
| View Medical Records | Display visit summaries, medications, allergies, and selected chart data. |
| Appointment Booking | Request or book appointments online based on provider availability. |
| Prescription and Refill Requests | Submit refill requests and view active prescriptions. |
| Lab Results | View released lab results with dates and result values. |
| Secure Communication with Providers | Send/receive secure messages with the care team. |
| Online Bill Payment | View statements and pay balances via online payment methods. |

### End-to-End Example: Patient Self-Service Journey

Actors: patient, PCP, nurse, pharmacy.

1. Patient activates portal account using invite code from the clinic.
2. Patient books an annual wellness visit with their PCP for next month.
3. After the visit, lab results (lipid panel) appear in the portal when released.
4. Patient messages the nurse asking about elevated LDL; nurse replies with diet guidance.
5. Patient requests a statin refill through the portal; pharmacy receives the request.
6. Patient pays the outstanding $45 copay online and downloads the receipt.

### Practical example

Mrs. C logs into the portal, sees her A1C result, messages her care team, requests a refill, and pays her statement balance without calling the office.

## Page-specific notes

- This page describes a portal; the portfolio site itself has no login. Do not add a sign-in control, a mock login form, or fake patient data.
- Feature count here is 7, so the heading reads `Features (7)`.

## Related solutions

`ehr`, `telehealth`, `pharmacy`

## Acceptance checklist

- [ ] 7 features and 6 steps, wording as above.
- [ ] No login UI anywhere on the page.
- [ ] Previous goes to `/solutions/practice-management`; next to `/solutions/telehealth`.
- [ ] Contact CTA opens `/contact?topic=patient-portal`.
