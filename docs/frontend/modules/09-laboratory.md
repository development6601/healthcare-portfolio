# Module 09 — Laboratory Information System (LIS)

> Source: reference document section 9. The LIS manages the laboratory order-to-result workflow: test catalog, orders, sample tracking, result validation, reporting, and lab operations.

Foundation documents apply to every page here: [design system](../foundation/02-design-system.md), [components](../foundation/03-component-library.md), [shell and routes](../foundation/04-app-shell-navigation-and-routing.md), [mock data](../foundation/05-mock-data-and-frontend-state.md), [motion](../foundation/07-motion-and-animation.md), [responsive](../foundation/08-responsive-design.md).

---

## 1. Module summary

| Item | Value |
|------|-------|
| Route base | `/app/lab` |
| Sidebar group / icon | Clinical / `FlaskConical` |
| Primary roles | Lab technologist (Lee Kim: collection, accessioning, worklists, result entry, verification, critical notification), Pathologist (Dr. Sara Iyer: critical value review, release authority, test catalog approval), Physician (read-only view of Test Orders and Results for own orders), Hospital admin / Super admin (catalog, reports) |
| Default facility | Regional Lab (`FAC-LAB`); City General Hospital (`FAC-CGH`) draws are received here as client locations |
| Sidebar pages | Dashboard · Test Catalog · Test Orders · Collection · Accessioning · Worklists · Results · Critical Values · Reports |
| Badges | Test Orders (new, not yet collected), Collection (due now), Results (awaiting verification), Critical Values (open, shown in the critical badge style) |
| Permissions | `lab:view`, `lab:collect`, `lab:accession`, `lab:enter-results`, `lab:verify`, `lab:review-critical` (pathologist), `lab:catalog-edit`, `lab:report` |

Status vocabulary used for specimens and orders (shared tones): **Ordered, Collected, In Analysis** (Info), **Accessioned** (Info), **Verified, Released** (Success), **Pending Review** (Warning), **Rejected** (Critical), **Cancelled** (Neutral). This module adds "Ordered", "Collected", and "In Analysis" to `src/config/statuses.ts` with the Info tone.

Result flags are shown as a `Tag` with an icon and text, never color alone: **H** / **L** (warning tone, `AlertTriangle`), **HH** / **LL** and any value beyond a critical limit use the **critical badge** labeled "CRITICAL" (`AlertOctagon`, filled), **A** abnormal text results use a warning `Tag`.

---

## 2. Page map

| # | Page | Route | Features covered | Roles |
|---|------|-------|------------------|-------|
| 3.1 | Lab Dashboard | `/app/lab` | All (overview) | Lab tech, pathologist, admin |
| 3.2 | Test Catalog | `/app/lab/tests` | Lab Test Management | Lab tech, pathologist, admin |
| 3.3 | Test / Panel Editor | `/app/lab/tests/:testId` | Lab Test Management | Pathologist, admin, lab tech (draft) |
| 3.4 | Test Orders | `/app/lab/orders` | Test Order Management | Lab tech, physician (read) |
| 3.5 | Specimen Collection | `/app/lab/collection` | Sample Tracking, Test Order Management | Lab tech |
| 3.6 | Accessioning Station | `/app/lab/accessioning` | Sample Tracking, Laboratory Workflow Management | Lab tech |
| 3.7 | Specimen Tracking Detail | `/app/lab/specimens/:specimenId` | Sample Tracking | Lab tech, pathologist, physician (read) |
| 3.8 | Bench and Analyzer Worklists | `/app/lab/worklists` | Laboratory Workflow Management | Lab tech |
| 3.9 | Result Entry and Verification | `/app/lab/results` | Lab Result Management | Lab tech, pathologist |
| 3.10 | Result Review Detail | `/app/lab/results/:orderId` | Lab Result Management | Lab tech, pathologist, physician (read) |
| 3.11 | Critical Value Log | `/app/lab/critical` | Lab Result Management | Lab tech, pathologist |
| 3.12 | Laboratory Reports | `/app/lab/reports` | Laboratory Reports | Lab tech, pathologist, admin, physician (patient reports) |

`/app/lab/tests/new` is the create mode of 3.3 (the reserved value `new` for `:testId`); it is not an additional route.

---

## 3. Page specifications

### 3.1 Lab Dashboard — `/app/lab`

**Purpose:** the laboratory's live operating picture: how long tests are taking, where specimens are waiting, which critical values are open, and whether the analyzers are healthy.

**Entry points:** sidebar "Laboratory → Dashboard", Home quick-launch tile, breadcrumb.

**Layout:**

```
PageHeader: Laboratory Operations    Regional Lab · Live           [New order] [Open worklists ▸primary]
┌ KPI row ─────────────────────────────────────────────────────────────────────────────────────────────┐
│ Orders today 214 │ Median TAT (collect→verify) 74 min │ Within target 92% │ Critical open 2 │ Rejected 4 │ Analyzers 5/6 online │
├──────────────────────────────────────────────┬───────────────────────────────────────────────────────┤
│ Pending by stage (FunnelChart-style bars):   │ TAT trend (LineChart, median by hour, dashed target   │
│ Ordered 18 · Collected 9 · Accessioned 14 ·  │ line 120 min routine / 45 min STAT; SegmentedControl  │
│ In analysis 22 · Awaiting verification 11 ·  │ Routine / STAT)                                       │
│ Pathologist review 2                         │                                                       │
├──────────────────────────────────────────────┼───────────────────────────────────────────────────────┤
│ Critical values open (table, up to 5 rows)   │ Analyzer status (EntityCards x 6)                     │
├──────────────────────────────────────────────┼───────────────────────────────────────────────────────┤
│ STAT and overdue orders (table)              │ Workload by bench (BarChart) · QC alerts (list)       │
└──────────────────────────────────────────────┴───────────────────────────────────────────────────────┘
```

**Components and behavior:**

