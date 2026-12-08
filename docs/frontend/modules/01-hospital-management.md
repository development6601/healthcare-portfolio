# Module 01 — Hospital Management System (HMS)

> Source: reference document section 1. HMS manages the full hospital patient journey, from registration through admission, bed allocation, clinical staffing, and discharge to billing. It is the operational backbone for inpatient and outpatient hospital services.

Foundation documents apply to every page here: [design system](../foundation/02-design-system.md), [components](../foundation/03-component-library.md), [shell and routes](../foundation/04-app-shell-navigation-and-routing.md), [mock data](../foundation/05-mock-data-and-frontend-state.md), [motion](../foundation/07-motion-and-animation.md), [responsive](../foundation/08-responsive-design.md).

---

## 1. Module summary

| Item | Value |
|------|-------|
| Route base | `/app/hms` |
| Sidebar group / icon | Clinical / `Hospital` |
| Primary roles | Front desk (registration, admissions, OPD), Hospital admin (beds, staff, reports), Nurse (ward view, discharge checklist), Physician (admit/discharge orders, discharge summary), Biller (hospital billing) |
| Default facility | City General Hospital (`FAC-CGH`) |
| Sidebar pages | Dashboard · Patients · OPD Appointments · Admissions · Bed Board · Discharges · Staff & Roster · Departments · Billing · Reports |
| Badges | Admissions (pending bed assignment), Discharges (ready today), Bed Board (beds awaiting cleaning) |

---

## 2. Page map

| # | Page | Route | Features covered | Roles |
|---|------|-------|------------------|-------|
| 3.1 | HMS Dashboard | `/app/hms` | All (overview) | All HMS roles |
| 3.2 | Patient Registry | `/app/hms/patients` | Patient Registration and Management | Front desk, nurse, admin |
| 3.3 | Register Patient (wizard) | `/app/hms/patients/new` | Patient Registration and Management | Front desk |
| 3.4 | Patient Profile | `/app/hms/patients/:patientId` | Patient Registration and Management | Front desk, nurse, physician, admin |
| 3.5 | OPD Appointments | `/app/hms/appointments` | Appointment and Admission Management | Front desk |
| 3.6 | Admissions | `/app/hms/admissions` | Appointment and Admission Management | Front desk, nurse, admin |
| 3.7 | New Admission (wizard) | `/app/hms/admissions/new` | Appointment and Admission Management, Bed and Room Management | Front desk, physician |
| 3.8 | Admission Detail | `/app/hms/admissions/:admissionId` | Appointment and Admission Management, Doctor and Staff Management | All HMS roles |
| 3.9 | Bed and Room Board | `/app/hms/beds` | Bed and Room Management | Front desk, nurse, admin |
| 3.10 | Wards, Rooms and Beds Setup | `/app/hms/beds/setup` | Bed and Room Management | Admin |
| 3.11 | Doctor and Staff Directory | `/app/hms/staff` | Doctor and Staff Management | Admin, front desk (read) |
| 3.12 | Staff Profile | `/app/hms/staff/:staffId` | Doctor and Staff Management | Admin |
| 3.13 | Duty Roster | `/app/hms/roster` | Doctor and Staff Management | Admin, nurse (read own) |
| 3.14 | Departments | `/app/hms/departments` | Doctor and Staff Management | Admin |
| 3.15 | Discharge Tracker | `/app/hms/discharges` | Discharge Management | Nurse, physician, admin |
| 3.16 | Discharge Workspace | `/app/hms/discharges/:admissionId` | Discharge Management | Nurse, physician, pharmacist, biller |
| 3.17 | Hospital Billing (Invoices) | `/app/hms/billing` | Hospital Billing and Reports | Biller, admin |
| 3.18 | Invoice Detail | `/app/hms/billing/:invoiceId` | Hospital Billing and Reports | Biller, admin |
| 3.19 | Billing Packages and Charge Master | `/app/hms/billing/packages` | Hospital Billing and Reports | Biller, admin |
| 3.20 | Hospital Reports | `/app/hms/reports` | Hospital Billing and Reports | Admin, executive |

---

## 3. Page specifications

### 3.1 HMS Dashboard — `/app/hms`

**Purpose:** a live operational picture of the hospital, covering census, beds, flow, and pending work, with one-click access to each queue.

**Entry points:** sidebar "Hospital Management → Dashboard", Home quick-launch tile, breadcrumb.

**Layout:**

```
PageHeader: Hospital Operations      City General Hospital · Live           [Register patient] [Admit patient ▸primary]
┌ KPI row ───────────────────────────────────────────────────────────────────────────────────────┐
│ Current census 248 ▲6 │ Bed occupancy 77.5% │ Admissions today 21 │ Discharges pending 9 │ ER waiting 7 │
├───────────────────────────────────────────────┬────────────────────────────────────────────────┤
│ Occupancy by ward (horizontal stacked bar:    │ Patient flow today (line: admissions vs         │
│ occupied / reserved / cleaning / vacant)      │ discharges by hour)                              │
├───────────────────────────────────────────────┼────────────────────────────────────────────────┤
│ Pending bed assignments (table, 5 rows)       │ Discharges ready today (table, 5 rows)          │
├───────────────────────────────────────────────┼────────────────────────────────────────────────┤
│ ER arrivals (live list, new rows animate in)  │ Staff on duty now by department (StatTiles)     │
└───────────────────────────────────────────────┴────────────────────────────────────────────────┘
```

**Components and behavior:**

