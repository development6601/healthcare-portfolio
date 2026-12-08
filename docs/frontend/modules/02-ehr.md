# Module 02 — Electronic Health Records (EHR/EMR)

> Source: reference document section 2. The EHR stores the longitudinal clinical chart, covering history, diagnoses, medications, allergies, notes, labs, imaging, and e-prescriptions, so that every care team works from one shared source of clinical truth.

Foundation documents apply to every page here: [design system](../foundation/02-design-system.md), [components](../foundation/03-component-library.md), [shell and routes](../foundation/04-app-shell-navigation-and-routing.md), [mock data](../foundation/05-mock-data-and-frontend-state.md), [motion](../foundation/07-motion-and-animation.md), [responsive](../foundation/08-responsive-design.md).

---

## 1. Module summary

| Item | Value |
|------|-------|
| Route base | `/app/ehr` |
| Sidebar group / icon | Clinical / `FileHeart` |
| Primary roles | Physician (all chart actions, signing, orders, e-Rx), Nurse (vitals, allergies, medication history, intake sections of notes, inbox pools), Care manager (read chart, edit care plans), Pharmacist and Lab tech (read-only chart sections relevant to their work), Super admin (templates and order sets) |
| Default facility | Sunrise Family Clinic (`FAC-SFC`) for ambulatory charts; the chart itself is facility-independent and shows encounters from City General Hospital, Telehealth, and outside records in one timeline |
| Sidebar pages | Clinician Home · Inbox · Patients · Templates and Order Sets (admin only) |
| Badges | Inbox (unreviewed results + unsigned notes + refill requests + messages, for example "Inbox 14"), Patients (none) |
| Chart tabs (not in sidebar) | Summary · Problems and History · Medications and Allergies · Notes · Care Plans · Results · Orders · Prescriptions · Vitals · Documents |
| Embedded from other modules | CDSS components (module 10) in order entry, e-prescribe, note editor, and the chart Summary; AI Clinical Assistant panel and ambient scribe (module 17) on chart pages and in the note editor |

---

## 2. Page map

| # | Page | Route | Features covered | Roles |
|---|------|-------|------------------|-------|
| 3.1 | Clinician Home | `/app/ehr` | All (overview) | Physician, nurse |
| 3.2 | Clinical Inbox | `/app/ehr/inbox` | Lab and Imaging Results, Electronic Prescriptions, Clinical Notes and Care Plans | Physician, nurse |
| 3.3 | Patient Chart Search / My Patients | `/app/ehr/patients` | Patient Medical Records | All clinical roles |
| 3.4 | Patient Chart — shell and Summary | `/app/ehr/patients/:patientId` | Patient Medical Records (all features summarized) | All clinical roles |
| 3.5 | Problems, History and Diagnoses | `/app/ehr/patients/:patientId/history` | Medical History and Diagnosis | Physician (edit), nurse (history intake), others read |
| 3.6 | Medications and Allergies | `/app/ehr/patients/:patientId/medications` | Medication and Allergy Management | Physician, nurse, pharmacist (read) |
| 3.7 | Clinical Notes list | `/app/ehr/patients/:patientId/notes` | Clinical Notes and Care Plans | Physician, nurse |
| 3.8 | Note Editor (SOAP / progress / procedure) | `/app/ehr/patients/:patientId/notes/:noteId` | Clinical Notes and Care Plans, Medical History and Diagnosis | Physician (sign), nurse (intake sections) |
| 3.9 | Care Plans | `/app/ehr/patients/:patientId/care-plans` | Clinical Notes and Care Plans | Physician, nurse, care manager |
| 3.10 | Lab and Imaging Results | `/app/ehr/patients/:patientId/results` | Lab and Imaging Results | Physician, nurse |
| 3.11 | Orders (with Order Entry modal) | `/app/ehr/patients/:patientId/orders` | Lab and Imaging Results (ordering side), Medication and Allergy Management | Physician (sign), nurse (pend) |
| 3.12 | Prescriptions (with e-Prescribe modal) | `/app/ehr/patients/:patientId/prescriptions` | Electronic Prescriptions | Physician |
| 3.13 | Vitals and Flowsheet | `/app/ehr/patients/:patientId/vitals` | Patient Medical Records | Nurse, physician |
| 3.14 | Documents and Encounters Timeline | `/app/ehr/patients/:patientId/documents` | Patient Medical Records | All clinical roles |
| 3.15 | Note Templates and Order Sets (admin) | `/app/ehr/settings/templates` | Clinical Notes and Care Plans | Super admin, physicians with `ehr:templates` |

---

## 3. Page specifications

### 3.1 Clinician Home — `/app/ehr`

**Purpose:** the clinician's starting point for the day: who is being seen, what needs review, and which patients have open CDS risk alerts.

**Entry points:** sidebar "EHR → Clinician Home", Home quick-launch tile, physician/nurse default landing page (profile preference).

**Layout:**

```
PageHeader: Good morning, Dr. Rao     Monday, Dec 7, 2026 · Sunrise Family Clinic (Main)      [Open chart ▸primary]
┌ KPI row ──────────────────────────────────────────────────────────────────────────────────────────────┐
│ Patients today 16 │ Results to review 7 │ Unsigned notes 3 │ Refill requests 4 │ Patient messages 5 │
├──────────────────────────────────────────────────────────┬─────────────────────────────────────────────┤
│ Today's patients (schedule list, 16 rows)                │ Inbox summary (by folder, counts + top 3)   │
│ 9:00 Bell, Beatrice  52 y·F  Follow-up DM  ● Checked-In  │ Results 7 · Notes 3 · Refills 4 · Msgs 5    │
│      [ALLERGY ⋯]  Care gap 1  Reason: A1C, BP   [Chart]  │ "View inbox"                                │
│ 9:30 …                                                    │                                             │
├──────────────────────────────────────────────────────────┼─────────────────────────────────────────────┤
│ CDS risk alerts for my patients (InsightCards, 3)        │ Recently opened charts (chips)              │
└──────────────────────────────────────────────────────────┴─────────────────────────────────────────────┘
```

**Components and behavior:**

- `KpiCard` × 5; each deep-links to the inbox folder (`/app/ehr/inbox?folder=results`, `notes`, `refills`, `messages`) or, for "Patients today", scrolls to the schedule.
- **Today's patients:** a compact `DataTable` fed by the Practice and Telehealth schedules. Columns: time, `PatientCell`, visit type (Office visit, Follow-up, New patient, Virtual `Video`), reason, flow status (`StatusBadge`: Scheduled, Arrived, Checked-In, Roomed, With provider, Completed, No Show), allergy indicator, care-gap count, and actions (Open chart, Start note, Start virtual visit for virtual types → `/visit/:visitId`). Status updates live when the front desk checks a patient in at `/app/practice` (an "Arrived 9:02 AM" toast appears for the provider's own patients). Nurse view adds a "Room" column and a "Vitals due" warning badge.
- **SegmentedControl** above the list: My schedule / My inpatients (City General rounding list, linked to HMS admissions) / Team.
- **Inbox summary:** one row per folder with counts; critical results use the critical badge and are always listed first.
- **CDS risk alerts:** up to three `InsightCard`s from module 10 (for example "Ivan Petrov — Colorectal screening overdue", "David Dunn — RPM BP average 168/98 over 3 days"). Accept opens the related chart tab; Dismiss/Snooze record the response in CDS.
- Header primary "Open chart" opens `PatientSearch`; choosing a patient navigates to the chart Summary.

**States:** no appointments → `EmptyState` "No patients scheduled today · Open a chart"; each card has its own skeleton and retry.

---

### 3.2 Clinical Inbox — `/app/ehr/inbox`

**Purpose:** one work queue for everything that needs a clinician's review or signature: results, notes, refill requests, patient messages, orders to co-sign, and CDS notifications.