- `KpiCard` × 6, each a link: Orders today → Test Orders (today); Median TAT → Reports TAT tab; Within target → Reports TAT tab; Critical open → Critical Value Log filtered to Open (the card uses the critical badge when the count is above zero); Rejected → Accessioning "Rejections" tab; Analyzers → Worklists analyzer strip.
- **Pending by stage:** one bar per stage, clicking a bar opens Test Orders filtered to that status. Bars past the stage's expected wait show a warning outline.
- **TAT trend** `LineChart` with a dashed target line and "View as table".
- **Critical values open:** patient, test, value with unit, time since flagged (live counter), assigned technologist, and an "Open" button that goes to the Critical Value Log. Unnotified values older than 15 minutes show an `Overdue` critical badge.
- **Analyzer status** `EntityCard`s: name, bench, state (`Connected` success, `Maintenance` warning, `Offline` critical), queue length, last QC result and time, and reagent level `ProgressBar`. Click goes to Worklists.
- **STAT and overdue** table: order, patient, tests, priority, elapsed, stage, and "Open".
- A "New results (3) · Refresh" pill appears when analyzer results import.
- Auto-refresh every 60s with "Last updated" caption and a manual refresh icon.

**States:** per-card skeletons and inline retry on error; users without `lab:view` see `PermissionState`.

---

### 3.2 Test Catalog — `/app/lab/tests`

**Purpose:** define and maintain every orderable test and panel with specimen requirements, turnaround targets, and reference ranges (source feature "Lab Test Management").

**Layout:** PageHeader (primary "New test", secondary `ActionMenu` "New panel", "Import catalog"), saved-view tabs: All · Tests · Panels · Draft · Inactive · Send-out. `DataTable`.

**Columns:**

| Column | Content |
|--------|---------|
| Code | Internal code, monospace (`CBC`, `BMP`, `K`) |
| Name | "Basic Metabolic Panel", with a panel `Tag` for panels and the number of components |
| LOINC | Code and long name tooltip, for example `51990-0` |
| Specimen / container | "Serum · Gold SST" with a colored tube swatch and a text label |
| Bench | Hematology, Chemistry, Coagulation, Urinalysis, Microbiology, Send-out |
| TAT target | Routine / STAT, for example "120 min / 45 min" |
| Collection | Fasting, volume (min) |
| Price | Currency, from the lab fee schedule |
| Status | Active, Draft, Inactive |
| Actions | `ActionMenu`: Open, Duplicate, Deactivate, View order history |

**Filters:** Bench, Specimen type, Container, Status, Panel/Test, Fasting required, Send-out. Search by code, name, or LOINC. Row click opens the editor (3.3). Bulk: Deactivate, Export.

---

### 3.3 Test / Panel Editor — `/app/lab/tests/:testId`

**Purpose:** configure everything the lab and the EHR need to know about a test: identity, specimen, turnaround, reference ranges by age and sex, critical limits, and panel components.

**Layout:** `FormStepper`-style `Tabs` (Definition · Specimen · Turnaround · Reference ranges · Result rules · Panel components (panels only) · History) with a `StickyFormFooter` (Cancel, Save draft, **Publish**). Publishing a change to an active test requires an effective date and creates a new version (see History).

| Tab | Fields (required *) and behavior |
|-----|-----------------------------------|
| Definition | Test code*, Name*, Short name (label text, max 12 characters), Type* (Single test / Panel), **LOINC code*** (`Combobox` searching the LOINC subset; selecting shows long common name and component, for example `2823-3 Potassium [Moles/volume] in Serum or Plasma`), Bench*, CPT code (billing), Price*, Method, Orderable in EHR (`Toggle`), Status |
| Specimen | Specimen type* (Whole blood, Serum, Plasma, Urine, Swab…), Container* (`RadioCards` with tube swatches: Lavender EDTA, Gold SST, Light-blue citrate, Green heparin, Gray fluoride, Sterile cup), Minimum volume*, Preferred volume*, Unit (mL), Collection instructions (`Textarea`), Fasting required (`Toggle` + hours), Patient preparation, Transport temperature (Ambient, Refrigerated, Frozen), Stability window* (hours), Reject criteria (`MultiSelect`: Hemolyzed, Clotted, QNS, Wrong container, Unlabeled) |
| Turnaround | Routine TAT*, Urgent TAT, STAT TAT* (minutes or hours, measured from collection to verification), Run schedule (Continuous, Daily at times), Critical notification target (default 15 min), Cutoff time for same-day |
| Reference ranges | Table of ranges by **sex** and **age band**: Sex* (Any, F, M), Age from*, Age to*, Age unit (days, months, years), Low*, High*, Unit*, Critical low, Critical high, Interpretive comment. "+ Add range" appends a row; overlapping bands show a validation error "Ranges for F overlap between 18 y and 60 y". A **Preview** card ("Test with a patient") applies the table to a chosen patient, for example *Julia Martin, 63 y · F → Potassium 3.5–5.1 mmol/L, critical > 6.0 mmol/L* |
| Result rules | Result type* (Numeric, Text, Coded list), Decimals, Allowed units, **Delta check** rule (change threshold as % or absolute, look-back days, for example "Potassium: ±1.5 mmol/L within 30 days"; Hemoglobin: ±10% within 30 days), Auto-verification limits (results inside reference range and within delta pass automatically), Repeat-on-critical (`Toggle`, default on), HIL index limits (hemolysis, icterus, lipemia thresholds that flag a result) |
| Panel components | Visible only for panels: an orderable, drag-sortable table of component tests (`Combobox` per row): component, LOINC, required/optional, display order, calculated (formula, for example eGFR). Example **BMP** (`51990-0`): Sodium `2951-2`, Potassium `2823-3`, Chloride `2075-0`, CO2 `2028-9`, Glucose `2345-7`, BUN `3094-0`, Creatinine `2160-0`, Calcium `17861-6`. Example **CBC** (`58410-2`): WBC `6690-2`, RBC `789-8`, Hemoglobin `718-7`, Hematocrit `4544-3`, MCV `787-2`, Platelets `777-3` |
| History | `Timeline` of versions (who, when, what) and a `DiffView` between any two versions; "Restore as draft" |

**Validation and actions:** Save draft keeps a Draft version (not orderable). **Publish** (primary, requires `lab:catalog-edit`) runs checks: LOINC present, volume ≥ minimum, at least one reference range per component, and STAT TAT ≤ routine TAT; failures list in a top `InlineAlert`. On publish: toast "BMP v4 published · effective Dec 8, 2026", and the EHR order catalog updates. Deactivating a test blocks new orders but keeps history (`ConfirmDialog` shows open orders count).