- `KpiCard` × 5. Clicking a card goes to: census → Admissions (status Admitted); occupancy → Bed Board; admissions today → Admissions filtered by today; discharges pending → Discharge Tracker; ER waiting → OPD/ER arrivals list (Admissions tab "ER arrivals").
- **Occupancy by ward** `BarChart` (stacked, horizontal), one bar per ward (CCU, ICU, Med-Surg A, Med-Surg B, Maternity, Pediatrics, Isolation). Clicking a bar opens the Bed Board filtered to that ward.
- **Patient flow** `LineChart`, admissions vs discharges per hour, with a dashed "average" line.
- **Pending bed assignments** compact `DataTable`: patient, admitting department, requested bed type, waiting since, and an "Assign bed" button (opens the Assign Bed modal, section 3.9).
- **Discharges ready today**: patient, ward/bed, attending, checklist progress (`ProgressCell` 4/6), and "Open" → Discharge Workspace.
- **ER arrivals**: an `ActivityFeed` fed by the simulator every 3 minutes. Each item shows the time, name (or "Unidentified patient #12"), complaint, triage level badge (ESI 1–5), and "Register" / "Open".
- **Staff on duty**: one `StatTile` per department (Doctors 4 · Nurses 12) linking to Duty Roster filtered to today.
- Facility time and "Live" indicator (pulsing dot); data auto-refreshes every 60s with a "Last updated 12s ago" caption and a manual refresh icon.

**States:** skeleton KPI cards and charts while loading; each card handles its own error with an inline retry.

---

### 3.2 Patient Registry — `/app/hms/patients`

**Purpose:** find and manage every registered hospital patient, active across visits.

**Layout:** PageHeader ("Patients", primary "Register patient"), saved-view tabs, then a `DataTable`.

**Saved views (tabs):** All patients · Currently admitted · Registered today · Incomplete records (missing insurance or emergency contact) · Merged/duplicates review.

**Columns:**

| Column | Content |
|--------|---------|
| Patient | `PatientCell`: initials avatar, "Adams, Aaron", `HID-2026-004512`, "58 y · M" |
| DOB | Jun 14, 1968 |
| Phone | (555) 014-2290 |
| Insurance | Primary payer + plan tag (for example "Medicare · Part A/B"), or a "Self-pay" neutral badge |
| Status | `StatusBadge`: Admitted / Outpatient / Discharged / Inactive |
| Location | Ward / room / bed for admitted patients (CCU · 204-B) |
| Last visit | Date + type (ER, OPD, IPD) |
| Record completeness | `ProgressCell` (for example 80%) with a tooltip listing missing items |
| Actions | `ActionMenu`: View profile · Edit · Book OPD appointment · Admit · Print ID card · Open chart (EHR) |

**Filters (`FilterBar`):** Status, Gender, Age range, Payer, Registered date range, Department of last visit, and "Has allergies".

**Search:** name, HID, phone, DOB (accepts `06/14/1968`), and national ID / SSN last 4.

**Row click:** opens `PatientQuickView` (drawer). "Open full page" → Patient Profile.

**Bulk actions:** Export, Print ID labels, Mark inactive (confirm).

**Empty state:** "No patients registered yet" + "Register patient".

---

### 3.3 Register Patient (wizard) — `/app/hms/patients/new`

**Purpose:** capture demographics, emergency contacts, insurance, and medical identifiers, and create a unique hospital ID. This is Step 1 of the source end-to-end example.

**Entry points:** "Register patient" buttons, + New menu, PatientSearch "+ Register new patient" (opens the same form in an `xl` modal with the name prefilled), ER arrival "Register".

**Layout:** full page, `FormStepper` across the top, a two-column `FormSection` body, `StickyFormFooter` (Back · Save draft · Next / Register patient). A right-side **Summary rail** (300px) shows the data entered so far and a live "Duplicate check" card.

**Mode toggle at top:** `SegmentedControl` **Standard registration** / **Emergency quick registration**. Emergency mode reduces the wizard to one screen: name (or "Unknown"), approximate age, sex, arrival mode (walk-in, ambulance, police), chief complaint, triage level, and accompanying person. It generates the HID immediately and flags the record "Incomplete — complete within 24h".

**Steps (standard):**

| Step | Fields (required *) | Validation and behavior |
|------|---------------------|--------------------------|
| 1. Demographics | First name*, Middle, Last name*, Preferred name, DOB* (`DatePicker`), Sex at birth*, Gender identity, Marital status, Preferred language*, Interpreter needed (toggle), Race, Ethnicity, Photo (webcam capture or upload) | DOB cannot be in the future; age auto-calculates. On leaving the Last name or DOB field, a **duplicate check** runs. If a likely match is found, the Summary rail shows "Possible duplicate: Aaron Adams, DOB Jun 14, 1968, HID-2024-001877" with "Compare" (opens a side-by-side `DiffView` modal: "Use existing record" or "Continue as new") |
| 2. Contact and address | Mobile*, Home phone, Email, Address line 1*, Line 2, City*, State*, ZIP*, Preferred contact method (`RadioGroup`: SMS / Call / Email), Communication consent checkboxes | ZIP 5 or 9 digits; phone mask |
| 3. Emergency contacts | Repeating group (min 1*, max 3): Name*, Relationship*, Phone*, Alternate phone, "Authorized to receive health information" toggle | "+ Add another contact" |
| 4. Insurance | `RadioCards`: Insured / Self-pay. When insured: Primary payer* (`Combobox`), Plan, Member ID*, Group number, Subscriber (Self / Other → name, DOB, relationship), Effective date, Card front/back upload (`FileDropzone` with image preview), "+ Add secondary insurance". A "Verify eligibility" button calls the mock eligibility service (RCM) and shows an inline result card: Active ✓, plan, copay, deductible remaining | Member ID format per payer (mock rule); eligibility result is stored on the record |
| 5. Medical identifiers | Hospital ID (auto, read-only, shown as `HID-2026-______` until registration), External MRN(s), SSN (masked `SSNInput`, optional), Blood group, Known allergies (quick add: `Combobox` + severity, or "No known allergies"), Primary care physician (`ProviderPicker`), Advance directive on file (toggle + upload), Organ donor | Allergies entered here sync to the EHR allergy list |
| 6. Review and consent | Read-only summary of all sections with "Edit" links per section; consents: Treatment consent*, HIPAA Notice of Privacy Practices acknowledged*, Financial responsibility*, each with a `SignaturePad` (patient or representative) | "Register patient" (primary) |

**On success:**

- Toast: "Patient registered · HID-2026-004512 · View profile".
- A **Registration complete** modal shows the HID in large monospace with `CopyToClipboard`, a preview of a printable **patient ID wristband / card** (barcode + name + DOB + HID + allergy flag), and these actions: Print wristband, Print ID card, **Admit patient** (→ New Admission with the patient preselected), **Book OPD appointment**, and Go to profile.
- An audit event "Patient record created" is written.

