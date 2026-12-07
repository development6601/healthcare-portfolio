# 04 — App Shell, Navigation, and Routing

This document defines the layouts every page sits inside, how users move between modules, and the complete route registry. Module blueprints must use the routes listed here.

---

## 1. Layouts

### 1.1 Staff Workspace layout (`StaffLayout`, routes `/app/*`)

```
┌──────────────┬───────────────────────────────────────────────────────────────────────────┐
│  ■ CareSuite │  ☰  [🔍 Search patients, claims, pages…   Ctrl K]   [+ New ▾]  🔔3  ✓5  (AM)▾ │  ← Top bar 64px
│              ├───────────────────────────────────────────────────────────────────────────┤
│  ⌂ Home      │  Demo mode · All data is fictional                                    ✕   │  ← AlertBanner (dismissible)
│              ├───────────────────────────────────────────────────────────────────────────┤
│  CLINICAL    │  Home / Hospital Management / Bed Board                                   │  ← Breadcrumbs
│  🏥 Hospital ▸│  Bed and Room Board                        [Secondary] [Primary action]  │  ← PageHeader
│  📄 EHR      │  Live occupancy by ward, room, and bed                                    │
│  🩺 Practice │  ───────────────────────────────────────────────────────────────────────  │
│  …           │  Tabs / Sub-navigation (when a page has sections)                         │
│  REVENUE…    │                                                                           │
│  CARE        │                         Page content                                       │
│  PLATFORM    │                                                                           │
│              │                                                                           │
│  ⚙ Settings  │                                                                           │
│  « Collapse  │                                                                           │
└──────────────┴───────────────────────────────────────────────────────────────────────────┘
```

**Sidebar (264px, collapsible to 72px icon rail)**

- Top: the product mark (a red rounded square with a white cross-shaped "C" glyph) and the product name. Clicking it goes to `/app`.
- Facility switcher under the logo: "City General Hospital ▾", which lists the demo facilities (City General Hospital, Sunrise Family Clinic, Community Pharmacy, Regional Lab, Summit ACO, Horizon Health Plan). Switching facility changes the data scope and shows a toast. Pages that don't apply to the facility type still open but show an `InlineAlert` explaining the scope.
- Group labels (`caption`, uppercase, `--ink-500`): **Clinical**, **Revenue and Network**, **Care**, **Platform**.
- Each module item has an icon and a label, and expands into its pages (accordion; only one module expanded at a time). Active page: `--primary-50` background, `--primary-700` text, 3px left bar. Count badges appear next to pages with queues (for example "Denials 12", "Rx Queue 8").
- Only modules and pages the current role can access are rendered (from `src/config/navigation.ts` + the role permission matrix).
- Bottom: Settings, Help (opens a help drawer with page-specific tips), and Collapse.
- Collapsed rail: icons only, with tooltips; hovering a module shows a flyout with its pages.
- Under 1024px the sidebar becomes an off-canvas drawer opened by ☰. Under 768px a staff bottom navigation (Home · Search · + New · Tasks · Menu) is added. Full per-device shell behavior is in [08-responsive-design.md](08-responsive-design.md) section 2.

**Top bar (64px, white, bottom border)**

| Element | Behavior |
|---------|-----------|
| ☰ (mobile/tablet) | Opens the sidebar drawer |
| Global search | Click or `Ctrl/⌘ K` opens the `CommandPalette`. Typing searches patients (name, HID/MRN, DOB), providers, claims, orders, Rx numbers, and pages. Enter on a patient opens `PatientQuickView`. "See all results" goes to `/app/search?q=` |
| **+ New ▾** | Quick-create menu filtered by role: Register patient, Book appointment, Admit patient, New order, New prescription, New referral, New task, New claim, New prior auth, Add provider |
| 🔔 Notifications | Popover with the latest 10 notifications (critical first), tabs "All / Mentions / Alerts", "Mark all read", and "View all" (`/app/notifications`) |
| ✓ Tasks | Popover with "My tasks" due today and overdue; "View all" (`/app/tasks`) |
| Avatar menu | Name, role, facility · My profile · Preferences · **Demo: switch role ▸** · **Demo: data controls** · Sign out |

