# Module 19 — Healthcare Security and Compliance

> Source: reference document section 19. Security and Compliance protects PHI through role-based access control, authentication, multi-factor authentication, privacy controls, audit logging, and HIPAA-aligned operational safeguards.

Foundation documents apply to every page here: [design system](../foundation/02-design-system.md), [components](../foundation/03-component-library.md), [shell and routes](../foundation/04-app-shell-navigation-and-routing.md), [mock data](../foundation/05-mock-data-and-frontend-state.md), [motion](../foundation/07-motion-and-animation.md), [responsive](../foundation/08-responsive-design.md).

The user-facing sign-in, MFA challenge, MFA setup, password reset, session timeout modal, and the "My access" profile tab are specified in [06-auth-and-global-pages.md](../foundation/06-auth-and-global-pages.md) and are not repeated here. This module specifies the administrative side that configures them, plus the components it owns that appear in other modules: the step-up MFA modal, masked-data rendering, the restricted-record interstitial, and the break-glass modal.

---

## 1. Module summary

| Item | Value |
|------|-------|
| Route base | `/app/security` |
| Sidebar group / icon | Platform / `Lock` |
| Primary roles | Privacy officer (all pages; audit, reviews, break-glass review, HIPAA center), Super admin (all pages; users, roles, policies), Hospital admin (users and access reviews for their facility, read-only audit for their facility), Integration engineer (read-only: API-related audit events) |
| Default facility | All facilities (security settings are organization-wide; the facility switcher filters users, audit events, and reviews) |
| Sidebar pages | Dashboard · Users · Roles & Permissions · Authentication · MFA · Patient Privacy · Audit Logs · Access Reviews · Break-Glass · HIPAA Center |
| Badges | Users (pending access requests), Access Reviews (unreviewed anomalies), Break-Glass (events pending review), HIPAA Center (overdue compliance items) |

**Permissions owned by this module:** `security:view`, `security:users_manage`, `security:roles_manage`, `security:policies_manage`, `security:audit_read`, `security:audit_export`, `security:access_review`, `security:break_glass` (may invoke emergency access), `security:break_glass_review`, `security:hipaa_manage`.

---

## 2. Page map

| # | Page | Route | Features covered | Roles |
|---|------|-------|------------------|-------|
| 3.1 | Security and Compliance Dashboard | `/app/security` | All (overview) | Privacy officer, super admin |
| 3.2 | Users | `/app/security/users` | Role-Based Access Control, User Authentication | Super admin, hospital admin, privacy officer (read) |
| 3.3 | User Detail | `/app/security/users/:userId` | Role-Based Access Control, User Authentication, Multi-Factor Authentication | Super admin, hospital admin, privacy officer (read) |
| 3.4 | Roles and Permission Matrix | `/app/security/roles` | Role-Based Access Control | Super admin, privacy officer (read) |
| 3.5 | Authentication Policies | `/app/security/authentication` | User Authentication | Super admin |
| 3.6 | MFA Policy and Enrollment Status | `/app/security/mfa` | Multi-Factor Authentication | Super admin, privacy officer |
| 3.7 | Patient Data Privacy | `/app/security/privacy` | Patient Data Privacy | Privacy officer, super admin |
| 3.8 | Audit Logs and Access Tracking | `/app/security/audit` | Audit Logs and Access Tracking | Privacy officer, super admin, hospital admin (facility) |
| 3.9 | Access Reviews | `/app/security/access-reviews` | Audit Logs and Access Tracking, Role-Based Access Control | Privacy officer, hospital admin (facility managers for recertification) |
| 3.10 | Break-Glass Events | `/app/security/break-glass` | Patient Data Privacy, Audit Logs and Access Tracking, Multi-Factor Authentication | Privacy officer; any role with `security:break_glass` invokes the modal from the chart |
| 3.11 | HIPAA Compliance Center | `/app/security/hipaa` | HIPAA Compliance Support | Privacy officer, super admin |

---

## 3. Page specifications

### 3.1 Security and Compliance Dashboard — `/app/security`

**Purpose:** a daily picture of who is accessing PHI, how authentication is behaving, what looks anomalous, and which HIPAA obligations are due.

**Entry points:** sidebar "Security → Dashboard", Home quick-launch tile and the "Access anomalies" widget on the privacy officer Home, breadcrumb.

**Layout:**

