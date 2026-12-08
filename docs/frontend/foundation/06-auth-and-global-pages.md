# 06 — Authentication and Global Pages

Pages that do not belong to a single module: sign-in and MFA (the user-facing side of module 19's "User Authentication" and "Multi-Factor Authentication" features), the role-based Home dashboard, global search, notifications, tasks, profile, organization settings, and system pages.

Patient Portal sign-in and activation are specified in [module 04](../modules/04-patient-portal.md) and reuse the components below with the portal styling.

---

## 1. Staff Sign-in — `/login`

**Purpose:** authenticate staff users (simulated) and start a session.

**Layout (AuthLayout):**

```
┌──────────────────────────────────┬────────────────────────────────────────┐
│                                  │                                        │
│  ■ CareSuite                     │   Sign in to CareSuite                 │
│                                  │   Use your work account                │
│  One platform for hospital,      │                                        │
│  clinic, revenue, and care       │   Work email                           │
│  teams.                          │   [ maria.lopez@citygeneral.demo   ]   │
│                                  │   Password                       Show  │
│  ✓ Role-based secure access      │   [ ••••••••••                     ]   │
│  ✓ HIPAA-aligned safeguards      │   [✓] Remember this device for 30 days │
│  ✓ 19 integrated modules         │                         Forgot password?│
│                                  │   [        Sign in  (primary, 48px)  ] │
│  (deep red gradient panel)       │   ─────────────── or ───────────────   │
│                                  │   [  Sign in with SSO  (secondary)  ]  │
│                                  │                                        │
│                                  │   Demo accounts ▾  (expandable card)   │
│                                  │   Patient? Go to the Patient Portal →  │
└──────────────────────────────────┴────────────────────────────────────────┘
```

**Components:** `TextInput` (email), `TextInput type=password` with a Show/Hide toggle, `Checkbox`, `Button` primary/secondary, `InlineAlert`, and a "Demo accounts" `Accordion`.

**Demo accounts card:** a table of the seeded users (name, role, email) with a "Use" button on each row that fills the form. All demo passwords are `Demo@2026`. This exists only because the phase is frontend-only, and it is labeled "Demo only".

**Interactions and states:**

| Situation | UI response |
|-----------|-------------|
| Empty fields on submit | Field errors: "Enter your work email", "Enter your password" |
| Invalid email format | "Enter a valid email address" on blur |
| Wrong password (any password other than `Demo@2026`) | Critical `InlineAlert` above the form: "Email or password is incorrect. 4 attempts remaining." Password field cleared and focused |
| 5 failed attempts | Account-locked state: form disabled, message "Your account is locked for 15 minutes for security. Contact your administrator or reset your password." with a countdown. The lockout writes an audit event and appears in module 19 |
| Caps Lock on | Warning hint under the password field: "Caps Lock is on" |
| Success | Button shows "Signing in…" (simulated 700ms). Then, if the user's role requires MFA (configured in module 19), go to `/mfa`; otherwise go to the `next` URL or `/app` |
| Sign in with SSO | Opens a modal "Single sign-on will be connected in the backend phase" with an option to continue with a demo user |
| Already signed in | Redirect to `/app` |

---

## 2. MFA Challenge — `/mfa`

**Purpose:** second-factor verification after password sign-in.

**Layout:** same AuthLayout. The right panel shows:

- Title "Verify it's you" and the subtitle "Enter the 6-digit code from your authenticator app."
- `OtpInput` (six 48px boxes, auto-focus, auto-submit when the sixth digit is entered).
- A "Trust this device for 30 days" checkbox.
- A **Verify** primary button.
- Links: "Use another method ▾" (Authenticator app, SMS to •••• 3456, Backup code), "Resend code" (SMS only; disabled with a 30s countdown), and "Sign in as a different user".
- Demo hint (muted): "Demo code: 246810".

**Behavior:**

| Input | Result |
|-------|--------|
| `246810` (or any 6-digit code ending in `0` in the "lenient demo" setting) | Success toast "Signed in", redirect to target |
| Wrong code | Boxes shake (reduced-motion: no shake), error "That code didn't work. Try again." 5 wrong codes → back to `/login` with "Too many attempts" |
| Backup code method | Single 10-character input with format `XXXXX-XXXXX` |
| SMS method | Shows "Code sent to •••• 3456" with a resend timer |

Each attempt is logged as an authentication audit event (success / failure, method, device), viewable in module 19.

## 3. MFA Setup — `/mfa/setup`

Shown on the first login of a role that requires MFA, or after an admin resets MFA.

`FormStepper` with 3 steps:

1. **Choose method**: `RadioCards` with Authenticator app (recommended), SMS, and Security key (shown disabled with a "Coming in backend phase" tag).
2. **Connect**: for the authenticator app, a QR code (static image) and a manual key in a `CopyToClipboard` (`JBSW Y3DP EHPK 3PXP`), then an `OtpInput` to confirm. For SMS, a `PhoneInput` and a code confirmation.
3. **Save backup codes**: ten codes in a 2-column monospace grid, with Download (.txt), Copy, and Print, plus a required checkbox "I saved my backup codes". Finish → `/app`.

## 4. Forgot / Reset Password — `/forgot-password`, `/reset-password`

- **Forgot**: an email field and a "Send reset link" button. It always shows the same neutral success message ("If an account exists, we've sent a reset link."), to avoid revealing accounts. In demo mode, a "Open demo reset link" button goes to `/reset-password?token=demo`.
- **Reset**: New password and Confirm password fields, with a live **password strength checklist** (12+ characters, upper, lower, number, symbol, not one of the last 5 passwords), each item turning green with a check as it's met, and a strength meter (red → amber → green). Submit → success screen → "Back to sign in".
- Password rules come from the Authentication Policies page in module 19, so changing a policy there changes this checklist.

## 5. Session timeout modal

Triggered after the configured inactivity period (module 19; 15 minutes default, 2 minutes in demo fast mode).

- A `Modal` (sm, not dismissible by clicking outside) with the title "Your session is about to expire", a 60-second circular countdown in `--primary-700`, and the body "For patient privacy, we'll sign you out due to inactivity."
- Buttons: "Sign out" (secondary) and "Stay signed in" (primary).
- At zero: the session is cleared and the user is redirected to `/login?reason=timeout`, where an info `InlineAlert` reads "You were signed out after 15 minutes of inactivity." Unsaved form drafts are kept in sessionStorage and offered back after sign-in ("Restore unsaved note?").

## 5a. Post sign-in interstitials and step-up MFA

- **Policy acknowledgement:** when a security or privacy policy has a new version (managed in module 19's HIPAA Compliance Center), a blocking `Modal` (lg) appears right after sign-in. It shows the policy title, version, a summary of changes, a scrollable policy text, and the checkbox "I have read and agree". Buttons: "Remind me later" (allowed twice, then hidden) and "Acknowledge" (primary). The acknowledgement is recorded against the user.
- **Step-up MFA (`StepUpMfaModal`, owned by module 19):** sensitive actions ask for a fresh second factor even inside a valid session. These are exporting PHI, revealing API keys or connection credentials, changing roles or policies, break-glass access, signing controlled-substance prescriptions, and bulk merges. The modal (sm) says "Confirm it's you to continue", shows an `OtpInput` (demo code `246810`), and has Cancel / Verify. A successful step-up is valid for 5 minutes for the same action type.

---

## 6. Home (role-based dashboard) — `/app`

**Purpose:** a landing page that shows each role what needs attention now, and lets them jump into their modules.

**Layout:**

```
PageHeader: "Good morning, Maria"   Monday, Dec 7, 2026 · City General Hospital      [+ New ▾]
┌─────────────── KPI row (4 KpiCards, role-specific) ───────────────────────────────────────┐
├──────────────────────────────────────────────┬─────────────────────────────────────────────┤
│  My work queue (tabbed card)                  │  Alerts and notifications (critical first)  │
│  [Tasks 5] [Approvals 2] [Messages 3]         │  ActivityFeed                               │
│  DataTable compact, 8 rows, "View all"        │                                             │
├──────────────────────────────────────────────┼─────────────────────────────────────────────┤
│  Today's schedule / Role widget (see table)   │  Quick launch: module tiles for this role   │
├──────────────────────────────────────────────┴─────────────────────────────────────────────┤
│  Recently viewed (patients, claims, records) — horizontal chips                            │
└────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Role widgets** (the KPI row and the main widget change per role):

| Role | KPI cards | Main widget |
|------|-----------|-------------|
| Front desk | Today's appointments, Checked-in, Waiting > 15 min, New registrations | Patient flow board mini (Scheduled → Arrived → In room → Checked out) |
| Hospital admin | Census, Bed occupancy %, Admissions today, Pending discharges | Occupancy by ward bar chart |
| Physician | Patients today, Results to review, Unsigned notes, Refill requests | Today's schedule list with "Open chart" and "Start virtual visit" |
| Nurse | Assigned patients, Vitals due, Meds due, Portal messages | Assigned patient list with vitals-due badges |
| Pharmacist | Rx in queue, Pending verification, Interaction alerts, Low-stock items | Rx queue mini board |
| Lab tech / Pathologist | Pending collection, In analysis, Awaiting verification, Critical values open | Worklist by bench |
| Biller | Claims ready, Scrubber errors, Denials open, A/R > 90 days | Denials by reason donut |
| Care manager | Caseload, Outreach due today, TCM calls < 48h, CCM minutes this month | Today's outreach list |
| ACO analyst | Attributed lives, AWV rate, RAF capture %, Open care gaps | Quality measure gauges |
| Payer reviewer | Prior auths pending, Due today, Claims pended, Appeals open | Prior auth queue by due time |
| Credentialing | Providers in process, Expiring ≤ 90 days, Payer enrollments pending, PSV pending | Expiration timeline |
| Integration admin | Messages today, Success rate, Failed messages, API calls/min | Interface status grid |
| Privacy officer | PHI access events today, Anomalies flagged, Break-glass events, Users without MFA | Access anomalies table |
| Executive | Revenue MTD, Collections rate, Occupancy, Patient satisfaction (NPS) | Executive trend charts |
| Super admin | All of the above in a compact grid + Scenario Launcher card | Module health tiles |

**Interactions:** every KPI card links to the filtered list behind it (for example "Results to review 7" → `/app/ehr/inbox?type=results`). Quick-launch tiles show the module icon, name, and its top counter. The "Recently viewed" chips open the record.

---

## 7. Global Search Results — `/app/search?q=`

- Opened from the top-bar palette ("See all results").
- Left facet column: Type (Patients, Providers, Appointments, Orders, Claims, Prescriptions, Referrals, Pages) with counts, Facility, and Date.
- Results are grouped by type, each group showing the top 5 with "Show all". Patient results show `PatientCell` plus last visit; claims show the claim ID, payer, amount, and status.
- PHI rules apply. Patients outside the user's scope show "Restricted — outside your assigned practices" with a lock, and opening one triggers the denial flow defined in module 19 (and an audit event).
- An empty state offers suggestions: "Search by name, HID/MRN, DOB (MM/DD/YYYY), phone, claim ID, or Rx number."

## 8. Notification Center — `/app/notifications`

- `Tabs`: All · Unread · Alerts · Mentions · System.
- Each row shows a tone icon, title, short body, module tag, relative time, and an unread dot. Clicking marks it read and deep-links to the source record.
- Critical clinical notifications (critical lab value, severe interaction override, RPM threshold breach) are pinned at the top until acknowledged, with an "Acknowledge" button.
- Toolbar: "Mark all as read", filter by module, and "Notification settings" (links to profile preferences).
- Notifications are generated by simulators and by actions in other modules (for example "Claim CLM-26004417 denied — CO-16").

## 9. My Tasks — `/app/tasks`

- One task list across all modules: `SegmentedControl` List / Board (To do, In progress, Done).
- Columns: priority flag, title, related record (patient / claim / referral link), module tag, due date (overdue in the critical style), assigned by, and status.
- "+ New task" modal: title, description, related record (`Combobox` over patients, claims, referrals), assignee, due date and time, priority, and reminder.
- A row click opens a drawer with details, comments (threaded, with @mentions), an activity history, and "Mark done".
- Tasks created by workflows (CRM follow-up, denial appeal, care coordination, ACO outreach) appear here and in their module.

## 10. My Profile — `/app/profile`

`Tabs`:

- **Profile:** photo (`FileDropzone` with avatar crop), name, title, contact, signature (`SignaturePad` used for signing notes).
- **Security:** change password (same checklist as reset), **MFA devices** (list with method, added date, last used, "Remove"; "Add method" opens the MFA setup wizard; "Regenerate backup codes"), and **Active sessions** (device, browser, location, last active, "Sign out" per session, "Sign out all other sessions").
- **Preferences:** default landing page, table density, date format, notification channels per category (in-app / email / SMS toggles), and keyboard shortcuts on/off.
- **My access:** a read-only list of the user's roles, permissions, and data scopes (TINs, facilities), with "Request access" (creates a request in module 19).

## 11. Organization Settings — `/app/settings` (super admin, hospital admin)

`Tabs`: **Facilities** (list + edit drawer: name, type, address, NPI, TIN, time zone, logo), **Branding** (product name override, logo upload, primary color fixed to the red theme with a preview), **Notifications** (system templates), and **Demo** (the controls from [05](05-mock-data-and-frontend-state.md), section 3). Department, ward, payer, and other masters live in their modules, and this page links to them.

---

## 12. System pages

| Route | Content |
|-------|---------|
| `/403` | `Lock` icon, "You don't have permission to view this page", the required permission, "Go to Home", and "Request access" |
| `/404` | Large "404" in `--primary-200`, "We couldn't find that page", search input, "Go to Home" |
| `/500` | "Something went wrong on our side" with a reference ID (generated), "Try again", "Go to Home" |
| `/maintenance` | Planned maintenance message with a time window (toggled from the Demo settings) |
| Offline banner | When the browser goes offline, an `AlertBanner` (warning) reads "You're offline. Changes will be saved when you reconnect." Mutations queue locally (simulated) |

---

## 13. Acceptance criteria

- [ ] Every seeded demo user can sign in; wrong credentials, lockout, Caps Lock warning, and the SSO placeholder behave as specified.
- [ ] Roles with enforced MFA always pass through `/mfa`; all three methods and the error paths work; each attempt creates an audit event visible in module 19.
- [ ] MFA setup produces downloadable backup codes and blocks Finish until the acknowledgement is checked.
- [ ] The password checklist reflects the policy configured in module 19.
- [ ] The session timeout modal appears after the configured inactivity, counts down, and signs out at zero, with a timeout message on the login page.
- [ ] Home shows the correct KPI cards and widgets for each of the 16 staff roles, and each card deep-links to a filtered list.
- [ ] Global search respects PHI scope and logs denied access.
- [ ] The notification center, task list, and profile tabs are fully interactive with mock data.
- [ ] 403/404/500/maintenance/offline states are reachable and styled.

## 14. Advanced capabilities

Authentication and global pages meet the [Advanced Experience Standard](09-advanced-experience-standard.md) like every module page. On top of sections 1–12:

| Page | Advanced functionality | Advanced UI |
|------|------------------------|-------------|
| Staff Sign-in | Remember device; risk-based sign-in (new device or location triggers MFA even for non-enforced roles, simulated); last sign-in shown after success | Animated brand panel; inline recovery for every error; Caps Lock and keyboard-layout hints |
| MFA Challenge and Setup | Trusted device for 30 days; backup code usage count; factor recovery flow | OTP pop, shake, and success animations; QR code with manual key copy |
| Home (role-based dashboard) | Widget customization per user (show, hide, reorder, reset); "Needs your attention" action center across modules; insight strip; date range with comparison on every KPI; recently viewed and favorites | Page choreography; KPI targets with progress; drag reorder on desktop, "Move up/down" on phones |
| Global Search Results | Typo-tolerant search across patients, records, pages, and actions; filters by type, module, and date; search history and saved searches; keyboard result navigation | Grouped results with highlighted matches; preview pane on desktop; type chips |
| Notification Center | Group by source and thread; snooze, mute a source, and mark all read with undo; rules for which events notify (from Preferences); live insert | Unread state; filters; swipe actions on phones |
| My Tasks | List, board, and calendar views; subtasks; recurring tasks; due-date countdowns; bulk complete and reassign; tasks created from any record keep a link back | Board / list / calendar toggle; aging chips; keyboard triage |
| My Profile | Session and device list with revoke; notification matrix (event × channel); keyboard shortcut reference; accessibility preferences (reduce motion, density, larger text) | Section list → section pages on phones; diff before save |
| Organization Settings | Section search; change history with restore; impact summary before save; Demo tab with scenario clock and data controls | Settings archetype with left section nav; diff before save |
| System pages | 404 suggests the closest matching routes; 500 shows a copyable incident ID; maintenance shows a live countdown | Illustrations that draw in; one clear recovery action |

- [ ] Every global page implements its row above and the universal capabilities that apply to it.