**Layout:** three panes. Left folder rail (220px), center item list (`DataTable` compact), right preview pane (480px; collapses into a `Drawer` below `xl`).

| Folder | Items | Source |
|--------|-------|--------|
| Results | Released lab and imaging results awaiting acknowledgment; critical first | LIS result release (module 09), imaging reports |
| Unsigned notes | My drafts and notes "Awaiting Signature" | Note Editor, AI scribe drafts (module 17) |
| Co-sign | Notes and orders entered by residents, nurses, or under verbal order | Note Editor, Orders |
| Refill requests | Portal requests forwarded from `/app/portal-admin/refills`; pharmacy renewal requests (`NCPDP RxRenewalRequest`) | Portal, Pharmacy |
| Patient messages | Clinical questions routed from `/app/portal-admin/messages` | Portal |
| CDS notifications | Non-interruptive alerts routed to the clinician (risk alerts, overdue follow-ups) | Module 10 |
| Staff messages | Internal messages with patient context | Any module |

**Center list columns:** received (relative), `PatientCell`, item title (for example "Hemoglobin A1c — 8.1% H"), type tag, priority (`StatusBadge`; Critical uses the filled critical badge), status (Open, Pending, Completed), and assigned pool (Dr. Rao / Nurse pool).

**Filters / views:** saved views "All open", "Critical", "Today", "Pool: Sunrise nurses"; `FilterBar` for type, patient, date, and priority. `j/k` moves between items; `Enter` opens the preview.

**Preview pane actions by type:**

| Type | Preview | Actions and results |
|------|---------|---------------------|
| Result | Result table with flags and reference ranges, a trend `Sparkline` of prior values, ordering context (order ID, indication) | **Acknowledge** (primary; status Completed, toast "Result acknowledged"), Acknowledge and message patient (opens a portal message composer with the template "Your A1C result…"), Order follow-up (opens Order Entry), Adjust medication (opens the chart Medications tab), Forward |
| Unsigned note | Read-only note preview | **Open and sign** (→ Note Editor), Forward for co-sign |
| Refill request | Medication, last fill date, last visit, adherence (fill history), relevant labs (for metformin: A1C, eGFR) | **Approve** (opens the e-Prescribe modal prefilled; on send, the request closes and the portal request shows Approved), Deny (reason required: Needs appointment, Discontinued, Other; sends `RxRenewalResponse` Denied), Needs appointment (creates a CRM follow-up task and portal message) |
| Patient message | Thread, attachments, patient's active problems | **Reply** (portal message), Route to nurse pool, Create task, Convert to telehealth visit |
| CDS notification | `InsightCard` content | Accept / Dismiss / Snooze (recorded in module 10) |

**Bulk actions:** Acknowledge selected (normal results only; critical results must be opened individually), Reassign, Mark read.

**States:** empty folder → "You're all caught up" `EmptyState` with a check icon.

---

### 3.3 Patient Chart Search / My Patients — `/app/ehr/patients`

**Purpose:** find and open a chart.

**Layout:** PageHeader ("Patients", no primary; search is the main action), a large `SearchInput` with `/` focus, saved-view tabs, and a `DataTable`.

**Saved views:** My patients (PCP panel) · Scheduled today · My inpatients · Recently viewed · All patients (search required).

**Columns:** `PatientCell`, DOB, PCP, last encounter (date + type + facility), next appointment, active problems (`TagList`, first 3), allergy flag, risk (`RiskBadge` from module 10), care gaps count, and actions (`ActionMenu`: Open chart, Quick view, Start note, New order, Message patient).

**Filters:** facility, PCP, condition (ICD-10 category), risk tier, has open care gaps, age range.

**Row click:** opens the chart Summary (full page). `PatientQuickView` is available from the name link.

**Permission state:** patients outside the user's scope appear with a `Lock` and "Restricted"; opening one shows the break-glass prompt described in 3.4.

---

### 3.4 Patient Chart — shell and Summary — `/app/ehr/patients/:patientId`

**Purpose:** the complete electronic chart across encounters and care settings. Every chart route (3.4–3.14) shares this shell.

**Chart shell layout:**

```
PatientBanner: (BB) Beatrice Bell  52 y · F  DOB Mar 3, 1974  MRN-118204  PCP Dr. Rao  Horizon Health Plan PPO
               [ALLERGY: Penicillin (moderate)]  [Care gap: 1]  [Risk: Medium]                    ⋯
Encounter bar: Office visit · Dec 7, 2026 · Dr. Anil Rao · ENC-778120 · ● Checked-In ▾   [Start note] [Close encounter]
Tabs: Summary | Problems & History | Meds & Allergies | Notes | Care Plans | Results 1 | Orders | Prescriptions | Vitals | Documents
┌──────────────────────────────────────────────────────────────────────────────┬───────────────────────┐
│ Tab content                                                                  │ [✦] AI Assistant panel │
│                                                                              │ (toggle, 400px)        │
└──────────────────────────────────────────────────────────────────────────────┴───────────────────────┘
```

- **Encounter bar:** shows the active encounter (created by Practice check-in, HMS admission, or Telehealth). The ▾ menu switches to another open encounter or "Start new encounter" (modal: type, facility, provider, reason). All vitals, orders, notes, and prescriptions entered in the chart attach to the selected encounter. "Close encounter" is enabled after the visit note is signed; it sends the encounter's codes to RCM Charge Capture (`/app/rcm/charges`) and the AI coding queue (`/app/ai/coding`). Only one primary appears in the shell: "Start note" when no note exists, otherwise "Open note".
- **Tabs:** `Tabs` with `CountBadge`s (new results, pending orders). Each tab is its own route, so deep links and browser back work.
- **AI Assistant panel (module 17):** a `Sparkles` icon button at the right end of the tab row toggles a 400px right panel on every chart route. It shows a chat with chart-grounded suggested prompts ("Summarize last 3 visits", "What changed since June?", "Draft patient instructions"). Answers cite chart items as links. It is labeled "AI-generated · verify before use".
- **Audit:** opening a chart writes an audit event "Chart viewed" (module 19).

**Summary tab layout:**

