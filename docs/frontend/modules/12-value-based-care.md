# Module 12 — ACO and Value-Based Care Management

> Source: reference document section 12. ACO and value-based care tools manage participating providers, attribution, HCC and risk adjustment, quality measures, care gaps, cost and utilization, and ACO performance.

Foundation documents apply to every page here: [design system](../foundation/02-design-system.md), [components](../foundation/03-component-library.md), [shell and routes](../foundation/04-app-shell-navigation-and-routing.md), [mock data](../foundation/05-mock-data-and-frontend-state.md), [motion](../foundation/07-motion-and-animation.md), [responsive](../foundation/08-responsive-design.md).

---

## 1. Module summary

| Item | Value |
|------|-------|
| Route base | `/app/aco` |
| Sidebar group / icon | Care / `Network` |
| Primary roles | ACO / Quality analyst (attribution, entities, quality, reports), Care manager and practice navigators (opportunity worklist), Physician (HCC queries, documentation, own scorecard), Biller / Coder (HCC coding status), Executive (dashboard and reports, read-only) |
| Default facility | Summit Health ACO (`ACO-SUM`: 12,400 attributed lives, 3 TINs, 86 participating providers) |
| Sidebar pages | Dashboard · Entities & Participants · Attribution · HCC & Risk Adjustment · Quality · Opportunities · Cost & Utilization · Reports |
| Badges | Opportunities (Priority 1 opportunities not yet actioned), HCC & Risk Adjustment (items documented and waiting for coding) |

**Module-specific components:**

| Component | Description |
|-----------|-------------|
| `PerformanceYearSelect` | Header select "Performance year 2026 ▾" with an "Claims through Oct 31, 2026" data-currency caption. Persisted in `?py=` |
| `EntityScopeSelect` | "Scope: Summit Health ACO ▾" listing the ACO, each TIN, and (searchable) providers. Every KPI and chart on the page follows it; persisted in `?scope=` |
| `HccChip` | `Tag` with HCC number, short label, and RAF weight, for example "HCC 238 · AF · 0.299" |
| `OpportunityStatusPipeline` | `StatusPipeline` variant: Open → Scheduled → Documented → Coded / Closed, with the alternate end state "Not supported" |
| `ClaimsLagBadge` | Small info `Tag` "Claims lag 45 days" next to cost and utilization numbers |

**Module-specific statuses** (added to `src/config/statuses.ts`): `Documented` = Warning (clinician note signed, awaiting coding), `Coded` = Success, `Not Supported` = Neutral, `Near Target` = Warning (within 5 points of target), `Below Target` = Critical (filled), `Excluded` = Neutral. Reused: `Open`, `Scheduled`, `Closed`, `Met`, `Active`, `Pending`, `Inactive`, `Verified`, `Needs Info`, `Draft`, `Approved`, `Pending Review`.

---

## 2. Page map

| # | Page | Route | Features covered | Roles |
|---|------|-------|------------------|-------|
| 3.1 | ACO Performance Dashboard | `/app/aco` | ACO Performance Reporting (summary), all features at a glance | Analyst, executive, physician, care manager |
| 3.2 | ACO Entities, TINs and Participants | `/app/aco/entities` | ACO and Provider Management | Analyst, executive (read) |
| 3.3 | ACO Entity Detail | `/app/aco/entities/:entityId` | ACO and Provider Management | Analyst, executive (read) |
| 3.4 | Patient Attribution | `/app/aco/attribution` | Patient Attribution | Analyst, care manager (read) |
| 3.5 | HCC and Risk Adjustment | `/app/aco/hcc` | HCC and Risk Adjustment | Analyst, physician, biller / coder |
| 3.6 | Patient HCC Review | `/app/aco/hcc/:patientId` | HCC and Risk Adjustment | Physician, analyst, biller / coder |
| 3.7 | Quality Measure Tracking | `/app/aco/quality` | Quality Measure Tracking | Analyst, physician, executive |
| 3.8 | Care Gap and Opportunity Worklist | `/app/aco/opportunities` | Care Gap Management | Care manager, analyst, practice staff |
| 3.9 | Cost and Utilization | `/app/aco/cost` | Cost and Utilization Analysis | Analyst, executive |
| 3.10 | ACO Performance Reports | `/app/aco/reports` | ACO Performance Reporting | Analyst, executive |

Executives see aggregate pages without patient-level tables; any patient list opened by an executive shows masked identifiers (`EyeOff` + "Masked" badge). Physicians see HCC, quality, and opportunity rows only for their own attributed patients.

---

## 3. Page specifications

### 3.1 ACO Performance Dashboard — `/app/aco`

**Purpose:** the home page for the ACO. It shows whether the organization is on track for shared savings by combining attributed lives, spend against benchmark, quality, wellness visit completion, and risk score capture.

**Entry points:** sidebar "ACO → Dashboard", Home quick-launch tile for analysts and executives, link from Analytics Executive Overview.

**Layout:**