---

### 3.4 Test Orders — `/app/lab/orders`

**Purpose:** receive and create lab orders from the EHR or walk-in registration (source feature "Test Order Management").

**Entry points:** sidebar "Test Orders" (badge = new orders), EHR order placement, Dashboard stage bars.

**Layout:** PageHeader (primary "New order"), saved-view tabs: All active · New (not collected) · STAT · Awaiting collection · In progress · Completed today · Cancelled/Rejected. `DataTable`; `FilterBar`: Source (EHR, Walk-in, Outside client, Standing), Priority, Location, Ordering provider, Test, Date range.

**Columns:**

| Column | Content |
|--------|---------|
| Order | `ORD-330952` with source `Tag` (EHR, Walk-in) |
| Patient | `PatientCell` |
| Tests | Panel chips ("CBC", "BMP") with overflow count |
| Priority | Routine, Urgent, STAT (STAT uses the critical badge style) |
| Ordering provider | `ProviderCell` |
| Location | Clinic, ward, or "Walk-in" |
| Ordered | `DateCell` |
| Specimen | `LAB-78421` link once collected |
| Status | `StatusBadge` |
| TAT | Elapsed vs target `ProgressCell` (warning past 80%, `Overdue` critical past 100%) |
| Actions | `ActionMenu`: Open, Collect, Print requisition, Cancel order, Add test |

**Row click:** order drawer (720px): header with a `StatusPipeline` (Ordered → Collected → Accessioned → In Analysis → Verified → Released), tabs Details (diagnosis codes, clinical notes, ordering provider, billing), Specimens, Results (link to 3.10), and Messages/History (`Timeline`, including the HL7 ORM and ORU message IDs). Footer: "Open full page" opens Result Review Detail when results exist.

**EHR orders:** a CBC + BMP order placed in the EHR appears here as `ORD-330952` (source EHR, status Ordered) with an `ORM^O01` row in the Integration Message Log. The new row slides in with a highlight and a toast "New order from EHR · Martin, Julia · CBC + BMP".

**New order modal (`xl`, three steps via `FormStepper`) for walk-in registration:**

| Step | Fields |
|------|--------|
| 1. Patient | `PatientSearch`* (or "+ Register walk-in patient": name*, DOB*, sex*, phone, insurance, quick-register creates a minimal master record flagged "Walk-in, complete later"); Ordering provider* (`Combobox` with NPI, free-text outside provider allowed with required NPI); Priority*; Clinical notes; Diagnosis (ICD-10 `Combobox`, required for insurance billing, for example E87.5 Hyperkalemia) |
| 2. Tests | `Combobox` tests and panels*; selected panels expand to show components; ask-at-order-entry questions (for example fasting status, medications); duplicate-order warning if the same test was ordered in the last 24h |
| 3. Collection and billing | Collect now in lab / Specimen already collected / Collect later; Bill to (Insurance, Self-pay, Client account); price estimate; "Print requisition" and "Print specimen labels" toggles |

Primary "Create order". Result: order `ORD-330935` created, status Ordered (or Collected when "already collected"), toast "Order created · Print labels".

**Actions and results:** *Cancel order* (`ConfirmDialog`, reason required; notifies the ordering provider), *Add test* (adds to an existing order if the specimen is still valid), *Print requisition* (`DocumentPreview`).

---

### 3.5 Specimen Collection — `/app/lab/collection`

**Purpose:** the phlebotomy worklist: who needs to be drawn, with what tubes, and the barcode label that links the specimen to the order.

**Layout:** PageHeader (primary "Start collection" for the selected row), `SegmentedControl` Outpatient station / Inpatient rounds / All. Saved-view tabs: Due now · STAT · Fasting · Scheduled · Completed today · Unable to collect. `DataTable` with grouping by location (for example "CCU", "Draw station 1").

**Columns:** priority, patient (`PatientCell`), location/room, tests and tube requirements (colored tube chips with text: "Lavender EDTA ×1 · Gold SST ×1"), special instructions (fasting required, difficult draw), ordered time, due time (warning when due in 15 min), status, and actions (Collect, Unable to collect, Print labels, Reprint).

**Collect flow (drawer 560px, titled "Collect · Julia Martin"):**

1. **Verify patient:** two-identifier check, fields "Full name" and "Date of birth" typed or scanned (wristband scan simulator); a mismatch shows a critical banner "Identifiers do not match the order" and blocks the step.
2. **Print labels:** a `DocumentPreview` label sheet shows one barcoded label per tube: accession `LAB-78421-A` (EDTA, CBC) and `LAB-78421-B` (SST, BMP) with patient name, DOB, tests, tube type, order `ORD-330952`, and collection date/time left blank until collection is confirmed. Buttons: Print labels (simulated), Reprint. Barcodes are Code 128.
3. **Confirm collection:** Collected time* (default now), Collected by* (current user), Site (L antecubital, R antecubital, Hand…), Number of tubes per type*, Fasting confirmed (`Toggle`), Notes. Primary "Mark collected".

**Actions and results:**

| Action | Result |
|--------|--------|
| Mark collected | Order status Ordered → Collected; specimen `LAB-78421` created with a chain-of-custody event "Collected, 8:10 AM, L antecubital, Lee Kim"; row leaves the worklist; toast "LAB-78421 collected · Route to accessioning" |
| Unable to collect | Reason* (Patient refused, Difficult draw, Patient unavailable, NPO/fasting not met, Wrong time); notifies the ordering clinician and returns the order to Ordered with a "Recollect needed" tag |
| Add label | Reprints a single tube label with a reason (Damaged, Lost) |

**Real-time behavior:** new EHR orders and STAT priorities appear at the top with a pulse; due-now count updates the sidebar badge.

---

### 3.6 Accessioning Station — `/app/lab/accessioning`

**Purpose:** receive each specimen, verify it, assign the accession, and route it to the right bench; reject unacceptable specimens (source feature "Sample Tracking" and "Laboratory Workflow Management").

**Layout:** a focused, scan-first page (no table on first view):