```
┌ CDSS preventive banner (module 10) ──────────────────────────────────────────────────────────────────┐
│ ShieldAlert Preventive care · 2 recommendations   ■ OVERDUE Diabetic retinal exam  ◦ DUE Influenza    │
│ vaccine 2026–27        [Order] [Patient declined] [Why?]                              Snooze ▾        │
├──────────────────────────────────┬───────────────────────────────┬───────────────────────────────────┤
│ Active problems                  │ Medications (active 4)        │ Allergies                         │
│ E11.9 Type 2 diabetes (2019)     │ Metformin 500 mg PO BID       │ Penicillins · Hives · Moderate    │
│ E66.9 Obesity                    │ Atorvastatin 20 mg PO daily   │ Reconciled Jun 12, 2026           │
├──────────────────────────────────┼───────────────────────────────┼───────────────────────────────────┤
│ Latest vitals (sparklines)       │ Recent results                │ Care plan goals                   │
│ BP 152/94 ▲  HR 78  BMI 31.0     │ A1C 8.1% H (trend 7.2→8.1)    │ A1C < 7.0% · BP < 130/80          │
├──────────────────────────────────┴───────────────────────────────┴───────────────────────────────────┤
│ Risk alerts (RiskBadge chips) · Recent encounters (5) · Upcoming appointments · Care team            │
└──────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Components and behavior:**

- **Preventive banner (embedded CDSS component; content and rules owned by module 10):** an `InlineAlert` (warning style) pinned at the top of Summary only. Each recommendation row shows a status badge (Overdue uses the critical badge, Due uses warning), the recommendation, the basis ("Age 52, diabetes; last retinal exam Oct 2025"), and actions: Order (opens Order Entry with the recommended orderable preselected), Patient declined (reason), Done elsewhere (date + source), and "Why?" (popover with guideline citation). Addressing a row removes it with a toast and updates the care gap in module 10 and Population Health.
- **Summary cards:** each card title links to its tab. Cards: Active problems (ICD-10 code + description + onset), Medications (active list with sig), Allergies (with reconciliation date), Latest vitals (with `Sparkline` per vital and abnormal arrows), Recent results (last 5, flags, A1C trend sparkline), Care plan goals (status badges On track / At risk / Met), Risk alerts (`RiskBadge` chips from module 10, clicking opens the risk drawer), Recent encounters (from 3.14), Upcoming appointments, and Care team (PCP, specialists, care manager).
- **Outside data indicator:** items received from outside organizations (HIE, module 18) show a `Cable` icon and a source tooltip.

**States:**

- **Masked:** a user without PHI permission sees the masked banner and summary counts only.
- **Break-glass:** opening a patient outside the user's care relationship shows a `ConfirmDialog` "Emergency access to Sophia Turner's chart?" with a required reason (Emergency treatment, Covering provider, Other) and the typed word "ACCESS". Confirming opens the chart with a "Break-Glass" critical badge in the banner and logs the event to `/app/security/break-glass`.
- **No data:** each card shows a compact empty line (for example "No known drug allergies" as a success badge when NKDA is recorded, or "Allergies not yet reviewed" as a warning badge when nothing is recorded).

---

### 3.5 Problems, History and Diagnoses — `/app/ehr/patients/:patientId/history`

**Purpose:** document past history, the problem list, ICD-10 diagnoses, and clinical assessments.

**Layout:** a left sub-navigation (200px) within the tab: Problem list · Encounter diagnoses · Past medical history · Surgical history · Family history · Social history · Clinical assessments. The right area shows the selected section.

**Problem list (`DataTable`):**

| Column | Content |
|--------|---------|
| Problem | Description, with a `Tag` "Chronic" when applicable |
| ICD-10 | Monospace code (E11.9, I10, E66.9) |
| Onset | Date or year |
| Status | `StatusBadge`: Active, Resolved, Inactive |
| Priority | High / Medium / Low |
| Last addressed | Date + note link |
| Linked care plan | Link to 3.9 |
| Actions | `ActionMenu`: Edit, Resolve, Add to today's assessment, Mark entered in error |

**Add problem modal (`md`):**

| Field | Validation and behavior |
|-------|-------------------------|
| Diagnosis* | ICD-10 `Combobox` (code + description; search "hypertension" returns I10 Essential (primary) hypertension, I11.9, I15.x). Non-billable header codes are shown disabled with "Choose a more specific code" |
| Onset date | Partial dates allowed (year only) |
| Status* | Active (default), Resolved |
| Chronic | Toggle |
| Add to current encounter | Checkbox, default on when an encounter is open (adds it to Encounter diagnoses) |
| Comment | `Textarea` |

Primary "Add problem". Toast "I10 Essential hypertension added to problem list". Adding a problem re-runs module 10 rules (for example the hypertension guideline becomes available in the note editor side panel).

**Encounter diagnoses:** a table by encounter (date, encounter ID, diagnoses with ICD-10 codes, primary flag, provider). This is the source for charge capture.

**Past medical / surgical history:** lists with condition or procedure, date, notes, and source (patient-reported, outside record). Surgical history uses CPT `Combobox` optional.

**Family history:** relation (mother, father, sibling…), condition, age at onset, deceased (yes/no), and a "No known family history" toggle. Beatrice Bell: mother with type 2 diabetes, father with myocardial infarction at 61.

**Social history:** a structured `FormSection`: tobacco (Never / Former / Current, packs per day, quit date), alcohol (AUDIT-C score), substance use, occupation, living situation, exercise, and SDOH screening (food, housing, transport). Saved history entries show "Last reviewed Dec 7, 2026 by Nina Patel, RN".

**Clinical assessments:** `DataTable` of scored instruments (PHQ-9, GAD-7, fall risk, AUDIT-C, pain) with score, interpretation badge, date, and trend; "New assessment" opens the instrument form in a modal with auto-scoring. Positive screens (PHQ-9 ≥ 10) create a module 10 informational alert.

---

### 3.6 Medications and Allergies — `/app/ehr/patients/:patientId/medications`

**Purpose:** track active medications, allergies, adverse reactions, and reconciliation status.

**Layout:**

```
┌ Reconciliation status: ◐ Last reconciled Jun 12, 2026 by Dr. Rao · 1 new outside fill   [Reconcile now] ┐
├ Sub-tabs: Medications (4) | Allergies (1) | Adverse reactions (0) | Medication history ───────────────────┤
│ DataTable                                                              [+ Add medication ▸primary]       │
└──────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Medications table columns:** medication (name, strength, form), sig ("1 tablet by mouth twice daily"), indication (linked problem), start date, prescriber, source (Prescribed here, Outside prescriber, Patient-reported, Inpatient), last fill (from pharmacy fill history), status (`StatusBadge`: Active, On Hold, Discontinued), and actions (`ActionMenu`: Modify dose, Refill (opens e-Prescribe), Hold, Discontinue (reason required; sends `NCPDP CancelRx` when an active e-Rx exists), View history).

**Modify dose:** opens the e-Prescribe modal (3.12) in "Change" mode with the current prescription loaded. Changes appear as a `DiffView` line ("Metformin 500 mg BID → 1000 mg BID"). Saving discontinues the old entry with reason "Dose changed" and creates the new one.

**Add medication (patient-reported) modal (`md`):** drug `Combobox`*, dose, frequency, route, start date, prescriber (free text), source*, "Taking as prescribed" toggle. Patient-reported entries pass module 10 interaction checks and show inline `InsightCard`s for conflicts.

**Reconcile now (`xl` modal):** a three-column comparison: **Chart list**, **Outside sources** (pharmacy fill history, HIE medication list, patient-reported via portal), and **Decision** per row (`RadioGroup`: Continue, Modify, Discontinue, Add). Rows that differ are highlighted in `--primary-50`. A required "Reconciliation complete" checkbox enables the primary "Mark reconciled". Result: the status strip shows "✓ Reconciled Dec 7, 2026 by Dr. Rao" (success), and an audit event is written. HMS discharge reconciliation reuses this modal.

**Allergies table columns:** allergen, type (Drug, Drug class, Food, Environmental, Latex), reaction(s), severity (Severe uses the critical badge; Moderate warning; Mild neutral), onset date, status (Active, Inactive, Entered in error), verified by, and actions.

**Add allergy modal (`md`):**

| Field | Validation and behavior |
|-------|-------------------------|
| Allergen* | `Combobox` over drugs, drug classes (Penicillins, Sulfonamides, Cephalosporins), foods, and environmental agents |
| Reaction(s)* | `MultiSelect`: Hives, Rash, Itching, Angioedema, Anaphylaxis, Shortness of breath, GI upset, Other |
| Severity* | `RadioGroup`: Mild, Moderate, Severe |
| Reaction type | Allergy, Intolerance, Unknown |
| Onset | Date or "Childhood" / "Unknown" |
| Source | Patient-reported, Observed, Outside record |
| Comment | `Textarea` |

Primary "Add allergy". On save, the `PatientBanner` updates immediately, any existing "NKDA" entry is removed, module 10 re-checks active medications and pending orders for cross-sensitivity (for example a cephalosporin order would show a moderate `InsightCard`), and the Pharmacy patient profile receives the allergy. Toast "Penicillin allergy added · Banner updated".

**Adverse reactions:** a log of reactions to specific products: drug, reaction, date, severity, causality (Certain, Probable, Possible), action taken, and "Report to FDA MedWatch" (opens a prefilled form preview; marked "Submission in backend phase").

**Medication history:** a `Timeline` of starts, dose changes, holds, and discontinuations with the prescriber and reason.

