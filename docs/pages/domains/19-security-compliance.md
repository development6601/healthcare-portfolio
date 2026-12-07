# 19. Healthcare Security and Compliance

| | |
|---|---|
| Route | `/solutions/security-compliance` |
| Title | `Security and Compliance | Healthcare Portfolio` |
| Group | Platform |
| Position | Domain 19 of 19 (previous: Interoperability and Integration; no next) |
| Features | 6 |
| Structure | [Domain page template](../03-domain-page-template.md) |

## Purpose

Show how patient data is protected across all domains: access control, authentication, privacy, audit, and HIPAA-aligned safeguards.

## Content

### Overview

Security and Compliance protects PHI through RBAC, authentication, MFA, privacy controls, audit logging, and HIPAA-aligned operational safeguards.

### Features (6)

| Feature | Details |
|---------|---------|
| Role-Based Access Control | Grant least-privilege access by role and assigned scope. |
| User Authentication | Verify user identity before system access. |
| Multi-Factor Authentication | Require additional factors for login or sensitive actions. |
| Patient Data Privacy | Mask/restrict PHI views based on permission and need-to-know. |
| Audit Logs and Access Tracking | Record who accessed what patient/data and when. |
| HIPAA Compliance Support | Support administrative/technical controls aligned to HIPAA requirements. |

### End-to-End Example: Secure PHI Access

Actors: care coordinator, privacy officer, system.

1. Care coordinator logs in with password + MFA authenticator app.
2. RBAC grants patients:read_phi only for assigned practice TINs.
3. Coordinator opens an in-scope patient chart; out-of-scope search is denied.
4. System logs PHI access event (user, patient reference, timestamp, action).
5. Privacy officer reviews weekly access audit for anomalies.
6. Break-glass emergency access (if enabled) is specially logged and reviewed.

### Practical example

A user without PHI permission sees masked patient identifiers. A nurse with PHI access views full demographics, and every open is written to audit logs.

## Page-specific notes

- Wording must stay at "HIPAA-aligned" and "support". Never write "HIPAA certified" or "HIPAA compliant" for this site or its products; the source does not claim certification.
- Render `patients:read_phi` in monospace. Expand `PHI`, `RBAC`, `MFA` once in a small `Terms` list: protected health information, role-based access control, multi-factor authentication.
- Add one closing note from the source document: `Security, privacy, and audit controls apply across all domains handling patient data.`
- This is the last domain: show only the previous link.

## Related solutions

`ehr`, `patient-portal`, `interoperability`

## Acceptance checklist

- [ ] 6 features and 6 steps, wording as above.
- [ ] No claim of certification or compliance status anywhere on the page.
- [ ] Terms list and closing note present.
- [ ] Previous goes to `/solutions/interoperability`; no next link.
- [ ] Contact CTA opens `/contact?topic=security-compliance`.
