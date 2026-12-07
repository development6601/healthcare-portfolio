# 16. Provider Credentialing System

| | |
|---|---|
| Route | `/solutions/credentialing` |
| Title | `Provider Credentialing | Healthcare Portfolio` |
| Group | Revenue and network |
| Position | Domain 16 of 19 (previous: Insurance and Payer Management; next: Healthcare AI Solutions) |
| Features | 6 |
| Structure | [Domain page template](../03-domain-page-template.md) |

## Purpose

Show how providers are verified, enrolled with payers, and kept compliant through renewals.

## Content

### Overview

Credentialing manages provider profiles, licenses/certifications, verification, payer enrollment, renewal alerts, and credentialing compliance reports.

### Features (6)

| Feature | Details |
|---------|---------|
| Provider Profile Management | Store identity, specialties, education, and practice affiliations. |
| License and Certification Tracking | Track state licenses, DEA, board certs, and expiration dates. |
| Credential Verification | Support primary-source verification of credentials and sanctions checks. |
| Insurance Payer Enrollment | Manage applications and status for payer network enrollment. |
| Credential Renewal Alerts | Notify credentialing teams before license/cert expirations. |
| Credentialing Reports | Report credentialing status, expirations due, and enrollment progress. |

### End-to-End Example: New Provider Onboarding

Actors: credentialing team, physician, payers.

1. New physician profile is created with NPI, specialty, and practice TIN.
2. Licenses and board certifications are uploaded with expiration dates.
3. Primary-source verification confirms license is active; OIG check is clear.
4. Payer enrollment packets are submitted to major commercial payers.
5. System alerts 90/60/30 days before medical license renewal.
6. Credentialing report shows Ready-to-Bill status once enrollments complete.

### Practical example

Dr. E joins the group. Credentialing verifies license, enrolls with 5 payers, and prevents scheduling until credentialing status is Active.

## Page-specific notes

- Acronyms to keep verbatim: NPI, TIN, OIG, DEA. A small `Terms` list is optional; if added, use standard definitions only (National Provider Identifier, tax identification number, Office of Inspector General, Drug Enforcement Administration).

## Related solutions

`payer-management`, `practice-management`, `security-compliance`

## Acceptance checklist

- [ ] 6 features and 6 steps, wording as above.
- [ ] Previous goes to `/solutions/payer-management`; next to `/solutions/healthcare-ai`.
- [ ] Contact CTA opens `/contact?topic=credentialing`.