**Drafts:** "Save draft" stores the in-progress registration; the Registry "Incomplete records" view lists drafts with "Resume".

---

### 3.4 Patient Profile — `/app/hms/patients/:patientId`

**Purpose:** the hospital's administrative master record for one patient, maintained across visits.

**Layout:** `PatientBanner` pinned; PageHeader actions: Edit (secondary), Admit / Book appointment (`SplitButton` primary), `ActionMenu` (Print face sheet, Print ID card, Merge records, Mark inactive, Open EHR chart).

**Tabs:**

| Tab | Content |
|-----|---------|
| Overview | `DescriptionList` cards: Demographics, Contact, Emergency contacts, Insurance (with last eligibility check result and a "Re-verify" button), Medical identifiers, Care team (PCP, attending if admitted). A "Current status" card shows "Admitted · CCU · Room 204 / Bed B · Day 2 · Attending Dr. Michael Grant" with "Open admission" |
| Visits | `Timeline` of all encounters (ER, OPD, IPD) with date, type, department, provider, and outcome; filter by type; click → admission detail or appointment drawer |
| Admissions | `DataTable` of admissions: ADM ID, dates, ward, attending, length of stay, discharge disposition, invoice link |
| Appointments | Upcoming and past OPD appointments with status; "Book appointment" |
| Billing | Invoices list with balance; "Open invoice" |
| Documents | Uploaded ID, insurance cards, consents, discharge summaries; upload button; preview in `DocumentPreview` |
| Audit | (Visible to admin/privacy roles) who viewed or changed this record and when, from module 19 |

**Edit:** "Edit" turns the Overview cards into editable `FormSection`s inline, with a `StickyFormFooter`. Changes to name, DOB, or identifiers require a reason ("Correction", "Legal name change", "Other") and are audited.

**Merge records:** a modal to pick the duplicate record, a side-by-side field comparison with radio buttons to choose the surviving value per field, and a confirm with the word "MERGE".

---

### 3.5 OPD Appointments — `/app/hms/appointments`

**Purpose:** schedule outpatient department (OPD) visits and track their status through the day.

**Layout:** `SegmentedControl` Calendar / List. Left filter column (240px): date picker (mini month), Department checkboxes, Doctor checkboxes (with color dots), Appointment type.

**Calendar view:** `CalendarGrid` Day view with **doctor columns**; 15-minute slots from 8:00 AM to 6:00 PM; blocked time (lunch, surgery) shown hatched. Appointment blocks show patient name, type, and status badge.

**List view (`DataTable`):** time, token number, patient, doctor, department, type (New / Follow-up / Review), status (Booked, Arrived, In consultation, Completed, No show, Cancelled), and actions.

**Book appointment modal (`md`):** Patient (`PatientSearch` with "+ Register new"), Department, Doctor (`ProviderPicker`, showing next available), Date, `SlotPicker` (available slots as chips; taken slots disabled), Type, Reason for visit, Notes, "Send SMS confirmation" toggle. Primary: "Book appointment". Toast with the token number.