```
PageHeader: Security and Compliance     All facilities · Today     [Export summary] [Start weekly review ▸primary]
┌ KPI row ──────────────────────────────────────────────────────────────────────────────────────────────────┐
│ PHI access events today 4,812 │ Anomalies flagged 6 │ Break-glass (7 d) 2 │ Users without MFA 3 │           │
│ Failed logins (24 h) 17 · Lockouts 2 │ HIPAA readiness 87%                                                │
├────────────────────────────────────────────────────┬──────────────────────────────────────────────────────┤
│ PHI access by hour (bar, after-hours band shaded   │ Authentication events (stacked: success / failed /    │
│ 10 PM–6 AM; anomaly markers)                       │ MFA failed / lockout; 7 days)                         │
├────────────────────────────────────────────────────┼──────────────────────────────────────────────────────┤
│ Open anomalies (table, 6 rows) → Access Reviews    │ Break-glass pending review (cards) → Break-Glass      │
├────────────────────────────────────────────────────┼──────────────────────────────────────────────────────┤
│ MFA enrollment (donut: enrolled / pending / overdue│ Compliance due (list: training overdue 9, BAAs        │
│ by role)                                           │ expiring 2, policies awaiting acknowledgement 14)     │
├────────────────────────────────────────────────────┴──────────────────────────────────────────────────────┤
│ Recent security events (ActivityFeed: role changes, lockouts, MFA resets, policy changes, exports)       │
└───────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Components and behavior:**

- `KpiCard` × 6. Click-through: PHI access events → Audit Logs (today, category PHI access); Anomalies → Access Reviews (current week, unreviewed); Break-glass → Break-Glass Events (Pending Review); Users without MFA → MFA Enrollment status (Overdue + Pending in required roles); Failed logins → Audit Logs (category Authentication, outcome Failure); HIPAA readiness → HIPAA Center Overview. For anomalies, failed logins, and users without MFA, a falling delta is green.
- **PHI access by hour** `BarChart` with a shaded after-hours band and dots above bars containing flagged events; clicking a bar opens Audit Logs for that hour.
- **Authentication events** `BarChart` (stacked) per day. Lockouts use the critical palette entry and a text label.
- **Open anomalies** compact `DataTable`: rule (After-hours access, Out-of-scope attempt, VIP access, Mass export), user, patient (or "47 records"), time, and "Review" → the anomaly drawer in 3.9.
- **Break-glass pending review:** one `Card` per event: user, patient, reason, time, duration, and a "Review" button.
- **MFA enrollment** `DonutChart` with a role filter `Select`.
- **Compliance due:** list rows linking to the HIPAA Center tabs.
- **Recent security events** `ActivityFeed` from the audit store (non-PHI administrative events).
- **Start weekly review** creates (or opens) the current week's review in 3.9.

---

### 3.2 Users — `/app/security/users`

**Purpose:** manage every workforce account: roles, data scopes, status, MFA, and access requests.

**Layout:** PageHeader ("Users", primary "Invite user", secondary "Export"), `Tabs`: **Users** · **Access requests** (`CountBadge`), then `DataTable`.

**Saved views (Users tab):** All · Active · Locked · Pending invitation · MFA not enrolled · Privileged (super admin, privacy officer, integration engineer) · Inactive · Temporary access (end date set).

**Columns:**

| Column | Content |
|--------|---------|
| User | `Avatar` + name + work email (`grace.hall@caresuite.demo`) |
| Role(s) | `TagList` (Care Manager) |
| Scope | Summary chip ("2 TINs", "City General Hospital", "All facilities"); tooltip lists them |
| Status | `StatusBadge`: Active, Pending (invited), Blocked (shown with a `Lock` icon and the label "Locked" in the tooltip: "Locked after 5 failed attempts · unlocks 3:52 PM"), Inactive |
| MFA | Enrolled (authenticator / SMS) ✓ · Pending (grace period, "4 days left") · Overdue · Not required |
| Last sign-in | `DateCell` + device icon |
| Active sessions | Count |
| PHI access | Yes / Masked (`EyeOff` icon) based on `patients:read_phi` |
| Actions | `ActionMenu`: Open, Edit roles and scopes, Reset password, Reset MFA, Lock / Unlock, Sign out all sessions, Deactivate (danger) |

**Filters:** Role, Facility, TIN, Status, MFA status, Last sign-in (> 30 / 60 / 90 days, which supports dormant-account cleanup), Has PHI access.

**Row click:** opens User Detail (full page).

**Invite user modal (`lg`):**

| Field | Required | Behavior |
|-------|----------|----------|
| First name, Last name | * | — |
| Work email | * | Must be unique and match an allowed domain (`@caresuite.demo`, `@citygeneral.demo`) |
| Role(s) | * | `MultiSelect` over roles (3.4); selecting a role shows its permission summary and PHI access in an `InlineAlert` |
| Data scopes | * when the role uses scopes | Facilities (`MultiSelect`), practice TINs (`MultiSelect`: Sunrise Family Clinic 82-4410021, Lakeside Community Health Partners 82-4410592, Riverside Medical Group 82-4410378), departments/wards, payer lines of business |
| Access start / end date | Start * | End date makes the account "Temporary access"; it deactivates automatically on that date |
| Manager | * | Used for access recertification (3.9) |
| MFA | — | Read-only "Required by role policy" or a toggle "Require MFA for this user" when the role makes it optional |

"Send invitation" (primary) creates the user as Pending, shows the toast "Invitation sent to grace.hall@caresuite.demo", and writes an audit event. In demo mode the toast has an action "Open invite link" that opens `/mfa/setup` flow after a password is set.

**Access requests tab:** requests created from `PermissionState` "Request access" and from the profile "My access" tab: requester, requested permission or scope (for example `patients:read_phi` for TIN 82-4410592), justification, requested on, manager approval, status (Pending, Approved, Denied). Row actions: Approve (opens the role/scope editor prefilled; optional expiry), Deny (reason required). The requester gets a notification with the outcome.

---

### 3.3 User Detail — `/app/security/users/:userId`

**Purpose:** everything about one account: identity, roles and scopes, sessions, MFA, and what the user has accessed.

**Layout:** header with `Avatar`, name, email, `StatusBadge`, role tags, and actions: Lock / Unlock (secondary; whichever applies), Edit roles and scopes (primary), `ActionMenu` (Reset password, Reset MFA, Sign out all sessions, Impersonation preview "View as user", Deactivate).

**Tabs:**

| Tab | Content |
|-----|---------|
| Profile | `DescriptionList`: name, title, department, manager, work email, phone, employee ID, account created, access start/end, last password change, password expiry |
| Roles and scopes | Assigned roles as cards (role name, assigned by, assigned on, expiry). Scope panel with grouped chips: Facilities, Practice TINs, Departments/wards, Payer lines. **Effective permissions** table (permission key, granted by role, scope applied), with a search and a toggle "Show only PHI permissions". "Edit roles and scopes" opens a `Drawer` (560px) with role `MultiSelect`, scope pickers, an optional expiry date, and a required reason; saving shows a `DiffView` (before/after permissions) for confirmation and writes an audit event |
| Sessions | `DataTable`: device, browser, IP address, approximate location, signed in at, last active, "Remember device" (yes/no), and "Sign out" per row; header action "Sign out all sessions" (confirm). Terminated sessions disappear and the user is redirected to `/login` on their next action (simulated when the demo role is switched to that user) |
| MFA | Enrolled methods (Authenticator app added Nov 2, 2026, last used today 8:58 AM; SMS •••• 3456), backup codes remaining (8 of 10), trusted devices (with "Revoke"), and **Reset MFA** (danger, confirm with reason): clears methods and trusted devices, so the user is sent to `/mfa/setup` at the next sign-in |
| Access activity | The audit log (3.8) prefiltered to this user: PHI views, changes, exports, denials, break-glass. Mini `Heatmap` of access by hour × weekday |
| Authentication history | Sign-in attempts with outcome (Success, Failed password, MFA failed, Locked), method, device, IP |

**Lock / Unlock:** Lock opens a `ConfirmDialog` with a reason and "Sign out active sessions" checkbox (on by default); status becomes Blocked. Unlock clears the failed-attempt counter and returns the status to Active. Both are audited.

**Reset password:** `ConfirmDialog`; toast "Password reset link sent". Demo action "Open reset link" goes to `/reset-password?token=demo`.

---

### 3.4 Roles and Permission Matrix — `/app/security/roles`

**Purpose:** grant least-privilege access by role and by assigned scope. This page is the single source of the permission matrix referenced by every module (stored in `src/mocks/data/roles.ts`).

**Layout:**

```
PageHeader: Roles and Permissions                          [Check access] [Compare roles] [New role ▸primary]
┌ Roles (left 280px) ────────┬ Role editor: Care Manager (care_manager) · 6 users · System role ──────────────┐
│ Search roles               │ Tabs: Permissions | Scopes | Members | History                                 │
│ Super Administrator     1  │ Module            View  Create  Edit  Delete  Approve/Sign  Export  Admin      │
│ Hospital Administrator  2  │ Patients (shared)  ✓      ○      ◐      ○        ○           ○       ○         │
│ Front Desk              8  │   patients:read_phi ✓ (scoped: assigned TINs)                                  │
│ Physician              45  │ EHR                ✓      ◐      ○      ○        ○           ○       ○         │
│ Nurse                  70  │ Care Management    ✓      ✓      ✓      ○        ✓           ✓       ○         │
│ …                          │ Population Health  ✓      ○      ○      ○        ○           ◐       ○         │
│ + Custom roles             │ Security           ○      ○      ○      ○        ○           ○       ○         │
│                            │ ✓ granted  ◐ scoped/partial (click for detail)  ○ not granted                   │
└────────────────────────────┴────────────────────────────────────────────────────────────────────────────────┘
```

**Role list (left):** every role with its user count; system roles have a `Lock` icon and can be edited but not deleted; custom roles appear under "Custom roles". The complete role list (from [01-product-scope-and-architecture.md](../foundation/01-product-scope-and-architecture.md) section 3) and its seeded defaults:

| Role ID | Display name | Demo user | Default scope type | `patients:read_phi` | MFA | `security:break_glass` |
|---------|--------------|-----------|--------------------|---------------------|-----|------------------------|
| `super_admin` | Super Administrator | Alex Morgan | Organization (all facilities) | Yes | Required | Not needed (full access) |
| `hospital_admin` | Hospital Administrator | Priya Nair | Facility (City General Hospital) | Yes | Required | No |
| `front_desk` | Front Desk / Registration | Maria Lopez | Facilities (City General, Sunrise Family Clinic) | Yes (demographics, insurance) | Optional | No |
| `physician` | Physician | Dr. Rao, Dr. Chen | Facility + care relationship | Yes | Required | Yes |
| `nurse` | Nurse | Nina Patel, RN | Facility + assigned wards | Yes | Required | Yes |
| `pharmacist` | Pharmacist | Sam Okafor, PharmD | Pharmacy (Community Pharmacy) | Yes (medication-relevant) | Required | No |
| `lab_tech` | Lab Technologist | Lee Kim | Lab (Regional Lab) | Yes (specimen identifiers) | Optional | No |
| `pathologist` | Pathologist | Dr. Iyer | Lab (Regional Lab) | Yes | Required | No |
| `biller` | Biller / Coder | Jordan Blake | Facilities + practice TINs | Yes (billing-relevant) | Required | No |
| `care_manager` | Care Manager | Grace Hall, RN | Assigned practice TINs + caseload | Yes (scoped) | Required | No |
| `aco_analyst` | ACO / Quality Analyst | Omar Haddad | ACO (Summit Health ACO, 3 TINs) | Yes (scoped) | Required | No |
| `payer_reviewer` | Payer Utilization / Claims Reviewer | Linda Brooks, RN | Payer (Horizon Health Plan members) | Yes (members) | Required | No |
| `credentialing` | Credentialing Specialist | Tara Singh | Organization (provider data only) | No (masked) | Optional | No |
| `integration_admin` | Integration Engineer | Ken Watanabe | Organization (system data) | No (masked) | Required | No |
| `privacy_officer` | Privacy / Compliance Officer | Rachel Green | Organization | Yes (audit context) | Required | No |
| `executive` | Executive / Leadership | Dana White | Organization (aggregates) | No (masked) | Optional | No |
| `patient` | Patient (Portal) | Mrs. C, Mr. D, Ms. B | Own record and authorized dependents | Own record only | Optional (encouraged) | No |

**Permissions tab (module × action grid):** rows are modules (all 19 plus "Patients (shared)" and "Global"), columns are the actions View, Create, Edit, Delete/Cancel, Approve/Sign, Export, and Admin. Each cell is a tri-state checkbox (✓ granted, ◐ partially granted or scoped, ○ not granted). Expanding a module row reveals its individual **permission keys** with a `Toggle` each and a description. Representative keys:

| Module | Permission keys |
|--------|-----------------|
| Patients (shared) | `patients:read`, `patients:read_phi`, `patients:write`, `patients:merge`, `patients:export`, `patients:sensitive_read` (VIP and behavioral-health flags) |
| HMS | `hms:view`, `hms:admissions`, `hms:beds`, `hms:discharge`, `hms:billing`, `hms:admin` |
| EHR | `ehr:view`, `ehr:notes_write`, `ehr:notes_sign`, `ehr:orders`, `ehr:prescribe`, `ehr:prescribe_controlled` |
| Practice, Portal admin, Telehealth | `practice:schedule`, `practice:billing`, `portal:admin`, `portal:messages`, `telehealth:visit`, `telehealth:rpm` |
| RCM, Payer | `rcm:claims_edit`, `rcm:claims_submit`, `rcm:payments_post`, `rcm:writeoff_approve`, `payer:claims_adjudicate`, `payer:prior_auth_decide` |
| Pharmacy, Lab, CDSS | `pharmacy:verify`, `pharmacy:dispense`, `lab:accession`, `lab:results_enter`, `lab:results_verify`, `cds:override`, `cds:rules_admin` |
| Care, Population, ACO, CRM | `care:plans_edit`, `care:ccm_time`, `population:cohorts`, `aco:hcc_review`, `crm:campaigns`, `crm:referrals` |
| Analytics | `analytics:view`, `analytics:financial`, `analytics:phi`, `analytics:build`, `analytics:export`, `analytics:admin` |
| Healthcare AI | `ai:scribe`, `ai:assistant`, `ai:coding`, `ai:risk`, `ai:insights`, `ai:support-admin`, `ai:analysis`, `ai:governance` |
| Credentialing | `credentialing:manage`, `credentialing:approve` |
| Integration | `integration:view`, `integration:manage`, `integration:reprocess`, `integration:api_keys` |
| Security | `security:view`, `security:users_manage`, `security:roles_manage`, `security:policies_manage`, `security:audit_read`, `security:audit_export`, `security:access_review`, `security:break_glass`, `security:break_glass_review`, `security:hipaa_manage` |

Changing any cell marks the role "Unsaved changes" (`StickyFormFooter` with Save / Discard). **Save** shows a `DiffView` of added and removed keys, the number of affected users ("6 users will gain `population:export`"), a required reason, and step-up MFA (3.6). The sidebar, page guards, action buttons, and masking for affected users change immediately in the session.

**Scopes tab:** defines which scope dimensions the role uses and the default scope: Facilities, Practice TINs, Departments/wards, Payer lines, Caseload ("only patients on my caseload"), and Care relationship ("patients with a scheduled or recent encounter with me"). For `care_manager` the default is "Assigned TINs + caseload". Per-user scope values are set on User Detail.

**Members tab:** users with this role, their scopes, and "Remove from role".

**History tab:** `Timeline` of role changes, each with a `DiffView`.

**New role modal (`md`):** name*, ID* (snake_case), description, "Start from" `RadioCards`: **Least-privilege template** (Clinical read-only, Front office, Billing and coding, Care coordination, Analytics (de-identified, no PHI), Integration operations, Auditor (read-only audit, no PHI)) / Copy existing role / Blank. Templates start with view-only permissions and no export or admin keys; a hint reads "Add only the permissions this job requires."

**Least-privilege analyzer** (banner on each role): "4 permissions in this role were not used by any member in the last 90 days" with "Review" (lists the keys with a "Remove" action each).

**Compare roles:** a `Modal` (`xl`) with up to 4 roles as columns and permission keys as rows, highlighting differences.

**Check access (simulator):** a `Modal` (`md`) with User (`Combobox`), Patient (`PatientSearch`, which can find out-of-scope patients here), and Action (`Select` of permission keys). "Check" returns Allowed (success `InlineAlert`) or Denied (critical `InlineAlert`) with the explanation chain, for example: "Grace Hall · role Care Manager grants `patients:read_phi` · scope = TIN 82-4410021, 82-4410378 · Sophia Turner belongs to TIN 82-4410592 → **Denied** (out of scope)."

---

### 3.5 Authentication Policies — `/app/security/authentication`

**Purpose:** configure how users prove their identity before access. The values here drive the sign-in, password reset, lockout, remember-device, and session timeout behavior specified in [06](../foundation/06-auth-and-global-pages.md).

**Layout:** a settings form with `FormSection`s on the left and a **Live preview** rail on the right (360px) showing the password checklist and the lockout message exactly as `/reset-password` and `/login` will render them. `StickyFormFooter` with "Save policies" (primary) and "Discard".

| Section | Fields | Validation and behavior |
|---------|--------|--------------------------|
| Password rules | Minimum length (`NumberInput`, default 12, range 8–64), Require uppercase / lowercase / number / symbol (`Checkbox` each), Disallow last N passwords (default 5), Maximum age (Never / 90 / 180 days), Block common and breached passwords (`Toggle`; simulated list), Block passwords containing name or email | Changes update the preview checklist immediately |
| Lockout | Failed attempts before lockout (default 5, range 3–10), Lockout duration (15 min default; or "Until admin unlocks"), Reset counter after (15 min), Notify user by email on lockout (`Toggle`) | The `/login` message "4 attempts remaining" and the locked message use these values |
| Sessions | Idle timeout (default 15 min; options 5–60), Warning countdown (60 s), Absolute session length (12 h), Maximum concurrent sessions per user (3), Sign out on browser close (`Toggle`, on) | Idle timeout feeds the session timeout modal; "Fast session timeout" demo mode overrides it with 2 minutes and shows an info `InlineAlert` here |
| Remember device | Allow "Remember this device" (`Toggle`), Duration (30 days), Roles excluded (`MultiSelect`, default Super Administrator and Privacy Officer) | Excluded roles do not see the checkbox on `/login` and `/mfa` |
| Single sign-on (placeholder) | Card with SAML 2.0 and OpenID Connect options, Identity provider metadata URL, Entity ID, attribute mapping table (email, role, TIN), all disabled with a `Tag` "Backend phase" | The `/login` "Sign in with SSO" button opens the placeholder modal from 06 |
| Sign-in notice | Login banner text (`Textarea`, for example "Authorized use only. Activity is monitored and logged."), Show on login page (`Toggle`) | Renders under the login form |
| Network (placeholder) | Allowed IP ranges, Block sign-in from outside the US | Disabled, "Backend phase" |

**Save:** requires step-up MFA, shows a `DiffView` of changed settings, and writes an audit event "Authentication policy changed". Toast "Authentication policies saved · applied to new sign-ins".

---

### 3.6 MFA Policy and Enrollment Status — `/app/security/mfa`

**Purpose:** require additional factors for login and for sensitive actions, and track who is enrolled.

**Layout:** `Tabs`: **Policy** · **Step-up actions** · **Enrollment status**.

**Policy tab:**

- **Enforcement by role** `DataTable`: role, users, requirement (`SegmentedControl` Required / Optional / Not allowed), enrollment grace period (days, default 7), and current compliance (`ProgressCell` 94%). Defaults follow the role table in 3.4. Setting a role to Required immediately routes its users through `/mfa` at the next sign-in and sends un-enrolled users to `/mfa/setup` after the grace period.
- **Allowed methods:** `Toggle`s for Authenticator app (TOTP, recommended), SMS one-time code (with a warning `InlineAlert`: "SMS is less secure than an authenticator app"), Backup codes (count 10), and Security key / passkey (disabled, `Tag` "Backend phase"). Disabling a method that users rely on shows how many users are affected and requires confirmation.
- **Trusted devices:** allow "Trust this device" (`Toggle`), duration (30 days), and "Revoke all trusted devices" (danger).
- "Save MFA policy" (primary on this tab) requires step-up MFA and writes an audit event.

**Step-up actions tab:** a table of sensitive actions that require a fresh MFA verification even inside an active session, each with a `Toggle` and a re-verification window (`Select`: every time, 5 min, 15 min):

| Action | Where it is triggered | Default |
|--------|-----------------------|---------|
| Break-glass emergency access | Restricted-record interstitial (3.10) | Every time |
| Exporting PHI (any export containing identifiers) | Every `DataTable` Export menu, reports, audit export | 5 min |
| Revealing API keys or connection credentials | Module 18 Connection Detail and API Management | Every time |
| Changing roles, permissions, or scopes | 3.3, 3.4 | 5 min |
| Changing authentication, MFA, or privacy policies | 3.5, 3.6, 3.7 | 5 min |
| Signing controlled-substance prescriptions | EHR e-prescribe modal | Every time |
| Bulk patient merge | HMS Patient Profile merge | 5 min |

**Step-up MFA modal (`StepUpMfaModal`, owned by this module and reused everywhere):** a `Modal` (`sm`) titled "Confirm it's you", subtitle naming the action ("Exporting 248 patient records"), an `OtpInput` (demo code `246810`), "Use another method", and "Verify" (primary). Success closes the modal and continues the action; the verification is remembered for the window above. Failure shows "That code didn't work" and, after 5 failures, cancels the action and writes a "Step-up MFA failed" audit event.

**Enrollment status tab (report):** `DataTable`: user, role, MFA requirement, methods enrolled, enrolled on, last used, status (Enrolled ✓ success; Pending warning with "3 days left"; Overdue critical; Not required neutral). Filters: role, status, facility. Bulk actions: "Send reminder" (toast "Reminder sent to 3 users"), "Reset MFA" (confirm). Export CSV. A `DonutChart` summary sits above the table.

---

### 3.7 Patient Data Privacy — `/app/security/privacy`

**Purpose:** mask or restrict PHI based on permission and need-to-know, protect sensitive records, enforce patient consent restrictions, and define exactly how masked data renders across the product.

**Layout:** `Tabs`: **Masking rules** · **Sensitive records** · **Consent restrictions** · **Rendering preview**.

**Masking rules tab:** a grid of fields (rows) × roles (columns), each cell a `Select`: Full, Masked, Masked with reveal (logged), Hidden.

| Field | Masked format | Default for roles without `patients:read_phi` |
|-------|---------------|-----------------------------------------------|
| Patient name | First letter of each name + bullets: `A•••• A••••` | Masked |
| Date of birth | Year only: `••/••/1968`; age shown as an age band ("55–64") | Masked |
| Hospital ID / MRN | Last 4 visible: `HID-••••-••4512`, `MRN-••8204` | Masked |
| SSN | `•••-••-6789` (for every role except front desk with reveal) | Masked |
| Phone | `(•••) •••-2290` | Masked |
| Email | `a•••@•••.demo` | Masked |
| Address | City and state only | Masked |
| Insurance member ID | Last 4 visible | Masked |
| Clinical notes, results, diagnoses | Not shown (no clinical page access) | Hidden |

"Masked with reveal" adds an "eye" `IconButton` next to the value; revealing requires a reason (`Select`: Treatment, Payment, Operations, Patient request) and writes an audit event. "Save masking rules" (primary in this tab) requires step-up MFA.

**Sensitive records tab:** a `DataTable` of flagged patients: patient (masked unless `patients:sensitive_read`), flag (`Tag`: VIP / Confidential, Behavioral health, Substance use disorder (42 CFR Part 2), Employee-patient, Adolescent confidential, Reproductive health, HIV status), flagged by, date, and the protection applied. Flag behaviors:

| Flag | Effect everywhere |
|------|-------------------|
| VIP / Confidential | Name shows as an alias ("Confidential patient #0042") in lists, boards, and search results for everyone except the care team; opening the chart, even in scope, shows a "Reason for access" prompt; every access creates an anomaly entry in the weekly review |
| Behavioral health | Psychotherapy notes and behavioral-health encounters are hidden from roles outside behavioral health; the chart shows a neutral placeholder "Restricted section" |
| Substance use disorder (Part 2) | Records excluded from HIE sharing and CCD exports unless a Part 2 consent is active (module 18, 3.7); a redisclosure notice is printed on any authorized disclosure |
| Employee-patient | Access by coworkers in the same department is flagged for review |
| Adolescent confidential | Proxy (parent) portal access hides the flagged sections |

"Flag patient" modal: `PatientSearch`, flag type, reason, expiry (optional), and notify care team (`Toggle`).

**Consent restrictions tab:** patient-directed restrictions: HIE opt-out, restriction of disclosure to a health plan for services paid out of pocket, named-person restrictions ("Do not disclose to ex-spouse"), Part 2 consents, and research opt-out. Columns: patient, restriction, scope, source (Portal, front desk form), effective dates, status. These are the same consent records shown in module 18 Health Data Exchange; the CCD share dialog and exports read them.

**Rendering preview tab:** pick a role (`Select`) and a patient (Aaron Adams by default) to see side by side how the `PatientBanner`, `PatientCell`, `PatientQuickView`, and a search result render for that role.

**How masked and restricted data renders everywhere (global rules):**

| Context | Rendering for a user without `patients:read_phi` |
|---------|-----------------------------------------------------|
| `PatientBanner`, `PatientCell`, `PatientQuickView` | Masked formats above plus an `EyeOff` "Masked" badge; the name link opens the quick view with masked fields and no "Open chart" link |
| Tables and exports | Masked columns; Export menu offers "Export de-identified" only; identifier columns are removed from the file |
| Global search and `CommandPalette` | Search by name is disabled ("Search by name requires PHI access"); results by ID show masked rows |
| Notifications and toasts (all users) | Never contain full names or identifiers; they use initials and record IDs ("New result for B. B. · ORD-331204") |
| Print and `DocumentPreview` | Masked values and a footer watermark "Masked view · printed by Dana White · Dec 7, 2026 3:40 PM" |
| Integration message content (module 18) | PHI fields masked in raw, parsed, and FHIR views |

**Restricted-record interstitial (owned here, shown wherever a patient is opened):** when a user with PHI access opens a patient outside their scope (or a VIP/sensitive record without care-team membership), the page area shows a full-width critical banner: `Lock` icon, "Restricted — outside your assigned practices", the reason ("Sophia Turner belongs to Lakeside Community Health Partners · TIN 82-4410592, which is not in your scope"), and two actions: **Request access** (opens the prefilled access request modal) and, only for roles with `security:break_glass`, **Emergency access (break-glass)** (3.10). No patient data loads behind the banner. The attempt writes an "Access denied — out of scope" audit event.

---

### 3.8 Audit Logs and Access Tracking — `/app/security/audit`

**Purpose:** record who accessed which patient or data, what they did, and when, and make that record searchable, explainable, and exportable.

**Layout:** PageHeader ("Audit Logs", secondary "Patient access report", primary "Export"), saved-view tabs, `FilterBar`, virtualized `DataTable` (90 days of events; about 410,000 aggregate rows and 6,000 detailed). A "Tamper-evident log · chain verified ✓ Dec 7, 2026 3:30 PM" chip sits under the header (simulated hash-chain verification; "Verify now" reruns it with a progress animation).

**Saved views (tabs):** All events · PHI access · PHI changes · Exports and prints · Authentication · Access denied · Administrative (roles, policies, users) · Break-glass · Integration and API.

**Columns:**

| Column | Content |
|--------|---------|
| Time | `Dec 7, 2026 · 9:02:14 AM` |
| Event ID | `AUD-202612070001` (monospace) |
| User | Name + role tag (Grace Hall · Care Manager) |
| Action | View chart, View (masked), Edit, Create, Delete, Sign, Export, Print, Search, Login, MFA verify, Access denied, Break-glass start, Role change, Policy change |
| Resource | Patient reference (`PatientCell`; masked for viewers without PHI access) or record ID (`CLM-26004417`, `ORD-331204`, role `care_manager`) |
| Module / page | EHR · Care Plan tab |
| Facility / TIN | Sunrise Family Clinic · 82-4410021 |
| Source | IP address, device, browser |
| Outcome | `StatusBadge`: Completed (success), Denied (critical), Failed (critical for authentication failures) |
| Flags | Icons: after-hours (moon), sensitive record (`EyeOff`), break-glass (critical badge), bulk (stack) |

**Filters:** Date/time range, User (`Combobox`), Role, Patient (`PatientSearch`), Action, Module, Facility/TIN, Outcome, Flags, IP address. Filters are reflected in the URL so a review can be shared.

**Row click:** `Drawer` (720px) **Event detail**: header with event ID, action, outcome; `DescriptionList` (user, role, session ID, patient reference, record, module/page, timestamp to milliseconds, IP, device, location, purpose of use when captured, MFA method of the session); **Before / after** `DiffView` for change events (for example allergy list: before "No known allergies" → after "Penicillin (severe)"); a **Context** `Timeline` of the same user's events 10 minutes before and after; and actions "View all events for this user", "View all access to this patient", and "Add to review" (adds the event to the current access review as a manual item).

**Patient access report:** a `Modal` (`lg`): select a patient and a date range; it returns every access to that patient grouped by user (user, role, first/last access, count, actions), plus disclosures outside the organization (CCD shares from module 18). It serves both privacy investigations and patient "accounting of disclosures" requests. Actions: Download PDF (`DocumentPreview` with letterhead) and Export CSV.

**Export:** menu CSV / Excel / PDF; requires `security:audit_export` and step-up MFA; the export itself writes an audit event ("Audit log exported · 1,204 rows").

**Retention note:** `InlineAlert` (info): "Audit events are retained for 6 years. In the backend phase they are written server-side and cannot be edited or deleted." There are no edit or delete actions anywhere on this page.

---

### 3.9 Access Reviews — `/app/security/access-reviews`

**Purpose:** a weekly, structured review of access anomalies by the privacy officer, plus periodic recertification of user access by managers.

**Layout:** PageHeader ("Access Reviews", secondary "Anomaly rules", primary "Run anomaly scan now"), `Tabs`: **Weekly reviews** · **Recertification** · **Anomaly rules**.

**Weekly reviews tab:** a list of review periods (`DataTable`: period "Dec 1 – Dec 7, 2026", items, reviewed, escalated, reviewer, status Open / In Progress / Completed, signed off on). Opening a review shows the **review workspace**:

```
Header: Weekly access review · Dec 1 – Dec 7, 2026 · 23 items · 17 reviewed     [Sign off review ▸primary, disabled until 23/23]
┌ Rules (left 260px) ───────────┬ Items for selected rule ─────────────────────────────────────────────────┐
│ After-hours access        7   │ User          Patient / scope         When                Status         │
│ Out-of-scope attempts     4   │ Grace Hall    Sophia Turner (denied)  Dec 7 · 9:06 AM     Pending Review │
│ VIP record access         3   │ J. Blake      Confidential #0042      Dec 3 · 11:20 PM    Pending Review │
│ Mass export (> 50 rows)   2   │ …                                                                         │
│ Break-glass               2   │                                                                           │
│ High-volume chart opens   3   │                                                                           │
│ Same-last-name access     2   │                                                                           │
└───────────────────────────────┴───────────────────────────────────────────────────────────────────────────┘
```

- **Rules and evidence:** After-hours access (PHI views between 10 PM and 6 AM outside the user's rostered shift), Out-of-scope attempts (denied access), VIP record access, Mass export (more than 50 patient rows in one export or more than 200 in a day), Break-glass sessions, High-volume chart opens (more than 3× the peer median for the role), Same-last-name access (possible family member), and Dormant account activity (sign-in after 60+ days).
- **Item drawer (720px):** the evidence (`Timeline` of the related audit events with links to 3.8), the user's role and scope, a peer comparison `Sparkline`, the user's prior review history, and disposition actions:
  - **Mark reviewed** (primary): `RadioGroup` Justified / Not a concern, with a note.
  - **Request justification:** sends a task to the user (appears in their My Tasks) and to their manager; the item shows "Awaiting response".
  - **Escalate:** creates an incident in the HIPAA Center (3.11) prefilled with the evidence; the item shows the incident ID.
  - **Suspend user:** shortcut to Lock (3.3) with the reason prefilled.
- **Sign off review** is enabled when every item has a disposition; it records the reviewer, time, and summary, and the period becomes Completed.

**Recertification tab:** quarterly campaigns where each manager confirms that their staff still need their roles and scopes. Table: manager, staff count, certified, revoked, due date, status. A manager's view lists each staff member with roles, scopes, last sign-in, and "Keep" / "Remove role" / "Reduce scope" actions per row.

**Anomaly rules tab:** each rule as a card with its thresholds (`NumberInput`, `TimePicker` for the after-hours window), included roles, and an enabled `Toggle`. "Save rules" requires step-up MFA.

**Run anomaly scan now:** reruns the rules over the current week's audit events with a progress bar and adds any new items to the open review (toast "Scan complete · 2 new items").

---

### 3.10 Break-Glass Events — `/app/security/break-glass`

**Purpose:** allow emergency access to restricted records when patient care requires it, and log and review every such access specially.

**Break-glass modal (owned here, invoked from the restricted-record interstitial in any chart or patient page):** a `Modal` (`md`), not dismissible by clicking outside, with a critical banner at the top: "Emergency access is recorded and reviewed by the Privacy Office."

| Field | Required | Behavior |
|-------|----------|----------|
| Reason | * | `RadioGroup`: Emergency treatment, Patient unable to consent, Urgent continuity of care, Other |
| Justification | * | `Textarea`, minimum 20 characters, with a counter |
| Access duration | * | `Select`: 1 hour (default), 4 hours, until end of shift (max 12 hours) |
| Acknowledgement | * | `Checkbox` "I understand this access will be audited and reviewed." |
| Confirmation word | * | Type `BREAK GLASS` |
| Step-up MFA | * | Embedded `OtpInput` (demo code `246810`) |

"Access record" (danger-styled primary) opens the chart. While active, every page for that patient shows a persistent critical banner: "Break-glass access active · expires 4:52 PM · all actions are recorded · End access", and the `PatientBanner` shows a "BREAK-GLASS" critical badge. Every view and change during the session is tagged with the break-glass event ID in the audit log. "End access" or expiry closes the session and returns the user to the restricted interstitial. The privacy officer receives a notification immediately.

**Layout (events page):** PageHeader ("Break-Glass Events", secondary "Export"), KPI strip (Active now 1 · Pending review 2 · Reviewed this month 5 · Average review time 6 h), saved views: Active · Pending review · Overdue review (> 72 h) · Closed.

**Columns:** event ID (`BG-00019`), started, user and role, patient (masked for viewers without PHI access), reason, duration (planned/actual), records accessed (count), status (`StatusBadge`: Break-Glass for active, Pending Review, Overdue, Closed), decision (Appropriate / Inappropriate / —), reviewer.

**Review drawer (720px):** the justification as entered, the session `Timeline` (every page, section, and record viewed or changed, with timestamps and links to audit events), the user's care-team relationship with the patient (none / later added), clinical context (for example "ER encounter started 4:41 PM at City General Hospital"), and a decision form: `RadioGroup` **Appropriate** / **Inappropriate**, a note, and "Notify user's manager" (`Toggle`). "Complete review" (primary) closes the event. Inappropriate decisions require escalation: an incident is created in 3.11 and the user's access review history shows the finding.

---

### 3.11 HIPAA Compliance Center — `/app/security/hipaa`

**Purpose:** support the administrative, physical, and technical controls aligned to HIPAA, and keep evidence, risk, policies, training, business associate agreements, and incidents in one place.

**Layout:** `Tabs`: **Overview** · **Safeguards** · **Risk assessment** · **Policies** · **Training** · **BAAs** · **Incidents and breaches**.

**Overview tab:** a `Gauge` for HIPAA readiness (87%, target 95% dashed), `StatTile`s per tab (Safeguards met 38/44, Open risks 9 (2 high), Policies acknowledged 96%, Training complete 94%, BAAs active 11 (2 expiring), Open incidents 1), and an "Upcoming deadlines" list (annual risk assessment due Jan 31, 2027; Lakeside Transcription BAA expires Dec 31, 2026; 9 users with overdue training).

**Safeguards tab:** an `Accordion` per safeguard category with a checklist table (control, HIPAA reference, owner, status, evidence, last reviewed):

| Category | Controls (examples) | Evidence linked automatically |
|----------|---------------------|--------------------------------|
| Administrative (§164.308) | Security management process, Assigned security responsibility, Workforce security, Information access management, Security awareness and training, Security incident procedures, Contingency plan, Evaluation, Business associate contracts | Roles page (3.4), access reviews (3.9), Training tab, Incidents tab, BAAs tab |
| Physical (§164.310) | Facility access controls, Workstation use, Workstation security, Device and media controls | Uploaded documents (badge policy, device inventory, media disposal certificates) |
| Technical (§164.312) | Access control (unique user ID, emergency access procedure, automatic logoff, encryption), Audit controls, Integrity, Person or entity authentication, Transmission security | Users (3.2), Break-glass (3.10), session timeout setting (3.5), Audit Logs (3.8), MFA policy (3.6), module 18 connections with TLS status |

Status per control: Met (success), In Progress (info), Pending Review (warning), Overdue (critical). Clicking a control opens a `Drawer` with the description, owner, evidence list (links into the app plus uploaded files via `FileDropzone`), notes, and "Mark reviewed". Controls whose live evidence fails (for example a connection with an expired certificate in module 18) automatically drop to Pending Review with the reason shown.

**Risk assessment tab:** the security risk register `DataTable`: risk ID (`RSK-031`), asset (EHR, Integration engine, Laptops, Portal), threat, vulnerability, likelihood (1–5), impact (1–5), score (likelihood × impact with a tone badge), owner, mitigation plan, due date, status. A 5×5 `Heatmap` (likelihood × impact) above the table filters the table when a cell is clicked. "Start annual risk assessment" opens a `FormStepper` wizard (Scope → Asset inventory → Threats and vulnerabilities → Current controls → Rate risks → Mitigation plan → Sign off) that produces a dated assessment report in `DocumentPreview`.

**Policies tab:** policy library: policy name (Acceptable Use, Minimum Necessary, Breach Notification, Password and Authentication, Device and Media, Sanctions), version, effective date, owner, acknowledgement rate (`ProgressCell`), and actions (View, Upload new version, Send reminder). Publishing a new version requires all users in the assigned roles to acknowledge it: after sign-in they see a `Modal` (`lg`) with the policy in `DocumentPreview`, a "I have read and agree" checkbox, and "Acknowledge" (primary). The modal can be postponed twice before it becomes blocking.

**Training tab:** courses (HIPAA Privacy Basics, Security Awareness, Phishing Recognition, Minimum Necessary for Clinicians), each with its audience by role, frequency (annual), and completion `ProgressBar`. A workforce `DataTable`: user, role, course, assigned, due, completed, score, status (Completed, Due Soon, Overdue). Bulk "Send reminder", "Assign course" modal, and Export.

**BAAs tab:** business associate agreements: vendor (Demo Clearinghouse, Metro Health Information Exchange, Lakeside Transcription, SecureShred Co., CloudHost Demo, AI model vendor), services, PHI access level, signed date, expiry, status (Active, Expiring within 60 days, Expired), document (`DocumentPreview`), owner. "Add BAA" modal with an upload. Expiring BAAs appear on the dashboard compliance list.

**Incidents and breaches tab:** incident log `DataTable`: incident ID (`INC-2026-014`), reported, source (access review escalation, break-glass review, user report, integration failure), type (Unauthorized access, Lost device, Misdirected fax/email, Phishing, System misconfiguration), PHI involved (Yes/No), individuals affected, status (Open, In Progress, Closed), breach determination. The **Incident detail** drawer contains a **breach risk assessment** form using the four factors (nature and extent of PHI, unauthorized person, whether PHI was acquired or viewed, extent of mitigation) with a determination (Not a breach (low probability of compromise) / Breach), and when it is a breach, a **notification tracker** with deadlines calculated from the discovery date: individuals within 60 days, HHS (immediately if 500 or more individuals, otherwise in the annual log), and media when more than 500 residents of a state are affected. Each notification step has a "Mark sent" action and date.

---

## 4. End-to-end workflow in the UI — "Secure PHI Access"

The Scenario Launcher signs out the current user and seeds Grace Hall (care manager) with TIN scope 82-4410021 (Sunrise Family Clinic) and 82-4410378 (Riverside Medical Group), Kevin O'Brien on her caseload, and Sophia Turner in TIN 82-4410592 (Lakeside Community Health Partners). Persona switches are noted per step.

| Source step | Screen and exact interaction | Visible result |
|-------------|------------------------------|----------------|
| 1. Care coordinator logs in with password + MFA authenticator app | As **Grace Hall**: `/login` → `grace.hall@caresuite.demo` / `Demo@2026` → **Sign in** → `/mfa` (Care Manager has MFA Required) → method Authenticator app → enter `246810` | Home for the care manager role loads; audit events "Login success" and "MFA verified · authenticator" appear in 3.8 (Authentication view) |
| 2. RBAC grants `patients:read_phi` only for assigned practice TINs | Switch to **Privacy officer (Rachel Green)**: Roles and Permissions → Care Manager → Patients row shows `patients:read_phi` ◐ "scoped: assigned TINs" → **Check access**: Grace Hall + Sophia Turner + `patients:read_phi` | The simulator returns **Denied** with the explanation chain (Sophia Turner is in TIN 82-4410592, not in Grace's scope); the same check for Kevin O'Brien returns **Allowed** |
| 3. Coordinator opens an in-scope chart; out-of-scope search is denied | As **Grace Hall**: My Caseload → Kevin O'Brien → Care Record (full demographics visible). Then global search "Sophia Turner" → result shows a `Lock` and "Restricted — outside your assigned practices" → click it | Kevin O'Brien's care plan opens normally; Sophia Turner shows the restricted-record interstitial with **Request access** only (no break-glass, because Care Manager lacks `security:break_glass`); no data loads |
| 4. System logs the PHI access event (user, patient reference, timestamp, action) | As **Privacy officer**: Audit Logs → filter User = Grace Hall, Today | `AUD-202612070001` · Grace Hall · View chart · Kevin O'Brien · Care Management · Care Plan · Completed; `AUD-202612070002` · Search / Access denied · Sophia Turner · Denied · out of scope. The event detail drawer shows IP, device, session MFA method, and timestamp |
| 5. Privacy officer reviews the weekly access audit for anomalies | Access Reviews → **Run anomaly scan now** → open the current review → rule "Out-of-scope attempts" → Grace Hall / Sophia Turner → **Mark reviewed** (Justified: "Name search during referral outreach; no access granted") | The item shows Reviewed; the dashboard anomaly count drops by one; when every item is dispositioned, **Sign off review** completes the period |
| 6. Break-glass emergency access (if enabled) is specially logged and reviewed | Switch to **Physician (Dr. Ben Carter, ER)**: Sophia Turner arrives unresponsive at City General ER → opening her prior records shows the interstitial → **Emergency access (break-glass)** → reason Emergency treatment, justification, 1 hour, acknowledgement, type `BREAK GLASS`, OTP `246810` → **Access record**. Switch to **Privacy officer**: Break-Glass Events → `BG-00019` → review the session timeline → **Appropriate** → **Complete review** | The chart opens with the critical break-glass banner and badge; every view is tagged `BG-00019` in the audit log; the privacy officer is notified; after review the event status is Closed and the decision is recorded |

## 5. Practical example demo script — a user without PHI permission sees masked identifiers, a nurse with PHI access sees full demographics, and every open is written to the audit log

1. Switch role to **Executive (Dana White)**, which has no `patients:read_phi`. Open Analytics → Population Analytics → drill into a patient list. Rows show `A•••• A••••`, `HID-••••-••4512`, DOB `••/••/1968`, with the `EyeOff` "Masked" badge. Clicking the row opens `PatientQuickView` with masked fields and no "Open chart" link. Export offers only "Export de-identified".
2. Switch role to **Nurse (Nina Patel, RN)**. Open HMS → Patient Registry → Aaron Adams. The `PatientBanner` shows the full name, "58 y · M", DOB Jun 14, 1968, `HID-2026-004512`, and phone (555) 014-2290, with no masked badge.
3. Switch role to **Privacy officer (Rachel Green)**. Open Audit Logs → filter Patient = Aaron Adams, Today. Two rows appear: Dana White · "View (masked)" · Analytics, and Nina Patel · "View chart" · HMS Patient Profile, each with its event ID, time, IP, and device.
4. Open Patient Data Privacy → **Rendering preview** → compare the Executive and Nurse roles for Aaron Adams side by side to show how the same banner renders for each.

## 6. Mock data

| Entity | Seed |
|--------|------|
| Users | 166 workforce accounts: the demo users from foundation 01 section 3 plus the generated directory (45 doctors, 70 nurses, technicians, admin staff); 3 in required-MFA roles not yet enrolled (2 pending, 1 overdue); 2 locked; 4 pending invitations; 6 temporary-access accounts |
| Roles | 17 system roles (table in 3.4) and 2 custom roles (Billing Supervisor, Clinical Read-Only Auditor); about 120 permission keys; 7 least-privilege templates |
| Scopes | 6 facilities; 3 practice TINs (Sunrise Family Clinic 82-4410021, Lakeside Community Health Partners 82-4410592, Riverside Medical Group 82-4410378); 14 departments; Horizon Health Plan lines of business |
| Policies | Authentication defaults (12-character passwords, 5-attempt lockout for 15 minutes, 15-minute idle timeout, 30-day remember device), MFA policy per role, 7 step-up actions |
| Sensitive records | 42 flagged patients (12 VIP, 14 behavioral health, 6 Part 2, 5 employee-patient, 5 adolescent confidential); Sophia Turner is out of scope for Grace Hall but not flagged |
| Consent restrictions | Shared with module 18: 310 exchange consents, 12 HIE opt-outs, 4 Part 2 consents, 3 health-plan disclosure restrictions |
| Audit events | 6,000 detailed events (14 days) plus aggregates for 90 days (≈410,000); scenario events `AUD-202612070001`, `AUD-202612070002`; every mutation and PHI read in the session appends events live |
| Access reviews | 8 completed weekly reviews, 1 open review (Dec 1 – Dec 7, 2026, 23 items, 17 reviewed); 1 recertification campaign in progress |
| Break-glass events | 7 historical (5 Closed, 2 Pending Review), plus `BG-00019` created by the scenario |
| HIPAA center | 44 safeguard controls (38 Met), 31 risks, 6 policies, 4 courses with workforce assignments, 11 BAAs (2 expiring), 9 incidents (1 open, 1 determined breach with completed notifications) |

## 7. Feature coverage checklist

| Source feature | Where it lives in the UI |
|----------------|--------------------------|
| Role-Based Access Control — grant least-privilege access by role and assigned scope | 3.4 Roles and Permission Matrix (full role list, module × action grid, permission keys, least-privilege templates and analyzer, scopes, check-access simulator), 3.2 Users (invite with roles and scopes, access requests), 3.3 User Detail (roles and scopes, effective permissions), 3.9 Recertification |
| User Authentication — verify user identity before system access | Sign-in, lockout, reset, and session timeout pages in foundation 06; their configuration in 3.5 Authentication Policies (password rules, lockout, session timeout, remember device, SSO placeholder); 3.3 Sessions, Authentication history, Lock/Unlock, Reset password |
| Multi-Factor Authentication — require additional factors for login or sensitive actions | `/mfa` and `/mfa/setup` in foundation 06; 3.6 MFA Policy (enforcement by role, allowed methods, trusted devices), step-up actions and `StepUpMfaModal`, enrollment status report; 3.3 MFA tab (Reset MFA); step-up inside the break-glass modal (3.10) |
| Patient Data Privacy — mask/restrict PHI views based on permission and need-to-know | 3.7 Patient Data Privacy (masking rules by role and field, sensitive record flags, consent restrictions, rendering preview, global rendering rules, restricted-record interstitial), 3.10 break-glass modal |
| Audit Logs and Access Tracking — record who accessed what patient/data and when | 3.8 Audit Logs (filters, event detail with `DiffView`, patient access report, export with step-up MFA, tamper-evidence chip), 3.9 Access Reviews (weekly anomaly review), 3.10 Break-Glass Events (special logging and review), 3.1 dashboard |
| HIPAA Compliance Support — administrative/technical controls aligned to HIPAA | 3.11 HIPAA Compliance Center (administrative, physical, and technical safeguards checklist with live evidence, risk assessment, policies and acknowledgement, workforce training, BAAs, incident and breach log with notification tracker) |

## 8. Acceptance criteria

- [ ] The dashboard shows the six KPIs and all widgets, and each one links to its filtered page.
- [ ] A user can be invited with roles, TIN/facility scopes, manager, and an optional end date; locked, unlocked, signed out of sessions, reset (password and MFA), and deactivated; every action writes an audit event.
- [ ] The Roles page lists all 17 roles from foundation 01 with their defaults; editing the module × action grid shows a `DiffView` and the affected user count, requires step-up MFA, and changes the sidebar, guards, and masking for affected users immediately.
- [ ] The check-access simulator returns Allowed for Grace Hall and Kevin O'Brien and Denied (out of scope) for Grace Hall and Sophia Turner, with the explanation chain.
- [ ] Changing password rules, lockout attempts, or idle timeout in Authentication Policies changes the `/reset-password` checklist, the `/login` lockout messages, and the session timeout modal.
- [ ] MFA enforcement by role routes users through `/mfa`; every step-up action listed in 3.6 opens `StepUpMfaModal`; the enrollment report filters, exports, and sends reminders.
- [ ] Users without `patients:read_phi` see masked identifiers with the `EyeOff` "Masked" badge in banners, tables, quick views, search, exports, prints, and integration messages; notifications never contain full names.
- [ ] Opening an out-of-scope patient shows the restricted-record interstitial with no data loaded; break-glass appears only for roles with `security:break_glass` and requires a reason, justification, the typed confirmation, and step-up MFA.
- [ ] Active break-glass sessions show the critical banner and badge, tag every audit event with the event ID, notify the privacy officer, and appear in the review queue; completing a review records the decision, and Inappropriate decisions create an incident.
- [ ] The audit log filters by user, patient, action, module, outcome, and flags; the event detail shows before/after `DiffView`s; the patient access report and exports work, and exports are themselves audited.
- [ ] The weekly review lists anomalies by rule; every item can be marked reviewed, sent for justification, or escalated; sign-off is blocked until all items have a disposition.
- [ ] The HIPAA Center shows safeguards with linked evidence, a risk heatmap and register, policy acknowledgement, training tracking, BAAs with expiry, and an incident log with breach determination and notification deadlines.
- [ ] The Scenario Launcher runs "Secure PHI Access" end to end without dead ends.

## 9. Advanced capabilities

Every page in this module meets the [Advanced Experience Standard](../foundation/09-advanced-experience-standard.md): universal capabilities U1–U15 and the requirements of its archetype. The table adds the module-specific advanced features on top of section 3.

**Module-wide:** every security change requires step-up MFA and writes a tamper-evident audit entry (simulated hash chain); anomaly detection on access patterns (labeled "Predicted"); compliance posture score that updates as controls change.

| Page | Advanced functionality | Advanced UI |
|------|------------------------|-------------|
| 3.1 Security and Compliance Dashboard | Posture score with contributing controls; risky access trends; open findings with due dates | Score ring; insight strip; drill to findings |
| 3.2 Users | Risk score per user (dormant, excessive privilege, MFA missing); bulk deactivate; last sign-in | Saved views; risk chips; row expansion with roles |
| 3.3 User Detail | Effective permissions explained (which role grants what); session list with revoke; access history | Permission tree; activity with diffs |
| 3.4 Roles and Permission Matrix | Compare two roles; separation-of-duties conflict detection; impact preview before save | Matrix with sticky axes; pending-changes highlight; accordion on phones |
| 3.5 Authentication Policies | Policy simulation ("42 users would be forced to reset"); staged rollout | Impact summary; diff before save |
| 3.6 MFA Policy and Enrollment Status | Enrollment campaign with reminders; factor mix; exemptions with expiry | Progress funnel; countdown chips |
| 3.7 Patient Data Privacy | Consent management; disclosure accounting; restricted-record (VIP) handling | Masking preview; tabs with counts |
| 3.8 Audit Logs and Access Tracking | Natural-language filters; patient access report; anomaly flags; export with integrity hash | Live rows; stacked diff on phones; virtualized list |
| 3.9 Access Reviews | Campaigns with reviewer assignment; bulk certify or revoke; reminders | Progress rings; keyboard triage |
| 3.10 Break-Glass Events | Mandatory post-hoc review with SLA; justification analysis | Critical style; SLA countdowns |
| 3.11 HIPAA Compliance Center | Control library with evidence; risk assessment workflow; policy attestation tracking | Control status heat map; evidence preview |

**Additional acceptance criteria**

- [ ] The permission matrix blocks saving a change that creates a separation-of-duties conflict and explains it.
- [ ] Every security change asks for step-up MFA and appears in the audit log with before and after values.
