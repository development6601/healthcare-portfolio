# Module 13 — Care Management System

> Source: reference document section 13. Care Management supports individualized care plans, multidisciplinary teams, chronic care programs, care coordination, post-discharge follow-up, and progress tracking for enrolled patients.

Foundation documents apply to every page here: [design system](../foundation/02-design-system.md), [components](../foundation/03-component-library.md), [shell and routes](../foundation/04-app-shell-navigation-and-routing.md), [mock data](../foundation/05-mock-data-and-frontend-state.md), [motion](../foundation/07-motion-and-animation.md), [responsive](../foundation/08-responsive-design.md).

---

## 1. Module summary

| Item | Value |
|------|-------|
| Route base | `/app/care` |
| Sidebar group / icon | Care / `ClipboardHeart` (fallback `ClipboardList`) |
| Primary roles | Care manager (Grace Hall, RN: all pages), Physician (PCP: read care plans, review and sign CCM, view TCM), Nurse (read and log activities), Biller (read CCM billing readiness), ACO analyst (read caseload and outcomes), Hospital admin (Care Teams, reports), Super admin |
| Default facility | City General Hospital (`FAC-CGH`) for discharge alerts; care records are shared across facilities and show the PCP's practice (Sunrise Family Clinic) |
| Sidebar pages | My Caseload · Enrolled Patients · Transitions (TCM) · CCM Time and Billing · Coordination · Care Teams |
| Badges | Transitions (48-hour contacts due or overdue), Coordination (overdue tasks), My Caseload (outreach due today) |
| Care coordinator note | The "care coordinator" in the source (Owen Price) is a seeded user holding the `care_manager` permission set. The demo has no separate login for him; Grace Hall can act on his tasks |
| Module-specific status additions | Added to `src/config/statuses.ts`: Enrolled (Info, already shared), Stepped Down (Neutral), Graduated (Success), Disenrolled (Neutral), Contact Due (Warning), Waiting External (Warning), Reconciled (Success), Not Ready (Warning). Overdue and Missed use the critical filled tone |

---

## 2. Page map

| # | Page | Route | Features covered | Roles |
|---|------|-------|------------------|-------|
| 3.1 | My Caseload | `/app/care` | All (overview): today's outreach, TCM calls due, overdue tasks, CCM minutes | Care manager, nurse, admin |
| 3.2 | Enrolled Patients | `/app/care/patients` | Patient Care Plans, Care Team Management, Chronic Care Management, Post-Discharge Follow-up, Patient Progress Tracking | Care manager, nurse, physician (read), ACO analyst (read) |
| 3.3 | Enroll Patient (wizard) | `/app/care/enroll` | Care Team Management, Chronic Care Management, Post-Discharge Follow-up | Care manager |
| 3.4 | Care Record: Care Plan | `/app/care/patients/:patientId` | Patient Care Plans, Patient Progress Tracking (step-down and graduation) | Care manager, nurse, physician |
| 3.5 | Care Team | `/app/care/patients/:patientId/team` | Care Team Management | Care manager, nurse, physician |
| 3.6 | CCM Activities and Time | `/app/care/patients/:patientId/activities` | Chronic Care Management | Care manager, nurse |
| 3.7 | Progress Tracking | `/app/care/patients/:patientId/progress` | Patient Progress Tracking | Care manager, nurse, physician |
| 3.8 | Care Teams | `/app/care/teams` | Care Team Management | Care manager, hospital admin |
| 3.9 | CCM Time and Billing Readiness | `/app/care/ccm` | Chronic Care Management | Care manager, physician, biller |
| 3.10 | Care Coordination Tasks | `/app/care/coordination` | Care Coordination | Care manager, nurse |
| 3.11 | Post-Discharge Follow-up (TCM) | `/app/care/transitions` | Post-Discharge Follow-up | Care manager, nurse, physician (read) |

---

## 3. Page specifications

### 3.1 My Caseload — `/app/care`

**Purpose:** the care manager's daily starting point: who to call today, which transitional care calls are about to breach the 48-hour window, what is overdue, and how many CCM minutes are logged this month.

**Entry points:** sidebar "Care Management → My Caseload", Home quick-launch tile (care manager Home KPIs link here), breadcrumb.

**Layout:**

```
PageHeader: My Caseload      Grace Hall, RN · 42 patients · Dec 7, 2026              [Assigned worklists (2)] [Enroll patient ▸primary]
┌ KPI row ──────────────────────────────────────────────────────────────────────────────────────────────┐
│ Caseload 42 │ Outreach due today 9 │ TCM calls < 48h 4 │ Overdue tasks 3 │ CCM minutes this month 1,284 │
├────────────────────────────────────────────────┬───────────────────────────────────────────────────────┤
│ Today's outreach (checklist, 9 rows)           │ TCM calls due within 48 hours (cards with countdown)   │
│ ☐ 9:00  Brown, Alice   weekly check-in   [Call]│ ┌ O'Brien, Kevin  CHF · City General ───────────────┐ │
│ ☐ 9:30  Dunn, David    RPM BP breach     [Call]│ │ ⏱ 47h 58m left   Not attempted      [Start call ▸] │ │
│ ☑ 10:00 …                                      │ └────────────────────────────────────────────────────┘ │
├────────────────────────────────────────────────┼───────────────────────────────────────────────────────┤
│ Overdue tasks (table, 3 rows, critical badge)  │ CCM minutes by patient band (BarChart: 0–19, 20–39,    │
│                                                │ 40–59, 60+ min) with 20 / 40 / 60 reference lines      │
├────────────────────────────────────────────────┼───────────────────────────────────────────────────────┤
│ Insights (InsightCards): AI risk, RPM, gaps    │ Caseload by risk tier (DonutChart) + program mix       │
└────────────────────────────────────────────────┴───────────────────────────────────────────────────────┘
```

**Components and behavior:**

- `KpiCard` × 5. Click-through: Caseload → Enrolled Patients (My caseload); Outreach due today → the Today's outreach card; TCM calls < 48h → Post-Discharge Follow-up filtered "Contact due"; Overdue tasks → Care Coordination filtered Overdue; CCM minutes → CCM Time and Billing Readiness.
- **Today's outreach:** a checklist sorted by scheduled time. Each row shows patient (`PatientCell`), reason (weekly check-in, RPM breach, TCM call, SDOH follow-up, care gap call), program tag, and a **Call** button that opens the guided call modal (section 3.11) and starts the CCM timer. A checkbox marks the outreach done after a short outcome modal (Reached, Left voicemail, No answer, Rescheduled, Declined). Items completed show a strikethrough and a green check.
- **TCM calls due within 48 hours:** one card per patient in the TCM queue with a live countdown (`ProgressRing` and text), the discharge facility and diagnosis, and a **Start call** button. The countdown uses the warning tone under 12 hours and the critical badge "OVERDUE" after 48 hours.
- **Overdue tasks:** compact `DataTable` (task, patient, due date, days overdue as critical badge, "Open").
- **CCM minutes by band:** `BarChart` of patients per band with dashed reference lines at 20, 40, and 60 minutes; clicking a bar opens CCM Time and Billing Readiness filtered to that band.
- **Insights:** `InsightCard`s with Accept / Dismiss / Snooze. Seeded: (1) AI risk prediction "Robert Hayes: 30-day readmission risk 0.38 (COPD + CHF)" with the action **Enroll in CCM** (opens the wizard prefilled); (2) a Telehealth RPM breach "David Dunn: 3-day average BP 168/98" with **Create outreach task**; (3) a Population Health item "25 care gaps assigned to you" with **Open worklist**.
- **Assigned worklists (header secondary button):** a `Drawer` listing care-gap worklists assigned from Population Health and ACO (list name, patients, due date). Actions: **Open worklist** (applies the filter to Enrolled Patients or a read-only list), **Push to CRM campaign** (opens the Campaign Builder with the audience imported), **Unassign**.
- Page auto-refreshes every 60s; the TCM countdowns tick every minute.