```
PageHeader: Accessioning Station        Receiving as: Lee Kim · Station 1                     [Courier manifest]
┌ Scan (left, 60%) ───────────────────────────────────────────┬ Recent scans (right, 40%) ────────────────┐
│ ▮▮ Scan specimen barcode  [ LAB-78421-A_____________ ] ⏎    │ 8:24 LAB-78421-A  Accessioned  Hematology │
│ ─────────────────────────────────────────────────────────── │ 8:24 LAB-78421-B  Accessioned  Chemistry  │
│ Specimen card: Martin, Julia 63 y · F   ORD-330952          │ 8:19 LAB-78415-A  Rejected  Hemolyzed     │
│ Tests: CBC (Hematology)   Container: Lavender EDTA ✓        │ …                                         │
│ Collected 8:10 AM · Received 8:24 AM · Transit 14 min        │                                           │
│ Checklist: ✓ Label legible  ✓ 2 identifiers match           │                                           │
│            ✓ Correct container  ✓ Volume adequate (3.0 mL)  │                                           │
│            ✓ Within stability window  ○ No hemolysis/clots   │                                           │
│ Route to: [ Hematology · HEM-01 ▾ ]                          │                                           │
│ [Reject specimen ▾]                      [Accession ▸primary]│                                           │
└─────────────────────────────────────────────────────────────┴───────────────────────────────────────────┘
```

**Components and behavior:**

- The `SearchInput`-style scan field is auto-focused; typing a barcode (or "Simulate scan" in the dev row) and pressing Enter loads the specimen card. An unknown barcode shows "No specimen found · Check label or search by order".
- **Checklist** items are `Checkbox`es with the first five auto-checked from the collection data (for example volume vs the catalog minimum, transit time vs stability window) and the visual check ("No hemolysis, clots, or leaks") confirmed by the technologist. Unmet items show a warning reason.
- **Route to:** the suggested bench and analyzer follow the test routing (CBC → Hematology, HEM-01; BMP → Chemistry, CHEM-02); the technologist can change it.
- **Accession (primary):** assigns the status Accessioned (timestamp, user), keeps the barcode as the accession identifier, adds the specimen to the bench worklist, and toasts "LAB-78421-A accessioned → Hematology HEM-01". The scan field resets for the next specimen.
- **Reject specimen** opens a modal: Reason* (Hemolyzed, Clotted, Insufficient volume (QNS), Wrong container, Unlabeled or mislabeled, Leaking, Exceeded stability, Wrong patient), Comment, and "Request recollection" (`Toggle`, default on). Confirming sets status **Rejected** (critical badge), notifies the ordering clinician (EHR inbox, shown as "Specimen rejected: recollect"), creates a recollect row in the Collection worklist, and appears in the rejection chart on the Dashboard and Reports.
- **Courier manifest** (button): a modal listing outside-client specimens expected (Sunrise Family Clinic courier), with "Receive all" which marks the whole manifest received and queues each for scanning; missing items are flagged.
- A second tab "Rejections" lists the rejected specimens of the day with reason and recollection status.

**States:** if the stability window is exceeded the checklist shows a critical banner and the Accession button is disabled until Reject or an override with a reason by a pathologist.

---

### 3.7 Specimen Tracking Detail — `/app/lab/specimens/:specimenId`

**Purpose:** the full life of one specimen, including collection, accessioning, custody, processing status, and storage (source feature "Sample Tracking": collection, accessioning, custody, and processing status).

**Entry points:** specimen links in Orders, Collection, Accessioning, Worklists, Results, global search by accession number.

**Layout:** header "Specimen LAB-78421" with `StatusBadge`, `PatientBanner` (Julia Martin, 63 y · F), and a `StatusPipeline`: **Ordered → Collected → Accessioned → In Analysis → Verified → Released**, each stage with a timestamp tooltip (8:10 AM collected, 8:24 AM accessioned…). Actions: Print label, Add note, `ActionMenu` (Transfer custody, Store, Discard, Reject).

**Tabs:**

| Tab | Content |
|-----|---------|
| Overview | `DescriptionList`: accession, order, patient, specimen type, containers (A: Lavender EDTA 3.0 mL, B: Gold SST 4.0 mL), collected by/at/site, received at, transit time, current location, tests requested with status per test, priority, notes |
| Chain of custody | A `Timeline`/table with columns event, from → to, person, location, time, condition (temperature, integrity), and signature or scan source. Example: "Collected: Phlebotomy Station 1, Lee Kim, 8:10 AM" → "Received: Accessioning, Lee Kim, 8:24 AM" → "Transferred: Hematology bench, 8:30 AM" → "Loaded: HEM-01 rack 3, 8:34 AM" → "Stored: Refrigerator R2, rack C4, 9:50 AM (retain 7 days)". Custody events are append-only; the page shows "Locked, audit-tracked" |
| Tests | Rows per test with bench, analyzer, run time, status, and a link to Result Review Detail |
| Storage and disposal | Storage location, retention period, discard-after date; "Move to storage" (location `Select`) and "Discard" (`ConfirmDialog`) actions |
| Audit | Who viewed or changed the record (privacy roles) |

**Actions and results:** *Transfer custody* modal (To person or location*, reason, condition) adds a custody event and updates the Current location; *Add note* adds a timestamped entry visible on the order; *Print label* reprints with a reason.

---

### 3.8 Bench and Analyzer Worklists — `/app/lab/worklists`

**Purpose:** coordinate work across accessioning, analyzers, and verification (source feature "Laboratory Workflow Management").

**Layout:** an **Analyzer strip** at the top (an `EntityCard` per analyzer: HEM-01 Hematology, CHEM-02 Chemistry, COAG-01 Coagulation, URN-01 Urinalysis, IMM-01 Immunoassay, MICRO-01) and `Tabs` per bench below (Hematology · Chemistry · Coagulation · Urinalysis · Immunoassay · Microbiology), each with a `DataTable` worklist. PageHeader primary: "Send selected to analyzer".

**Analyzer card:** state (`Connected`, `Maintenance` warning, `Offline` critical), queue count, last QC (pass/fail with the Westgard rule, for example "1-3s violation" in the critical badge style), QC time, reagent `ProgressBar`, and "Next maintenance". A failed QC shows a banner on the bench tab "HEM-01 QC failed: results will be held" and results from that analyzer import as **Held**. Click opens a drawer with QC history (`LineChart` Levey-Jennings with ±1/2/3 SD lines), maintenance log, and "Put in maintenance" / "Return to service".

