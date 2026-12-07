# 15. Insurance and Payer Management

| | |
|---|---|
| Route | `/solutions/payer-management` |
| Title | `Insurance and Payer Management | Healthcare Portfolio` |
| Group | Revenue and network |
| Position | Domain 15 of 19 (previous: Healthcare Analytics and Reporting; next: Provider Credentialing) |
| Features | 6 |
| Structure | [Domain page template](../03-domain-page-template.md) |

## Purpose

Show the payer side: members, plans, eligibility, claims adjudication, prior authorization, and appeals.

## Content

### Overview

Payer management supports member enrollment, plan configuration, eligibility, claims adjudication, prior authorization, and appeals/grievances.

### Features (6)

| Feature | Details |
|---------|---------|
| Member Management | Maintain member demographics, enrollment, and coverage periods. |
| Insurance Plan Management | Configure benefits, networks, copays, and plan rules. |
| Eligibility Verification | Confirm active coverage and benefit details for a date of service. |
| Claims Processing | Adjudicate claims against plan rules, contracts, and edits. |
| Prior Authorization | Receive, review, approve/deny, and track authorization requests. |
| Appeals and Grievance Management | Manage member/provider appeals and grievance cases to resolution. |

### End-to-End Example: Prior Auth to Claim Payment

Actors: provider, payer nurse, claims processing.

1. Provider submits prior authorization for MRI lumbar spine.
2. Payer nurse reviews clinical criteria and approves auth for 30 days.
3. Service is rendered; claim is submitted with authorization number.
4. Claims processing validates eligibility, auth, and contracted rates.
5. Claim is paid; remittance is generated to the provider.
6. If denied, provider files an appeal; case is tracked to final determination.

### Practical example

Member M123 requests spinal MRI. Prior auth is approved, claim pays at contracted rate, and the remittance posts back to the provider account.

## Page-specific notes

- Complements Revenue Cycle: that page is the provider-side view of the same claim. Link to it in the first related slot.
- `Member M123` is an illustrative ID, not a real one.

## Related solutions

`revenue-cycle`, `interoperability`, `credentialing`

## Acceptance checklist

- [ ] 6 features and 6 steps, wording as above.
- [ ] Previous goes to `/solutions/analytics`; next to `/solutions/credentialing`.
- [ ] Contact CTA opens `/contact?topic=payer-management`.