**Appointment drawer (row/block click):** details, status `StatusPipeline` (Booked → Arrived → In consultation → Completed), and actions: Mark arrived (issues a token and adds the patient to the doctor's queue), Start consultation, Complete, Reschedule (opens `SlotPicker`), Cancel (reason required), Mark no-show, Convert to admission (→ New Admission prefilled).

**Queue display sub-tab "Today's queue":** per-doctor columns of token cards (token, patient, waiting time). Waiting > 30 min shows a warning badge. A "Call next" button marks the next patient "In consultation".

---

### 3.6 Admissions — `/app/hms/admissions`

**Purpose:** manage elective and emergency admissions and track each patient's status during the episode of care.

**Layout:** PageHeader (primary "Admit patient"), `SegmentedControl` **Board / List**, and saved-view tabs: Active · Pending bed · ER arrivals · Elective (scheduled) · Discharged (last 30 days).

**Board view (`KanbanBoard`)** with columns that represent episode status:

`Pending admission` → `Awaiting bed` → `Admitted` → `In treatment` → `Ready for discharge` → `Discharged (today)`

Cards show the patient name, HID, admission type badge (Emergency in the critical style; Elective in info), department, attending, bed (or "No bed"), and LOS ("Day 2"). Dragging a card to the next column opens the required action (for example dragging to "Admitted" opens Assign Bed if no bed is assigned). Disallowed moves snap back with a tooltip explaining why.

**List view columns:** ADM ID, patient, type, source (ER / OPD / Direct / Transfer), department, attending, ward/bed, admitted at, expected discharge, LOS, status, actions (`ActionMenu`: Open, Assign bed, Transfer, Assign staff, Start discharge, Cancel admission).

**Filters:** Type, Department, Ward, Attending, Status, Admitted date range, Payer.

**ER arrivals tab:** a live list from the simulator: arrival time, patient, complaint, ESI level, assessed by, disposition (Pending / Admit recommended / Discharged from ER). "Admit" on a row with "Admit recommended" opens the New Admission wizard prefilled.

---

### 3.7 New Admission (wizard) — `/app/hms/admissions/new`

**Purpose:** convert an ER, OPD, or direct request into an inpatient admission, with a bed and a care team.

**Steps:**

| Step | Content |
|------|---------|
| 1. Patient | `PatientSearch` (prefilled when launched from a patient). Shows the patient summary card, insurance with eligibility status (warning `InlineAlert` if not verified, with a "Verify now" button) |
| 2. Admission details | `RadioCards` Admission type: **Emergency** / **Elective** / **Day care** / **Transfer in**. Source (ER, OPD, Direct, Transfer), Admitting department* (for example Cardiology), Admitting diagnosis* (ICD-10 `Combobox`, for example I20.9 Angina / R07.9 Chest pain), Reason for admission (textarea), Recommended by (ER physician `ProviderPicker`), Expected LOS (days), Requested bed type* (General, Semi-private, Private, ICU, CCU, Isolation), Isolation needs (None / Contact / Droplet / Airborne), Special needs (oxygen, telemetry, bariatric) |
| 3. Bed assignment | An embedded **mini Bed Board** filtered to beds matching the requested type and isolation (for example CCU vacant beds). Each bed is a selectable tile showing the room/bed number, gender restriction, features, and readiness. Selecting a tile shows a confirmation card: "CCU · Room 204 · Bed B · Ready". If no bed matches: an `InlineAlert` with "Add to bed waitlist" or "Choose alternate ward" |
| 4. Care team | Attending physician* (`ProviderPicker`; defaults to the on-call cardiologist from the roster), Primary nurse* (nurses on duty in the selected ward, from the roster), Consultants (multi), Care coordinator. The roster widget shows who is on shift now |
| 5. Financial | Payer/self-pay, package selection (optional, from Billing Packages, for example "Cardiac observation 3-day package"), deposit amount, collection method (cash, card, insurance guarantee), "Generate admission estimate" (shows an estimate breakdown) |
| 6. Review and confirm | Summary, consent for admission (`SignaturePad`), "Print admission form" toggle. Primary: **Admit patient** |

**On success:** the bed is marked Occupied on the Bed Board (live), the admission card appears in "Admitted", the attending and nurse get notifications, an EHR inpatient encounter is created (visible in the EHR chart), and a toast reads "Aaron Adams admitted to CCU · 204-B · ADM-20931 · Open admission".

---

### 3.8 Admission Detail (Episode of Care) — `/app/hms/admissions/:admissionId`

**Purpose:** track the patient's status, location, team, and activity from admission to discharge.

**Layout:** `PatientBanner`; header showing ADM ID, a status badge, and `StatusPipeline`: Admitted → In treatment → Discharge planned → Discharge cleared → Discharged. Actions: Transfer bed, Update care team, Start discharge (primary when status is "In treatment"), `ActionMenu` (Print face sheet, Cancel admission, Mark LAMA — left against medical advice).

**Tabs:**

| Tab | Content |
|-----|---------|
| Overview | Cards: Admission details (type, source, department, diagnosis, admitted at, expected discharge, LOS counter), Location (ward/room/bed with transfer history), Care team (attending, nurse, consultants with roles and contact icons), Insurance and package, and "Clinical snapshot" (latest vitals and active orders, read from the EHR, with an "Open chart" link) |
| Timeline | `Timeline` of every episode event: registration, ER assessment, admission, bed assignment, orders placed, staff assigned, transfers, procedures, discharge steps. Filter by event type |
| Bed and transfers | Current bed, transfer history table, and a "Transfer" button (modal: reason, target ward, `SlotPicker`-style bed tile chooser, effective time). The old bed goes to "Cleaning" |
| Care team | Editable list. "Assign staff" modal: role (Attending, Nurse, Consultant, Dietitian, Physiotherapist), person (filtered by on-duty roster), shift, start date |
| Charges | Running charges for this episode (room per day, procedures, pharmacy, lab), with a "Running total" and "Add charge" (modal: charge master item `Combobox`, quantity, date, ordering provider). Links to the invoice |
| Documents | Admission form, consents, discharge summary (once created) |

---

### 3.9 Bed and Room Board — `/app/hms/beds`

**Purpose:** allocate wards, rooms, and beds, and track occupancy, transfers, housekeeping readiness, and isolation needs, all in real time.

**Layout:**

```
PageHeader: Bed and Room Board     [Waitlist (3)] [Ward setup] [Assign bed ▸primary]
Summary strip: Total 320 · Occupied 248 · Reserved 6 · Cleaning 11 · Vacant 49 · Blocked 6   (each is a filter toggle)
Filters: Ward ▾  Bed type ▾  Gender ▾  Isolation ▾  Search patient/bed
┌ Ward: CCU (12 beds · 10 occupied) ─────────────────────────────────────────── collapse ▾ ┐
│ Room 201        Room 202        Room 203        Room 204                                   │
│ [A ● AA  D3]    [A ○ Vacant]    [A ◐ Cleaning]  [A ● JM D1]  [B ● AA → Aaron Adams D2]     │
│ [B ● RT  D6]    [B ⦸ Blocked]   [B ○ Vacant]                                               │
└────────────────────────────────────────────────────────────────────────────────────────────┘
┌ Ward: ICU … ┐ ┌ Ward: Med-Surg A … ┐ …
```

**Bed tile (96×72px):** bed label, state color/icon per the design system bed palette, patient initials and day-of-stay for occupied beds, an isolation icon (`Biohazard`), a gender icon for restricted rooms, and an "Expected discharge today" amber corner flag. A hover `Popover` shows the patient name, attending, admitted date, and expected discharge.

**Click a bed:**

- **Vacant** → "Assign bed" modal (patient from "Pending bed" list or search, effective time).
- **Occupied** → bed drawer: patient summary, admission link, actions **Transfer**, **Mark for discharge**, **Swap beds**.
- **Cleaning** → drawer showing the housekeeping task (requested at, assigned to, status) with a **Mark ready** button (state → Vacant, toast "Bed 203-A ready").
- **Blocked** → reason (maintenance / isolation / staffing), expected available time, and **Unblock**.

**Alternative views (`SegmentedControl`):** **Board** (above), **Floor plan** (a simplified SVG room layout per ward with the same tile states), and **List** (`DataTable` of beds: ward, room, bed, type, state, patient, since, housekeeping status).

**Waitlist drawer:** patients waiting for a bed, with priority (Emergency first), requested type, waiting time, and "Assign" (opens the bed chooser filtered by the requested type).

**Housekeeping panel (tab "Housekeeping"):** a queue of beds in Cleaning with turnaround timers; overdue (> 60 min) uses the critical style. Each row has Assign cleaner and Mark ready.

**Real-time behavior:** admissions, transfers, and discharges anywhere in the app update the tiles immediately. Discharged beds turn to Cleaning automatically.

---

### 3.10 Wards, Rooms and Beds Setup — `/app/hms/beds/setup`

**Purpose:** configure the physical structure used by the Bed Board.

**Layout:** a three-pane master-detail. The left `Tree` lists Building → Floor → Ward → Room. The center shows details of the selected node. The right shows beds in the selected room.

- **Ward form:** name, code, department, floor, ward type (General, ICU, CCU, Maternity, Pediatric, Isolation), gender policy, nurse station phone, and daily room charge per bed type (links to the charge master).
- **Room form:** number, room type (Private, Semi-private, General), features (oxygen, monitor, bathroom), and isolation capable (toggle).
- **Bed form:** label (A/B/C), bed type, status (Active / Blocked with reason), and equipment.
- Actions: "+ Add ward / room / bed", Duplicate room, and Deactivate (blocked if occupied, with an explanation).

---

### 3.11 Doctor and Staff Directory — `/app/hms/staff`

**Purpose:** maintain provider and staff profiles, specialties, and departmental assignments.

**Layout:** PageHeader (primary "Add staff member"), `SegmentedControl` Cards / Table, filters: Staff type (Doctor, Nurse, Technician, Admin, Support), Department, Specialty, Status (Active, On leave, Inactive), On duty now (toggle).

**Card view:** `EntityCard` per person: photo/initials, name + credentials, specialty, department, an on-duty indicator (green dot "On duty until 7:00 PM"), a credentialing status dot (from module 16; non-Active shows a `Lock` icon with the tooltip "Not schedulable — credentialing pending"), and quick actions (Call, Message, View roster).

**Table columns:** name, staff ID, type, specialty, department(s), phone, extension, status, credentialing status, and actions.

**Add staff member modal (`lg`):** sections Personal (name, gender, DOB, photo), Professional (staff type, designation, specialty, sub-specialty, qualifications, registration/NPI number), Assignment (primary department, additional departments, reporting manager, joining date, employment type), and Contact. Saving a doctor prompts: "Start credentialing for this provider?" → links to the module 16 onboarding wizard.

---

### 3.12 Staff Profile — `/app/hms/staff/:staffId`

**Tabs:** **Profile** (details, edit), **Schedule** (this person's roster for 4 weeks, read from Duty Roster, plus an OPD schedule template: weekdays × session times × slot length, editable), **Assignments** (current inpatients as attending/nurse, departments), **Leave** (leave requests table, "Request leave" modal, approve/reject for admin), **Credentials** (read-only summary from module 16 with a link), and **Activity** (recent admissions handled, OPD visits).

---

### 3.13 Duty Roster — `/app/hms/roster`

**Purpose:** plan and view shifts by department.

**Layout:** a week grid. Rows are staff (grouped by department with collapsible headers); columns are the 7 days. Each cell shows shift chips: **M** Morning 7–3 (info), **E** Evening 3–11 (warning), **N** Night 11–7 (neutral dark), **OFF**, **LEAVE** (hatched), **ON-CALL** (red outline).

- Toolbar: department filter, week navigator (◀ This week ▶), "Copy last week", "Auto-fill from template", "Publish roster" (primary; locks the week and notifies staff), Export PDF.
- Click a cell → a popover to choose a shift or Off/Leave/On-call. Drag a chip to another cell to swap (confirm).
- **Coverage row** at the bottom of each department: required vs assigned per shift (for example "Nurses M 6/6 ✓ · E 5/6 ⚠ · N 3/4 ⚠"), with gaps in the warning style.
- **Conflicts:** double shifts or a rest period under 8h show a red corner flag with an explanation tooltip; publishing is blocked until resolved or overridden with a reason.
- "Today" mode (`SegmentedControl` Week / Today): a list of who is on duty now per department; this feeds the Admission care-team picker.

---

### 3.14 Departments — `/app/hms/departments`

`DataTable`: department name, code, type (Clinical / Support / Administrative), head of department, number of doctors/nurses, wards linked, OPD enabled (toggle), and status. The "Add department" modal covers name, code, type, head (`ProviderPicker`), linked wards, OPD timing, and contact. A row click opens a drawer with the staff list and ward list.

---

### 3.15 Discharge Tracker — `/app/hms/discharges`

**Purpose:** see every patient moving toward discharge and what is blocking them.

**Layout:** saved views: Planned today · Planned tomorrow · Blocked · Completed today. `DataTable` columns: patient, ward/bed, attending, expected discharge, **checklist progress** (six mini step icons: Clinical clearance, Discharge summary, Medication reconciliation, Pharmacy return, Billing clearance, Follow-up booked; each gray / amber / green), blockers (text tags such as "Awaiting billing clearance"), and an "Open" button.

Filters: ward, attending, blocker type. KPI strip: Planned today 9 · Cleared 4 · Blocked 3 · Average discharge time 2h 40m.

---

### 3.16 Discharge Workspace — `/app/hms/discharges/:admissionId`

**Purpose:** coordinate clinical clearance, the discharge summary, the medication list, follow-up instructions, and bed release. This is Step 5–6 of the source example.

**Layout:**

```
PatientBanner
Header: Discharge — ADM-20931 · CCU 204-B · Day 3        Disposition: [Home ▾]   [Complete discharge ▸primary, disabled until checklist done]
┌ Discharge checklist (left 360px, sticky) ─┬ Working area (selected checklist item) ───────────────────┐
│ ✓ 1 Clinical clearance  Dr. Grant 10:05   │                                                           │
│ ✓ 2 Discharge summary   Signed 10:40      │  (form or document for the selected item)                 │
│ ◐ 3 Medication list     2 of 5 reconciled │                                                           │
│ ○ 4 Pharmacy return     Pending           │                                                           │
│ ○ 5 Billing clearance   Pending           │                                                           │
│ ○ 6 Follow-up & instr.  Not booked        │                                                           │
│ Progress ▓▓▓▓░░ 2/6                       │                                                           │
└───────────────────────────────────────────┴───────────────────────────────────────────────────────────┘
```

**Checklist items and their working areas:**

1. **Clinical clearance**: the attending confirms that the patient is fit for discharge (a toggle per criterion: vitals stable, pain controlled, mobility assessed, education completed) and enters discharge orders. "Clear for discharge" (physician role only; others see "Request clearance", which sends a notification).
2. **Discharge summary**: a structured editor with sections Admission reason, Hospital course, Procedures, Key results (pulled from the EHR/LIS, for example "ECG: sinus rhythm; Troponin peak 0.08 ng/mL"), Condition at discharge, and Diet / activity. It has an "Insert from chart" menu, is saved as a draft, and is signed via "Sign" (signature + timestamp). A preview is shown in `DocumentPreview`.
3. **Medication list (reconciliation)**: a table of home meds vs inpatient meds vs discharge meds, with an action per row (Continue / Stop / Change / New) and a reason. New prescriptions can be sent as e-Rx (opens the EHR e-prescribe modal).
4. **Pharmacy return**: a list of unused inpatient medications with quantities to return, and a "Pharmacy confirmed return" button (pharmacist role or a simulated confirmation).
5. **Billing clearance**: a summary of the running charges (room × 3 days, ECG, troponin, medications), deposit paid, insurance estimate, and patient balance. "Generate final bill" creates the invoice (3.18). "Mark billing cleared" is enabled once the invoice is finalized (paid or approved for insurance billing).
6. **Follow-up and instructions**: a "Book follow-up appointment" inline `SlotPicker` (department, doctor, date; for example Cardiology OPD with Dr. Grant in 7 days), patient instructions (templated text + editable: warning signs, when to call), and a "Send to Patient Portal" toggle.

**Complete discharge (enabled at 6/6):** a confirm modal with discharge date/time, disposition (Home, Home with services, Transfer, LAMA, Deceased), and transport. On confirm:

- Admission status becomes Discharged; the bed turns to **Cleaning** on the Bed Board (and becomes Vacant once housekeeping marks it ready).
- The discharge summary is filed in Documents and the EHR, and shared to the portal if the toggle is on.
- A **discharge alert** is sent to Care Management (module 13 TCM enrollment queue) for eligible diagnoses (for example CHF).
- Toast: "Aaron Adams discharged · Bed 204-B released for cleaning · Follow-up booked Dec 14".

---

### 3.17 Hospital Billing (Invoices) — `/app/hms/billing`

**Purpose:** generate itemized charges, invoices, and package billing.

**Layout:** KPI strip (Billed today, Collected today, Outstanding, Insurance pending). Saved views: Draft · Finalized · Partially paid · Paid · Insurance pending · Cancelled. `DataTable` columns: invoice no., patient, episode (ADM/OPD), invoice date, payer, gross, discounts, insurance share, patient share, paid, balance, status, and actions (View, Record payment, Print, Send to portal, Cancel).

Primary: "New invoice" (modal: patient + episode → creates a draft from the episode's running charges).

---

### 3.18 Invoice Detail — `/app/hms/billing/:invoiceId`

**Layout:** left 2/3 is an invoice editor; right 1/3 is a summary and payments.

- **Line items table:** date, category (Room, Procedure, Pharmacy, Laboratory, Imaging, Consultation, Consumables), code, description, qty, unit price, discount, amount. "Add item" uses a charge master `Combobox`. When the episode has a **package**, package-covered items show a "Package" tag at $0, with the package fee as one line and items beyond the package listed as "Excess".
- **Grouping toggle:** Itemized / By category.
- **Summary card:** gross, discounts (with an approval request if over 10%), insurance estimate, deposit applied, patient payable, and paid to date.
- **Payments card:** payment history, and "Record payment" (modal: amount, method: cash / card / insurance / bank transfer, reference, date). The card option uses the test card flow.
- **Actions:** Finalize invoice (locks lines; confirm), Print (`DocumentPreview` with the hospital letterhead), Send to Patient Portal (appears in portal Billing), and "Create insurance claim" (→ RCM claim prefilled).

**Practical example output:** Aaron Adams's invoice shows CCU room charges × 3 days, ECG, troponin tests, cardiology consultation, and medications, with the totals.

---

### 3.19 Billing Packages and Charge Master — `/app/hms/billing/packages`

`Tabs`: **Charge master** (`DataTable`: code, description, category, department, price, effective date, status; inline edit; import CSV) and **Packages** (cards: package name, inclusions list, LOS days, price, excess rules; the "Create package" modal lets you pick included items with quantities, set a price, and set validity).

---

### 3.20 Hospital Reports — `/app/hms/reports`

**Purpose:** operational and financial hospital reports.

**Layout:** a report library on the left (grouped list) and a report viewer on the right. The viewer header has a `DateRangePicker`, Department filter, Ward filter, "Compare to previous period" toggle, and Export (PDF, Excel, CSV) / Schedule (modal: frequency, recipients, format).

| Group | Reports (each = chart + table) |
|-------|-------------------------------|
| Operational | Daily census, Bed occupancy % by ward (heatmap by day), Average length of stay by department, Admissions by source/type, Discharges by disposition, Bed turnaround time, ER-to-admission time, OPD visits by department/doctor, No-show rate |
| Staffing | Staff on duty vs required, Overtime and shift coverage gaps |
| Financial | Revenue by department, Revenue by category (room, pharmacy, lab…), Collections vs billed, Outstanding by payer, Package vs actual cost |

Every report supports drill-down: clicking a bar or row opens the underlying list (for example admissions for that department).

---

## 4. End-to-end workflow in the UI — "Emergency Admission to Discharge"

Persona switches are noted per step. The Scenario Launcher seeds Aaron Adams at Step 1.

| Source step | Screen and exact interaction | Visible result |
|-------------|------------------------------|----------------|
| 1. Front desk registers an ER arrival and creates a unique hospital ID | As **Front desk**: HMS Dashboard → ER arrivals feed shows "Unidentified male, chest pain, ESI 2" → **Register** → Register Patient in **Emergency quick registration** mode → enter Aaron Adams, 58, M, chief complaint "Chest pain" → **Register patient** | Modal shows `HID-2026-004512`; wristband preview printed; record flagged "Incomplete — complete within 24h" |
| 2. ER physician assesses and recommends admission under Cardiology | As **Physician (Dr. Carter)**: Admissions → **ER arrivals** tab → open Aaron Adams → set disposition **Admit recommended**, department Cardiology, note "Rule out ACS" | Row shows "Admit recommended" (info badge); the front desk sees a notification |
| 3. Admission desk confirms CCU bed and assigns Room 204 / Bed B | As **Front desk**: click **Admit** on the ER row → New Admission wizard (prefilled) → Admission type Emergency, requested bed type CCU → Bed step shows CCU vacant beds → select **204-B** → continue | Bed tile 204-B turns Occupied with "AA D1"; the admission appears in "Admitted" |
| 4. Attending and nursing staff assigned; orders and vitals begin | In the wizard's Care team step: attending **Dr. Michael Grant** (on call), primary nurse **Nina Patel** → **Admit patient**. Then open the Admission Detail → **Open chart** | Notifications to Dr. Grant and Nina Patel; the EHR inpatient encounter shows vitals and orders (ECG, troponin) seeded on the timeline |
| 5. Discharge checklist completed (pharmacy return, billing clearance, summary) | On Day 3, as **Physician**: Discharge Tracker → Aaron Adams → Discharge Workspace → Clinical clearance ✓ → Discharge summary → Sign ✓ → Medication list reconciled ✓. As **Pharmacist** (role switch): Pharmacy return → Confirm ✓. As **Biller**: Billing clearance → **Generate final bill** | Checklist progresses to 5/6; invoice `INV-2026-00871` created |
| 6. Final bill generated; bed marked vacant; follow-up booked | Biller finalizes the invoice (room × 3 days + ECG + medications) and marks billing cleared → Follow-up item: book Cardiology OPD with Dr. Grant in 7 days → **Complete discharge** | Admission Discharged; bed 204-B → Cleaning → (housekeeping Mark ready) → Vacant; follow-up appointment visible in OPD Appointments; invoice in Billing; TCM referral appears in Care Management |

## 5. Practical example demo script — City General Hospital, Mr. A (chest pain)

1. Open HMS Dashboard (City General Hospital) and note the census and the CCU occupancy bar.
2. Open Patient Profile for Aaron Adams → Visits tab shows: ER registration → CCU admission (204-B) → 3-day stay → discharge.
3. Open the Admission Detail → Timeline tab shows every step with timestamps.
4. Open the Discharge Workspace → the signed discharge summary in `DocumentPreview`.
5. Open the Invoice Detail → line items: CCU room × 3 days, ECG, troponin × 2, cardiology consults, medications; totals and payment status.

## 6. Mock data

| Entity | Seed |
|--------|------|
| Wards / rooms / beds | 320 beds across 9 wards (CCU 12, ICU 16, Med-Surg A 48, Med-Surg B 48, Maternity 32, Pediatrics 30, Isolation 10, Orthopedics 40, General 84); ≈77% occupied |
| Patients | 500 detailed patients; 248 currently admitted; Aaron Adams scenario |
| Staff | 140 (45 doctors, 70 nurses, 15 technicians, 10 admin) across 14 departments; 4-week roster pre-generated |
| Admissions | 2,100 historical (12 months) for reports; 21 today; ER arrivals simulator |
| OPD appointments | ≈180 per day across 12 departments |
| Charge master | ≈220 items; 8 packages (for example "Cardiac observation 3-day", "Normal delivery", "Appendectomy") |
| Invoices | 1,800 historical, mixed statuses |

## 7. Feature coverage checklist

| Source feature | Where it lives in the UI |
|----------------|--------------------------|
| Patient Registration and Management — demographics, emergency contacts, insurance, medical identifiers; active records across visits | 3.2 Registry, 3.3 Register Patient wizard (steps 1–5 + emergency mode), 3.4 Patient Profile (Visits, Admissions, Documents tabs; edit; merge) |
| Appointment and Admission Management — OPD visits, elective/emergency admissions, status during the episode | 3.5 OPD Appointments (calendar, queue, drawer), 3.6 Admissions board/list + ER arrivals, 3.7 New Admission wizard, 3.8 Admission Detail with `StatusPipeline` and Timeline |
| Bed and Room Management — allocate wards/rooms/beds; occupancy, transfers, housekeeping readiness, isolation | 3.9 Bed Board (tiles, floor plan, list, waitlist, housekeeping tab, transfer, isolation icons), 3.10 Setup, wizard step 3 |
| Doctor and Staff Management — profiles, specialties, duty rosters, departmental assignments | 3.11 Directory, 3.12 Staff Profile, 3.13 Duty Roster, 3.14 Departments, care team assignment in 3.7/3.8 |
| Discharge Management — clinical clearance, discharge summary, medication list, follow-up instructions, bed release | 3.15 Discharge Tracker, 3.16 Discharge Workspace (6-item checklist, completion releases the bed) |
| Hospital Billing and Reports — itemized charges, invoices, package billing, operational/financial reports | 3.8 Charges tab, 3.17 Invoices, 3.18 Invoice Detail (itemized + package), 3.19 Packages/Charge Master, 3.20 Reports, 3.1 Dashboard |

## 8. Acceptance criteria

- [ ] A patient can be registered in standard and emergency modes; duplicate detection triggers on a matching name and DOB; the HID is unique and shown with print options.
- [ ] OPD appointments can be booked, arrived, consulted, completed, rescheduled, cancelled, and marked no-show; the queue updates live.
- [ ] Admissions move through every status on the board, with guarded transitions.
- [ ] The New Admission wizard only offers beds matching the requested type and isolation; assigning a bed updates the Bed Board instantly.
- [ ] Bed transfers move the patient and set the old bed to Cleaning; Mark ready returns it to Vacant.
- [ ] The roster flags coverage gaps and conflicts; publishing locks the week; on-duty staff feed the care-team picker.
- [ ] Complete discharge is disabled until all 6 checklist items are done; completion releases the bed, files the summary, books the follow-up, and notifies Care Management.
- [ ] Invoices support itemized and package billing, discounts with approval, payments, finalisation, printing, portal sharing, and claim creation.
- [ ] Every report renders a chart and a table, supports the date range and filters, drills down, and exports to PDF/Excel/CSV.
- [ ] The Scenario Launcher runs the "Emergency Admission to Discharge" scenario end to end without dead ends.

## 9. Advanced capabilities

Every page in this module meets the [Advanced Experience Standard](../foundation/09-advanced-experience-standard.md): universal capabilities U1–U15 and the requirements of its archetype. The table adds the module-specific advanced features on top of section 3.

**Module-wide:** live census engine (admissions, transfers, discharges, and ER arrivals update every board, badge, and KPI within one refresh); length-of-stay prediction on every admitted patient (labeled "Predicted"); hospital-wide "Command center" presentation mode; comments and `@mentions` on admissions, discharges, and invoices.

| Page | Advanced functionality | Advanced UI |
|------|------------------------|-------------|
| 3.1 HMS Dashboard | Compare census and occupancy to yesterday and the same day last week; capacity forecast for the next 24/48/72h (expected admissions minus predicted discharges); bottleneck insights ("Med-Surg B at 96%, 3 discharges pending billing clearance") with one-click actions; widget customization | Command-center TV mode with auto-rotating panels; occupancy heat strip by ward and hour; animated census counter; per-widget "Updated" captions |
| 3.2 Patient Registry | Saved views with counts; advanced filter builder; duplicate-candidates view with match score; merge workflow with field-by-field pick; "Select all matching" bulk print of ID labels | Row expansion with allergies, active admission, and next appointment; completeness meter cells; favorites star; recently viewed strip |
| 3.3 Register Patient | Autosave draft and resume; insurance card OCR (simulated) that fills payer, member ID, and group; address autocomplete (mock); real-time duplicate score while typing; eligibility check inline | Live summary rail with completeness ring; photo capture with crop; wristband and ID card preview that updates as fields change; success screen with "Admit", "Book OPD", "Print wristband" |
| 3.4 Patient Profile | Unified journey timeline across ER, OPD, IPD, labs, pharmacy, and billing with type filters; related-records rail (EHR, claims, care plan); field-level change history; merge/unmerge history | Header with risk, allergies, and care gaps; tab counts; edit-in-place sections; face sheet print; presence chip |
| 3.5 OPD Appointments | Live queue with predicted wait time per department; no-show risk score per appointment; overbooking rules; waitlist auto-offer when a slot frees; bulk reschedule when a doctor is unavailable | Calendar and queue split view; wait-time rings; token display (TV mode) for the waiting area; drag-reschedule with conflict explanation |
| 3.6 Admissions | Kanban by status with WIP limits per stage; ER boarding time SLA chips; transfer requests between wards with approval; group by department or attending | Board / table toggle; aging chips; "3 new arrivals · Show" pill; swimlanes by priority |
| 3.7 New Admission | Bed recommendation ranked by type, isolation, gender policy, and proximity to the care team; pre-admission checklist; package suggestion from diagnosis; draft autosave | Interactive mini bed map in the bed step; live cost estimate rail; conditional steps (isolation, insurance pre-auth) |
| 3.8 Admission Detail | Predicted discharge date with confidence; daily care milestones; inter-ward transfer history; real-time charges running total; care team handoff notes | `StatusPipeline` header with next-step action; LOS ring vs expected; related-records rail; activity with diffs |
| 3.9 Bed and Room Board | Real-time bed state machine (Vacant → Reserved → Occupied → Cleaning → Vacant) with housekeeping SLA timers; predicted availability ("Bed 312-A likely free by 2 PM"); drag a patient to a bed to transfer with rule checks; isolation and gender rules | Floor plan with pinch-zoom and heat overlay; ward accordion with occupancy rings; presentation mode for the bed management office; state-change ripple |
| 3.10 Wards, Rooms and Beds Setup | Bulk create rooms and beds from a pattern ("Rooms 301–320, 2 beds each"); bed attributes (telemetry, isolation, bariatric); version history of layout changes | Tree view (ward → room → bed) with inline edit; change preview and impact summary before save |
| 3.11 Doctor and Staff Directory | Availability now (on duty, on call, off) from the roster; skills and privileges search; credential status from module 16 | Card / table toggle; presence dots; quick contact actions; group by department |
| 3.12 Staff Profile | Workload metrics (patients today, hours this week, overtime risk); privileges and credential expiry countdowns; schedule preview | Header with status and next shift; tabs with counts; activity timeline |
| 3.13 Duty Roster | Auto-fill draft from rules (minimum staffing, skill mix, rest hours) with explanations; coverage-gap and conflict detection; shift swap requests with approval; publish and lock with version history | Coverage heat map per hour; drag shifts on desktop, day list on phones; compare two weeks |
| 3.14 Departments | Department KPIs (census, LOS, revenue); head of department and escalation chain; service catalog | Cards with sparklines; drill to department dashboard; org chart view |
| 3.15 Discharge Tracker | Discharge-before-noon goal tracking; blocker analysis by checklist item; predicted discharges for tomorrow; bulk notify pharmacy and billing | Group by ward; checklist progress cells; SLA chips; insight card on the top blocker |
| 3.16 Discharge Workspace | Checklist with dependencies and owners; AI-drafted discharge summary (labeled, editable) from the admission record; medication reconciliation diff (admission vs discharge); follow-up booking with next available | Split workspace with document preview; pre-submit checklist blocking "Complete discharge"; signature with step-up MFA |
| 3.17 Hospital Billing (Invoices) | Aging buckets; payer vs patient responsibility split; bulk finalize and send; outstanding totals footer | Saved views with counts; currency totals; aging chips; row expansion with line items |
| 3.18 Invoice Detail | Package vs itemized comparison; discount approval workflow; payment plan setup; claim creation handoff to RCM with status | Invoice document preview; edit-in-place line items with running totals; activity with diffs |
| 3.19 Billing Packages and Charge Master | Price change scheduling with effective dates; package profitability from historical invoices; bulk price update by percentage with preview | Diff before save; version history; inline edit grid with validation |
| 3.20 Hospital Reports | Report builder (measure, dimension, filters); comparison periods; scheduled delivery; narrative summary | Drill-down chain with breadcrumbs; chart / table toggle; export PDF/Excel/CSV |

**Additional acceptance criteria**

- [ ] Census, occupancy, and bed states stay consistent across the dashboard, Bed Board, Admissions, and Discharge Tracker after any admission, transfer, or discharge.
- [ ] Bed recommendation never offers a bed that violates type, isolation, or gender rules, and explains why other beds were excluded.
- [ ] The roster auto-fill explains every unfilled shift and every rule it relaxed.