**Worklist columns:** position, specimen (`LAB-78421-A`), test, patient (initials or masked identifier outside the verification pages), priority, received time, elapsed, instrument assignment, status (Queued, Sent, Running, Resulted, Rerun, Held), and actions.

**Actions:**

| Action | Result |
|--------|--------|
| Select rows → **Send to analyzer** | Statuses Queued → Sent; a modal previews the simulated ASTM order download (`CodeBlock`); toast "2 tests sent to HEM-01" |
| Prioritize / **Bump to STAT** | Moves rows to the top with a STAT tag; drag handle reorders the queue |
| Create batch | Groups selected specimens into a numbered run with a run sheet (`DocumentPreview`, printable) |
| Request rerun | Status Rerun, reason required (Critical value, Instrument flag, Delta failure) |
| Hold / Release hold | Reason required; held rows show a warning icon |
| **Simulate analyzer results** (dev row, also automatic) | The simulator imports results 30 to 90 seconds after a specimen is accessioned and sent; rows turn Resulted and a toast "Results imported from HEM-01 · 2 tests" appears; "Go to verification" links to 3.9 |

**Real-time behavior:** counts on the analyzer strip, the Dashboard, and the Results badge update as results arrive.

---

### 3.9 Result Entry and Verification — `/app/lab/results`

**Purpose:** import or enter results, apply validation rules, and verify or route to pathologist review before release (source feature "Lab Result Management").

**Layout:** PageHeader (primary "Import analyzer results", secondary "Enter manual results"), KPI strip (Awaiting verification 11, Delta holds 3, Critical 2, Pathologist review 2, Verified today 168). Saved-view tabs: Awaiting verification · Delta check holds · Critical · Pathologist review · Verified today · Released today. `DataTable`.

**Columns:** order, patient, specimen, tests, priority, **flags summary** (for example "K CRITICAL · Hgb L · BUN H" as tags), validation status (Auto-verifiable, Delta hold, Instrument flag, Critical), imported at, TAT elapsed, assigned technologist, status, and actions (Review, Verify).

**Filters:** Bench, Priority, Flag type, Technologist, Date range. Row click opens Result Review Detail (3.10).

**Import analyzer results modal (`lg`):** shows a file/stream picker simulating "Pending analyzer messages (14)", a `CodeBlock` preview of an HL7 `ORU^R01` or ASTM message, a per-result match table (specimen, test, value, unit, flags) with unmatched rows flagged, and primary "Import 14 results". The import applies reference ranges, critical limits, delta checks, and HIL index rules and then shows a summary "14 imported · 3 delta holds · 1 critical".

**Manual entry (modal `lg`):** specimen/order search*, then a grid of test components with value*, unit, flag (auto-calculated and editable only by pathologist), and comment; used for tests without an analyzer (for example urinalysis dipstick, microscopy). Values outside plausible limits ("Potassium 64: did you mean 6.4?") show a validation warning.

**Bulk actions:** "Auto-verify selected" (only rows with no flags, no delta hold, and no critical value; others are skipped with a count in the toast), Export.

**Release:** verified results release to the EHR automatically (rule shown at the top: "Auto-release on verification: On"; critical results release after pathologist review, see 3.10).

---

### 3.10 Result Review Detail — `/app/lab/results/:orderId`

**Purpose:** review, verify, and release one order's results, with delta checks, flags, critical handling, and pathologist review (source steps 4 to 6 of the end-to-end example).

**Layout:**

```
PatientBanner: Julia Martin  63 y · F  HID-2026-006204  PCP Dr. Rao   Ordering: Dr. Anil Rao
Header: ORD-330952 · LAB-78421 · Urgent                 StatusPipeline: … In Analysis ✓ → Verified ◐ → Released ○
                                                    [Request rerun] [Add comment] [Verify all ▸primary]
┌ Results (left, 2/3) ─────────────────────────────────────────────┬ Context (right, 1/3) ───────────────────┐
│ Tabs: CBC (6) · BMP (8)                                          │ Trend: Potassium last 5 (Sparkline +    │
│ Test        Result  Unit    Flag      Ref range    Prior  Delta  │ LineChart, 6.4 highlighted)             │
│ Potassium   6.4     mmol/L  CRITICAL  3.5–5.1      4.3    +2.1 ⚠ │ Instrument: CHEM-02 · QC passed 7:50    │
│ BUN         28      mg/dL   H         7–20         19     +9     │ HIL index: Hemolysis 20 (negligible)    │
│ Creatinine  1.6     mg/dL   H         0.5–1.1      1.2    +0.4   │ Specimen comments: —                    │
│ Sodium      138     mmol/L  —         136–145      139    −1     │ Critical notification: see below        │
│ … 5 more                                                          │                                         │
└──────────────────────────────────────────────────────────────────┴─────────────────────────────────────────┘
```

**Components and behavior:**