```
PageHeader: ACO Performance     [PerformanceYearSelect: PY 2026 ▾] [EntityScopeSelect: Summit Health ACO ▾]   [Export]  [Open reports ▸primary]
Caption: Claims through Oct 31, 2026 · Attribution: ATT-2026-12 · Refreshed 6:00 AM
┌ KPI row (6) ───────────────────────────────────────────────────────────────────────────────────────────────┐
│ Attributed lives 12,400 ▲186 │ PMPM $1,042 vs benchmark $1,086 ▼4.1% │ Shared savings projection $2.88M │ Quality composite 88.0% │ AWV rate 42.0% │ RAF capture 96.0% │
├──────────────────────────────────────────────────┬─────────────────────────────────────────────────────────┤
│ PMPM trend vs benchmark (LineChart, dashed       │ Shared savings projection (waterfall: benchmark spend →   │
│ benchmark line, monthly, ClaimsLagBadge)         │ actual spend → gross savings → quality-adjusted share)    │
├──────────────────────────────────────────────────┼─────────────────────────────────────────────────────────┤
│ Quality by measure group (BarChart vs target)    │ AWV completion by TIN (BarChart with 70% target line)     │
├──────────────────────────────────────────────────┼─────────────────────────────────────────────────────────┤
│ RAF capture progress by TIN (ProgressCell table) │ Utilization snapshot (StatTiles: ED /1,000, IP /1,000,    │
│                                                  │ 30-day readmission, post-acute days)                      │
├──────────────────────────────────────────────────┴─────────────────────────────────────────────────────────┤
│ Open opportunities (AWV 850 · TCM 37 · HCC recapture 1,126 · HCC suspects 804 · ACP 410 · Fall risk 322)   │
│ Needs attention (3 InsightCards)                                                                            │
└─────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Components and behavior:**

- **KPI cards** (`KpiCard`, each with a sparkline and click-through): Attributed lives → Attribution; PMPM → Cost and Utilization (delta green because below benchmark is favorable); Shared savings projection → Reports (shared-savings report); Quality composite → Quality Measure Tracking; AWV rate (616 of 1,466 in the AWV outreach population, target 70%) → Opportunities filtered to AWV; RAF capture (average RAF 1.018 documented vs 1.060 expected) → HCC and Risk Adjustment.
- **Shared savings projection** card: benchmark spend $161.60M, actual spend $155.05M, gross savings $6.55M (savings rate 4.1%, minimum savings rate 2.0% met), sharing rate 50%, quality adjustment 88.0%, **projected shared savings $2.88M** (range $2.4M to $3.3M from a "what if PMPM moves ±1%" `Slider`). An info `Popover` explains the formula and says "Projection only. Final results come from CMS reconciliation."
- **PMPM trend** monthly for PY2026, actual vs benchmark, with the last three months labeled "Incomplete (claims lag)".
- **Quality by measure group** shows rates against target for Preventive, Chronic condition, Utilization, and Patient experience groups. Click a bar → Quality Measure Tracking filtered to that group.
- **AWV completion by TIN:** Sunrise Family Clinic 46.1%, Riverside Medical Group 38.9%, Lakeside Community Health Partners 40.4%. Click → Opportunities filtered to that TIN.
- **RAF capture by TIN:** Sunrise 97.0%, Riverside 94.7%, Lakeside 96.1%, each with open HCC opportunity count.
- **Needs attention** `InsightCard`s (rule-based): (1) "850 attributed members have no wellness visit this year. 214 are Tier 1 or 2." **Open worklist**. (2) "Riverside Medical Group RAF capture is 1.3 points below the ACO." **Open HCC list**. (3) "ED visits per 1,000 are 3% above benchmark." **Open utilization**.
- Dismissing a card hides it for the session and writes a preference.

**States:** skeletons per card; `ErrorState` per card with Retry; if an entity scope has no data for the year, an `EmptyState` is shown. Executives see all cards; analysts also see "Data quality" warnings (for example "Claims feed from Horizon is 2 days late").

---

### 3.2 ACO Entities, TINs and Participants — `/app/aco/entities`

**Purpose:** manage the ACO entity, its TINs and practices, and every participating provider ("ACO and Provider Management").

**Layout:** header with primary **Add participant**, secondary **Add TIN / practice**. `SegmentedControl` **Table / Tree**, and `Tabs` **Entities** and **Participants**.

**Entities tab (table view):**

| Column | Content |
|--------|---------|
| Entity | Name with type icon (ACO or TIN), expandable row |
| Type | `Tag`: ACO / TIN / Practice location |
| TIN | Tax ID in monospace, for example `82-4410021` |
| Participants | Provider count (86 for the ACO) |
| Attributed lives | Count |
| PMPM | `CurrencyCell` with favorable / unfavorable delta vs benchmark |
| Quality | Composite score |
| AWV / RAF capture | Two small `ProgressCell`s |
| Status | `StatusBadge`: Active, Pending, Inactive |
| Actions | `ActionMenu`: Open, Edit, View participants, Deactivate (confirm with effective date) |

**Seeded entities:**

| Entity | TIN | Providers | Lives | PMPM | Quality | AWV | RAF capture |
|--------|-----|-----------|-------|------|---------|-----|-------------|
| **Summit Health ACO** (`ACO-SUM`) | — | 86 | 12,400 | $1,042 | 88.0% | 42.0% | 96.0% |
| Sunrise Family Clinic (`TIN-4410021`) | `82-4410021` | 36 | 5,000 | $981 | 90.1% | 46.1% | 97.0% |
| Riverside Medical Group (`TIN-4410378`) | `82-4410378` | 28 | 4,300 | $1,128 | 86.4% | 38.9% | 94.7% |
| Lakeside Community Health Partners (`TIN-4410592`) | `82-4410592` | 22 | 3,100 | $1,022 | 87.0% | 40.4% | 96.1% |

**Tree view:** ACO → TIN → practice location → provider, with count badges at each level and a drag handle to move a provider between TINs (confirm; effective date required).

**Participants tab (`DataTable`):** columns: `ProviderCell` (name, credentials, specialty, credentialing status dot), NPI, TIN, Role (Primary care / Specialist), Attribution-eligible (check), Attributed lives, Quality score, PMPM (risk-adjusted), AWV rate, Participation (start and end dates), Status, Actions (`ActionMenu`: View scorecard, Edit, Change TIN, Terminate participation). **Saved views:** All · Primary care · Specialists · Pending · Inactive · Below quality target. **Filters:** TIN, specialty, role, status, credentialing status. Seeded names include Dr. Anil Rao, Dr. Lisa Chen, Dr. Priya Shah, Dr. Marcus Webb, Dr. Olivia Reed, Dr. Tom Hale (Sunrise) and Dr. Michael Grant (Cardiology, Riverside, specialist, not attribution-eligible).

**Add participant (modal `lg`):**

| Field | Validation and behavior |
|-------|-------------------------|
| Provider* | `ProviderPicker`. Providers whose credentialing status is not **Active** (for example Dr. Emily Evans) show a `Lock` and cannot be selected; the tooltip reads "Not eligible: credentialing pending" with a link to the credential file in module 16 |
| TIN / practice* | `Select` of the ACO's TINs |
| Role* | `RadioCards`: Primary care (attribution-eligible) / Specialist |
| Participation start* | `DatePicker`; a warning `InlineAlert` explains that changes after the participant-list deadline take effect next performance year |
| NPI | Read-only from the provider record; duplicate NPI in the ACO shows a field error |
| Notes | Optional |

Result: toast "Dr. Priya Shah added to Sunrise Family Clinic · Participant list updated · View". The ACO provider count increments and the change is audited.

**Add TIN / practice (modal `md`):** legal name*, TIN* (format `NN-NNNNNNN`), type, address, group NPI, contact, effective date. **Terminate participation** (`ConfirmDialog`, required reason and effective date; attributed members of that provider show "Reattribution needed" in Attribution).

**Empty state:** "No participants yet" with **Add participant**.

---

### 3.3 ACO Entity Detail — `/app/aco/entities/:entityId`

**Purpose:** one entity's contract, roster, and performance. `:entityId` is `ACO-SUM` or a `TIN-…` ID.

**Layout:** PageHeader (entity name, type `Tag`, `StatusBadge`; primary **Edit entity**, secondary **Export scorecard**), a KPI strip (Lives, PMPM vs benchmark, Quality, AWV, RAF capture, Participants), and `Tabs`:

| Tab | Content |
|-----|---------|
| Overview | `DescriptionList` (legal name, TIN, address, group NPI, performance year, effective dates, contact) plus a small PMPM and quality trend |
| Participants | The participants `DataTable` from 3.2 scoped to this entity, with Add participant and Terminate actions |
| Locations | For TINs: practice locations (Sunrise: Main, Northside, Lakeview) with address, hours, lives, providers |
| Contract and benchmarks | Contract name and track (MSSP-style, demo simplified to one benchmark for all 12,400 lives), benchmark PMPM $1,086, minimum savings rate 2.0%, sharing rate 50%, quality gate, risk-adjustment model (CMS-HCC V28), attribution sources (Medicare FFS roster 9,300; Horizon Health Plan Medicare Advantage 3,100). Analysts can edit with a reason; each edit is versioned |
| Performance | `ChartCard`s: PMPM vs benchmark, quality by measure, AWV and RAF capture, utilization; "Compare with" `Select` (ACO, other TINs) |
| Documents | `FileDropzone` and list: participation agreement, TIN certificate, data use agreement; each opens `DocumentPreview` |
| Activity | `Timeline` of participant changes, contract edits, and attribution loads |

For `ACO-SUM` the Overview also shows a TIN comparison table (three rows) with Heatmap shading for each metric.

---

### 3.4 Patient Attribution — `/app/aco/attribution`

**Purpose:** show who the ACO is accountable for, load the attribution file for the performance year, and track month-to-month adds and drops ("Patient Attribution"). Step 1 of the end-to-end example.

**Layout:** header (`PerformanceYearSelect`, primary **Upload attribution file**, secondary Export). KPI strip: Attributed lives 12,400, Added this month 312, Dropped this month 126, Net +186, Prior file 12,214 (Nov). `Tabs`: **Roster** · **Month-to-month changes** · **File history**.

**Roster tab (`DataTable`, virtualized):**

| Column | Content |
|--------|---------|
| Member | `PatientCell` (identifier masked for roles without PHI; the Medicare ID shows the last 4 only) |
| TIN / attributed provider | TIN and `ProviderCell` |
| Basis | "Plurality of primary care visits", "Voluntary alignment", "Payer roster" |
| Source | Medicare FFS (CMS roster) / Horizon Health Plan MA |
| Effective / term date | `DateCell` |
| Change | `StatusBadge`: Active, Added (this month, info), Dropped (neutral) |
| RAF and tier | Score and `RiskBadge` |
| AWV status | Done / Missing |
| Last PCP visit | Date |

**Saved views:** All · Added this month · Dropped this month · Missing AWV · Tier 1–2 · No PCP visit in 12 months. **Filters:** TIN, provider, source, tier, age band, status. **Search:** name, member ID.

**Attribution detail (`Drawer`, 720px, row click):** tabs **Summary** (demographics, coverage, attributed TIN and provider, basis, effective dates), **Basis** (the qualifying visits table with date, provider, allowed amount, and the plurality calculation, for example "Dr. Anil Rao: 3 of 5 qualifying visits, 61% of allowed charges"), **History** (`Timeline` of attribution episodes, TIN changes, adds and drops with reason codes), **Clinical** (RAF, HCCs, open opportunities, quality gaps) and links "Open HCC review", "Open chart". Actions: **Reassign provider** (analyst; modal with reason, effective date), **Flag for review** (adds a note and a task).

**Month-to-month changes tab:** a waterfall `BarChart` (Prior 12,214 → Adds +312 → Drops −126 → Current 12,400) and a 12-month net lives `LineChart`. Two `DataTable`s with reason codes. **Adds (312):** new plurality of visits 190, new enrollment 122. **Drops (126):** moved out of service area 31, switched practice or ACO 58, deceased 9, lost eligibility 28. Clicking a reason filters the roster to those members. By TIN: a table of lives, adds, drops, and net.

**File history tab:** `DataTable` of loads: file name, source, performance year, rows, accepted, rejected, loaded by, date, status (`StatusBadge` Verified or Needs Info), "Download error report", "View summary", and **Roll back** (analyst only, `ConfirmDialog` requiring the word ROLLBACK).

**Upload attribution file (full-page wizard at `?view=upload`, `FormStepper`, Step 1 of the end-to-end example):**

| Step | Content | Validation and behavior |
|------|---------|--------------------------|
| 1. File | `FileDropzone` (CSV, XLSX, or pipe-delimited TXT, up to 50 MB; sample file link). Fields: Performance year*, Source* (Medicare FFS CMS roster / Horizon Health Plan MA), File period*, Effective date* | File type and size checked; seeded sample name `ATTRIB_PY2026_Q4.csv` loads with a simulated 100% upload bar |
| 2. Column mapping | Table of detected columns mapped to required fields: Member ID*, Last name*, First name*, DOB*, Sex*, ZIP*, Attributed TIN*, Attributed NPI*, Effective date*, Term date, RAF score. Auto-mapping with confidence; user can remap with a `Select` | All required fields must be mapped to continue; unmapped required fields show an error |
| 3. Validation | A progress bar runs the mock validator (about 2 seconds) then shows results: **Rows in file 12,462 · Valid 12,400 · Rejected 62**. Rejected breakdown: duplicate member IDs 28, unknown TIN 17, invalid date of birth 11, missing member ID 6. Warnings: 41 members with ZIP outside the service area. Buttons: **Download error report** (CSV), **Fix and re-upload**, or continue with valid rows | A critical-style `InlineAlert` is shown only if rejected rows exceed 5% of the file (blocks continuing until acknowledged) |
| 4. Summary | Compare with the prior file: 12,214 → **12,400** (312 adds, 126 drops), breakdown by TIN (5,000 / 4,300 / 3,100), by source (9,300 / 3,100), by risk tier, and members whose provider is not on the participant list ("Reattribution needed: 14") | Review only |
| 5. Publish | Confirm effective date, optional "Notify care managers and practice managers" toggle, **Publish attribution** (primary) | Creates snapshot `ATT-2026-12`; toast "Attribution loaded · 12,400 lives · 312 added · 126 dropped · View roster"; the dashboard, opportunity engine, and quality denominators recalculate; an entry "Attribution file ATTRIB_PY2026_Q4.csv · 12,400 accepted · 62 rejected" is written to the Integration Message Log |

Progress is kept as a draft ("Resume draft" banner) if the user leaves. **Empty state** (no attribution loaded): "Load your attribution file to begin" with **Upload attribution file**.

---

### 3.5 HCC and Risk Adjustment — `/app/aco/hcc`

**Purpose:** find, work, and track HCC recapture and suspect opportunities so documented risk matches patient illness ("HCC and Risk Adjustment"). An **HCC recapture** is a condition coded last year but not yet documented this year. An **HCC suspect** is a condition suggested by evidence (labs, medications, claims, problem list) but never diagnosed. Suspects are reviewed by a clinician; nothing is coded without a face-to-face assessment.

**Layout:**

```
PageHeader: HCC and Risk Adjustment     [EntityScopeSelect]  [Model: CMS-HCC V28 ▾]    [Export]
KPI row: Open opportunities 1,930 (Recapture 1,126 · Suspects 804) │ Potential RAF impact +0.042 │ Scheduled 188 │ Documented, awaiting coding 64 │ Coded this year 2,412 │ Not supported 233
Tabs: Opportunities | Workflow board | By provider | Methodology
Opportunities: FilterBar + DataTable ............................................ Selection bulk bar: Assign · Push to campaign · Send documentation query · Export
```

The page is read and work oriented: it has no primary header button. **Export** is secondary and the four `Tabs` switch views.

**Opportunities tab — table columns:**

| Column | Content |
|--------|---------|
| Patient | `PatientCell` |
| HCC | `HccChip` (for example "HCC 238 · Specified heart arrhythmias · 0.299") |
| Type | `Tag`: Recapture / Suspect |
| Evidence | Count with icons (Prior-year claim, Medication, Lab, Problem list, Note); tooltip lists items |
| RAF impact | `+0.299` (per HCC, mock weights) |
| Provider and TIN | `ProviderCell` |
| Next visit | Appointment date, AWV flag, or "None scheduled" |
| Status | `OpportunityStatusPipeline` mini badge: Open, Scheduled, Documented, Coded, Closed, Not Supported |
| Age of opportunity | Days since identified |
| Actions | `ActionMenu`: Open HCC review, Schedule visit, Send documentation query, Assign, Mark not supported |

**Seeded HCC categories (CMS-HCC V28, mock weights):** HCC 37 Diabetes with chronic complications (0.166), HCC 226 Heart failure except end-stage and acute (0.360), HCC 238 Specified heart arrhythmias (0.299), HCC 280 COPD and other chronic lung disorders (0.319), HCC 328 CKD moderate stage 3B (0.127), HCC 48 Morbid obesity (0.186).

**Workflow board tab (`KanbanBoard`):** columns **Open → Scheduled → Documented → Coded / Closed**, plus a collapsed side lane **Not supported**. Cards show patient, `HccChip`, type tag, provider, and age. Allowed moves: Open → Scheduled (requires an appointment, opens `SlotPicker`), Scheduled → Documented (set automatically when the clinician signs a note with the diagnosis; manual move requires the note reference), Documented → Coded / Closed (biller / coder role only; requires the claim or charge reference), any state → Not supported (reason required). Disallowed moves snap back with an explanatory tooltip. Counts on columns match the KPI strip.

**By provider tab:** `DataTable` of provider, panel size, open opportunities, documented in last 90 days, capture rate, average RAF, and a bar chart ranking. Click a provider → Opportunities filtered.

**Methodology tab:** explains each opportunity rule in plain language (for example Suspect: "eGFR below 45 on two results at least 90 days apart with no CKD diagnosis"), the model version, and the compliance statement: "A diagnosis must be supported by a face-to-face encounter and the provider's assessment (monitor, evaluate, assess, treat)."

**Filters:** type, HCC category, status, TIN, provider, tier, has scheduled visit, evidence type, age of opportunity. **Saved views:** All open · Recapture · Suspects · Scheduled this month · Awaiting coding · Not supported.

**Bulk actions:** Assign to practice navigator (modal with navigator `Combobox`), Push to CRM campaign (same modal as Quality and Opportunities), Send documentation query (`md` modal, non-leading template "Please review the following clinical indicators and document your assessment", delivered to the provider's EHR Clinical Inbox), Export.

**Coding status flow:** `Documented` items trigger a row in the AI Coding Assistance queue (`/app/ai/coding`) and an RCM charge line (`/app/rcm/charges`) for the visit, carrying the supporting diagnosis codes. When the coder finalizes, the status moves to **Coded** and the ACO RAF dashboards recompute.

---

### 3.6 Patient HCC Review — `/app/aco/hcc/:patientId`

**Purpose:** a single-patient workspace to review evidence, schedule the visit, and move each HCC through the coding workflow.

**Layout:**

```
PatientBanner (Ivan Petrov · 71 y · M · MRN … · Risk Tier 2 · AWV: Missing · [HCC opportunities: 2])
PageHeader: HCC Review      [Schedule AWV ▸primary] [Send documentation query] [Open chart]
┌ Left 2/3: HCC opportunities (Accordion, one per HCC) ──────────────────────┬ Right 1/3 ────────────────────────────────┐
│ ▾ HCC 238 Specified heart arrhythmias · Recapture · 0.299 · [Open]          │ RAF summary (Gauge-like): Documented 1.42    │
│    Evidence: 2025 claim I48.91 · Apixaban 5 mg · Cardiology note Mar 2026   │ Potential +0.299 → 1.72 if coded               │
│    Suggested codes: I48.91, I48.20 (provider decides)                       │ ─────────────────────────────────────────    │
│    Workflow: Open ▸ Scheduled ▸ Documented ▸ Coded                          │ Visit plan: AWV + chronic condition review    │
│    [Schedule visit] [Mark not supported]                                    │ Care team: PCP Dr. Rao                         │
│ ▸ HCC 48 …                                                                  │ Timeline (workflow history and queries)        │
└─────────────────────────────────────────────────────────────────────────────┴───────────────────────────────────────────────┘
```

**Components and behavior:**

- **HCC accordion items:** header with `HccChip`, type tag, `StatusBadge`; body with **Evidence** list (each item links to its source: claim `CLM-…`, EHR medication, LIS result, problem list entry, note excerpt in `DocumentPreview`), **Suggested ICD-10 codes** (`CodeBlock`-style list with descriptions; marked "Suggestion only, provider decides"), the `OpportunityStatusPipeline`, and actions.
- **Actions:** **Schedule visit** (modal with `SlotPicker` for the attributed PCP; visit types AWV (G0439), Problem-focused visit, TCM visit; creates an appointment on the Practice schedule and moves the item to Scheduled); **Send documentation query** (non-leading template, creates an EHR Clinical Inbox item); **Mark documented** (manual, requires a note ID; normally automatic when the clinician signs a note); **Mark coded** (biller / coder role only; modal asks for claim or charge reference and the diagnosis code used); **Mark not supported** (`ConfirmDialog` with required reason: "Evidence reviewed; condition not present", "Resolved", "Insufficient documentation"; audited).
- **RAF summary card:** documented RAF vs potential RAF, with a delta chip; updates when items move to Coded.
- **Compliance `InlineAlert`:** "Suspect conditions are never added to the problem list or coded automatically. The treating clinician must assess the patient."
- **Timeline:** workflow changes, queries, and visits with actor and time.
- **Seeded patients:** Ivan Petrov (HCC 238 recapture; AWV missing), Robert Hayes (HCC 226 and HCC 280 recapture; HCC 328 suspect from eGFR 41 and 43 results; readmission risk 0.38), Kevin O'Brien (HCC 226 documented and coded after his discharge visit), David Dunn (HCC 226 recapture, RPM readings available as evidence).

**Embedded EHR behavior (owned by module 02):** when an AWV note is opened for a patient with open HCC items, the EHR note editor's right side panel shows an "ACO opportunities" `InsightCard` listing the items with "Insert assessment prompt" (a template prompt, not a diagnosis). Signing the note with a supporting diagnosis moves the item to Documented here.

**States:** `PermissionState` for physicians outside the patient's care team; masked banner for users without PHI permission; empty state "No HCC opportunities for this patient".

---

### 3.7 Quality Measure Tracking — `/app/aco/quality`

**Purpose:** monitor ACO quality measures against targets and confirm that each measure is ready to report ("Quality Measure Tracking").

**Layout:** header (`PerformanceYearSelect`, `EntityScopeSelect`, **Export**), a **Reporting readiness** band, KPI strip (Composite 88.0%, Met 4, Near target 6, Below target 1, Submission deadline Mar 31, 2027 · 114 days left), then `Tabs` **Measures** · **By TIN and provider** · **Readiness checklist**.

**Reporting readiness band:** `ProgressRing` "Readiness 78%" with a summary (Verified 7 · Needs Info 3 · Pending 1) and a button **Open checklist**.

**Measures tab (`DataTable`):**

| Column | Content |
|--------|---------|
| Measure | Name and code |
| Method | `Tag`: eCQM, Claims, Survey, Internal |
| Numerator / Denominator | For example "4,016 / 5,950" (claims and survey measures show the rate only) |
| Rate | `MeasureRateCell` with benchmark ticks (30th, 50th, 70th percentile) |
| Target | 70th-percentile benchmark or contract value |
| Trend | `Sparkline` |
| Status | `StatusBadge`: Met, Near Target, Below Target |
| Data completeness | `ProgressCell` |
| Readiness | `StatusBadge`: Verified, Needs Info, Pending |
| Open gaps | Count (click → Opportunities or Population Health care gaps) |

**Seeded measures (ACO, PY2026):**

| Measure | Method | Num / Den | Rate | Target | Status | Readiness |
|---------|--------|-----------|------|--------|--------|-----------|
| Diabetes: A1C poor control above 9% (CMS122; lower is better) | eCQM | 372 / 2,480 | 15.0% | 16.0% or lower | Met | Verified |
| Controlling high blood pressure (CMS165) | eCQM | 4,016 / 5,950 | 67.5% | 70% | Near Target | Verified |
| Breast cancer screening (CMS125) | eCQM | 1,540 / 2,100 | 73.3% | 75% | Near Target | Verified |
| Colorectal cancer screening (CMS130) | eCQM | 3,400 / 5,200 | 65.4% | 70% | Near Target | Needs Info |
| Statin therapy for cardiovascular disease and diabetes (CMS347) | eCQM | 2,610 / 3,200 | 81.6% | 80% | Met | Verified |
| Depression screening and follow-up (CMS2) | eCQM | 6,900 / 9,800 | 70.4% | 75% | Near Target | Needs Info |
| Influenza immunization (CMS147) | eCQM | 6,160 / 9,200 | 67.0% | 70% | Near Target | Verified |
| Annual wellness visit completion (internal) | Internal | 616 / 1,466 | 42.0% | 70% | Below Target | Verified |
| Unplanned admissions for multiple chronic conditions (lower is better) | Claims | 54.1 per 1,000 | 54.1 | 56.0 or lower | Met | Verified |
| 30-day all-condition readmission (lower is better) | Claims | — | 14.2% | 15.0% or lower | Met | Needs Info |
| Patient experience (CAHPS for ACOs composite) | Survey | — | 84.5 | 85.0 | Near Target | Pending |

**By TIN and provider tab:** a measure × TIN `Heatmap` (shaded by distance to target) and a provider scorecard `DataTable` (composite, measures met, open gaps, rank within TIN). Click a provider → provider scorecard `Drawer` with measure rates and a "Create improvement task" action.

**Readiness checklist tab:** `Timeline`-style checklist with status icons and owner: Attribution finalized (Verified), Data feeds connected (EHR feed Verified; claims feed Needs Info because Horizon claims lag 45 days), Denominators validated (9 of 11 measures), Exclusions reviewed (38 patients pending, with **Review exclusions** opening a `DataTable`), Data completeness at or above 95% (Pending for CAHPS vendor file), Submission file generated (**Generate submission file**: simulated, produces a downloadable mock file and a preview), Attestation signed (**Attest** modal requires the analyst's signature via `SignaturePad` and a typed name). A completed checklist shows "Ready to submit" (success banner).

**Row click:** opens a measure `Drawer` with definition, performance by TIN, open gaps, and "Open in Population Health" (links to `/app/population/quality`). **Actions:** Create cohort from not-met (opens the Population Health Cohort Builder), Push gaps to opportunity worklist.

---

### 3.8 Care Gap and Opportunity Worklist — `/app/aco/opportunities`

**Purpose:** prioritize and close value-based care opportunities such as wellness visits, transitional care, HCC items, advance care planning, and fall-risk screening ("Care Gap Management"). Steps 2 to 4 of the end-to-end example.

**Layout:**

```
PageHeader: Opportunity Worklist     [EntityScopeSelect]  Saved views: [AWV missing 850] [TCM due 37] [HCC 1,930] [High-risk without AWV 214] [My practice] [Closed this month]
Opportunity-type tiles (StatTiles, click to filter): AWV 850 · TCM 37 · HCC recapture 1,126 · HCC suspects 804 · Advance care planning 410 · Fall-risk screening 322
Wave selector: (• Wave 1 Tier 1–2: 214) (Wave 2 Tier 3: 386) (Wave 3 Tier 4: 250)
┌ DataTable ranked by priority score ─────────────────────────────────────────┬ Opportunity drawer (560px) ───────────────┐
│ ☐ Rank · Patient · Opportunity · Priority score · Tier · RAF · PCP/TIN · Due by · Last action │ Why this was flagged · Rule · Evidence    │
│   · Status · Assignee · Actions                                              │ Actions: Schedule · Log outreach · Complete │
└──────────────────────────────────────────────────────────────────────────────┴─────────────────────────────────────────────┘
Bulk bar: 12 selected · Schedule outreach · Assign navigator · Push to CRM campaign · Defer · Export · Clear
```

**Opportunity rules (shown in a "How opportunities are found" `Drawer`):** AWV: attributed Medicare member with no AWV claim (G0438 or G0439) in the performance year; TCM: discharge from an inpatient or SNF stay without a TCM visit (99495 or 99496) within 14 days; HCC recapture and suspect: from 3.5; Advance care planning: age 65 and older without ACP documentation (99497) in 24 months; Fall-risk screening: age 65 and older without a documented screening in the performance year.

**Table columns:**

| Column | Content |
|--------|---------|
| Rank | Position by priority score |
| Patient | `PatientCell` (masked when appropriate) |
| Opportunity | Type `Tag` plus detail (for example "AWV · none since Mar 2025") |
| Priority score | 0 to 100 `ProgressCell`; tooltip: 40% risk (RAF and tier), 30% opportunity value (RAF points or quality weight), 20% urgency (days to year end or discharge), 10% likelihood to engage (prior visit history) |
| Risk | `RiskBadge` and RAF |
| PCP / TIN | `ProviderCell` and TIN |
| Due by | Date; `Overdue` or `Due Soon` badge |
| Last action | Channel, outcome, and date |
| Status | `StatusBadge`: Open, In Progress, Scheduled, Closed, Excluded |
| Assignee | `Avatar` and name |
| Actions | `ActionMenu`: Schedule, Log outreach, Complete with evidence, Assign, Defer, Decline |

**Actions and results:**

| Action | Behavior | Result |
|--------|----------|--------|
| **Schedule** (AWV, TCM, ACP, screening) | `SlotPicker` for the attributed PCP and visit type (AWV subsequent G0439, 40 minutes; TCM within 14 days of discharge) with "Next available". For HCC items it opens a combined AWV plus chronic-condition visit | Appointment `APT-…` on the Practice schedule; status Scheduled; toast "AWV booked · Dr. Rao · Dec 18, 2026 · 9:00 AM" |
| **Log outreach** | Channel, outcome, notes, next attempt date | Last action updates; "Declined" offers Decline |
| **Assign** (single or bulk) | `Combobox` of care managers and practice navigators with workload | Task appears in `/app/care/coordination` and My Tasks |
| **Push to CRM campaign** (bulk) | Audience, channel, template ("Annual wellness visit invitation"), send window, exclusion summary | CRM campaign draft; Last action shows "Queued" |
| **Complete with evidence** | Evidence type (claim with G0439, signed note, outside record), service date, reference | Status Closed; AWV rate and RAF status update |
| **Defer / Decline** | Reason required; defer sets a revisit date | Status changes; Declined members stay in the denominator but leave the outreach list |
| **TCM items** | Row shows discharge facility and date, and links to `/app/care/transitions` | Care Management owns the TCM contact; completed contacts and visits sync back here |

**Seeded rows:** Ivan Petrov (AWV missing, HCC 238 recapture; Wave 1), Robert Hayes (AWV missing, HCC 226 and 280 recapture, HCC 328 suspect; Wave 1), Kevin O'Brien (TCM due after CHF discharge; visit due within the TCM window), David Dunn (AWV missing, HCC 226 recapture).

**Filters:** opportunity type, wave, tier, TIN, provider, status, assignee, due date. **States:** empty "No opportunities match" with **Clear filters**; role-based masking as for patient lists.

---

### 3.9 Cost and Utilization — `/app/aco/cost`

**Purpose:** analyze PMPM, ED and inpatient utilization, and spend variation by TIN, provider, and category, with drill-downs ("Cost and Utilization Analysis").

**Layout:**

```
PageHeader: Cost and Utilization     [PerformanceYearSelect] [EntityScopeSelect] [Compare: Benchmark ▾] [ClaimsLagBadge]      [Export]
KPI row: PMPM $1,042 (benchmark $1,086, ▼4.1%) │ Total spend YTD $129.2M │ ED visits /1,000: 468 │ Admissions /1,000: 232 │ 30-day readmission 14.2% │ Post-acute days /1,000: 1,020
Tabs: Overview | By TIN and provider | By category | High-cost patients
```

**Overview tab:** PMPM monthly `LineChart` (actual vs benchmark vs prior year); a **PMPM bridge** `BarChart` (benchmark $1,086 → category differences → actual $1,042); utilization trend `AreaChart` (ED and admissions per 1,000 by month); and a "Utilization vs benchmark" table (ED 468 vs 455, unfavorable by 2.9%; admissions 232 vs 241, favorable; readmission 14.2% vs 15.0%, favorable; SNF days 1,020 vs 1,050, favorable).

**By category tab:** `DataTable` and stacked bars. Categories are PMPM actual vs benchmark: Inpatient facility $318 vs $336, Outpatient facility $204 vs $207, Professional $221 vs $226, Post-acute (SNF, home health, hospice) $112 vs $125, Emergency department $58 vs $55, Part B drugs and DME $76 vs $77, Laboratory and imaging $53 vs $60. Totals $1,042 vs $1,086. Clicking a category drills to a detail view with service lines (for example Inpatient → top DRGs: 291 Heart failure and shock, 871 Septicemia, 470 Major joint replacement) and a TIN comparison.

**By TIN and provider tab:** the TIN comparison (Sunrise $981, Riverside $1,128, Lakeside $1,022 PMPM, risk-adjusted bars with a benchmark line). A **provider variation** `ScatterPlot` plots risk-adjusted PMPM (y) against quality score (x) for the 86 participants, with quadrants labeled "High cost, low quality" and "Low cost, high quality". Below, a `DataTable` of providers: attributed lives, risk-adjusted PMPM, variation from TIN mean, ED /1,000, admissions /1,000, specialist referral rate, quality score. Outliers (more than 10% above TIN mean) are tagged; seeded: Dr. Marcus Webb ($1,184, +13.6%) and Dr. Tom Hale ($1,166, +11.8%) in Sunrise. Row click opens a provider `Drawer` with drill-down: TIN → provider → patients → claim lines.

**High-cost patients tab:** `DataTable` of the top 1% of spend (patient, YTD spend, primary driver, admissions, ED visits, risk tier, care manager, action **Open care record**). Seeded: Robert Hayes ($71,900, COPD and CHF admissions), Kevin O'Brien ($62,400, CHF admission and SNF stay), David Dunn ($38,500), Ivan Petrov ($29,800). Actions: Assign care manager, Enroll in care management (→ `/app/care/enroll`), Add to cohort.

**Drill-down behavior:** every chart supports click-to-drill with a breadcrumb inside the card ("ACO › Riverside Medical Group › Dr. … › Patients"). A "Back" link and the `ClaimsLagBadge` tooltip explain incomplete recent months. Filters: service date range, TIN, provider, member segment (Medicare FFS / Medicare Advantage), risk tier, category. **Export** produces CSV or Excel of the current drill level.

---

### 3.10 ACO Performance Reports — `/app/aco/reports`

**Purpose:** produce shared-savings, quality, and operational performance reports, view them as documents, and export them ("ACO Performance Reporting").

**Layout:** header (primary **Generate report**, secondary **Schedule**). A report library on the left (grouped list) and a `DataTable` of generated reports on the right ("Generated reports" with saved views All · Mine · Scheduled · Approved).

| Group | Reports |
|-------|---------|
| Shared savings | Shared savings projection and reconciliation (benchmark, actual spend, gross savings, minimum savings rate, sharing rate, quality adjustment, projected shared savings) |
| Quality | Quality measure results and benchmarks, Reporting readiness, Measure results by TIN and provider |
| Operational | Monthly ACO report (AWV rate, risk capture progress, utilization trends), Attribution changes, Opportunity worklist throughput and outreach results, HCC and RAF capture, TIN and provider scorecards |

**Generated reports table columns:** Report name, Period, Scope (ACO or TIN), Generated by, Date, Format, Status (`StatusBadge`: Draft, Pending Review, Approved), Actions (`ActionMenu`: Open, Download, Share to Analytics, Duplicate, Delete draft). Seeded: "Monthly ACO Report, Nov 2026" (Approved) and a Draft "Shared Savings Projection PY2026".

**Generate report (modal `lg`):**

| Field | Notes |
|-------|-------|
| Report type* | `Select` from the library |
| Period* | `DateRangePicker` presets: Month, Quarter, Year to date, Performance year; custom |
| Scope* | `EntityScopeSelect` (ACO, TIN, or provider) |
| Sections | `Checkbox` list per report (for example Executive summary, KPI tables, Charts, Appendix with measure definitions) |
| Compare with | None / Prior period / Benchmark |
| Format* | `SegmentedControl` PDF / Excel / CSV |

On **Generate report** (primary) a loading state follows, then the report opens in the viewer. Result toast: "Monthly ACO Report, Dec 2026 generated · View".

**Report viewer (full-width `DocumentPreview`):** letterhead with ACO name and performance year; sections with `KpiCard`s, charts, and tables; toolbar: Print, Download PDF, Download Excel, Send to Analytics, Submit for review (status Pending Review), **Approve** (analyst lead role, status Approved with signature).

**Monthly ACO report (Dec 2026) content (Step 6 of the end-to-end example):** KPI table (attributed lives 12,400; PMPM $1,042; quality composite 88.0%); **AWV rate 67.0%** (from 42.0%, with a trend chart by TIN); **risk capture progress** (RAF capture 96.5%, HCC items coded 2,661, not supported 274, open 1,640); **utilization trends** (ED, admissions, readmission); opportunity throughput (850 outreach list, 704 reached, 431 booked, 366 completed); and an executive commentary text area (editable before approval).

**Schedule report (modal `md`):** report type, scope, frequency (Monthly on the 5th business day by default), recipients (`MultiSelect`, for example Dana White), format. Result: toast "Scheduled · next run Jan 8, 2027".

**States:** an empty library shows "No reports generated yet" with **Generate report**; a failed export shows an error toast with "Try again".

---

## 4. End-to-end workflow in the UI — "AWV + HCC Opportunity Cycle"

Persona switches are noted per step. The Scenario Launcher resets the attribution state to the prior file (12,214 lives) and starts as **ACO analyst (Omar Haddad)**.

| Source step | Screen and exact interaction | Visible result |
|-------------|------------------------------|----------------|
| 1. Attribution file loads 12,400 attributed lives for the performance year | As **Omar Haddad**: Attribution → **Upload attribution file** → drop `ATTRIB_PY2026_Q4.csv` → accept auto-mapping → review validation (12,462 rows, 62 rejected) → Summary → **Publish attribution** | Toast "Attribution loaded · 12,400 lives · 312 added · 126 dropped"; Dashboard KPI "Attributed lives 12,400 ▲186" |
| 2. Opportunity engine flags patients due for AWV and HCC recapture | Open Opportunities (the engine runs automatically after publish; a toast "Opportunities refreshed" appears) and HCC and Risk Adjustment | Tiles show AWV 850, HCC recapture 1,126, HCC suspects 804, TCM 37; Dashboard "Open opportunities" updates |
| 3. Practice worklist prioritizes high-risk patients without AWV this year | As **Care manager (Grace Hall)**: Opportunities → saved view "High-risk without AWV" → Wave 1 (Tier 1–2: 214) sorted by priority score → select rows → **Assign navigator** and **Push to CRM campaign** ("Annual wellness visit invitation"); repeat for Waves 2 and 3 | Ranked list with Ivan Petrov and Robert Hayes near the top; campaign drafts created; tasks assigned; Status "In Progress" |
| 4. Scheduler books AWV; clinician documents chronic conditions supporting HCC codes | Row **Schedule** → pick Dr. Rao's Dec 18 9:00 AM slot for Ivan Petrov. As **Physician (Dr. Rao)**: open the AWV in the EHR; the side panel "ACO opportunities" lists HCC 238; document the assessment of atrial fibrillation and sign the note. As **Biller (Jordan Blake)**: HCC workflow board → drag the card from Documented to **Coded** with the charge reference | Appointment `APT-…` on the Practice schedule; HCC status Open → Scheduled → Documented → Coded; RCM charge line created for the visit |
| 5. Quality and risk dashboards update completion and RAF opportunity status | Dashboard and HCC page (use Demo control "Fast-forward outreach (4 weeks)" to complete the remaining visits) | AWV rate 42.0% → **67.0%** (982 of 1,466); RAF capture 96.0% → 96.5%; HCC Open 1,930 → 1,640, Coded this year 2,412 → 2,661, Not supported 233 → 274 |
| 6. Monthly ACO report shows AWV rate, risk capture progress, and utilization trends | Reports → **Generate report** → Monthly ACO report, Dec 2026, scope ACO, PDF → Submit for review → **Approve** | Report opens in the viewer with the AWV rate 67.0%, risk capture progress, and utilization trends; appears in Generated reports as Approved |

---

## 5. Practical example demo script — 850 members missing AWV

1. Open the ACO Dashboard. The AWV card shows **42.0%** (616 of 1,466 in the AWV outreach population) and the InsightCard says 850 members have no wellness visit.
2. Click the AWV card to open Opportunities filtered to AWV: 850 rows. Waves: Wave 1 Tier 1–2 (214), Wave 2 Tier 3 (386), Wave 3 Tier 4 (250). Open the drawer on Ivan Petrov to see why he was flagged and that HCC 238 is attached.
3. Select all Wave 1 rows, **Push to CRM campaign** (SMS and phone, "Annual wellness visit invitation"), then repeat for Waves 2 and 3. In CRM the three campaigns appear as drafts; launch them.
4. Back in Opportunities use **Demo: fast-forward outreach (4 weeks)**. The outreach funnel on the page header shows: 850 listed, 704 reached, 431 booked, **366 completed**. AWV by TIN: Sunrise 73.2% (410 of 560), Riverside 62.6% (338 of 540), Lakeside 63.9% (234 of 366).
5. Open HCC and Risk Adjustment → Workflow board. During those 366 visits, 138 suspects were addressed: 97 documented and moved to Coded, 41 marked Not Supported; 152 recapture items were also documented and coded. Open a patient (Robert Hayes) in Patient HCC Review to see his timeline.
6. Return to the Dashboard. AWV rate is **67.0%** (982 of 1,466), RAF capture **96.5%**, average RAF 1.023. Generate the Monthly ACO Report to show the before and after.

---

## 6. Mock data

| Entity | Seed |
|--------|------|
| ACO entity | Summit Health ACO (`ACO-SUM`), PY2026, 12,400 lives (prior file 12,214), 86 participating providers; benchmark PMPM $1,086, actual $1,042, minimum savings rate 2.0%, sharing rate 50%, quality composite 88.0% |
| TINs | `82-4410021` Sunrise Family Clinic (36 providers, 5,000 lives, 3 locations); `82-4410378` Riverside Medical Group (28, 4,300); `82-4410592` Lakeside Community Health Partners (22, 3,100). Sophia Turner (security scenario) is attributed to Lakeside, outside the demo coordinator's TIN scope |
| Providers | 86 participants from the provider directory including Dr. Anil Rao, Dr. Lisa Chen, Dr. Michael Grant, plus generated Dr. Priya Shah, Dr. Marcus Webb, Dr. Olivia Reed, Dr. Tom Hale; Dr. Emily Evans appears as a non-eligible (credentialing pending) provider |
| Attribution | 12,400 lightweight rows (ID, name, age, sex, TIN, NPI, basis, source, effective date, RAF, tier, AWV flag); 12-month net lives history; file history with the Q4 file (12,462 rows, 12,400 accepted, 62 rejected); change reasons for 312 adds and 126 drops |
| AWV outreach population | 1,466 members (616 completed, 850 missing; Wave 1 214, Wave 2 386, Wave 3 250); by TIN denominators 560 / 540 / 366 |
| HCC opportunities | 1,930 open (1,126 recapture, 804 suspect), 188 scheduled, 64 documented, 2,412 coded, 233 not supported; V28 categories with mock weights; evidence records per item |
| Opportunities | AWV 850, TCM 37, HCC 1,930, ACP 410, Fall risk 322; priority scores and outreach history; outreach simulator parameters (reach 83%, booking 61% of reached, completion 85% of booked) |
| Quality | Eleven measures with rates, benchmarks, 12-month trends, by-TIN and by-provider values, and readiness states; submission deadline Mar 31, 2027 |
| Cost and utilization | 12 months of PMPM (actual, benchmark, prior year); 7 spend categories; TIN and 86-provider variation; ED 468, admissions 232, readmission 14.2% per 1,000; top 1% patients list |
| Reports | Library of 9 reports; two generated records (Approved Nov 2026, Draft Shared Savings); schedule seed (monthly) |
| Users | Omar Haddad (analyst), Grace Hall, RN (care manager), Dr. Rao and Dr. Chen (physicians), Jordan Blake (coder), Dana White (executive) |

---

## 7. Feature coverage checklist

| Source feature | Where it lives in the UI |
|----------------|--------------------------|
| ACO and Provider Management — Manage ACO entities, TINs/practices, and participating providers. | 3.2 Entities and Participants (table, tree, Add participant with credentialing lock, Add TIN / practice, terminate), 3.3 Entity Detail (participants, locations, contract, performance, documents) |
| Patient Attribution — Track attributed membership and month-to-month attribution changes. | 3.4 Roster, attribution detail drawer, Month-to-month changes (adds, drops, reasons), File history, attribution upload wizard with validation and summary of 12,400 lives |
| HCC and Risk Adjustment — Identify HCC recapture/suspect opportunities and coding workflows. | 3.5 HCC list, workflow board (Open → Scheduled → Documented → Coded / Closed or Not supported), methodology; 3.6 Patient HCC Review (evidence, RAF impact, queries); dashboard RAF capture |
| Quality Measure Tracking — Monitor ACO quality measures and reporting readiness. | 3.7 Measures, By TIN and provider, Readiness checklist, submission file and attestation; dashboard quality composite |
| Care Gap Management — Prioritize and close value-based care opportunities (AWV, TCM, etc.). | 3.8 Opportunity Worklist (AWV, TCM, HCC, ACP, fall risk; priority scoring, waves, scheduling, assign, CRM push, completion evidence) |
| Cost and Utilization Analysis — Analyze PMPM, ED/IP utilization, and spend variation. | 3.9 Cost and Utilization (PMPM, bridge, categories, ED / IP utilization, TIN and provider variation, high-cost patients, drill-downs) |
| ACO Performance Reporting — Produce shared-savings, quality, and operational performance reports. | 3.10 Reports (library, generate, schedule, viewer, export), 3.1 Dashboard shared savings projection |

---

## 8. Acceptance criteria

- [ ] The ACO Dashboard shows attributed lives (12,400), PMPM vs benchmark ($1,042 vs $1,086), shared savings projection ($2.88M), quality composite (88.0%), AWV rate (42.0%), and RAF capture (96.0%), each linking to its detail page.
- [ ] The entity list and tree show Summit Health ACO, 3 TINs, and 86 participating providers; adding a participant blocks providers whose credentialing status is not Active.
- [ ] The attribution wizard accepts the sample file, maps columns, validates (12,462 rows, 62 rejected), shows the summary of 12,400 lives with 312 adds and 126 drops, and publishes a new snapshot.
- [ ] Month-to-month changes show adds and drops with reason codes that reconcile to 312 and 126, and attribution detail shows the qualifying visits.
- [ ] HCC opportunities can be filtered, scheduled, queried, documented, coded (coder role only), or marked Not supported with a reason; the board and the KPI counts always agree.
- [ ] Patient HCC Review shows evidence, suggested codes labeled as suggestions, RAF impact, and a timeline; no item is coded without a documented assessment.
- [ ] Quality Measure Tracking shows eleven measures with rate, target, status, completeness, and readiness; the checklist, submission file generation, and attestation work.
- [ ] The Opportunity Worklist ranks by priority score, supports waves, scheduling to the Practice schedule, assignment (creating Care Management tasks), CRM campaign push, outreach logging, and completion with evidence.
- [ ] Cost and Utilization supports drill-down from ACO to TIN to provider to patient and category-to-service-line, with spend variation by TIN and provider.
- [ ] Reports can be generated, previewed, approved, scheduled, and exported to PDF, Excel, and CSV; the Dec 2026 monthly report shows AWV rate, risk capture, and utilization trends.
- [ ] The "AWV + HCC Opportunity Cycle" scenario runs end to end (AWV 42.0% to 67.0%, RAF capture 96.0% to 96.5%) without dead ends, including role switches to care manager, physician, and coder.
- [ ] Executives see aggregates only, physicians see their own attributed patients, and patient identifiers are masked for roles without PHI permission.
- [ ] Every status uses the shared vocabulary, critical states use the critical badge or banner (never plain red text), and each header, modal, and form has at most one primary button.

## 9. Advanced capabilities

Every page in this module meets the [Advanced Experience Standard](../foundation/09-advanced-experience-standard.md): universal capabilities U1–U15 and the requirements of its archetype. The table adds the module-specific advanced features on top of section 3.

**Module-wide:** shared-savings projection updates as quality, cost, and risk scores change ("what-if" modeling); entity scoping (TIN-level access) enforced on every number; benchmark comparisons on every financial metric.

| Page | Advanced functionality | Advanced UI |
|------|------------------------|-------------|
| 3.1 ACO Performance Dashboard | Shared-savings projection with what-if sliders (quality score, PMPM trend); benchmark vs actual; top opportunities by dollar impact | Gauges; PMPM waterfall; what-if panel; insight strip |
| 3.2 ACO Entities, TINs and Participants | Participant performance ranking; leakage by TIN; contract terms | Nested drill on phones; sparklines; comparison table |
| 3.3 ACO Entity Detail | Entity scorecard; attributed lives trend; provider-level drill | Scorecard header with targets; tabs with counts |
| 3.4 Patient Attribution | Attribution changes month over month with reasons; prospective vs retrospective; unattributed patient recovery | Change chips; group by reason; bulk outreach |
| 3.5 HCC and Risk Adjustment | Suspected HCCs with evidence (labeled AI); RAF score projection; recapture rate | RAF gauges; evidence disclosure; priority sorting by RAF impact |
| 3.6 Patient HCC Review | Evidence from notes, labs, and meds per suspected condition; accept, reject, or query provider; documentation guidance | Split workspace with evidence highlights; pre-submit checklist |
| 3.7 Quality Measure Tracking | Measure performance vs thresholds; patients needed per measure; projected year-end score | Threshold markers; gauges; drill to patients |
| 3.8 Care Gap and Opportunity Worklist | Combined value score (quality, RAF, cost); bulk assign and outreach; AWV scheduling | Group by opportunity type; value chips; keyboard triage |
| 3.9 Cost and Utilization | PMPM by service category with benchmarks; high-cost claimants; avoidable ED and readmission analysis | Waterfall and treemap; drill to claims; annotations |
| 3.10 ACO Performance Reports | Report packs per entity; comparison periods; scheduled delivery; narrative summary | Drill chain; chart / table toggle; export |

**Additional acceptance criteria**

- [ ] The what-if panel updates the shared-savings projection instantly and resets to actuals.
- [ ] Users scoped to specific TINs never see numbers from other entities on any page, export, or report.