---

### 3.7 Clinical Notes list — `/app/ehr/patients/:patientId/notes`

**Purpose:** find every note in the chart and start new ones.

**Layout:** PageHeader-level primary "New note" (`SplitButton`: SOAP note, Progress note, Procedure note, Nurse intake, Telephone encounter, From template…). Left: `DataTable`; right: note preview pane (480px).

**Columns:** date of service, note type, title (for example "Follow-up — Diabetes, Hypertension"), author, encounter (ID + facility), status (`StatusBadge`: Draft, Awaiting Signature, Signed, Amended; co-sign pending uses Pending), signed at, and actions (Open, Addendum (signed notes only), Print, Share to portal, Mark entered in error with reason).

**Filters:** note type, author, specialty, facility, status, date range, and "AI-drafted" (notes created from the ambient scribe show a `Sparkles` tag).

**New note modal (`md`):** note type*, template* (filtered by type and specialty, defaulting to the user's favorite), encounter* (active encounter preselected), and co-signer (optional). Primary "Create note" navigates to the Note Editor.

---

### 3.8 Note Editor (SOAP / progress / procedure) — `/app/ehr/patients/:patientId/notes/:noteId`

**Purpose:** capture SOAP, progress, and procedure notes with templates, structured diagnoses and plans, decision support, AI drafting, and signing.

**Layout:**

```
PatientBanner
Header: Follow-up — Diabetes, Hypertension · SOAP · ● Draft · Autosaved 9:52 AM
        [Template ▾] [● AI scribe] [Preview]                                               [Sign note ▸primary]
┌ Note body (2/3, sections) ──────────────────────────────────────┬ Side panel (400px) ─────────────────────────┐
│ Chief complaint     Diabetes follow-up; elevated home BP        │ Tabs: [Guidelines] [Diagnosis] [AI] [Chart] │
│ Subjective  HPI ·  ROS (checkbox grid) · Meds reviewed ✓       │                                             │
│ Objective   @VITALS@ inserted: BP 152/94, HR 78 … · Exam        │  CDSS: Hypertension in diabetes             │
│ Assessment  [E11.9 Type 2 diabetes ✕] [I10 Hypertension ✕]     │  Target < 130/80 · First-line options …      │
│             + Add diagnosis (ICD-10)                            │  [Apply order set: HTN initial workup]      │
│ Plan        Orders (1) · Medications (2) · Follow-up · Education│                                             │
│             [+ Order] [+ Prescribe] [+ Care plan goal]          │                                             │
└─────────────────────────────────────────────────────────────────┴─────────────────────────────────────────────┘
```

**Note types and sections:**

| Type | Sections (required *) |
|------|------------------------|
| SOAP | Chief complaint*, Subjective (HPI*, ROS, medications reviewed checkbox), Objective (vitals smart field, exam by system), Assessment* (diagnoses with ICD-10), Plan* (orders, medications, follow-up, education) |
| Progress (inpatient/daily) | Interval events*, Current medications, Vitals and I/O, Exam, Labs and imaging, Assessment and plan by problem* |
| Procedure | Procedure name* + CPT `Combobox` (for example 20610 Arthrocentesis, major joint), Indication*, Consent obtained* (toggle + link to signed consent), Time-out performed*, Anesthesia, Technique, Findings, Specimens, Estimated blood loss, Complications* (None / describe), Disposition*, Performed by / assisted by |

**Components and behavior:**

- **Rich text sections** (`Textarea` with formatting) and **smart fields**: typing `@` inserts live chart data (`@VITALS@`, `@MEDS@`, `@ALLERGIES@`, `@PROBLEMS@`, `@A1C@`, `@LASTRESULTS@`); typing `.` expands smart phrases from 3.15 (for example `.bpgoal` → "BP goal < 130/80 discussed; home monitoring twice daily."). Inserted data shows a subtle gray background and the timestamp of the source value.
- **Template ▾:** apply or switch templates; switching keeps entered text and shows a `DiffView` confirm.
- **Assessment:** diagnosis chips with an ICD-10 `Combobox`. Each chip has a "Primary" toggle and an "Add to problem list" checkbox. New diagnoses appear on the History tab after signing.
- **Plan:** inline buttons open the Order Entry modal (3.11), the e-Prescribe modal (3.12), and an "Add care plan goal" modal (3.9). Items placed from the note are listed in the Plan section as structured lines ("Hemoglobin A1c — ORD-330918 — Signed").
- **Autosave** every 10 seconds and on blur; the header caption shows the last saved time. Leaving with unsaved changes triggers the standard discard guard.

**Side panel tabs:**

| Tab | Owner | Content |
|-----|-------|---------|
| Guidelines | Module 10 (CDSS) | Guideline cards matched to the assessment diagnoses and chart context (for example "Hypertension in adults with diabetes" when I10 + E11.9 are present): key recommendations, targets, "Apply order set" (opens Order Entry with the set's items preselected), "Insert into plan" (inserts recommendation text), and a link to `/app/cds/guidelines/:guidelineId` |
| Diagnosis | Module 10 (CDSS) | Differential suggestions from the symptoms and findings in the note (HPI, vitals, results). Each suggestion shows ICD-10, supporting and missing findings, and "Add to assessment" |
| AI | Module 17 | AI Clinical Assistant chat scoped to this note: "Summarize interval history", "Draft patient instructions", "Check note completeness" |
| Chart | EHR | Read-only quick look at meds, allergies, recent results, and the previous note, with "Insert" buttons |

**AI scribe (module 17):** the "AI scribe" toggle in the header starts ambient capture. A recording bar appears under the header (red pulsing dot, timer "04:12", Pause, Stop, and a consent check "Patient consent to recording obtained" that must be ticked before recording starts). On Stop, the mock service streams a draft into the empty sections (30ms per token). AI-drafted text has a `Sparkles` left marker and a "Review" state per section with Accept / Edit / Discard. The header shows "3 of 5 AI sections reviewed", and signing is blocked until every AI section is accepted or edited. "Compare to transcript" opens a `DiffView` drawer. The session also appears in `/app/ai/scribe/:sessionId`.

**Signing:**

- "Sign note" validates required sections (scroll to the first invalid section with an `InlineAlert` "2 required sections are empty") and checks for unreviewed AI text and unsigned orders in the plan.
- The sign modal (`sm`): attestation checkbox* ("I have reviewed and attest to the content of this note"), signature preview (from the profile `SignaturePad`), optional co-signer, and "Close encounter after signing" toggle (default on for office visits). Primary "Sign".
- Result: status Signed (success), the note becomes read-only, and a toast reads "Note signed · Encounter ENC-778120 closed · Charges sent to billing". Closing the encounter posts the E/M level (suggested from documentation, for example 99214) and diagnoses to `/app/rcm/charges`.
- **Addendum:** signed notes show "Add addendum" only; addenda appear beneath the original with author and timestamp. Status becomes Amended.

**States:** a note opened by someone other than its author is read-only with "Request edit" unless the viewer is the co-signer.

---

### 3.9 Care Plans — `/app/ehr/patients/:patientId/care-plans`

**Purpose:** structured care plans with goals, interventions, and follow-up that carry into the next visit and are shared with Care Management and the Patient Portal.

**Layout:** left list of plans (cards: title, problems addressed, status Active / Completed / Draft, last updated); right plan detail. Header primary "New care plan" (modal: template (Diabetes, Hypertension, CHF, COPD, Blank)*, problems addressed* (from the problem list), owner, review date).

**Plan detail sections:**

| Section | Content and interactions |
|---------|--------------------------|
| Problems addressed | Chips from the problem list (E11.9, I10) |
| Goals | Table: goal, measure, target, baseline, current value (live from results/vitals), target date, status (`StatusBadge`: On track, At risk, Met, Not met). Each goal row expands into a `LineChart` of the measure with a dashed target line (for example BP systolic 152 vs target 130) |
| Interventions | Table: intervention, assigned to (role/person), frequency, status. Examples: home BP monitoring twice daily, diabetes education referral, metformin titration, recheck A1C in 3 months |
| Patient instructions | Editable text shared to the portal when "Share with patient" is on |
| Follow-up | Interval (`Select`: 2 weeks, 1 month, 3 months / 90 days, 6 months, custom) with the computed date, and "Create recall" (adds a recall to the Practice schedule and a CRM reminder) |
| History | `Timeline` of goal edits and reviews |

**Add goal modal (`md`):** goal*, measure* (`Select`: Blood pressure, A1C, LDL, Weight, Custom), target*, target date*, and notes. Primary "Add goal".

**Actions:** Save plan (primary in the detail footer), Mark reviewed, Share with patient (portal), Send to care manager (creates an enrollment suggestion in `/app/care/enroll`), Print (`DocumentPreview`). Toast "Care plan saved · Next review Mar 7, 2027". Goals appear in the chart Summary and in the next encounter's note template under "Care plan review".

---

### 3.10 Lab and Imaging Results — `/app/ehr/patients/:patientId/results`

**Purpose:** receive, display, and trend laboratory and radiology results inside the chart.

**Layout:** `SegmentedControl` **Table / Trends / Imaging**, a `FilterBar` (date range, category: Chemistry, Hematology, Endocrine, Lipids, Urinalysis, Microbiology, Imaging; status; abnormal only toggle), and a "New results (1)" pill that appears when the LIS simulator releases a result.

**Table view (grouped by panel / order):**

| Column | Content |
|--------|---------|
| Test | Name + LOINC tooltip (Hemoglobin A1c, LOINC 4548-4) |
| Result | Value with flag: H / L in warning text with an arrow; critical values use the critical badge "CRITICAL" |
| Units / reference | % · 4.0–5.6 (diabetes goal < 7.0) |
| Prior | Previous value + date and a delta arrow |
| Collected / resulted | Date and time |
| Ordering provider | `ProviderCell` |
| Status | Preliminary, Final, Corrected (corrected shows a `DiffView` link) |
| Review | Reviewed by + time, or an "Acknowledge" button |

Clicking a row opens a result `Drawer` (560px): full panel, specimen ID, performing lab (Regional Lab), `StatusPipeline` (Ordered → Collected → Accessioned → In Analysis → Verified → Released), comments, and actions **Acknowledge** (primary), Message patient, Order follow-up, Adjust medication, and Release to portal (shown when the portal release rule holds results for clinician review, per `/app/portal-admin/settings`).

**Trends view:** a test picker (multi-select up to 3) and a `LineChart` per test with reference-range shading and goal lines (A1C: 7.2% Mar 2025 → 7.6% Sep 2025 → 7.8% Jun 2026 → 8.1% Dec 2026, dashed goal 7.0%). Medication change markers appear as vertical annotations ("Metformin 1000 mg BID, Dec 7"). "View as table" toggle.

**Imaging view:** a list of imaging studies (modality, body part, date, status, radiologist). Selecting one shows the report in `DocumentPreview` (Indication, Technique, Findings, Impression), a static key-image thumbnail, and "Open in image viewer" (modal explaining the PACS viewer connects in the backend phase, with the static image enlarged).

**Cross-module:** results come from LIS release (module 09), which also places them in the Clinical Inbox; critical values open the LIS-owned `CriticalAlertModal` for the ordering clinician.

---

### 3.11 Orders (with Order Entry modal) — `/app/ehr/patients/:patientId/orders`

**Purpose:** place and track lab, imaging, procedure, referral, nursing, and medication orders. CDSS order-time checks appear here.

**Layout:** saved views Active · Pending signature · Completed · Cancelled; `DataTable`; header primary "New order".

**Columns:** order ID (`ORD-330918`), order (name + type tag), priority (Routine, Urgent, STAT; STAT in warning), indication (ICD-10), ordered by / at, performing department (Regional Lab, Radiology, Gastroenterology), status `StatusPipeline` mini (Ordered → Collected → Resulted → Reviewed for labs; Scheduled → Performed → Reported for imaging), CDS (shield icon when a CDS decision is recorded; tooltip shows the outcome), and actions (View, Modify, Cancel with reason, Reprint requisition).

**Order Entry modal (`lg`):**

```
New order — Beatrice Bell · ENC-778120
┌ Search orderables [ hemoglobin a1c                      ] ▾  Favorites · Order sets · Recent ──────────┐
│ Pending orders (cart): 1                                                                               │
│ ┌ Hemoglobin A1c (83036) · Lab ─────────────────────────────────────────────────────────── Remove ┐    │
│ │ Priority (Routine)  Indication* [E11.9 Type 2 diabetes ▾]  Collect: In-clinic draw today         │    │
│ │ Performing lab: Regional Lab   Fasting: Not required   Patient instructions …                    │    │
│ └─────────────────────────────────────────────────────────────────────────────────────────────────┘    │
│ CDS checks: ✓ No duplicate (last A1C Jun 12, 2026)  ✓ Covered by plan                                  │
│ [InsightCard: Order set suggestion — "Diabetes annual labs": add Urine albumin-creatinine ratio]      │
├────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ [Save as pending]                                                          [Sign orders (1) ▸primary]  │
└────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

- **Search** (`Combobox`): lab tests (LOINC), imaging (CPT), procedures, referrals (specialty), nursing orders, and medications. Tabs: Favorites, Order sets (from 3.15 and CDS guidelines), Recent.
- **Order details by type:** Lab: priority, indication*, collection (in-clinic draw / patient service center / home), performing lab, fasting, specimen, standing order recurrence. Imaging: modality, body part, laterality, contrast, indication*, clinical question*, scheduling note, prior auth indicator. Referral: specialty*, provider (`ProviderPicker`), reason*, urgency (creates a CRM referral). Medication: drug, dose, route, frequency, duration, and **routing** (`RadioCards`: Administer in clinic / Inpatient MAR / Prescribe to pharmacy). "Prescribe to pharmacy" switches the item to the e-Prescribe form (3.12) inside the same modal.
- **CDS checks (embedded, module 10):** run when an item is added and again on "Sign orders". Informational and moderate findings render as inline `InsightCard`s under the item (duplicate orders, order set suggestions, dose range, renal dosing, cost). Severe findings (for example a severe drug-drug interaction or allergy conflict) open the non-dismissible `CriticalAlertModal` specified in module 10, section 3.11, with actions Change order / Override with reason / Cancel order. The outcome and rationale are stored with the order and visible in the order drawer under "CDS decisions".
- **Sign orders:** primary; validates required fields per item. Result for a lab order: status Ordered, a row appears in LIS Test Orders (`/app/lab/orders`), an `ORM^O01` message is written to the Integration Message Log (`/app/integration/messages`), and the toast reads "1 order signed · ORD-330918 sent to Regional Lab · View in Lab". Imaging and referral orders create the corresponding worklist rows; medication orders with pharmacy routing follow the e-Rx contract (3.12).
- **Save as pending:** nurses can pend orders for physician signature; they appear in the physician's Inbox Co-sign folder.

**Order drawer (row click, 560px):** details, status pipeline with timestamps, linked results, requisition preview (`DocumentPreview`), CDS decisions, and audit history.

---

### 3.12 Prescriptions (with e-Prescribe modal) — `/app/ehr/patients/:patientId/prescriptions`

**Purpose:** create and transmit e-prescriptions to internal or external pharmacies, and track their status.

**Layout:** a "Preferred pharmacy" card at the top (Community Pharmacy · 410 Main St · (555) 010-3300 · NCPDP 1234567 · "Change"), saved views Active · Pending · Sent · Failed · History, a `DataTable`, and header primary "New prescription".

**Columns:** Rx number (`RX-4410023`), medication and sig, quantity / days supply, refills, pharmacy, prescriber, sent at, status (`StatusBadge`: Draft, Sent, Accepted (pharmacy received), Dispensed, Failed, Cancelled), and actions (View, Renew, Change, Cancel (sends `CancelRx`), Resend, Print).

**e-Prescribe modal (`lg`):**

| Field | Validation and behavior |
|-------|-------------------------|
| Medication* | Drug `Combobox` showing name, strength, form, and formulary tier (amlodipine 5 mg tablet · Tier 1) |
| Sig builder* | Dose*, unit, route*, frequency* (`Select`: once daily, BID, TID, QHS, PRN…), duration; the generated sig preview reads "Take 1 tablet by mouth once daily" and is editable |
| Quantity* / Days supply* | Auto-calculated from sig and days (90 days → 90 tablets); mismatch warning |
| Refills* | 0–11 |
| Substitution | "Dispense as written" checkbox (unchecked = generic allowed) |
| Indication | Problem `Select` (I10 Essential hypertension) |
| Pharmacy* | Preferred pharmacy preselected; "Change" opens a pharmacy search (name, ZIP, 24-hour, mail order) with internal Community Pharmacy first |
| Note to pharmacist | Up to 210 characters (counter) |
| Coverage | Read-only card from the mock benefit service: tier, estimated copay ($10.00), prior auth required (if yes, "Start electronic prior auth" creates a request in `/app/payer/prior-auth` for Horizon Health Plan members) |

- **CDS checks (embedded, module 10):** a "Safety checks" strip lists drug-drug, drug-allergy, duplicate therapy, dose range, and renal/age checks with ✓ or a finding. Moderate findings show `InsightCard`s that must be acknowledged (checkbox "Reviewed") before sending; severe findings open the `CriticalAlertModal`. For metformin 1000 mg BID, an informational card reads "Renal function adequate: eGFR 88 mL/min/1.73m² (Jun 12, 2026); max 2,000 mg/day within range".
- **Controlled substances:** EPCS requires a second factor; "Send" opens an `OtpInput` (demo code 246810) before transmission.
- **Primary "Send prescription":** status Sent. The prescription appears in the Pharmacy Prescription Queue (`/app/pharmacy/queue`, column "Incoming") and in the Patient Portal "Medications and Refills" page (`/portal/prescriptions`); an `NCPDP NewRx` entry is written to the Integration Message Log. Ten seconds later the simulator updates the status to Accepted ("Community Pharmacy received RX-4410023"). Toast "Amlodipine 5 mg sent to Community Pharmacy · RX-4410023 · View".
- **Failure path:** with simulated errors on, the status becomes Failed (critical badge), the message goes to `/app/integration/errors`, and the row shows "Resend" and "Print prescription".
- **Change mode:** opened from "Modify dose" in 3.6; shows a `DiffView` of the old and new sig and sends `NCPDP RxChange` semantics (new Rx + CancelRx of the old one).

---

### 3.13 Vitals and Flowsheet — `/app/ehr/patients/:patientId/vitals`

**Purpose:** record and trend vital signs and nursing measurements across encounters, including home-device readings.

**Layout:** `SegmentedControl` **Flowsheet / Chart**, a date-range filter, a source filter (Clinic, Inpatient, Home device (RPM), Patient-reported), and header primary "Record vitals".

**Flowsheet:** a grid with parameters as rows (BP systolic/diastolic, Heart rate, Temperature, Respiratory rate, SpO₂, O₂ device, Height, Weight, BMI, Pain score, plus inpatient rows Intake, Output, Glucose POC) and timestamps as columns (newest left). Out-of-range cells use warning tone with an arrow; critical ranges use the critical badge. Clicking a cell shows who recorded it, the device, and an "Entered in error" action.

**Chart view:** `LineChart` per parameter group with normal bands; BP chart shows systolic/diastolic lines with the care plan target dashed (130/80).

**Record vitals drawer (560px):**

| Field | Validation and behavior |
|-------|-------------------------|
| BP* | Systolic / diastolic (`NumberInput`), position (Sitting, Standing, Lying), cuff size, arm; "+ Repeat reading" adds a second BP row and averages |
| Heart rate* | 20–250 bpm |
| Temperature | °F with method (oral, tympanic, temporal) |
| Respiratory rate | 4–60 |
| SpO₂ | % with O₂ device and flow |
| Height / Weight | ft-in / lb; BMI auto-calculates |
| Pain | `Slider` 0–10 |
| Comment | `Textarea` |

Primary "Save vitals". Implausible values (for example HR 300) block saving with a field error. Saved values update the Summary sparklines and the `@VITALS@` smart field. **CDS (module 10):** vitals rules run on save. An elevated BP on repeat (for example 152/94 in a patient without a hypertension diagnosis) shows an informational `InsightCard` "Elevated BP on 2 readings ≥ 140/90 — consider hypertension diagnosis and guideline"; a reading ≥ 180/120 opens a `CriticalAlertModal` (hypertensive urgency rule). Inpatient early-warning scores (NEWS2) are computed and shown as a row in the flowsheet.

---

### 3.14 Documents and Encounters Timeline — `/app/ehr/patients/:patientId/documents`

**Purpose:** the longitudinal record across encounters and care settings in one place.

**Layout:** `SegmentedControl` **Timeline / Documents**. A left filter column: encounter type (Office visit, ER, Inpatient, Telehealth, Lab only, Outside record), facility (Sunrise Family Clinic, City General Hospital, Outside), provider, and date range.

**Timeline view:** a `Timeline` grouped by encounter. Each encounter card shows the date, type icon, facility, provider, encounter ID, diagnoses, and counts (notes 1 · orders 2 · results 3 · Rx 1), with links into each tab filtered to that encounter. Inpatient encounters link to the HMS Admission Detail; telehealth encounters link to `/app/telehealth/visits/:visitId`.

**Documents view (`DataTable`):** document name, category (Consent, Discharge summary, Outside records, Imaging report, Scanned form, Letter, Patient-uploaded), encounter, source (Internal, HIE, Portal upload), date, and actions (Preview in `DocumentPreview`, Download, Share to portal, Reclassify). Header actions: "Upload document" (primary; `FileDropzone` modal with category*, date*, encounter, and description) and "Request outside records" (secondary; creates a query in Health Data Exchange, `/app/integration/exchange`, and the response appears here with a `Cable` icon after a simulated 20 seconds).

---

### 3.15 Note Templates and Order Sets (admin) — `/app/ehr/settings/templates`

**Purpose:** maintain the templates, smart phrases, order sets, and care plan templates used across the EHR.

**Layout:** `Tabs`: Note templates · Smart phrases · Order sets · Care plan templates. Each tab has a `DataTable` and primary "New …".

**Note templates columns:** name (for example "Follow-up — Diabetes"), note type, specialty, sections count, owner, visibility (Personal, Department, Organization), status (Draft, Active, Archived), last updated, and usage (30 days).

**Template editor (720px `Drawer` with "Open full page" not offered):** section builder list with drag handles; each section has a title, required toggle, default text, allowed smart fields, and a picklist option (for ROS/exam checkbox grids). A live preview renders on the right. Versioning: saving an Active template creates a new version; "Compare versions" opens `DiffView`.

**Smart phrases:** abbreviation (`.bpgoal`), expansion text with smart fields, owner, and sharing.

**Order sets:** name ("Hypertension initial workup"), items (BMP, Lipid panel, Urine albumin-creatinine ratio, 12-lead ECG) with default details, preselected toggles, linked diagnoses, and the linked CDS guideline (module 10). Order sets authored in `/app/cds/guidelines` appear here read-only with a "Managed by CDS" tag.

**Care plan templates:** goals and interventions per condition with default targets (Diabetes: A1C < 7.0%; Hypertension: BP < 130/80).

---

## 4. End-to-end workflow in the UI — "Clinic Visit Documentation"

The Scenario Launcher seeds Beatrice Bell at Step 1: appointment `APT-552301` at 9:00 AM with Dr. Rao at Sunrise Family Clinic, metformin 500 mg BID, no recorded allergies, last A1C 7.8% (Jun 2026). Persona switches are noted per step.

| Source step | Screen and exact interaction | Visible result |
|-------------|------------------------------|----------------|
| 1. Patient checks in; EHR opens the chart with prior diagnoses, meds, and allergies | As **Front desk (Maria Lopez)**: Practice Front Office Dashboard (`/app/practice`) → Beatrice Bell → **Check in**. Switch to **Nurse (Nina Patel)**: Clinician Home → Today's patients shows "Bell, Beatrice · Checked-In" → **Open chart** | Encounter `ENC-778120` is created and selected in the encounter bar; Summary shows E11.9 Type 2 diabetes (2019), metformin 500 mg BID, atorvastatin 20 mg, "Allergies not yet reviewed" warning, and the preventive banner |
| 2. Nurse records vitals and updates allergy list (new penicillin allergy) | Vitals tab → **Record vitals**: BP 152/94 (repeat 150/92), HR 78, Temp 98.4 °F, RR 16, SpO₂ 98%, Weight 186 lb, Height 5 ft 5 in → **Save vitals**. Meds & Allergies → Allergies → **Add allergy**: Penicillins, Hives, Moderate, onset Nov 2026, patient-reported → **Add allergy** | BMI 31.0 calculated; the CDS card "Elevated BP on 2 readings" appears; the banner now shows "ALLERGY: Penicillin (moderate)"; toast "Penicillin allergy added · Banner updated"; Pharmacy profile updated |
| 3. Physician documents visit note, adds hypertension diagnosis, and orders A1C lab | Switch to **Physician (Dr. Rao)**: **Start note** → SOAP, template "Follow-up — Diabetes" → HPI typed (or AI scribe) → `@VITALS@` inserted → Assessment: add **I10 Essential hypertension** (Add to problem list ✓). Side panel Guidelines shows "Hypertension in adults with diabetes". Plan → **+ Order** → Hemoglobin A1c, indication E11.9, in-clinic draw → **Sign orders** | I10 chip in Assessment; order `ORD-330918` in the Plan; row in `/app/lab/orders`; `ORM^O01` in the Integration log; toast "1 order signed · ORD-330918 sent to Regional Lab" |
| 4. Lab result returns into EHR; physician reviews and adjusts medication | The LIS simulator collects, verifies, and releases the result (the Scenario Guide offers "Fast-forward lab result"). "New results (1)" pill → Results tab shows **Hemoglobin A1c 8.1% H**; Trends shows 7.2 → 7.6 → 7.8 → 8.1. **Acknowledge** → **Adjust medication** → Medications → metformin **Modify dose** → 1000 mg BID → **Send prescription** | Inbox Results item closes; result marked "Reviewed by Dr. Rao 10:12 AM"; `DiffView` "Metformin 500 mg BID → 1000 mg BID"; renal check `InsightCard` acknowledged; new Rx `RX-4410024` sent; the old entry is Discontinued ("Dose changed") |
| 5. E-prescription for amlodipine is sent to the preferred pharmacy | Prescriptions tab (or Plan → **+ Prescribe**) → amlodipine 5 mg tablet, 1 tablet by mouth once daily, #90, 3 refills, indication I10, pharmacy Community Pharmacy (preferred) → Safety checks all ✓ → **Send prescription** | `RX-4410023` status Sent → Accepted after 10s; row in `/app/pharmacy/queue` (Incoming); entry in `/portal/prescriptions`; `NCPDP NewRx` in the Integration log |
| 6. Care plan goals (BP target, follow-up in 90 days) are saved for the next visit | Plan → **+ Care plan goal**, or Care Plans tab → **New care plan** (template Diabetes + Hypertension) → goals "BP < 130/80 by Mar 7, 2027" and "A1C < 7.0%" → Follow-up **90 days** → **Create recall** → **Save plan**. Return to the note → **Sign** (Close encounter ✓) | Toast "Care plan saved · Next review Mar 7, 2027"; recall on the Practice schedule; goals on the Summary; note Signed; encounter closed; charge (99214, E11.9, I10) in `/app/rcm/charges` |

## 5. Practical example demo script — Dr. Rao and Ms. B (A1C 8.1%, metformin updated, refill e-prescribed)

1. Sign in as **Dr. Rao** (or switch role to Physician). Clinician Home → Today's patients → **Bell, Beatrice** → **Open chart**.
2. Summary: point out "E11.9 Type 2 diabetes · onset 2019" in Active problems, metformin 500 mg BID in Medications, and the A1C sparkline in Recent results.
3. Problems & History → Problem list → the 2019 diabetes entry and the family history (mother with type 2 diabetes).
4. Notes → **New note** → SOAP, "Follow-up — Diabetes" → document today's visit; show the Guidelines side panel and the AI tab.
5. Results → **Hemoglobin A1c 8.1% H** → Trends view with the goal line at 7.0% → **Acknowledge**.
6. Meds & Allergies → metformin → **Modify dose** → 1000 mg BID → the e-Prescribe modal shows the renal check card → **Send prescription** to Community Pharmacy (refill quantity #180, 3 refills).
7. Prescriptions tab: `RX-4410024` shows Sent → Accepted; open `/app/pharmacy/queue` to see it under Incoming.
8. Notes → sign the note; Documents → Timeline shows the Dec 7, 2026 encounter with notes 1 · orders 1 · results 1 · Rx 2.

## 6. Mock data

| Entity | Seed |
|--------|------|
| Charts | 500 detailed patients with problems, medications, allergies, vitals history (2–6 years), and encounters across City General Hospital, Sunrise Family Clinic, Telehealth, and outside records |
| Beatrice Bell | `MRN-118204`, 52 F, DOB Mar 3, 1974, Horizon Health Plan PPO, PCP Dr. Rao; E11.9 (2019), E66.9; metformin 500 mg BID, atorvastatin 20 mg daily; A1C history 7.2 / 7.6 / 7.8%, eGFR 88; preferred pharmacy Community Pharmacy; appointment `APT-552301`; encounter `ENC-778120`; A1C order `ORD-330918` (result 8.1%); amlodipine `RX-4410023`; metformin `RX-4410024` |
| Ivan Petrov (module 10 scenarios) | Chart with I48.91 atrial fibrillation, I10, active ciprofloxacin, ECG QTc 520 ms, last colonoscopy Nov 2014 |
| Notes | ≈4,000 historical notes (`NOTE-NNNNNN`), 3 unsigned drafts for Dr. Rao, 2 AI-scribe drafts |
| Orders and results | ≈9,000 orders; ≈30,000 result rows with LOINC codes; 40 imaging reports (X-ray, CT, MRI, ultrasound) |
| Prescriptions | ≈2,500 Rx across Community Pharmacy and 12 outside pharmacies |
| Inbox | Dr. Rao: 7 results, 3 unsigned notes, 4 refill requests (including Carol Chambers's atorvastatin from the portal), 5 messages |
| Templates | 18 note templates, 40 smart phrases, 12 order sets, 6 care plan templates |

## 7. Feature coverage checklist

| Source feature | Where it lives in the UI |
|----------------|--------------------------|
| Patient Medical Records — maintain the complete electronic chart across encounters and care settings | 3.3 Chart Search, 3.4 Chart shell and Summary (encounter bar, outside data indicator, break-glass), 3.13 Vitals and Flowsheet (clinic, inpatient, home device), 3.14 Documents and Encounters Timeline (all facilities, HIE records) |
| Medical History and Diagnosis — past history, problem list, ICD diagnoses, clinical assessments | 3.5 Problems, History and Diagnoses (problem list, encounter diagnoses, PMH, surgical, family, social, scored assessments), 3.8 Note Editor Assessment with ICD-10 chips, CDS diagnosis support panel |
| Medication and Allergy Management — active medications, allergies, adverse reactions, reconciliation status | 3.6 Medications and Allergies (medication list, reconciliation modal and status strip, allergies, adverse reactions, medication history), allergy display in `PatientBanner` |
| Clinical Notes and Care Plans — SOAP/progress notes, procedure notes, structured care plans | 3.7 Notes list, 3.8 Note Editor (SOAP, progress, procedure types; templates; smart fields; AI scribe; signing and addenda), 3.9 Care Plans (goals, interventions, follow-up), 3.15 Templates and Order Sets |
| Lab and Imaging Results — receive, display, and trend lab and radiology results in the chart | 3.10 Results (table, trends, imaging reports), 3.2 Inbox Results folder, 3.11 Orders (ordering and tracking) |
| Electronic Prescriptions — create and transmit e-prescriptions to internal or external pharmacies | 3.12 Prescriptions and e-Prescribe modal (pharmacy selection, coverage, safety checks, EPCS, status tracking, failure and resend), 3.2 Inbox refill requests, 3.6 Modify dose |

## 8. Acceptance criteria

- [ ] Clinician Home lists today's patients with live flow status from Practice check-in, and each KPI card opens the matching inbox folder.
- [ ] Every chart tab has its own route, keeps the `PatientBanner` and encounter bar pinned, and supports deep links and browser back.
- [ ] Adding an allergy updates the banner immediately, removes NKDA, and re-runs CDS checks against active medications and pending orders.
- [ ] Problems can be added with ICD-10 codes (non-billable codes are blocked), resolved, and linked to the current encounter.
- [ ] Medication reconciliation compares chart, pharmacy fill history, HIE, and portal lists and records a reconciled timestamp.
- [ ] The Note Editor supports SOAP, progress, and procedure types, templates, smart fields, smart phrases, autosave, AI scribe drafting with per-section review, signing with attestation, and addenda.
- [ ] The note editor side panel shows CDS Guidelines and Diagnosis tabs and the AI Assistant tab; "Apply order set" opens Order Entry with items preselected.
- [ ] The chart Summary shows the CDS preventive banner, and addressing a recommendation updates module 10 and Population Health care gaps.
- [ ] Signing a lab order creates a row in `/app/lab/orders` and an `ORM^O01` message; a released result appears in the Results tab and the Inbox.
- [ ] Severe CDS findings in Order Entry and e-Prescribe open a non-dismissible `CriticalAlertModal`; moderate findings must be acknowledged before signing or sending.
- [ ] Sending an e-Rx creates a Pharmacy queue "Incoming" row, a portal medication entry, and an `NCPDP NewRx` message; simulated failures land in the Integration Error queue with Resend.
- [ ] Care plan goals with a 90-day follow-up are saved, shown on the Summary, and create a recall.
- [ ] Closing an encounter after signing posts charges to `/app/rcm/charges`.
- [ ] The Scenario Launcher runs "Clinic Visit Documentation" end to end without dead ends.

## 9. Advanced capabilities

Every page in this module meets the [Advanced Experience Standard](../foundation/09-advanced-experience-standard.md): universal capabilities U1–U15 and the requirements of its archetype. The table adds the module-specific advanced features on top of section 3.

**Module-wide:** chart-wide search (find "A1C", "metformin", or "chest pain" across notes, results, and orders); chart access is audited with a reason prompt for out-of-care-team access; smart phrases and templates available in every free-text clinical field; every clinical list supports "Trend" and "Compare" views.

| Page | Advanced functionality | Advanced UI |
|------|------------------------|-------------|
| 3.1 Clinician Home | Day plan with pre-visit readiness per patient (results back, care gaps, unsigned notes); predicted end-of-day workload; one-click "Start visit" opening chart, note, and scribe together | Timeline of the day with now line; readiness chips; insight strip (abnormal results, overdue signatures) |
| 3.2 Clinical Inbox | Priority triage (critical results first); bulk sign normal results; delegate to team members with rules; AI-drafted patient result letter (labeled); SLA timers | Two-pane reader with `j`/`k`; group by type; result trend sparkline inside each item; swipe actions on phones |
| 3.3 Patient Chart Search / My Patients | Search by name, MRN, DOB, problem, or medication; panels (my inpatients, today's schedule, followed patients); recently viewed | Rich patient cells with risk and allergy badges; row expansion with active problems and last vitals |
| 3.4 Patient Chart shell and Summary | Configurable summary widgets; snapshot of problems, meds, allergies, vitals trends, care gaps, and upcoming items; chart-wide search; "What changed since last visit" diff | `PatientBanner` with condense animation; customizable summary grid; sparkline vitals; presence chip |
| 3.5 Problems, History and Diagnoses | ICD-10 search with synonyms and favorites; problem-to-HCC mapping hints; resolve and reactivate with history; family history pedigree | Timeline view of problem onset and resolution; inline edit; diff history |
| 3.6 Medications and Allergies | Medication reconciliation (outside sources vs chart) with accept/reject per item; interaction and duplicate-therapy checks on change; adherence from pharmacy fill data | Reconciliation side-by-side; medication timeline (start, dose changes, stop); allergy severity critical style |
| 3.7 Clinical Notes list | Filter by author, type, encounter, and signed status; full-text search with highlights; addenda tracking; co-sign queue | Note preview drawer with `j`/`k`; unsigned badge counts; group by encounter |
| 3.8 Note Editor | Autosave with version history; templates and smart phrases; pull-forward of vitals, results, and meds; CDS and diagnosis panels; ambient scribe draft insertion with per-section accept; pre-sign checklist (diagnosis linked, orders signed, time documented) | Resizable split panes; section navigator; "Saved 3s ago"; sign with step-up MFA; keyboard shortcuts overlay |
| 3.9 Care Plans | Goals with measurable targets and progress from data (A1C trend vs target); interventions linked to orders; shared with care management | Goal progress rings; plan version compare; print patient-friendly plan |
| 3.10 Lab and Imaging Results | Multi-analyte trend overlay with reference ranges; delta checks (significant change flags); result acknowledgement with patient notification | Chart that morphs between ranges; flowsheet / chart toggle; abnormal and critical styling; image viewer for imaging reports |
| 3.11 Orders | Order sets and favorites; duplicate-order detection; CDS order-time checks; order status tracking across lab, imaging, and pharmacy; bulk discontinue | Order status pipeline per order; group by status; quick re-order |
| 3.12 Prescriptions | e-Prescribe with formulary tier and cost estimate; prior-auth requirement detection; refill history; PDMP check (simulated) for controlled substances | Cost/tier chips; interaction alerts inline; sign with step-up MFA for controlled drugs |
| 3.13 Vitals and Flowsheet | Early-warning score (NEWS2) computed per row; out-of-range highlighting; bulk entry for rounds; device import (simulated) | Sticky first column; trend charts per vital; color-coded score chips |
| 3.14 Documents and Encounters Timeline | Unified timeline with type filters and zoom (day/month/year); document categories and tagging; scanned document OCR search (simulated) | Zoomable timeline; document preview with thumbnails; group by encounter |
| 3.15 Note Templates and Order Sets | Template builder with sections, smart fields, and conditional blocks; usage analytics; versioning and approval | Live preview; diff before publish; drag to reorder sections |

**Additional acceptance criteria**

- [ ] "What changed since last visit" lists every new result, medication change, and problem change since the patient's previous encounter.
- [ ] A note cannot be signed until the pre-sign checklist passes, and each failing item links to the field that needs attention.
- [ ] Result trends overlay at least three analytes with their reference ranges and support comparison of any two dates.