- **Results table** (per panel tab): test, result (editable only before verification, with an audit reason when changed), unit, **flag** (H, L, CRITICAL), reference range (age/sex-specific, shown from the catalog for this patient), prior result and date (tooltip), **delta** with a warning icon when the delta rule fails, analyzer and run time, and a comment icon. Selecting a row updates the right context panel (trend, HIL indices, instrument flags, rerun history).
- **Critical handling:** a result beyond a critical limit opens a `CriticalAlertModal` for the technologist: "Critical value: Potassium 6.4 mmol/L (critical > 6.0) for Julia Martin." It is non-dismissible and offers **Confirm and notify** (primary), **Request repeat run**, and **Check specimen quality** (shows hemolysis/clot indices; if hemolyzed, offers Reject and recollect). Confirm and notify opens the notification form of 3.11 and, on save, raises a `CriticalAlertModal` for the ordering clinician (Dr. Rao) in the EHR with actions Acknowledge with reason, Order follow-up, and Open chart. A critical banner then stays pinned on this page showing status "Notified 8:58 AM · Read-back confirmed 9:03 AM".
- **Delta check hold:** a failed delta (for example CBC Hemoglobin 11.8 g/dL vs prior 13.4 g/dL on Oct 14, 2026, a drop of 11.9% against the 10% rule) holds the panel in **Pending Review** with a warning banner "Delta check failed: review before verification". The technologist can add a comment ("Reviewed smear and patient history; consistent"), request a rerun, or override with a reason.
- **Actions:** *Verify all* (primary, requires `lab:verify`; blocked while a critical value is not notified, or while a delta hold has no review comment) sets status Verified with technologist name and time. *Send for pathologist review* (shown automatically for panels containing a critical value) assigns Dr. Iyer; the pathologist sees **Review and countersign** (primary for that role) with their comment field, and release proceeds after countersign. *Release* happens automatically after verification (or after the pathologist's countersign for critical panels).
- **Corrected report:** on a Released order an `ActionMenu` item "Correct result" opens a modal (new value, reason*, "Notify ordering provider" `Toggle`); the report is reissued as "Corrected" with a `DiffView` of old and new values, and a corrected `ORU^R01` is logged.

**Release effects:** the result posts to the EHR chart Results tab and the Clinical Inbox (Dr. Rao); to the Patient Portal per the release rules in `/app/portal-admin/settings` (critical values are held until the clinician has reviewed them); to population registries; and an HL7 `ORU^R01` row is written to the Integration Message Log. Toast: "Results released · Martin, Julia · CBC, BMP · Open report".

**States:** held (analyzer QC failed) shows an `InlineAlert` "Results held: HEM-01 QC failed"; masked patient identifiers apply for users without PHI permission.

---

### 3.11 Critical Value Log — `/app/lab/critical`

**Purpose:** a complete record of every critical value, who was notified, when, and the documented read-back (source features "Lab Result Management: validate" and critical protocol).

**Layout:** KPI strip (Open 2, Median time to notify 6 min, Notified within target 97%, Awaiting pathologist review 1). `DataTable`; saved-view tabs: Open · Notified · Read-back pending · Awaiting pathologist review · Closed · All. A live open row at the top shows a counter and the `Overdue` critical badge after 15 minutes without notification.

**Columns:**

| Column | Content |
|--------|---------|
| Flagged | Date/time |
| Patient | `PatientCell` |
| Test and value | "Potassium 6.4 mmol/L" with the critical badge and the limit (> 6.0) |
| Specimen / order | Links |
| Ordering clinician | `ProviderCell` |
| Notified person | Name and role |
| Method | CriticalAlertModal (EHR), Phone, Pager |
| Notified at | Time, with minutes since flagged |
| Read-back | ✓ confirmed (by whom, time) or "Pending" |
| Pathologist review | Reviewer, time, or "Pending" |
| Status | Open, Notified, Read-back documented, Reviewed, Closed |

**Notification form (modal `md`, opens from "Document notification"):** Notified person* (`Combobox`: ordering clinician, covering clinician, nurse), Role, Method*, Date/time* (default now), **Read-back performed*** (`Toggle`; when On, a required `Textarea` "Value repeated back: Potassium 6.4 mmol/L, Julia Martin, DOB …"), Comments. Failed attempts are logged ("Attempt 1: no answer 8:56 AM") and after 30 minutes the form suggests escalation to the on-call physician. Primary "Save notification". The row becomes Notified, then Read-back documented. Cross-module: the EHR chart shows the same entry.

**Pathologist review:** Dr. Iyer opens a row → drawer shows the result context, hemolysis indices, and prior values, and a **Review and countersign** action with a comment (for example "K 6.4 confirmed on repeat, no hemolysis; clinician notified, read-back documented"). The row becomes Reviewed; a "Close" action sets Closed. Export (CSV, PDF) for accreditation reports.

---

### 3.12 Laboratory Reports — `/app/lab/reports`

**Purpose:** produce patient result reports and laboratory operational metrics (source feature "Laboratory Reports").

**Layout:** `Tabs`: **Patient reports**, **Cumulative**, **TAT and operations**, **Report library**.

**Patient reports tab:** left a searchable list of orders with released results (patient, order, date); right the report `DocumentPreview`: Regional Lab letterhead; patient demographics (Martin, Julia, 63 y · F, DOB, `HID-2026-006204`); ordering physician (Dr. Anil Rao); specimen block (accession `LAB-78421`, collected Dec 7, 2026 · 8:10 AM, received 8:24 AM, reported 9:45 AM); results table by panel with unit, reference range, and flags (H, L, and the critical badge with the footnote "Critical value called to Dr. Rao at 8:58 AM, read-back confirmed"); interpretive comments; performing lab and a fictional CLIA number; electronic signatures of the verifying technologist and the reviewing pathologist; "Corrected report" watermark when applicable. Toolbar: Print, Download PDF, Send to portal (follows release rules), Send to provider (EHR; simulated fax toggle), Zoom, and a "Compare to prior" `Toggle` that adds a prior-value column.

**Cumulative tab:** pick a patient and a set of tests to show a date-by-test grid (columns are collection dates, rows are tests) with flags and sparklines; export to PDF.

**TAT and operations tab:** filters (`DateRangePicker`, Bench, Priority, Location). KPI strip: Median collect-to-verify TAT, % within target, STAT median, Specimen rejection rate (1.9%), Critical notification median time, Tests per day. Charts (`ChartCard`, each with "View as table"): TAT by test (`BarChart` with target line), TAT trend (`LineChart`), volume by hour (`Heatmap`), rejection reasons (`DonutChart`), analyzer utilization (`BarChart`), pending backlog by stage. Clicking a bar drills into a table of the orders behind it. "Compare to previous period" `Toggle`.

**Report library tab:** pre-built reports (Daily workload, TAT exceptions, Rejection log, Critical value summary, QC summary, Send-out tracking) with run, export (PDF, Excel, CSV), and schedule modals (frequency, recipients, format).

---

## 4. End-to-end workflow in the UI — "Blood Test Order to Result"

The Scenario Launcher seeds Julia Martin at Step 1 (prior potassium 4.3 mmol/L and hemoglobin 13.4 g/dL on Oct 14, 2026). Persona switches are noted per step.

| Source step | Screen and exact interaction | Visible result |
|-------------|------------------------------|----------------|
| 1. Physician orders CBC + Basic Metabolic Panel from EHR; order arrives in LIS | As **Physician (Dr. Rao)**: EHR → Julia Martin → Orders → New lab order → select **CBC** and **BMP**, priority Urgent, diagnosis → **Sign and send**. Switch role to **Lab tech (Lee Kim)** → Laboratory → Test Orders | Row `ORD-330952` (source EHR, status Ordered) with a toast "New order from EHR"; an HL7 `ORM^O01` row appears in the Integration Message Log; the sidebar badges for Test Orders and Collection increment |
| 2. Phlebotomist collects sample; barcode label links specimen to order | Collection → Julia Martin row → **Start collection** → enter name and DOB (or **Simulate wristband scan**) → **Print labels** (labels `LAB-78421-A` EDTA, `LAB-78421-B` SST) → Collected time 8:10 AM → **Mark collected** | Order status Collected; specimen `LAB-78421` created; custody event "Collected 8:10 AM"; toast "LAB-78421 collected" |
| 3. Sample is accessioned and routed to hematology/chemistry analyzers | Accessioning → scan `LAB-78421-A` → checklist ✓ → route Hematology HEM-01 → **Accession**; scan `LAB-78421-B` → route Chemistry CHEM-02 → **Accession**. Worklists → Hematology and Chemistry tabs → select rows → **Send to analyzer** | Status Accessioned then In Analysis; both rows appear on their bench worklists; recent-scans list updates; `StatusPipeline` on the specimen shows two stages complete |
| 4. Analyzer results import into LIS; critical potassium value triggers alert | 30 to 90 seconds later the toast "Results imported from CHEM-02" appears → Results → open `ORD-330952` | Result Review Detail shows Potassium 6.4 mmol/L with the critical badge; the technologist sees a non-dismissible `CriticalAlertModal`; **Confirm and notify** → notification form: Dr. Rao, `CriticalAlertModal` (EHR), read-back ✓ → **Save notification**; an entry appears in the Critical Value Log |
| 5. Technologist verifies results; pathologist reviews critical value protocol | CBC shows a delta hold on hemoglobin; add the comment and **Verify all** for the BMP and CBC; the panel with the critical value moves to Pathologist review. Switch role to **Pathologist (Dr. Iyer)** → Critical Value Log → open the row → **Review and countersign** with a comment | Status Verified (Lee Kim) then Reviewed (Dr. Iyer); read-back documented; critical row status Reviewed |
| 6. Final report is released to EHR and available for clinician action | Release runs automatically after the countersign. Switch to **Physician (Dr. Rao)**: the EHR shows a `CriticalAlertModal` for Potassium 6.4; **Acknowledge with reason** → Results tab shows CBC and BMP; Laboratory → Reports → open the report preview | Results appear in the EHR chart Results tab and Clinical Inbox; an `ORU^R01` row appears in the Integration log; the portal holds the critical result per the release rule; the report preview shows signatures and the critical footnote |

---

## 5. Practical example demo script — specimen LAB-78421 (drawn 8:10 AM, verified CBC 9:45 AM)

The seeded record carries fixed timestamps so the TAT views match the source example.

1. Open Laboratory → Test Orders and search `LAB-78421`; the order `ORD-330952` shows Released and a TAT of 95 minutes against the 120-minute routine target.
2. Open the specimen link to **Specimen Tracking Detail**. The `StatusPipeline` shows Collected 8:10 AM, Accessioned 8:24 AM, In Analysis 8:34 AM, Verified 9:45 AM, Released 9:45 AM.
3. Open **Chain of custody**: collection by Lee Kim at Phlebotomy Station 1, receipt at Accessioning, transfer to the Hematology bench, HEM-01 loading, and storage in Refrigerator R2 with a 7-day retention.
4. Open the **Result Review Detail** for the order: CBC tab shows WBC 7.2, Hemoglobin 11.8 (L), Platelets 245; the delta check comment and the "Verified 9:45 AM, Lee Kim" stamp. BMP tab shows Potassium 6.4 mmol/L with the critical badge and the critical notification banner (Dr. Rao notified 8:58 AM, read-back 9:03 AM, pathologist countersign 9:30 AM).
5. Open the **Critical Value Log** row to see the full notification record.
6. Open **Laboratory Reports → Patient reports**: the report preview shows the specimen block (collected 8:10 AM, reported 9:45 AM), the flags, and the signatures. Click **Send to provider**; toast "Report posted to Dr. Rao · EHR Results".
7. Open **TAT and operations** to see this order counted within target on the TAT chart.

---

## 6. Mock data

| Entity | Seed |
|--------|------|
| Test catalog | ≈150 tests and 12 panels with LOINC codes; reference ranges by age/sex for 40 common analytes; critical limits for 20 analytes (for example potassium critical low < 2.8 and high > 6.0 mmol/L) |
| Panels | CBC (`58410-2`), BMP (`51990-0`), CMP, Lipid panel, Urinalysis, PT/INR, A1C |
| Orders | 214 today (EHR 70%, walk-in 15%, outside clients 15%); 18 Ordered, 9 Collected, 14 Accessioned, 22 In Analysis, 11 awaiting verification; 6,400 historical (12 months) for reports |
| Scenario | `ORD-330952` and `LAB-78421` (A: Lavender EDTA, B: Gold SST) for Julia Martin (63 y · F, `HID-2026-006204`), ordering provider Dr. Anil Rao; results: WBC 7.2, Hgb 11.8 (L, prior 13.4), Plt 245, Na 138, **K 6.4 (critical)**, Cl 102, CO2 24, BUN 28 (H), Creatinine 1.6 (H), Glucose 104, Ca 9.2; HIL: hemolysis 20 (negligible) |
| Analyzers | HEM-01, CHEM-02, COAG-01, URN-01, IMM-01 online; MICRO-01 in maintenance; QC history 30 days with one seeded 1-3s failure |
| Critical values | 2 open, 41 in the last 30 days; the scenario row after Step 4 |
| Rejections | 4 today (Hemolyzed 2, QNS 1, Mislabeled 1); 1.9% 30-day rate |
| Staff | Lee Kim (lab tech), Dr. Sara Iyer (pathologist); phlebotomy actions use the lab tech role in the demo |
| Release rules | Auto-release on verification; critical values released to the portal only after clinician review (configured in module 04 settings) |

---

## 7. Feature coverage checklist

| Source feature | Where it lives in the UI |
|----------------|--------------------------|
| Lab Test Management — define test panels, specimen types, turnaround times, and reference ranges | 3.2 Test Catalog (LOINC, specimen/container, TAT columns), 3.3 Test / Panel Editor (Definition, Specimen, Turnaround, Reference ranges by age/sex, critical limits, Result rules, Panel components) |
| Test Order Management — receive/create orders from EHR or walk-in registration | 3.4 Test Orders (EHR rows with ORM, "New order" walk-in wizard, requisition printing, cancel/add test), 3.1 Dashboard order counts |
| Sample Tracking — track collection, accessioning, custody, and processing status | 3.5 Specimen Collection (barcode labels, collected/unable to collect), 3.6 Accessioning Station (scan, verify, accession, reject), 3.7 Specimen Tracking Detail (`StatusPipeline`, chain of custody, storage) |
| Lab Result Management — enter/import results, validate, and release to ordering clinicians | 3.9 Result Entry and Verification (import analyzer results, manual entry, auto-verify), 3.10 Result Review Detail (flags, delta checks, verify, pathologist review, release, corrections), 3.11 Critical Value Log (notification and read-back) |
| Laboratory Reports — produce patient result reports and lab operational metrics | 3.12 Laboratory Reports (patient report preview, cumulative, TAT and operations, report library), 3.1 Dashboard KPIs |
| Laboratory Workflow Management — coordinate worklists across accessioning, analyzers, and verification | 3.6 routing to benches, 3.8 Bench and Analyzer Worklists (analyzer status, QC, send to analyzer, batches, reruns), 3.9 verification queue, 3.1 Pending by stage |

---

## 8. Acceptance criteria

- [ ] An order placed in the EHR appears in Test Orders as Ordered and writes an `ORM^O01` row to the Integration log; walk-in orders can be created with a minimal patient record.
- [ ] The Collection flow requires a two-identifier match, prints barcode labels with the accession number, and creates the specimen with a custody event when marked collected; "Unable to collect" notifies the ordering clinician.
- [ ] Accessioning by scan verifies the checklist, assigns the status, and routes tests to the correct bench; rejection requires a reason, notifies the clinician, and creates a recollect row.
- [ ] Specimen Tracking Detail shows the `StatusPipeline`, an append-only chain of custody, and storage details.
- [ ] Worklists show analyzer state and QC; sending to an analyzer leads to simulated result import 30 to 90 seconds later; a failed QC holds results.
- [ ] Imported results apply age/sex reference ranges, H/L flags, critical limits, delta checks, and HIL rules.
- [ ] A critical value raises a non-dismissible `CriticalAlertModal` for the technologist, requires documented notification with read-back, raises a `CriticalAlertModal` for the ordering clinician in the EHR, and creates a Critical Value Log entry; unnotified values older than 15 minutes show `Overdue`.
- [ ] Verification is blocked while a critical value is not notified or a delta hold has no review comment; panels with critical values require pathologist countersign before release.
- [ ] Release posts results to the EHR Results tab and Clinical Inbox, applies portal release rules, and writes an `ORU^R01` Integration row; corrections reissue a "Corrected" report with a `DiffView`.
- [ ] The Test Editor validates LOINC, volume, and non-overlapping reference ranges, previews the range for a chosen patient, and versions every publish.
- [ ] Laboratory Reports render the patient report preview with signatures and flags, and TAT/operations charts with drill-down and export.
- [ ] The seeded specimen `LAB-78421` shows the draw at 8:10 AM and the verified CBC at 9:45 AM across Orders, Tracking, Result Review, and Reports.
- [ ] The Scenario Launcher runs "Blood Test Order to Result" end to end without dead ends.

## 9. Advanced capabilities

Every page in this module meets the [Advanced Experience Standard](../foundation/09-advanced-experience-standard.md): universal capabilities U1–U15 and the requirements of its archetype. The table adds the module-specific advanced features on top of section 3.

**Module-wide:** turnaround-time (TAT) tracking for every specimen with stage timers; chain of custody for every specimen movement; delta checks and auto-verification rules (labeled "Rule"); analyzer status simulation (online, QC due, down).

| Page | Advanced functionality | Advanced UI |
|------|------------------------|-------------|
| 3.1 Lab Dashboard | TAT by stage and priority with targets; analyzer status; specimens at risk of TAT breach; QC failures | TAT heat map by hour; KPI targets; TV mode for the lab |
| 3.2 Test Catalog | Search by name, LOINC, and synonym; reference ranges by age and sex; usage analytics | Saved views; row expansion with ranges; favorites |
| 3.3 Test / Panel Editor | Reference range builder by age/sex; auto-verification rules; versioning with approval | Live preview of result display; diff before publish |
| 3.4 Test Orders | Priority (STAT, routine) with TAT countdown; duplicate-order detection; add-on tests to existing specimens | SLA chips; group by priority; live insert |
| 3.5 Specimen Collection | Collection route planning by ward; label printing; missed-collection tracking | Route list with progress; scan feedback |
| 3.6 Accessioning Station | Batch accessioning by scan; specimen rejection with reason (hemolyzed, insufficient); chain of custody | Large scan field; green flash and shake; batch counter |
| 3.7 Specimen Tracking Detail | Chain of custody timeline; storage location; aliquots; TAT per stage | Animated specimen pipeline; stage timers |
| 3.8 Bench and Analyzer Worklists | Analyzer load balancing; QC status gating (no results while QC failed); rerun tracking | Analyzer status tiles; group by analyzer; keyboard triage |
| 3.9 Result Entry and Verification | Delta checks against prior results; auto-verification for normal results; critical detection; bulk verify normal | Analyte cards on phones; flag chips; pre-verify checklist |
| 3.10 Result Review Detail | Prior result comparison; interpretive comments library; amended result workflow with reason | Trend sparklines; diff for amended results; activity |
| 3.11 Critical Value Log | Call-back timer with escalation chain; read-back confirmation; compliance rate | Countdown rings; critical style; compliance KPI |
| 3.12 Laboratory Reports | TAT, volume, rejection rate, and QC reports with drill-down; scheduled delivery | Drill chain; chart / table toggle; export |

**Additional acceptance criteria**

- [ ] A result cannot be verified on an analyzer whose QC has failed, and the reason is shown.
- [ ] Every critical value has a documented call-back within the configured time, or it escalates visibly.