**Page header (`PageHeader`)**: breadcrumbs, `h1` title, a one-line description, and right-aligned actions (max one primary). An optional tab row sits under it.

### 1.2 Patient Portal layout (`PortalLayout`, routes `/portal/*`)

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│ ■ CareSuite Patient   Home  Health Record  Appointments  Medications  Results         │
│                       Messages  Billing                          🔔  (MC) Mrs. C ▾     │
├─────────────────────────────────────────────────────────────────────────────────────┤
│                             Page content (max 1120px, centerd)                         │
├─────────────────────────────────────────────────────────────────────────────────────┤
│ Footer: Help · Privacy · Terms · Accessibility · Clinic phone (555) 010-2000            │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

- Mobile (<768px): the top nav collapses; a **bottom tab bar** appears with Home, Appointments, Messages, Results, and More (which opens a sheet with the remaining items).
- The avatar menu holds Profile, Family access (switch to a dependent's record), Settings, and Sign out.
- A floating "Need help?" chat bubble (bottom-right) opens the Automated Patient Support assistant (module 17).

### 1.3 Virtual Visit layout (`VisitLayout`, routes `/visit/*`)

Full-screen dark-neutral background (`#1A1414`) so video stands out. There is no sidebar or top bar, only a minimal header with the visit title, timer, connection quality, and "Leave". See [module 05](../modules/05-telehealth.md).

### 1.4 Auth layout (`AuthLayout`)

Split screen: a left brand panel (`--primary-950` → `--primary-800` gradient, white product name, a three-line value statement, a subtle line-art pattern) and a right form panel (max 420px wide). Under 1024px the brand panel becomes a 120px top strip. See [06-auth-and-global-pages.md](06-auth-and-global-pages.md).

---

## 2. Navigation patterns

| Pattern | Rule |
|---------|------|
| List → Detail | Clicking a table row opens either a **drawer** (quick review, stays in list context) or a **full detail page** (complex records with tabs). Each page spec states which. Drawers always offer "Open full page" when a full page exists. |
| Detail → Related module | Cross-module links open the target page in the same tab with breadcrumbs reflecting the target module. A "← Back to <origin>" link appears under the breadcrumbs when arriving from another module (kept in router state). |
| Patient context | Any patient name anywhere opens `PatientQuickView`. Within a patient-scoped page, the `PatientBanner` stays pinned. |
| Wizards | Multi-step creation (registration, admission, enrollment, onboarding, campaign) uses `FormStepper` on a full page with a footer bar. Progress is kept if the user leaves and returns in the same session ("Resume draft" banner). |
| Quick create | The **+ New** menu and module-level primary buttons open short forms in a modal; long forms navigate to a full page. |
| Deep links | Every tab, filter, and selected record is reflected in the URL (`?tab=results&status=critical&id=…`), so links can be shared and browser back works. |
| Breadcrumbs | `Home / <Module> / <Page> / <Record>`; each segment is a link except the last. |
| Keyboard | `Ctrl/⌘ K` palette; `/` focuses page search; `g` then `h` goes Home; `?` shows the shortcut sheet; `Esc` closes overlays; `j/k` move through table rows; `Enter` opens the focused row. |
| Unsaved changes | Leaving a dirty form prompts "Discard changes?" |
| Scroll | Scroll to top on route change, except tab switches inside a page. |

---

## 3. Route guards

| Guard | Behavior |
|-------|-----------|
| `RequireAuth` | No mock session → redirect to `/login?next=<path>` (staff) or `/portal/login?next=<path>` (portal) |
| `RequireMfa` | Session exists but MFA not completed (and MFA enforced for that role) → `/mfa` |
| `RequirePermission(perm)` | Missing permission → render `PermissionState` in the page area (the shell stays visible). Sidebar items for inaccessible pages are hidden; direct URLs show this state. |
| `PortalOnly` / `StaffOnly` | A patient session cannot open `/app/*` and vice versa → redirect to the right home |
| Session timeout | After 15 minutes of inactivity (configurable in module 19; set to 2 minutes in "demo fast timeout" mode) a modal counts down 60s: "Stay signed in" / "Sign out" |

---

## 4. Complete route registry

`*` = has a primary list/table; `D` = opens as a drawer from its parent list rather than a separate route (URL uses `?id=`).

### 4.1 Authentication and global

| Route | Page | Doc |
|-------|------|-----|
| `/` | Redirect: staff session → `/app`; patient session → `/portal`; none → `/login` | — |
| `/login` | Staff sign-in | [06](06-auth-and-global-pages.md) |
| `/mfa` | MFA challenge | 06 |
| `/mfa/setup` | MFA enrollment (first login / reset) | 06 |
| `/forgot-password`, `/reset-password` | Password recovery | 06 |
| `/app` | Home (role-based dashboard) | 06 |
| `/app/search` | Global search results | 06 |
| `/app/notifications` | Notification center | 06 |
| `/app/tasks` | My tasks | 06 |
| `/app/profile` | My profile and security (password, MFA devices, sessions) | 06 |
| `/app/settings` | Organization settings (facilities, departments shortcuts, branding, demo controls) | 06 |
| `/app/dev/components` | Component gallery (super admin) | 03 |
| `/403`, `/404`, `/500`, `/maintenance` | System pages | 06 |

### 4.2 Module 01 — Hospital Management (`/app/hms`)

| Route | Page |
|-------|------|
| `/app/hms` | HMS Dashboard |
| `/app/hms/patients` * | Patient Registry |
| `/app/hms/patients/new` | Register Patient (wizard) |
| `/app/hms/patients/:patientId` | Patient Profile |
| `/app/hms/appointments` * | OPD Appointments |
| `/app/hms/admissions` * | Admissions (list + board) |
| `/app/hms/admissions/new` | New Admission (wizard) |
| `/app/hms/admissions/:admissionId` | Admission (Episode of Care) Detail |
| `/app/hms/beds` | Bed and Room Board |
| `/app/hms/beds/setup` * | Wards, Rooms and Beds Setup |
| `/app/hms/staff` * | Doctor and Staff Directory |
| `/app/hms/staff/:staffId` | Staff Profile |
| `/app/hms/roster` | Duty Roster |
| `/app/hms/departments` * | Departments |
| `/app/hms/discharges` * | Discharge Tracker |
| `/app/hms/discharges/:admissionId` | Discharge Workspace |
| `/app/hms/billing` * | Hospital Billing (Invoices) |
| `/app/hms/billing/:invoiceId` | Invoice Detail |
| `/app/hms/billing/packages` * | Billing Packages and Charge Master |
| `/app/hms/reports` | Hospital Reports |

### 4.3 Module 02 — EHR (`/app/ehr`)

| Route | Page |
|-------|------|
| `/app/ehr` | Clinician Home (today's patients + inbox summary) |
| `/app/ehr/inbox` * | Clinical Inbox (results to review, unsigned notes, refill requests, messages) |
| `/app/ehr/patients` * | Patient Chart Search / My Patients |
| `/app/ehr/patients/:patientId` | Patient Chart (tabbed): Summary |
| `/app/ehr/patients/:patientId/history` | Problems, History and Diagnoses |
| `/app/ehr/patients/:patientId/medications` | Medications and Allergies |
| `/app/ehr/patients/:patientId/notes` | Clinical Notes list |
| `/app/ehr/patients/:patientId/notes/:noteId` | Note Editor (SOAP / progress / procedure) |
| `/app/ehr/patients/:patientId/care-plans` | Care Plans |
| `/app/ehr/patients/:patientId/results` | Lab and Imaging Results (table + trends) |
| `/app/ehr/patients/:patientId/orders` | Orders |
| `/app/ehr/patients/:patientId/prescriptions` | Prescriptions (e-Rx) |
| `/app/ehr/patients/:patientId/vitals` | Vitals and Flowsheet |
| `/app/ehr/patients/:patientId/documents` | Documents and Encounters timeline |
| `/app/ehr/settings/templates` * | Note templates and order sets (admin) |

### 4.4 Module 03 — Practice Management (`/app/practice`)

| Route | Page |
|-------|------|
| `/app/practice` | Front Office Dashboard (patient flow board) |
| `/app/practice/schedule` | Appointment Scheduler |
| `/app/practice/patients` * | Patient List |
| `/app/practice/patients/:patientId` | Patient Account (demographics, insurance, visits, balance) |
| `/app/practice/insurance` * | Payers and Plans |
| `/app/practice/billing/charges` * | Visit Charges |
| `/app/practice/billing/claims` * | Practice Claims |
| `/app/practice/billing/balances` * | Patient Balances and Collections |
| `/app/practice/reports` | Practice Performance Reports |
| `/app/practice/settings` | Practice Setup (locations, providers, schedule templates, appointment types, fee schedule) |

### 4.5 Module 04 — Patient Portal (`/portal`, staff admin `/app/portal-admin`)

| Route | Page |
|-------|------|
| `/portal/login` | Patient sign-in |
| `/portal/activate` | Account activation with invite code (wizard: code → identity → credentials → MFA) |
| `/portal/forgot` | Patient password recovery |
| `/portal` | Patient Home |
| `/portal/records` | My Health Record (visits, medications, allergies, problems, immunizations, documents) |
| `/portal/records/visits/:visitId` | Visit Summary |
| `/portal/appointments` | My Appointments |
| `/portal/appointments/book` | Book Appointment (wizard) |
| `/portal/prescriptions` | Medications and Refills |
| `/portal/results` | Test Results |
| `/portal/results/:resultId` | Result Detail (with trend) |
| `/portal/messages` | Messages inbox |
| `/portal/messages/:threadId` | Message thread |
| `/portal/billing` | Billing and Statements |
| `/portal/billing/pay` | Pay Balance (checkout) |
| `/portal/billing/receipts/:receiptId` | Receipt |
| `/portal/virtual-visits` | My Virtual Visits (link into `/visit/:id`) |
| `/portal/profile` | Profile, Insurance, Family Access, Notifications, Security |
| `/app/portal-admin` | Portal Administration dashboard |
| `/app/portal-admin/accounts` * | Patient Accounts and Invitations |
| `/app/portal-admin/messages` * | Patient Message Pools (staff side) |
| `/app/portal-admin/refills` * | Refill Request Queue |
| `/app/portal-admin/settings` | Portal settings (result release rules, booking rules, payment options) |

### 4.6 Module 05 — Telehealth (`/app/telehealth`, `/visit`)

| Route | Page |
|-------|------|
| `/app/telehealth` | Telehealth Dashboard (provider / coordinator) |
| `/app/telehealth/schedule` | Virtual Appointment Scheduler |
| `/app/telehealth/waiting-room` * | Virtual Waiting Room |
| `/visit/:visitId/check` | Pre-visit Device Check (patient and provider) |
| `/visit/:visitId` | Virtual Visit Room |
| `/app/telehealth/visits` * | Visit History |
| `/app/telehealth/visits/:visitId` | Consultation Notes and Visit Summary |
| `/app/telehealth/rpm` * | Remote Patient Monitoring Dashboard |
| `/app/telehealth/rpm/:patientId` | RPM Patient Detail |
| `/app/telehealth/rpm/enroll` | RPM Enrollment (wizard) |
| `/app/telehealth/follow-ups` * | Follow-up Management |

### 4.7 Module 06 — Revenue Cycle (`/app/rcm`)

| Route | Page |
|-------|------|
| `/app/rcm` | RCM Dashboard |
| `/app/rcm/eligibility` * | Insurance Verification |
| `/app/rcm/charges` * | Charge Capture |
| `/app/rcm/claims` * | Claims Worklist (scrubber) |
| `/app/rcm/claims/:claimId` | Claim Editor / Detail |
| `/app/rcm/submissions` * | Claim Submission and Tracking |
| `/app/rcm/payments` * | Payment Posting (ERA/EOB + patient payments) |
| `/app/rcm/payments/:eraId` | ERA Posting Detail |
| `/app/rcm/statements` * | Patient Statements |
| `/app/rcm/denials` * | Denial Management (list + board) |
| `/app/rcm/denials/:denialId` | Denial / Appeal Workspace |
| `/app/rcm/reports` | Revenue and Financial Reports |

### 4.8 Module 07 — Healthcare CRM (`/app/crm`)

| Route | Page |
|-------|------|
| `/app/crm` | CRM Dashboard |
| `/app/crm/patients` * | Patient Relationships |
| `/app/crm/patients/:patientId` | Relationship Profile (360°) |
| `/app/crm/communications` * | Communications Hub (outbox, inbound, templates) |
| `/app/crm/referrals` * | Referrals (board + list) |
| `/app/crm/referrals/:referralId` | Referral Detail |
| `/app/crm/follow-ups` * | Follow-up Tasks |
| `/app/crm/campaigns` * | Campaigns |
| `/app/crm/campaigns/new` | Campaign Builder (wizard) |
| `/app/crm/campaigns/:campaignId` | Campaign Performance |
| `/app/crm/feedback` | Feedback and Satisfaction (NPS dashboard, responses, survey builder) |

### 4.9 Module 08 — Pharmacy (`/app/pharmacy`)

| Route | Page |
|-------|------|
| `/app/pharmacy` | Pharmacy Dashboard |
| `/app/pharmacy/queue` * | Prescription Queue (board + list) |
| `/app/pharmacy/rx/:rxId` | Prescription Processing (verify → check → fill → dispense) |
| `/app/pharmacy/drugs` * | Drug Catalog and Formulary |
| `/app/pharmacy/drugs/:drugId` | Drug Detail |
| `/app/pharmacy/inventory` * | Inventory |
| `/app/pharmacy/inventory/orders` * | Purchase Orders and Receiving |
| `/app/pharmacy/alerts` * | Interaction Alert Log |
| `/app/pharmacy/refills` * | Refill Management |
| `/app/pharmacy/billing` * | Pharmacy Billing and Point of Sale |

### 4.10 Module 09 — Laboratory (`/app/lab`)

| Route | Page |
|-------|------|
| `/app/lab` | Lab Dashboard |
| `/app/lab/tests` * | Test Catalog |
| `/app/lab/tests/:testId` | Test / Panel Editor |
| `/app/lab/orders` * | Test Orders |
| `/app/lab/collection` * | Specimen Collection (phlebotomy worklist) |
| `/app/lab/accessioning` | Accessioning Station |
| `/app/lab/specimens/:specimenId` | Specimen Tracking Detail |
| `/app/lab/worklists` | Bench and Analyzer Worklists |
| `/app/lab/results` * | Result Entry and Verification |
| `/app/lab/results/:orderId` | Result Review Detail |
| `/app/lab/critical` * | Critical Value Log |
| `/app/lab/reports` | Laboratory Reports (patient reports + TAT metrics) |

### 4.11 Module 10 — Clinical Decision Support (`/app/cds`)

| Route | Page |
|-------|------|
| `/app/cds` | CDS Dashboard |
| `/app/cds/alerts` * | Clinical Alerts and Notifications |
| `/app/cds/interactions` | Drug Interaction Checker |
| `/app/cds/guidelines` * | Clinical Guidelines and Order Sets |
| `/app/cds/guidelines/:guidelineId` | Guideline Detail |
| `/app/cds/diagnosis` | Diagnosis Support |
| `/app/cds/preventive` * | Preventive Care Recommendations |
| `/app/cds/risk` * | Patient Risk Alerts |
| `/app/cds/rules` * | Rule Library and Alert Settings (admin) |

Embedded CDS components (alert modal in order entry, guideline side panel in note editor, preventive banner in chart) are specified in module 10 and placed in EHR pages.

### 4.12 Module 11 — Population Health (`/app/population`)

| Route | Page |
|-------|------|
| `/app/population` | Population Overview |
| `/app/population/cohorts` * | Populations and Cohorts |
| `/app/population/cohorts/new` | Cohort Builder |
| `/app/population/cohorts/:cohortId` | Cohort Detail |
| `/app/population/risk` | Risk Stratification |
| `/app/population/programs` * | Chronic Disease Programs |
| `/app/population/programs/:programId` | Program Registry |
| `/app/population/preventive` * | Preventive Care Tracking |
| `/app/population/care-gaps` * | Care Gap Worklist |
| `/app/population/quality` | Quality Performance |
| `/app/population/quality/:measureId` | Measure Detail |

### 4.13 Module 12 — ACO and Value-Based Care (`/app/aco`)

| Route | Page |
|-------|------|
| `/app/aco` | ACO Performance Dashboard |
| `/app/aco/entities` * | ACO Entities, TINs and Participants |
| `/app/aco/entities/:entityId` | ACO Entity Detail |
| `/app/aco/attribution` * | Patient Attribution |
| `/app/aco/hcc` * | HCC and Risk Adjustment |
| `/app/aco/hcc/:patientId` | Patient HCC Review |
| `/app/aco/quality` * | Quality Measure Tracking |
| `/app/aco/opportunities` * | Care Gap and Opportunity Worklist (AWV, TCM, etc.) |
| `/app/aco/cost` | Cost and Utilization |
| `/app/aco/reports` * | ACO Performance Reports |

### 4.14 Module 13 — Care Management (`/app/care`)

| Route | Page |
|-------|------|
| `/app/care` | My Caseload |
| `/app/care/patients` * | Enrolled Patients |
| `/app/care/enroll` | Enroll Patient (wizard) |
| `/app/care/patients/:patientId` | Care Record: Care Plan (default tab) |
| `/app/care/patients/:patientId/team` | Care Team |
| `/app/care/patients/:patientId/activities` | CCM Activities and Time |
| `/app/care/patients/:patientId/progress` | Progress Tracking |
| `/app/care/teams` * | Care Teams administration |
| `/app/care/ccm` * | CCM Time and Billing Readiness |
| `/app/care/coordination` * | Care Coordination Tasks |
| `/app/care/transitions` * | Post-Discharge Follow-up (TCM) |

### 4.15 Module 14 — Analytics and Reporting (`/app/analytics`)

| Route | Page |
|-------|------|
| `/app/analytics` | Executive Overview |
| `/app/analytics/clinical` | Clinical Performance |
| `/app/analytics/financial` | Financial Performance |
| `/app/analytics/population` | Population Analytics |
| `/app/analytics/quality` | Quality Measure Reports |
| `/app/analytics/providers` | Provider Performance |
| `/app/analytics/operational` | Operational Reports |
| `/app/analytics/reports` * | Report Library, Builder, Schedules and Exports |
| `/app/analytics/actions` * | Action Items |
| `/app/analytics/data-status` | Data Refresh Status |

### 4.16 Module 15 — Insurance and Payer (`/app/payer`)

| Route | Page |
|-------|------|
| `/app/payer` | Payer Operations Dashboard |
| `/app/payer/members` * | Members |
| `/app/payer/members/:memberId` | Member Detail |
| `/app/payer/plans` * | Insurance Plans |
| `/app/payer/plans/:planId` | Plan Builder / Detail |
| `/app/payer/eligibility` | Eligibility Verification |
| `/app/payer/claims` * | Claims Processing Queue |
| `/app/payer/claims/:claimId` | Claim Adjudication |
| `/app/payer/prior-auth` * | Prior Authorization Queue |
| `/app/payer/prior-auth/:authId` | Prior Authorization Review |
| `/app/payer/appeals` * | Appeals and Grievances |
| `/app/payer/appeals/:caseId` | Appeal / Grievance Case |

### 4.17 Module 16 — Provider Credentialing (`/app/credentialing`)

| Route | Page |
|-------|------|
| `/app/credentialing` | Credentialing Dashboard |
| `/app/credentialing/providers` * | Provider Roster |
| `/app/credentialing/providers/new` | Provider Onboarding (wizard) |
| `/app/credentialing/providers/:providerId` | Provider Credential File |
| `/app/credentialing/licenses` * | Licenses and Certifications |
| `/app/credentialing/verifications` * | Primary-Source Verification Queue |
| `/app/credentialing/enrollments` * | Payer Enrollment Tracker |
| `/app/credentialing/alerts` * | Renewal Alerts |
| `/app/credentialing/reports` | Credentialing Reports |

### 4.18 Module 17 — Healthcare AI (`/app/ai`)

| Route | Page |
|-------|------|
| `/app/ai` | AI Hub |
| `/app/ai/scribe` * | AI Documentation sessions |
| `/app/ai/scribe/:sessionId` | Ambient Scribe Session (record → draft → review → sign) |
| `/app/ai/assistant` | AI Clinical Assistant (full page; also a side panel everywhere) |
| `/app/ai/coding` * | Coding Assistance Queue |
| `/app/ai/coding/:encounterId` | Coding Review |
| `/app/ai/risk` * | Patient Risk Prediction |
| `/app/ai/insights` * | AI Clinical Insights feed |
| `/app/ai/patient-support` | Automated Patient Support (conversations, escalations, knowledge base) |
| `/app/ai/analysis` | Healthcare Data Analysis (ask-a-question workspace) |
| `/app/ai/governance` | AI Governance (models, usage, human-review log) |

### 4.19 Module 18 — Interoperability and Integration (`/app/integration`)

| Route | Page |
|-------|------|
| `/app/integration` | Integration Health Dashboard |
| `/app/integration/connections` * | Connections (EHR, lab, pharmacy, payer, HIE) |
| `/app/integration/connections/:connectionId` | Connection Detail |
| `/app/integration/messages` * | Message Log (HL7 v2 / FHIR / X12) |
| `/app/integration/messages/:messageId` | Message Viewer |
| `/app/integration/standards` | HL7 and FHIR Workbench (mappings, FHIR resource explorer) |
| `/app/integration/exchange` * | Health Data Exchange (documents, partners, consents) |
| `/app/integration/apis` * | API Management (clients, keys, rate limits) |
| `/app/integration/apis/monitoring` | API Monitoring |
| `/app/integration/errors` * | Error and Retry Queue |

### 4.20 Module 19 — Security and Compliance (`/app/security`)

| Route | Page |
|-------|------|
| `/app/security` | Security and Compliance Dashboard |
| `/app/security/users` * | Users |
| `/app/security/users/:userId` | User Detail (roles, scopes, sessions, MFA) |
| `/app/security/roles` | Roles and Permission Matrix |
| `/app/security/authentication` | Authentication Policies (password, session, lockout, SSO placeholder) |
| `/app/security/mfa` | MFA Policy and Enrollment Status |
| `/app/security/privacy` | Patient Data Privacy (masking rules, sensitive records, consents) |
| `/app/security/audit` * | Audit Logs and Access Tracking |
| `/app/security/access-reviews` * | Access Reviews (weekly anomaly review) |
| `/app/security/break-glass` * | Break-Glass Events |
| `/app/security/hipaa` | HIPAA Compliance Center (safeguards checklist, risk assessment, policies, training, BAAs, incidents) |

---

## 5. Sidebar configuration shape

`src/config/navigation.ts`:

```ts
export const navigation: NavGroup[] = [
  {
    group: 'Clinical',
    modules: [
      {
        id: 'hms', label: 'Hospital Management', icon: 'Hospital', base: '/app/hms',
        pages: [
          { label: 'Dashboard', path: '/app/hms', perm: 'hms:view' },
          { label: 'Patients', path: '/app/hms/patients', perm: 'patients:read' },
          { label: 'Admissions', path: '/app/hms/admissions', perm: 'hms:admissions', badge: 'admissionsPending' },
          // …
        ],
      },
      // …
    ],
  },
];
```

`badge` keys resolve to live counts from mock stores, so counts change as users act (for example approving a prior auth decrements the queue badge).

---

## 6. Cross-module navigation map

```mermaid
flowchart LR
  subgraph Clinical
    HMS[HMS] --> EHR[EHR chart]
    PM[Practice] --> EHR
    EHR --> LIS[Lab]
    EHR --> RX[Pharmacy]
    EHR -.alerts.-> CDS[CDSS]
    TH[Telehealth] --> EHR
    LIS --> EHR
    PORTAL[Patient Portal] <--> EHR
  end
  subgraph Revenue
    HMS --> RCM
    PM --> RCM
    RX --> RCM
    RCM <--> PAYER[Payer]
    CRED[Credentialing] -.blocks scheduling.-> PM
    CRM --> PM
  end
  subgraph Care
    POP[Population] --> CM[Care Mgmt]
    ACO --> CM
    HMS -.discharge alert.-> CM
    POP --> CRM
  end
  subgraph Platform
    AI --> EHR
    AI --> RCM
    AI --> CM
    INT[Integration] -.messages.-> LIS
    ANA[Analytics] --> CM
    SEC[Security] -.audits.-> EHR
  end
```

Each arrow is a real link or action in the UI, specified in the module blueprints and walked through in [../flows/end-to-end-user-flows.md](../flows/end-to-end-user-flows.md).