**States:** an empty Today's outreach shows "Nothing scheduled. Check Enrolled Patients for overdue contacts." Skeletons while loading; each card has an inline retry.

---

### 3.2 Enrolled Patients — `/app/care/patients`

**Purpose:** the registry of patients enrolled in TCM, CCM, or complex care, with progress at a glance.

**Layout:** PageHeader ("Enrolled Patients", primary "Enroll patient"), saved-view tabs, `FilterBar`, `DataTable`.

**Saved views:** My caseload · All enrolled · TCM active · CCM · Complex care · High risk (Tier 1–2) · Outreach overdue · Step-down candidates (all goals Met for at least 30 days) · Stepped down / Graduated.

**Columns:**

| Column | Content |
|--------|---------|
| Patient | `PatientCell` (O'Brien, Kevin · `HID-2026-005871` · 74 y · M) |
| Program | `TagList`: TCM, CCM, Complex care |
| Risk | `RiskBadge` (Tier 1 to 4 with score) |
| Conditions | Top two (CHF, HTN) with "+1" |
| Care manager | Avatar and name |
| Enrolled | Date |
| Last contact | `DateCell` with channel icon |
| Next outreach | Date, critical badge when overdue |
| Goals | `ProgressCell` ("2 of 5 met") |
| CCM minutes (month) | `ProgressCell` with tick marks at 20 / 40 / 60 |
| Status | `StatusBadge`: Enrolled, On Hold (Warning), Stepped Down (Neutral), Graduated (Success), Disenrolled (Neutral) |
| Actions | `ActionMenu`: Open care record · Log contact · Start timer · Add task · Step down / Graduate · Put on hold |

**Filters:** Program, Risk tier, Care manager, Condition, Status, PCP, Payer, Enrolled date, Last contact, Barrier type (Transportation, Food, Housing, Cost, Health literacy).

**Search:** name, MRN/HID, condition.

**Row click:** `Drawer` (720px) with tabs Summary (program, goals snapshot, next actions), Care team, and Recent activity; footer "Open care record" (full page, section 3.4). **Bulk actions:** Assign care manager, Log group outreach, Export.

**Empty state:** "No enrolled patients match" with Clear filters.

---

### 3.3 Enroll Patient (wizard) — `/app/care/enroll`

**Purpose:** enroll a patient in a care program with the right consent, care manager, and baseline assessment.

**Entry points:** "Enroll patient" buttons, + New menu, TCM queue "Review enrollment", Insight "Enroll in CCM", Population Health care-gap lists (assign), PatientQuickView ("Open care plan" when not enrolled shows "Enroll").

**Layout:** full page `FormStepper` (6 steps), right **Summary rail** (300px: patient, program, consent state, care manager), `StickyFormFooter` (Back · Save draft · Next / **Enroll patient** on the last step). Progress is kept (Resume draft).

**Steps:**

| Step | Fields (required *) | Validation and behavior |
|------|---------------------|--------------------------|
| 1. Patient and source | `PatientSearch`*, Referral source* (`RadioCards`: Hospital discharge alert, Care gap / risk list, AI risk prediction, Physician referral, Self or caregiver request), Source reference (for example `ADM-20944` discharge, link opens the HMS admission) | Summary card shows demographics, active problems, recent admissions and ED visits, payer, and risk tier. Warning `InlineAlert` if the patient is already enrolled in the selected program |
| 2. Program | `RadioCards`*: **Transitional Care Management (TCM)** (30-day period, contact within 48 hours, PCP visit within 7 days for high complexity), **Chronic Care Management (CCM)** (two or more chronic conditions, ongoing monthly), **Complex care** (high risk, multidisciplinary, 60+ minutes per month). Fields: qualifying conditions* (`MultiSelect` ICD-10), start date*, expected duration | CCM requires at least two qualifying chronic conditions (inline check shows ✓ CHF, ✓ Hypertension). Multiple programs can be selected (for example TCM now, CCM after) |
| 3. Consent | Consent type* (CCM and complex care: Verbal / Written; TCM: not required, "Notice acknowledged" optional), Date*, Obtained by*, `SignaturePad` (written), required acknowledgments: services explained, cost-sharing may apply, only one practitioner can bill per month, patient may stop at any time* | CCM or complex care cannot proceed without the consent block; for TCM the step shows "No billing consent required; document verbal agreement if given" |
| 4. Care manager and team | Care manager* (`Select` with name, current caseload "38 / 60", language, specialty), Backup care manager, PCP* (`ProviderPicker`), Specialists (multi, for example Cardiology Dr. Michael Grant), Social worker, Pharmacist, Caregiver (name, relationship, phone, authorized toggle) | Warning when the selected care manager is above 90% of the panel cap |
| 5. Initial assessment | Health status (self-rated 1 to 5), PHQ-2 depression screen, functional status (ADLs), fall risk, **SDOH screen** (transportation, food, housing, utilities, social isolation: Yes / No / Unsure per domain), preferred contact times and channel, health literacy / teach-back confidence, home equipment (scale, BP cuff) | Any "Yes" in SDOH creates a draft barrier on the care plan (for example Transportation) |
| 6. Review and enroll | Read-only summary with Edit links; "Apply care plan template" `Select` (CHF transition, COPD, Diabetes, Hypertension, Complex care, None); first outreach date* | Primary: **Enroll patient** |

**On success:** toast "Kevin O'Brien enrolled in TCM · Care manager Grace Hall · Open care record"; a Care Record is created with the selected template, the 48-hour clock (TCM) starts from the discharge time, an audit event is written, the patient appears in Enrolled Patients and My Caseload, and the PCP receives a notification.

---

### 3.4 Care Record: Care Plan — `/app/care/patients/:patientId`

**Purpose:** the patient's individualized care plan: problems, goals with targets and due dates, interventions, and barriers including SDOH (source feature: Patient Care Plans).

**Entry points:** Enrolled Patients, Caseload, TCM queue, `PatientQuickView` "Open care plan", EHR Care Plans tab link, notifications.

**Layout:**

```
PatientBanner (Kevin O'Brien · 74 y · M · HID-2026-005871 · PCP Dr. Anil Rao · [Allergies: NKDA] [Tier 1 · 0.41] [TCM Day 0 of 30])
PageHeader: Care Record      [Step down / Graduate ▾]  [Timer ▸ 00:00 Start]  [Log contact ▸primary]  ⋯
Tabs (route tabs): Care Plan · Care Team · CCM Activities · Progress
┌ Main (8 cols) ─────────────────────────────────────────────────────────┬ Right rail (4 cols) ────────────────────┐
│ Problems  (3)                                              [+ Problem] │ Program status                          │
│ I50.23 Acute on chronic systolic HF   Active   onset Dec 3, 2026       │  TCM · Day 0 of 30 · ends Jan 6, 2027   │
│ I10    Essential hypertension          Active                           │  48h contact: ⏱ 47h 58m left            │
│ N18.31 CKD stage 3a                    Active                           │  PCP visit by: Dec 14 (7 days)          │
│ Goals (5)                                                  [+ Goal]    │ CCM this month: 0 / 20 min              │
│ ▸ Attend PCP visit within 7 days   target Dec 14   ▓░░░░  Not Started  │ Next actions (checklist)                │
│ ▸ Weigh daily; call if +3 lb/day   target ≥ 6 of 7  ▓▓░░░ In Progress  │ Recent activity (ActivityFeed)          │
│ Interventions (6)                                          [+ Add]     │                                         │
│ Barriers (2)                                               [+ Barrier] │                                         │
└────────────────────────────────────────────────────────────────────────┴─────────────────────────────────────────┘
```

**Header actions:** the primary is **Log contact** (modal: channel, outcome, minutes, note; also adds a CCM activity when the patient is in CCM). **Timer** is a small secondary widget (Start / Pause / Stop with a running clock; a running timer persists in the top bar as a chip "Timer · O'Brien · 04:12" until stopped). **Step down / Graduate** is a `SplitButton`-style secondary menu (see below). `ActionMenu`: Apply template, Print / Share care plan, Put on hold, Disenroll, Open in EHR, Open in HMS.

**Components and behavior:**

- **Problems card:** list with ICD-10 code, description, status (Active / Resolved), onset date, and source (EHR problem list, discharge diagnosis, assessment). **+ Problem** uses an ICD-10 `Combobox`. Linked goals show as chips.
- **Goals card:** `DataTable` of goals: goal statement, linked problem, measure (for example "Weight: no gain over 3 lb in 24 h"), baseline, **target**, **due date**, current value, `ProgressBar`, status (Not Started, In Progress, Met (Success), At Risk (Warning), Not Met (Neutral)), and patient-agreed icon. Row actions: Edit, Update progress, Mark met, Delete (confirm). Seeded goals for Kevin: (1) Attend PCP visit within 7 days, due Dec 14; (2) Monitor weight daily (at least 6 of 7 days), due weekly; (3) Keep weight within 3 lb of dry weight 182 lb; (4) Sodium under 2 g per day; (5) No hospital readmission for 30 days, due Jan 6, 2027.
- **Interventions card:** grouped by goal: intervention, owner role, frequency, next due, status (Planned, In Progress, Done). Seeded: weekly CCM call (care manager), heart-failure zones teach-back, arrange ride assistance, provide a home scale (DME), medication synchronization with the pharmacy.
- **Barriers card:** `EntityCard` per barrier: category (Transportation, Food, Housing, Cost, Health literacy, Caregiver availability, Mobility, Other), severity, SDOH Z-code where applicable (for example **Z59.82 Transportation insecurity**), status (Identified, Being Addressed, Resolved), and the linked intervention or coordination task. A **Log barrier** modal creates the entry and offers "Create coordination task" (opens the task modal in 3.10, such as Ride assistance).
- **Right rail:** program status with the day counter and clocks, **Next actions** checklist (auto-generated: "Complete 48h call", "Reconcile medications", "Book PCP visit by Dec 14", "Log transportation barrier"), a mini care team list (links to the Care Team tab), and `ActivityFeed`.
- **Plan metadata strip:** "Plan v3 · Reviewed Dec 7, 2026 by Grace Hall" with **Review plan** (records a review and timestamp) and **Share with patient** (opens `DocumentPreview` of the plan, with toggles "Send to Patient Portal" and "Mark copy provided"; CCM billing requires a copy provided).

**Add/Edit goal (modal `lg`):**

| Field | Notes |
|-------|-------|
| Goal statement* | Plain-language, patient-centered (for example "Attend my follow-up visit with Dr. Rao") |
| Linked problem* | `Select` from the problems list |
| Measure type* | Numeric, Yes / No, Frequency (n of m) |
| Baseline, Target*, Unit | Shown for numeric and frequency |
| Due date* | Cannot be in the past for a new goal |
| Priority | High / Medium / Low |
| Patient agrees | Toggle |
| Interventions | Quick-add rows (intervention, owner, frequency) |

**Add intervention** (modal `md`): description*, linked goal, owner role*, frequency, start date. **Apply template** adds a starter set of problems, goals, interventions, and barriers after a `ConfirmDialog` ("Add 5 goals and 6 interventions from CHF transition template?").

**Step down / Graduate (modal `lg`):** a **criteria checklist** evaluated from the record (each criterion shows ✓ or ○ with its data): all goals Met or accepted, no ED visit or readmission in the program window, weight stable within 3 lb for 14 days, medication adherence at least 90%, patient demonstrates teach-back, PCP agrees (checkbox with the PCP's name). Fields: Action* (`RadioCards`: **Step down** (to a lower intensity: for TCM → CCM monthly, for CCM weekly → monthly), **Graduate** (end of program, back to routine primary care), **Disenroll** (reason: declined, moved, deceased, lost to follow-up, other)), New outreach cadence (for step down), Summary note*, "Notify patient (portal / SMS)" toggle. Primary: **Confirm step-down** (label follows the action). Result: status changes to Stepped Down or Graduated, open TCM tasks are closed or converted, the outreach cadence resets (for example weekly to monthly), a closing summary is added to the Timeline and sent to the PCP, the patient appears in the "Stepped down / Graduated" view, and an audit event is written. If criteria are unmet, the primary button is still available but requires an override reason.

**States:** a patient on hold shows a warning banner with the resume date; a graduated patient opens read-only with a "Re-enroll" button.

---

### 3.5 Care Team — `/app/care/patients/:patientId/team`

**Purpose:** assign and coordinate the care manager, nurses, PCP, and specialists for this patient (source feature: Care Team Management).

**Layout:** the same `PatientBanner`, header and route tabs as 3.4. Page actions: **Add team member** (primary), "Schedule team huddle" (secondary), "Message team".

**Components and behavior:**

- **Team cards (`EntityCard` grid):** one per member: avatar, name and credentials, **role** (Care manager, Nurse, PCP, Specialist, Social worker, Pharmacist, Care coordinator, Behavioral health, Caregiver), organization and specialty, responsibilities (chips), contact (phone, secure message, email), a **Primary contact** star for the lead, last contact date, and `ActionMenu` (Edit, Message, Call, Make primary, Reassign, Remove). Seeded for Kevin: Grace Hall, RN (care manager, primary); Nina Patel, RN (nurse); Dr. Anil Rao (PCP); Dr. Michael Grant (Cardiology); Elena Ruiz, LCSW (social worker); Owen Price (care coordinator); Megan O'Brien (daughter and authorized caregiver).
- **Add team member (modal `md`):** Role*, Person* (`Combobox` over the staff and provider directory, or "Add external provider" with name, phone, fax, organization), Responsibilities (`MultiSelect`), Start date, Primary contact toggle, "Notify the member" toggle. Credentialing status shows on providers; a non-Active provider is shown with `Lock` and cannot be added as a scheduling provider, but can be added as an informational member.
- **Reassign care manager (modal):** new care manager `Select` with caseload bars, reason*, handoff note*; the previous manager keeps read access as Backup if checked.
- **Message team (modal `lg`):** group secure message to selected members with a subject, body, and attachments; delivery uses the Clinical Inbox for staff members and is logged in the care record Timeline.
- **Schedule team huddle (modal):** date, time, attendees, agenda (prefilled with open goals and barriers); creates calendar items for attendees and a "Huddle notes" template after the date.
- **Communication log** (collapsible card): all team messages and contacts for this patient.

**States:** a patient with only a care manager shows an `EmptyState` suggestion card "Add the PCP and specialists to complete the team".

---

### 3.6 CCM Activities and Time — `/app/care/patients/:patientId/activities`

**Purpose:** document CCM activities, track time, and monitor monthly minutes toward billing thresholds (source feature: Chronic Care Management).

**Layout:**

```
PatientBanner + route tabs
PageHeader: CCM Activities and Time     Dec 2026 ▾          [Add manual entry]  [Start timer ▸primary]
┌ Timer widget ──────────────────────────────────┬ Monthly minutes ───────────────────────────────────────────────┐
│ ⏱ 00:00        Activity: [Phone outreach ▾]    │  0 ──────── 20 ──────── 40 ──────── 60+ min                    │
│ [Start] [Pause] [Stop & save]   Demo speed ×60 │  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░░░  34 min                  │
│ Note: ______________________________________   │  ✓ 99490 (20)  ✓ 99439 (+20 at 40)  ○ 99487 complex (60)        │
├────────────────────────────────────────────────┴────────────────────────────────────────────────────────────────┤
│ Billing readiness (checklist)                                                              Not Ready · 2 open    │
├─────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ Activity log (DataTable)                                                                                          │
└─────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Components and behavior:**

- **Timer widget:** a large clock, activity type `Select`, optional note, and buttons Start, Pause, and **Stop and save** (which opens a short confirm with the minutes rounded to the nearest minute, an editable note, and the billable toggle). The widget is bound to the current patient; starting a timer for another patient prompts "Stop the running timer for O'Brien, Kevin?". A **Demo speed ×60** toggle (visible in demo mode only) makes one real second count as one minute so a reviewer can log a 12-minute check-in in 12 seconds. The running timer also appears as a chip in the top bar on every page. An idle prompt appears after 30 minutes of a running timer ("Still working on this patient?").
- **Monthly minutes bar:** `ProgressBar` with tick marks at **20, 40, and 60 minutes** and labeled thresholds that map to illustrative billing codes (CPT 99490 at 20 minutes, 99439 for each additional 20 minutes, and 99487 for complex CCM at 60 minutes); reached thresholds turn green with a check. Month selector shows previous months read-only.
- **Billing readiness card:** checklist with an icon and detail for each item: (1) Two or more chronic conditions expected to last 12 months or more ✓ (CHF, HTN); (2) Patient consent on file ✓ (verbal, Dec 7 by Grace Hall) or ○ with "Record consent"; (3) Comprehensive care plan current ✓ with a copy provided to the patient ○; (4) 24/7 access instructions provided ✓; (5) Minimum 20 minutes this month ✓ / ○ (shows "6 min to go"); (6) **Billing practitioner review** ○ (Dr. Rao; the button **Request review** sends the PCP a task and after review shows the signed date). Overall status uses `StatusBadge`: **Ready to Bill** (Success) when all items are met, otherwise **Not Ready** (Warning) with the count of open items. **Send to billing** (visible when ready) creates charge lines in RCM Charge Capture (`/app/rcm/charges`) and sets "Sent to billing" with the date.
- **Activity log columns:**

| Column | Content |
|--------|---------|
| Date and time | `DateCell` |
| Staff | Name and role |
| Activity type | Phone outreach, Care plan review and update, Medication management, Care coordination with other providers, Patient education and self-management, SDOH or community resource referral, Remote monitoring data review, Care transition |
| Minutes | Number (right-aligned) |
| Method | Phone, Portal message, In person, Chart work |
| Note | Truncated with expand |
| Billable | Check or dash (non-billable examples: time under 1 minute, clinical staff time not under general supervision) |
| Source | Timer, Manual, Call guide |
| Actions | `ActionMenu`: Edit (reason required), Delete (reason required, confirm) |

- **Add manual entry (modal `md`):** Date*, Start time or duration*, Activity type*, Method*, Minutes* (1 to 120), Note*, Billable toggle. Entries for closed months are blocked with an `InlineAlert`.

**Result of saving time:** the log row is added, the monthly bar advances and thresholds flip, readiness updates, and a toast reads "12 min logged · 34 of 40 min this month".

**States:** a month with no time shows a zero bar and `EmptyState` "No CCM time logged this month. Start a timer or add an entry". Closed months show a lock badge and disable edits.

---

### 3.7 Progress Tracking — `/app/care/patients/:patientId/progress`

**Purpose:** track goal attainment, adherence, and outcome measures over time (source feature: Patient Progress Tracking).

**Layout:** `PatientBanner` and route tabs. PageHeader with a period `SegmentedControl` (30 / 60 / 90 days / Program to date), "Add progress note" (primary), Export (secondary). Sections as cards:

```
┌ Goal attainment ──────────────────────────────────────┬ Adherence ────────────────────────────────────────────┐
│ BarChart: each goal % to target; badges Met / At risk │ Gauge: Medication adherence 92% (target 90%)          │
│ Timeline of goal status changes                       │ Appointments kept 2 of 2 · Daily weights logged 6/7   │
│                                                       │ Heatmap: days weight logged × week                     │
├───────────────────────────────────────────────────────┴───────────────────────────────────────────────────────┤
│ Daily weight (LineChart): dry weight 182 lb dashed; +3 lb alert band; readings with annotations (visit, call)   │
├───────────────────────────────────────────────────────┬───────────────────────────────────────────────────────┤
│ Outcome measures (table: baseline, current, target)   │ Progress notes (Timeline, newest first)               │
└───────────────────────────────────────────────────────┴───────────────────────────────────────────────────────┘
```

**Components and behavior:**

- **Goal attainment:** `BarChart` with one bar per goal showing percent toward target and a status badge; clicking a goal opens the goal in the Care Plan. A status-change `Timeline` records when goals became Met or At Risk.
- **Adherence:** `Gauge` for medication adherence (proportion of days covered from pharmacy refill data in the mock), appointment adherence, and weight-logging adherence with a `Heatmap`. Values below target show the warning tone with an explanation tooltip.
- **Daily weight chart:** `LineChart` with a dashed dry-weight line (182 lb), a warning band for +3 lb in 24 hours or +5 lb in 7 days, and event markers (discharge, 48-hour call, PCP visit). Readings arrive from the home scale in the mock (Telehealth RPM simulator every 20s for enrolled patients with a device) and from manual entries ("Add reading" modal: date, weight, source: Patient report / Scale / Visit). A breach raises an `InsightCard` "Weight up 4 lb in 24 h: consider a same-day call" with **Create outreach task** and **Call now**. "View as table" toggle.
- **Outcome measures table:** measure, baseline, current, target, trend arrow, last updated: Weight, Systolic / diastolic BP, NYHA class, PHQ-2, ED visits and readmissions (30-day), Self-rated health, Medication adherence. Add custom measure (modal).
- **Progress notes:** `Timeline` of care manager and nurse notes (type: Contact, Plan update, Visit summary, Barrier update), with "Add progress note" modal (type*, note*, "Update goal status" toggle that shows linked goals with status selectors). Notes written here also appear in the care plan Timeline.
- **Automatic updates:** when the PCP visit completes on the Practice schedule, a "Visit summary received" note is added and the goal "Attend PCP visit within 7 days" becomes **Met**; when 30 days pass without readmission, the readmission goal becomes **Met**.

**States:** no weight data shows "Connect a home scale or add a reading"; zero notes show an `EmptyState` with "Add progress note".

---

### 3.8 Care Teams — `/app/care/teams`

**Purpose:** administer care teams, roles, and caseload balance for the program (source feature: Care Team Management, administration side).

**Layout:** PageHeader ("Care Teams", primary "Create team"), `Tabs`: **Teams · Roles · Caseload balance**.

- **Teams tab (`DataTable`):** team name (for example "Sunrise CHF Transition Team", "Complex Care Team A", "City General Transitions"), program focus, members (avatar stack), lead care manager, patients, average risk, open tasks, status. Row click opens a `Drawer` (720px) with members and roles, assigned panel, coverage and backup rules, and the team's goals metrics. **Create team (modal `lg`):** name*, program focus*, lead*, members (`MultiSelect` with role per member), panel cap per care manager* (default 60), auto-assignment rules (by risk tier, geography, language, condition), backup coverage.
- **Roles tab:** catalog of care team roles (Care manager, Registered nurse, Care coordinator, PCP, Specialist, Social worker, Pharmacist, Community health worker, Behavioral health clinician, Caregiver) with default responsibilities, required credentials, and whether the role can log CCM time (`Toggle`). Editable by admin.
- **Caseload balance tab:** `BarChart` of patients per care manager against the cap line (Grace Hall 42 / 60, others), a table of care managers with high-risk count and overdue tasks, and **Rebalance** (modal: select patients, choose a target manager, reason; a preview shows the new loads).

**States:** deleting a team with patients is blocked with an explanation; a care manager above the cap shows the warning tone.

---

### 3.9 CCM Time and Billing Readiness — `/app/care/ccm`

**Purpose:** monitor CCM minutes and billing readiness across the panel for a month, and send ready patients to billing.

**Layout:** PageHeader ("CCM Time and Billing Readiness", month selector, primary "Send ready to billing", secondary "Close month"), `Tabs`: **CCM** and **TCM**, KPI strip, saved views, `DataTable`.

**CCM tab KPI strip:** Enrolled in CCM 128 · Ready to Bill 71 · Below 20 minutes 34 · Missing consent 5 · Awaiting practitioner review 18. A `BarChart` shows patients per band (0–19, 20–39, 40–59, 60+) and a summary line "Codes ready: 99490 × 52, 99439 × 12, 99487 × 7".

**Saved views:** All · Ready to Bill · Close to threshold (within 5 minutes of 20 / 40 / 60) · Missing consent · Awaiting review · Care plan not shared · Sent to billing.

**Columns:**

| Column | Content |
|--------|---------|
| Patient | `PatientCell` |
| Care manager | Avatar and name |
| Minutes (month) | `ProgressCell` with ticks at 20 / 40 / 60 and the number |
| Threshold | Tag: Below 20, 20+, 40+, 60+ |
| Eligible codes | `TagList` (99490, 99439, 99487) |
| Consent | Check (date) or critical "Missing" badge |
| Care plan | Updated date, copy provided icon |
| Practitioner review | Signed date or "Pending" |
| Readiness | `StatusBadge` Ready to Bill (Success) or Not Ready (Warning) with the first open item |
| Billing | "Not sent", "Sent Dec 31" |
| Actions | `ActionMenu`: Open activities · Request review · Record consent · Send to billing |

**Actions and results:**

- **Send ready to billing** (and bulk "Send selected") opens a `ConfirmDialog` summarizing patients and codes; confirming creates charge lines in RCM Charge Capture, marks the rows "Sent", and shows the toast "52 CCM charges sent to RCM · View charges".
- **Request review** (bulk) creates review tasks for the billing practitioners (physician role), who open a review drawer showing the minutes, activity log, and care plan and click **Sign review**.
- **Close month** (confirm): locks time entries for the month and produces a CSV summary.
- **TCM tab:** a table of TCM episodes with the requirements per episode: interactive contact within 2 business days ✓ / ○, medication reconciliation on or before the face-to-face visit ✓ / ○, face-to-face visit within 7 days (high complexity, 99496) or 14 days (moderate complexity, 99495) ✓ / ○, medical decision-making complexity, 30-day period end, and Ready to Bill. **Send to billing** creates the TCM charge in RCM at the end of the 30-day period (or the visit date, per the mock setting).

---

### 3.10 Care Coordination Tasks — `/app/care/coordination`

**Purpose:** coordinate referrals, social services, ride assistance, and other cross-setting tasks until the loop is closed (source feature: Care Coordination).

**Layout:** PageHeader ("Care Coordination", primary "New coordination task"), `SegmentedControl` **Board / List**, saved views, `FilterBar`.

**Board (`KanbanBoard`):** columns **To do → In progress → Waiting on external → Done**. Cards show a type icon, patient, task title, due date, assignee, linked barrier or goal chip, and external party. Dragging to Done requires the "Close the loop" outcome modal.

**Task types:**

| Type | Examples and specific fields |
|------|------------------------------|
| Referral | Specialist referral (Cardiology, Orthopedics), home health, outpatient therapy. Shows the referral status chain (Requested → Scheduled → Visit completed → Report received); creates a shared referral record visible in CRM Referrals (`/app/crm/referrals`) |
| Social services | Food assistance, housing support, utility assistance, Medicaid enrollment; community organization `Combobox`, application status |
| Ride assistance | Pickup address, destination (linked appointment), pickup and return times, mobility needs (wheelchair, walker), vendor (Metro Ride Assist); a confirmation state "Ride confirmed" with pickup time |
| Cross-setting | Obtain hospital records, notify ED of care plan, DME (home scale, BP cuff), pharmacy medication synchronization, skilled nursing facility handoff |

**List columns:** type, task, patient, linked barrier or goal, external party, due, assignee, status (To Do, In Progress, Waiting External (Warning), Done (Completed), Overdue (Critical filled)), and actions.

**Saved views:** My tasks · Overdue · Ride assistance · Referrals · Social services · Cross-setting · Waiting external · Created by RPM or AI.

**New coordination task (modal `lg`):** Patient*, Type*, Title*, Linked barrier or goal (`Combobox`), External party (name, phone, fax), Due date*, Assignee* (care coordinator default), Priority, Instructions, type-specific fields from the table, Attachments.

**Task drawer (560px):** details, a checklist of sub-steps, an **external communication log** (call, fax, email entries added with "Log contact"), attachments, status `Timeline`, and footer buttons: **Update status**, **Close the loop** (outcome*: Completed, Declined by patient, Unable to complete; notes*, "Update barrier status" toggle). Completing a Ride assistance task with a confirmed ride updates the linked barrier to Being Addressed and adds the pickup details to the patient's next-actions list.

**Sources:** manual, barrier logging in 3.4, TCM workspace (3.11), Telehealth RPM threshold breaches, AI insights, and Analytics action items; all appear here and in global My Tasks with the module tag "Care".

**States:** a Waiting-external card older than 3 days shows a warning "No update in 3 days" with a "Follow up" button.

---

### 3.11 Post-Discharge Follow-up (TCM) — `/app/care/transitions`

**Purpose:** work the post-discharge queue: call patients within 48 hours, reconcile medications, and schedule PCP follow-up (source feature: Post-Discharge Follow-up).

**Entry points:** HMS discharge alert (notification and row), My Caseload TCM cards, sidebar badge.

**Layout:**

```
PageHeader: Post-Discharge Follow-up      [Enroll from alert]  [Export]     (primary on each row: Start call)
KPI strip: New alerts 3 │ 48h contact due < 12h 2 │ Overdue contacts 1 │ Med rec pending 4 │ PCP visit not booked 5 │ Completed this month 18
Saved views: New alerts · Contact due · Med rec pending · Visit not booked · In 30-day period · Completed
┌ DataTable ─────────────────────────────────────────────────────────────────────────────────────────────────┐
│ Patient            Discharged            Dx     48h clock       Contact   Med rec   PCP visit     Status    │
│ O'Brien, Kevin     City General Dec 7    CHF    ⏱ 47h 58m       Not tried ○        Not booked    New       │
└─────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Table columns:**

| Column | Content |
|--------|---------|
| Patient | `PatientCell` |
| Discharge | Facility, date and time, disposition (Home, Home with services, SNF), source link to the HMS admission (for example `ADM-20944`) |
| Diagnosis | ICD-10 and description (I50.23 acute on chronic systolic HF) |
| 48-hour contact clock | Countdown chip: info above 24h, warning under 12h, critical badge "OVERDUE" after 48h; turns Met (Success) with the contact time once reached. Tooltip also shows the two-business-day deadline |
| Contact | Not attempted, Attempt 1, Attempt 2, Reached |
| Medication reconciliation | Not started, In progress, Reconciled (Success) |
| PCP visit | Not booked, Booked (date; ✓ within 7 days), Completed |
| Complexity | Moderate or High (TCM 99495 / 99496) |
| Care manager | Avatar |
| Status | New, Enrolled (Info), Contact Due, Completed, Disenrolled |
| Actions | `ActionMenu`: Open workspace · Start call · Open care record · Reassign |

**Discharge alert intake:** when the HMS Discharge Workspace completes a discharge with an eligible diagnosis (for example CHF), a row appears at the top with status **New** and a toast on the care manager's bell ("Discharge alert: Kevin O'Brien, CHF, City General"). The row offers **Accept and enroll** (primary on the row), which assigns the patient to the care manager, enrolls them in TCM with the standard template, creates the Care Record, starts the 48-hour clock from the discharge time, and shows "Kevin O'Brien enrolled in TCM". **Review enrollment** opens the wizard (3.3) prefilled at step 2.

**Transition workspace (`Drawer` 720px, opened by a row click):** tabs:

| Tab | Content |
|-----|---------|
| Summary | Discharge summary from HMS in `DocumentPreview` (reason, hospital course, discharge medications, instructions, pending results), risk badges, caregiver contact, and a TCM requirements checklist (contact within 48h, med rec, PCP visit within 7 days, patient education) with live status |
| Contact log | Attempts table (date and time, method, outcome: Reached patient, Reached caregiver, Left voicemail, No answer, Wrong number), minutes, notes. **Start call** opens the **guided call** (below). Two documented unsuccessful attempts within the window show "Attempts documented" in the Success tone so the requirement is evidenced |
| Medication reconciliation | `DataTable`: medication, pre-admission (EHR list), discharge list (from HMS), patient-reported ("taking" / "not taking" / "taking differently"), discrepancy flag, resolution (Continue, Stop, Change dose, Clarify with prescriber), notes. Seeded for Kevin: furosemide 40 mg daily (discharge dose increased from 20 mg; patient still has the 20 mg bottle: discrepancy), carvedilol 6.25 mg twice daily (continue), lisinopril 10 mg daily (continue), spironolactone 25 mg daily (new at discharge; patient unsure). Actions per row; **Mark reconciled** requires every discrepancy resolved and writes a note to the EHR Medications tab; a "Clarify with prescriber" resolution sends a message to the Clinical Inbox of the discharging or primary prescriber |
| PCP follow-up | Booking card: PCP (Dr. Anil Rao), `SlotPicker` with a "Within 7 days" filter and a day-count badge, visit type (TCM follow-up), transportation needs toggle. **Book visit** creates an appointment on the Practice schedule (for example `APT-552398`, Fri Dec 11, 2026 · 9:00 AM), shows "Day 4 · within 7 days ✓", and offers "Create ride assistance task" if a transportation barrier exists |
| Education and DME | Checklist: HF zones teach-back, daily weights, sodium limit, red-flag symptoms, scale at home, BP cuff; each item can generate a coordination task |

**Guided call (modal `xl`):** a stepper that structures the 48-hour call: 1 Verify identity (two identifiers), 2 Symptoms and HF zone check (weight today, swelling, breathlessness, with a red-flag alert that shows a critical banner "Symptoms suggest worsening HF. Notify PCP now" and a **Notify PCP** button), 3 Medications on hand (links to the reconciliation grid), 4 Appointments and follow-up, 5 Barriers and SDOH (adds barriers such as Transportation), 6 Summary (note, outcome, minutes). A call timer runs; on **Finish call** the contact status becomes Reached, the 48-hour clock stops with "Contacted within 48h ✓", the time is saved as a TCM contact activity, and a progress note is added.

**States:** an overdue clock row is pinned to the top with the critical badge; completed episodes move to the Completed view after the 30-day period; empty queue shows "No active transitions".

---

## 4. End-to-end workflow in the UI — "Post-Discharge Care Transition"

The Scenario Launcher switches to **Hospital admin / Physician** for Step 1, then **Care manager (Grace Hall, RN)** for Steps 2 to 6. The mock clock starts Mon, Dec 7, 2026 · 11:30 AM at discharge and is advanced by the Scenario Guide.

| Source step | Screen and exact interaction | Visible result |
|-------------|------------------------------|----------------|
| 1. Hospital discharge alert enrolls the patient into transitional care management | As **Physician**: HMS → Discharge Workspace for Kevin O'Brien (CHF, `ADM-20944`) → **Complete discharge**. Switch to **Care manager**: bell notification → **Post-Discharge Follow-up** → row **New** → **Accept and enroll** | Kevin appears in the TCM queue with the 48-hour clock "⏱ 47h 58m"; Care Record created with the CHF transition template; toast "Kevin O'Brien enrolled in TCM"; My Caseload shows him in "TCM calls due within 48 hours" |
| 2. Care manager contacts patient within 48 hours and reconciles medications | Scenario clock → Dec 8, 10:00 AM. Open the transition workspace → **Start call** (guided call): verify identity, weight 187 lb today, no red flags, medications on hand. Open **Medication reconciliation**: furosemide 40 mg vs 20 mg bottle discrepancy → resolution "Change dose" and teach; spironolactone clarified; **Mark reconciled**. Finish call (18 min) | Contact status Reached; clock shows **Contacted within 48h ✓** (Success); medication reconciliation Reconciled; note posted to the EHR Medications tab; TCM contact activity saved |
| 3. Care plan goals are set: attend PCP visit in 7 days, monitor weight daily | Open the **Care Record** → **Care Plan**: add goal "Attend PCP visit within 7 days" (due Dec 14) and goal "Weigh daily" (6 of 7 days, dry weight 182 lb). On the TCM workspace, **PCP follow-up** tab → `SlotPicker` → **Fri Dec 11 · 9:00 AM** with Dr. Anil Rao → **Book visit** | Goals show with targets and due dates; badge "Day 4 · within 7 days ✓"; appointment `APT-552398` appears on the Practice schedule; Next actions update |
| 4. Transportation barrier is logged; coordinator arranges ride assistance | On the Care Plan → **+ Barrier** → Transportation (Z59.82 Transportation insecurity), severity Moderate, "Daughter works days; no car" → **Create coordination task** → Ride assistance, destination PCP visit Dec 11, pickup 8:15 AM, assignee Owen Price → Care Coordination → card moves **In progress → Waiting on external** → the vendor simulator confirms | Barrier card shows the SDOH code; task appears on the Coordination board; after 20s "Ride confirmed · Metro Ride Assist · pickup 8:15 AM"; the barrier status becomes Being Addressed; task closes with the Close the loop modal |
| 5. PCP follow-up is completed; progress notes update the care plan | Scenario clock → Dec 11, 10:30 AM; mark `APT-552398` **Completed** on the Practice schedule (as Front desk or PCP). Return as Care manager → **Progress Tracking** → add progress note "Visit summary: weight stable, furosemide 40 mg continued" | Goal "Attend PCP visit within 7 days" becomes **Met** (Success); a "Visit summary received" note appears in the Timeline; weight chart annotates the visit; the barrier is Resolved after the ride completes |
| 6. Patient is stepped down from high-touch follow-up after goals are met | Scenario clock → Jan 6, 2027. Care Record → **Step down / Graduate** → criteria checklist shows ✓ (goals met, no readmission in 30 days, weights stable, adherence 94%, teach-back ✓, PCP agreement checked) → **Step down** to CCM monthly with the note "TCM complete" → **Confirm step-down** | Status **Stepped Down**; TCM tasks close; outreach cadence changes from weekly to monthly; closing summary sent to Dr. Rao; patient appears in the "Stepped down / Graduated" view; CCM activities page now accumulates monthly minutes |

## 5. Practical example demo script — After CHF discharge: 48-hour call, PCP follow-up booked, CCM time documented for weekly check-ins

1. Open **My Caseload** (Grace Hall): Kevin O'Brien sits in "TCM calls due within 48 hours" with a countdown.
2. Click **Start call** → complete the guided call (48-hour call, 18 minutes) → the TCM queue row shows Contact "Reached" and the clock marked "Contacted within 48h ✓".
3. In the transition workspace **PCP follow-up** tab, book Dr. Anil Rao on Fri Dec 11 · 9:00 AM; the row shows "Booked · Day 4 · within 7 days ✓".
4. Advance the Scenario Guide clock to Dec 14 and open the Care Record → **CCM Activities**. Turn on **Demo speed ×60**, pick "Phone outreach", **Start timer**, wait about 12 seconds, **Stop and save**. The log shows "12 min · Phone outreach · Weekly check-in", the monthly bar shows 12 of 20 minutes.
5. Add two more entries (**Add manual entry**): "Medication management, 6 min" and "Care coordination with other providers, 5 min" → total 23 minutes; the 20-minute threshold turns green and the readiness card shows five of six items met, with "Billing practitioner review" pending.
6. Open **CCM Time and Billing Readiness** (`/app/care/ccm`): Kevin appears in the 20+ band with code 99490; after **Request review** and the PCP's sign-off, the status becomes **Ready to Bill** and **Send to billing** creates the charge in RCM.

## 6. Mock data

| Entity | Seed |
|--------|------|
| Care patient | **Kevin O'Brien**, 74 M, `HID-2026-005871`, CHF (I50.23), hypertension (I10), CKD 3a (N18.31); discharged from City General Hospital, admission `ADM-20944`, Dec 7, 2026 · 11:30 AM; dry weight 182 lb; PCP Dr. Anil Rao; cardiologist Dr. Michael Grant; daughter Megan O'Brien (authorized caregiver); transportation barrier (Z59.82); risk Tier 1 (score 0.41). Discharge medications as in 3.11 |
| Caseload | Grace Hall: 42 enrolled patients (TCM 6, CCM 31, complex care 5; Tier 1 to 4 mix); 128 CCM patients across the program; 18 TCM episodes completed this month; 3 overdue tasks; 9 outreach items due today |
| Insights and worklists | AI insight for Robert Hayes (readmission risk 0.38), RPM breach for David Dunn (3-day average BP 168/98), one Population Health care-gap worklist (25 patients) assigned to Grace Hall |
| Care plans | 60 seeded plans with problems, goals (due dates and targets), interventions, and barriers; templates: CHF transition, COPD, Diabetes, Hypertension, Complex care |
| Care teams | 4 teams, 5 care managers (caps 60; Grace Hall 42), roles catalog of 10 roles; seeded staff: Nina Patel, RN; Elena Ruiz, LCSW; Owen Price (care coordinator) |
| CCM time | About 1,284 minutes logged this month across the panel; activity log rows with the eight activity types; 71 patients Ready to Bill, 34 below 20 minutes, 5 missing consent |
| Coordination tasks | 38 tasks across Referral, Social services, Ride assistance, and Cross-setting types; vendor simulator confirms a ride 20s after a task enters Waiting on external |
| Progress data | 90 days of simulated daily weights for CHF patients (Kevin: 187 lb at discharge trending to 183 lb), BP, adherence 92% to 94%, outcome measures |
| ID formats (new) | Enrollment `ENR-NNNNN`, Care task `TSK-NNNNN` (shared with the global task list), Care plan version `vN` |
| Simulators | HMS discharge alert created on discharge; RPM weight readings every 20s for devices; ride confirmation 20s after dispatch; mock clock advance in the Scenario Guide (Dec 7, 11:30 AM → Dec 8 → Dec 11 → Dec 14 → Jan 6, 2027) |

## 7. Feature coverage checklist

| Source feature | Where it lives in the UI |
|----------------|--------------------------|
| Patient Care Plans — Create goals, interventions, and barriers for each enrolled patient. | 3.4 Care Record: Care Plan (problems, goals with targets and due dates, interventions, barriers including SDOH such as transportation, templates, review and share, step-down / graduation), 3.3 enrollment step 5 assessment and step 6 template |
| Care Team Management — Assign care managers, nurses, PCPs, and specialists to the team. | 3.5 Care Team (member cards, roles, contact, reassign, huddle, message team), 3.8 Care Teams administration (teams, roles, caseload balance), 3.3 step 4 |
| Chronic Care Management — Document CCM activities, time tracking, and ongoing outreach. | 3.6 CCM Activities and Time (timer widget, activity log, monthly minutes at 20/40/60, billing readiness), 3.9 CCM Time and Billing Readiness, 3.1 CCM minutes and today's outreach, 3.2 CCM minutes column |
| Care Coordination — Coordinate referrals, social services, and cross-setting tasks. | 3.10 Care Coordination Tasks (referrals, social services, ride assistance, cross-setting; board and list; Close the loop), barrier-to-task link in 3.4 |
| Post-Discharge Follow-up — Call patients after discharge, reconcile meds, and schedule PCP follow-up. | 3.11 Post-Discharge Follow-up (TCM queue, 48-hour clock, guided call, medication reconciliation, PCP visit within 7 days), 3.1 TCM calls due within 48 hours, 3.9 TCM tab |
| Patient Progress Tracking — Track goal attainment, adherence, and outcome measures over time. | 3.7 Progress Tracking (goal attainment, adherence, outcome measures, daily weight chart, progress notes), 3.4 goals progress, 3.2 Goals column, step-down / graduation modal |

## 8. Acceptance criteria

- [ ] My Caseload shows today's outreach, TCM calls due within 48 hours with live countdowns, overdue tasks, and CCM minutes this month; every card links to the filtered page behind it.
- [ ] Enrolled Patients lists program, risk, goals progress, CCM minutes with 20/40/60 ticks, and offers the listed saved views including Step-down candidates.
- [ ] The enrollment wizard enforces program rules (for example two qualifying conditions for CCM), blocks CCM without consent, shows care manager caseload, captures an SDOH screen, and creates the Care Record with the chosen template.
- [ ] The care plan supports problems, goals with measure, target, and due date, interventions, and barriers (including a Z-coded transportation barrier), with templates, review, and sharing with the patient.
- [ ] Step-down and graduation evaluate a criteria checklist, require a summary note (and an override reason when criteria are unmet), change status, reset cadence, and notify the PCP.
- [ ] The Care Team page assigns and edits members with roles and contact details, reassigns the care manager with a handoff note, and Care Teams administration shows roles and caseload balance against caps.
- [ ] The CCM timer starts, pauses, stops, and persists across pages; saved time updates the activity log, the monthly bar thresholds at 20/40/60, and the billing readiness checklist; closed months are read-only.
- [ ] CCM Time and Billing Readiness lists panel minutes and readiness, supports Request review and Send to billing (creating RCM charges), and the TCM tab shows 48-hour, medication reconciliation, and 7/14-day visit requirements.
- [ ] Coordination tasks cover referral, social services, ride assistance, and cross-setting types on a board and list; closing a task requires a loop-closing outcome; ride tasks reach a confirmed state.
- [ ] A discharge completed in HMS for a CHF patient creates a New row in the TCM queue; Accept and enroll starts the 48-hour clock; the guided call, medication reconciliation, and PCP booking within 7 days work and update the row.
- [ ] Progress Tracking shows goal attainment, adherence, outcome measures, a daily weight chart with dry-weight and alert bands, and progress notes; a completed PCP visit marks the visit goal Met.
- [ ] The Scenario Launcher runs "Post-Discharge Care Transition" end to end without dead ends, ending with Kevin O'Brien stepped down to monthly CCM.

## 9. Advanced capabilities

Every page in this module meets the [Advanced Experience Standard](../foundation/09-advanced-experience-standard.md): universal capabilities U1–U15 and the requirements of its archetype. The table adds the module-specific advanced features on top of section 3.

**Module-wide:** the floating CCM timer is the single source of billable time across every page; caseload acuity balancing; every patient shows a "next contact due" countdown; care plans are shared live with EHR and the Patient Portal.

| Page | Advanced functionality | Advanced UI |
|------|------------------------|-------------|
| 3.1 My Caseload | Prioritized day list (TCM deadlines, overdue contacts, alerts); acuity-weighted caseload size; one-click start call with timer | Day plan with countdown chips; insight strip; quick actions |
| 3.2 Enrolled Patients | Program and acuity filters; billing readiness per patient this month; bulk reassign | Saved views; progress rings for minutes; row expansion |
| 3.3 Enroll Patient | Eligibility from problems and payer; consent capture with signature; care team auto-suggestion; draft autosave | Conditional steps; live summary rail; success with next actions |
| 3.4 Care Record: Care Plan | Goals with measurable targets linked to data; barriers and interventions; patient-facing version; versioning | Goal progress rings; plan compare; print patient plan |
| 3.5 Care Team | Roles and responsibilities; contact availability; handoff notes | Team cards with presence; activity |
| 3.6 CCM Activities and Time | Activity templates; time attribution to billing codes (99490, 99439); validation of billable activity types | Floating timer pill; time totals; billing progress |
| 3.7 Progress Tracking | Outcome trends vs goals; PROMs (patient-reported outcomes); annotations for interventions | Multi-metric chart with target bands; annotations |
| 3.8 Care Teams | Workload per team member; coverage and backup | Workload bars; drill to caseload |
| 3.9 CCM Time and Billing Readiness | Month-end projection of billable patients; missing-consent detection; bulk submit to billing | Progress rings; totals footer; insight on patients near threshold |
| 3.10 Care Coordination Tasks | Cross-organization tasks with external partners; SLA tracking; bulk reassign | Kanban with aging; group by owner |
| 3.11 Post-Discharge Follow-up | TCM 2-business-day contact and 7/14-day visit tracking; readmission risk; medication reconciliation | 48-hour clock rings; critical style on breach; pipeline per patient |

**Additional acceptance criteria**

- [ ] The CCM timer survives navigation and reload, and its minutes match the billing readiness page.
- [ ] TCM deadlines respect business days and the scenario clock.
