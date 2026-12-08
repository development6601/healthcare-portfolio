# Module 11 — Population Health Management

> Source: reference document section 11. Population Health manages panels of patients for risk stratification, chronic disease programs, preventive tracking, care-gap closure, and quality monitoring.

Foundation documents apply to every page here: [design system](../foundation/02-design-system.md), [components](../foundation/03-component-library.md), [shell and routes](../foundation/04-app-shell-navigation-and-routing.md), [mock data](../foundation/05-mock-data-and-frontend-state.md), [motion](../foundation/07-motion-and-animation.md), [responsive](../foundation/08-responsive-design.md).

---

## 1. Module summary

| Item | Value |
|------|-------|
| Route base | `/app/population` |
| Sidebar group / icon | Care / `Users` |
| Primary roles | Care manager (worklists, outreach, registries), ACO / Quality analyst (cohort builder, risk rules, measures), Physician (read-only panel, registries for own patients), Executive (read-only dashboards, aggregates only) |
| Default facility | Sunrise Family Clinic (`FAC-SFC`, 5,000-patient attributed panel). Switching to Summit ACO (`ACO-SUM`) changes the **population scope** to the 12,400 ACO lives |
| Sidebar pages | Overview · Cohorts · Risk Stratification · Chronic Programs · Preventive Care · Care Gaps · Quality |
| Badges | Care Gaps (open Priority 1 gaps with no assignee), Preventive Care (overdue services), Chronic Programs (registry items with a new result since last visit) |

**Module-specific components** (built from the shared library):

| Component | Description |
|-----------|-------------|
| `PopulationScopeSelect` | Header dropdown "Population: Sunrise Family Clinic panel (5,000) ▾" listing saved populations and cohorts. The choice persists in the URL (`?scope=`) and applies to every chart and table on the page |
| `RuleBuilder` | The visual AND/OR rule canvas used by the Cohort Builder and the Priority 1 logic editor (section 3.3) |
| `GapPriorityChip` | `Tag` showing P1, P2, or P3. P1 uses the filled critical badge style only on the Care Gap Worklist; elsewhere it is a bold neutral chip, so critical styling stays rare |
| `MeasureRateCell` | Rate, a thin `ProgressBar` with a target tick, and a `StatusBadge` |

**Module-specific statuses** (added to `src/config/statuses.ts`, so the same word has one tone everywhere): `Excluded` = Neutral, `Near Target` = Warning (within 5 points of target), `Below Target` = Critical (filled). Existing words reused: `Open`, `In Progress`, `Scheduled`, `Closed`, `Met`, `Due Soon`, `Overdue`, `Enrolled`, `Draft`, `Archived`.

---

## 2. Page map

| # | Page | Route | Features covered | Roles |
|---|------|-------|------------------|-------|
| 3.1 | Population Overview | `/app/population` | All (panel size, risk mix, chronic prevalence, open gaps, quality summary, monthly dashboard) | Care manager, analyst, physician, executive |
| 3.2 | Populations and Cohorts | `/app/population/cohorts` | Patient Population Management | Analyst, care manager |
| 3.3 | Cohort Builder | `/app/population/cohorts/new` | Patient Population Management, Care Gap Identification | Analyst, care manager |
| 3.4 | Cohort Detail | `/app/population/cohorts/:cohortId` | Patient Population Management, Care Gap Identification | Analyst, care manager, physician (read) |
| 3.5 | Risk Stratification | `/app/population/risk` | Patient Risk Stratification | Analyst, care manager, physician (read) |
| 3.6 | Chronic Disease Programs | `/app/population/programs` | Chronic Disease Management | Care manager, analyst |
| 3.7 | Program Registry | `/app/population/programs/:programId` | Chronic Disease Management | Care manager, physician, analyst |
| 3.8 | Preventive Care Tracking | `/app/population/preventive` | Preventive Care Tracking | Care manager, physician, analyst |
| 3.9 | Care Gap Worklist | `/app/population/care-gaps` | Care Gap Identification | Care manager, analyst |
| 3.10 | Quality Performance | `/app/population/quality` | Quality Performance Monitoring | Analyst, physician, executive |
| 3.11 | Measure Detail | `/app/population/quality/:measureId` | Quality Performance Monitoring, Care Gap Identification | Analyst, physician |

Executives see every page in aggregate form only. Patient-level tables show masked identifiers (`EyeOff` + "Masked" badge, see section 3.1 states) because the role lacks the `patients:phi` permission.

---

## 3. Page specifications

### 3.1 Population Overview — `/app/population`

**Purpose:** one screen that answers "how healthy is my panel and what needs attention this month", covering panel size, risk mix, chronic prevalence, open gaps, and quality (the summary of all six source features). A second tab holds the **Monthly dashboard** used in the end-to-end example.

**Entry points:** sidebar "Population Health → Overview", Home quick-launch tile for care managers and analysts, links from Analytics → Population Analytics.

**Layout:**

```
PageHeader: Population Overview     [PopulationScopeSelect: Sunrise Family Clinic panel (5,000) ▾]   [Export]  [New cohort ▸primary]
Tabs: Overview | Monthly dashboard                                   As of Dec 7, 2026 · refreshed 2:00 AM ⟳
┌ KPI row ───────────────────────────────────────────────────────────────────────────────────────────────┐
│ Panel size 5,000 ▲42 │ Tier 1–2 patients 850 (17.0%) │ With ≥1 chronic condition 3,180 (63.6%) │ Open gaps 5,259 │ Quality attainment 89.3% │
├───────────────────────────────────────────────┬────────────────────────────────────────────────────────┤
│ Risk mix (DonutChart, center "5,000")         │ Chronic disease prevalence (horizontal BarChart, %)      │
│ T1 250 · T2 600 · T3 1,350 · T4 2,800         │ HTN 33.0 · DM 20.0 · CKD 8.4 · COPD 6.2 · CHF 4.6         │
├───────────────────────────────────────────────┼────────────────────────────────────────────────────────┤
│ Open gaps by measure (BarChart, click → worklist)│ Quality summary (table: 9 measures, MeasureRateCell)    │
├───────────────────────────────────────────────┴────────────────────────────────────────────────────────┤
│ Needs attention (3 InsightCards)                                                                        │
└─────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Components and behavior:**

- `KpiCard` × 5. Clicks: Panel size → Cohorts (Populations tab); Tier 1–2 → Risk Stratification filtered to Tier 1–2; Chronic → Chronic Programs; Open gaps → Care Gap Worklist; Quality attainment → Quality Performance. Delta chips: panel size ▲42 vs last month (good = green), open gaps change vs last month (fewer is good).
- **Risk mix** `DonutChart` using the red tier ramp with text labels (Tier 1 250 · 5.0%, Tier 2 600 · 12.0%, Tier 3 1,350 · 27.0%, Tier 4 2,800 · 56.0%). Click a slice → Risk Stratification with that tier filtered.
- **Chronic prevalence** `BarChart` (horizontal, % of panel, count in tooltip): Hypertension 1,650 (33.0%), Diabetes 1,000 (20.0%), CKD 420 (8.4%), COPD 310 (6.2%), CHF 230 (4.6%). Click a bar → the matching Program Registry (CKD opens the Draft program).
- **Open gaps by measure** `BarChart` sorted descending: Flu immunization 1,610, Depression screening 1,230, Eye exam 640, BP control 561, Colorectal screening 497, A1C completion 310, Breast screening 234, Statin therapy 177. Click a bar → Care Gap Worklist filtered by that measure.
- **Quality summary** compact `DataTable`: measure, rate (`MeasureRateCell`), target, status. "View all measures" → Quality Performance.
- **Needs attention** `InsightCard` × 3 (rule-based, not AI): (1) "Eye exam completion is 36.0%, 29 points below target. 640 diabetics overdue." Actions: **Create cohort** (opens Cohort Builder prefilled), Dismiss. (2) "250 Tier 1 patients; 41 have no care manager." Action: **Open risk list**. (3) "Two providers are more than 10 points below panel A1C completion." Action: **View outliers** (Measure Detail, Outliers tab).
- **Monthly dashboard tab:** `SegmentedControl` for the month (default "Dec 2026"; the last 12 months are available). Contents: four `KpiCard`s (**Gap closure % this month**, **Gaps closed**, **Remaining overdue patients**, **Outliers flagged**), a `LineChart` of gap closure % by month, a table "Closure by measure" (opened at start of month, closed, closure %, remaining), a table "Outliers" (providers and practices below target by more than 10 points), and "Export monthly dashboard (PDF)". The PDF uses `DocumentPreview` with the facility header.

**States:** skeleton KPIs and charts while loading; each card handles its own error with an inline retry. For `executive`, KPI and chart data render normally and any patient table in drill-downs shows masked identifiers. For a scope with zero patients, an `EmptyState` suggests choosing another population.

---

### 3.2 Populations and Cohorts — `/app/population/cohorts`

**Purpose:** define and manage the groups everything else in the module runs on. **Populations** are formal groups that are *attributed* (assigned to a practice, payer, or ACO by a rule) or *enrolled* (opted into a program). **Cohorts** are saved rule-based groups used for outreach and analysis. This is the source feature "Patient Population Management: define attributed/enrolled populations by practice, payer, or program".

**Layout:** `Tabs` **Populations** and **Cohorts** with `CountBadge`s, then a `DataTable` for the active tab. The header primary button reads **New population** or **New cohort** depending on the tab.

**Populations tab — table columns:**

| Column | Content |
|--------|---------|
| Population | Name with type icon, for example "Sunrise Family Clinic panel" |
| Type | `Tag`: Attributed / Enrolled |
| Basis | Practice / Payer / Program / ACO |
| Members | Count (for example 5,000) with delta since last month |
| Source rule | "Assigned PCP", "Plurality of visits, 24 months", "Payer roster", "Program enrollment" |
| Refreshed | `DateCell` |
| Status | `StatusBadge` Active / Draft / Archived |
| Actions | `ActionMenu`: View members, Edit, Duplicate, Refresh now, Archive |

**Seeded populations:** Sunrise Family Clinic panel (Attributed · Practice, 5,000), Summit Health ACO attributed lives (Attributed · ACO, 12,400, "Managed in ACO module" link to `/app/aco/attribution`), Medicare (1,300), Medicare Advantage / Horizon Health Plan (700), Commercial (2,150), Medicaid (650), Self-pay and other (200) as **Attributed · Payer** populations, practice locations Main (2,400), Northside (1,500), Lakeview (1,100) as **Attributed · Practice**, and one **Enrolled · Program** population per chronic program (Diabetes 380, Hypertension 290, CHF 96, COPD 74).

**"By practice / payer / program" summary strip:** above the table, three small stacked `BarChart`s show the 5,000-patient panel split by practice, by payer, and by program enrollment. Clicking a segment filters the table.

**New population modal (`lg`):**

| Field | Notes |
|-------|-------|
| Name* | Unique; validation "A population named … already exists" |
| Type* | `RadioCards`: Attributed (assigned by rule) / Enrolled (opted into a program) |
| Basis* | `Select`: Practice, Payer, Program |
| Source* | Depends on basis: practice and location `MultiSelect`, payer and plan `MultiSelect`, or program `Select` |
| Attribution rule | Attributed only: Assigned PCP / Plurality of visits in 24 months / Payer roster file |
| Effective dates* | `DateRangePicker` (end optional) |
| Refresh | `SegmentedControl` Nightly / Weekly / Manual |
| Preview | Live member count with a skeleton while recalculating (about 600 ms) |

**Cohorts tab — table columns:** Name, Description (truncated), Members (count), Type (Dynamic nightly / Static snapshot), Scope (population), Owner (`Avatar` + name), Visibility (Private / Team / Organization), Open gaps, Last refreshed, Status, Actions (`ActionMenu`: Open, Edit rules, Duplicate, Share, Create worklist, Push to CRM campaign, Export, Archive).

**Saved views:** All · My cohorts · Shared with me · Dynamic · Static · Archived. **Filters:** owner, type, visibility, condition tag, size range. **Search:** name and description.

**Seeded cohorts:** Diabetics overdue for eye exam (640), Uncontrolled diabetes, last A1C above 9% (148), Uncontrolled hypertension, last BP at or above 140/90 (561), Tier 1 high-risk patients (250), CHF discharged in last 30 days (22), Women 50–74 without mammogram in 24 months (234), Adults 45–75 without colorectal screening (497). The cohort "Attributed diabetics without A1C in 12 months" (310) is **not** seeded; the guided scenario has the user build it.

**Row click:** opens Cohort Detail. **Bulk actions:** Export, Share, Archive (confirm).

**Empty state:** "No cohorts yet. Build your first cohort from conditions, labs, and last-service dates" with **New cohort**.

---

### 3.3 Cohort Builder — `/app/population/cohorts/new`

**Purpose:** build a patient group visually, with AND/OR logic, and see the live count while building. This is Step 1 of the end-to-end example ("attributed diabetics without A1C in 12 months"). `?edit=:cohortId` reuses the page to edit rules; `?template=` and `?from=measure:<id>` prefill rules.

**Entry points:** "New cohort" buttons, Overview InsightCards, Measure Detail "Create cohort from not-met patients", Risk Stratification "Create cohort from filter".

**Layout:**

```
PageHeader: New cohort      [Start from template ▾]  [Cancel]  [Save cohort ▸primary]
┌ Rule canvas (left, 8 cols) ─────────────────────────────────────────┬ Live preview (right, 4 cols, sticky) ──────┐
│ Population: [Sunrise Family Clinic panel ▾]      ↶ undo  ↷ redo      │  Matching patients                         │
│ ┌ Match ALL ▾ of the following ─────────────────────────────────┐   │       310        of 5,000 (6.2%)         │
│ │ [Condition ▾][has ▾][Diabetes mellitus (E10–E11, E13) ▾]  ✕    │   │  ─────────────────────────────────────     │
│ │ AND                                                             │   │  Rule-by-rule funnel                       │
│ │ [Last service ▾][A1C test ▾][was not done in last ▾][12 mo ▾] ✕ │   │  Panel 5,000 → Diabetes 1,000 → no A1C 310│
│ │ [+ Add rule]  [+ Add group]                                     │   │  Breakdown: Tier ▪▪▪ Age ▪▪▪ Practice ▪▪▪  │
│ └─────────────────────────────────────────────────────────────────┘   │  Sample members (10) with "View all"       │
│ Reads as: "Patients in the Sunrise panel who have diabetes mellitus  │                                            │
│ and have no A1C test in the last 12 months."                          │                                            │
└───────────────────────────────────────────────────────────────────────┴────────────────────────────────────────────┘
```

**Components and behavior:**

- **Group** card with a `SegmentedControl` **ALL (AND)** / **ANY (OR)**, a drag handle, and nesting up to 3 levels (for example ALL of: Condition = diabetes; ANY of: [Tier is 1], [Last A1C above 9%]). Groups can be collapsed, ungrouped, or deleted.
- **Rule row:** three linked controls (Field, Operator, Value) plus a remove ✕. Operators and value editors change with the field type.

| Field category | Fields | Operators and values |
|----------------|--------|----------------------|
| Demographics | Age, Sex, Language, ZIP | is / between / in |
| Conditions | Condition group (value sets for diabetes, hypertension, CHF, COPD, CKD, depression), ICD-10 code (`Combobox`) | has / does not have; diagnosed within N months |
| Labs and vitals | A1C, LDL, eGFR, BMI, systolic BP, diastolic BP | above / below / between; "latest value"; "no result in last N months" |
| Last-service dates | A1C test, eye exam, foot exam, mammogram, colonoscopy / FIT, flu shot, AWV, any visit, PCP visit | was done in last / was not done in last / never done / before date |
| Coverage | Payer, Plan type, Program enrollment | is / in; enrolled / not enrolled |
| Provider | PCP (`ProviderPicker`), Practice location | is / in |
| Risk | Risk tier (1–4), Risk score, ED visits (12 mo), Admissions (12 mo), 12-month cost | is / above / between |
| Care gaps | Open gap for measure (`Combobox`), Priority (P1–P3) | has open / has none |
| Medications | On statin, On ACE/ARB, On insulin (value-set based) | is on / is not on |

- **Live count preview:** recalculates 400 ms after any edit (debounced) with a shimmer on the number. Shows the count, percent of the scope, a **rule-by-rule funnel** (patients remaining after each rule when a group is ALL), and mini breakdown charts by risk tier, age band, and practice. A **Sample members** list shows 10 rows (`PatientCell`, tier) with "View all matching patients" opening a `Drawer` with a `DataTable` of every match.
- **"Reads as" sentence** is regenerated in plain language after each change, so non-technical users can verify the logic.
- **Start from template** menu: Diabetics without A1C in 12 months, Diabetics overdue for eye exam, Uncontrolled hypertension, High-risk recently discharged, Women 50–74 overdue for mammogram, Adults 45–75 overdue for colorectal screening. Choosing one replaces the canvas after a `ConfirmDialog` if rules exist.
- **Validation:** at least one complete rule; each rule needs all three parts (incomplete rows get a dashed red outline plus "Finish this rule" message with `AlertCircle`); contradictory rules show a warning `InlineAlert` ("These rules cannot both be true: Age below 40 and Age above 65"); a count of 0 shows an info `InlineAlert` ("No patients match. Try relaxing a rule"); count above 90% of scope shows "This cohort is almost the whole population".

**Save cohort (modal `md`, primary "Save cohort" in the header opens it):**

| Field | Notes |
|-------|-------|
| Name* | For example "Attributed diabetics without A1C in 12 months"; unique per owner |
| Description | Optional, 300-character counter |
| Refresh* | `RadioCards`: **Dynamic** (re-evaluated nightly, membership changes as patients close gaps) / **Static snapshot** (frozen list for a campaign or audit) |
| Visibility* | Private / Team (care management team) / Organization |
| Tags | Free tags, for example "Diabetes", "Outreach" |
| Share with | `Combobox` of users and roles with a Viewer / Editor permission; optional note |

**Actions and results:** Save → toast "Cohort saved · 310 patients · View cohort" and navigate to Cohort Detail. **Share** is available from the builder (a `SplitButton` secondary "Share ▾" appears after the first save) and from the cohort list: toast "Shared with Care Management team (Viewer)" and the recipient gets a notification. Leaving with unsaved rules triggers the "Discard changes?" `ConfirmDialog`.

---

### 3.4 Cohort Detail — `/app/population/cohorts/:cohortId`

**Purpose:** review who is in a cohort and act on it: prioritize, build a worklist, or push outreach.

**Layout:** PageHeader (name, `StatusBadge`, visibility `Tag`, owner, "Refreshed Dec 7, 2026 · 2:00 AM"), actions **Create worklist** (primary), **Push to CRM campaign** (secondary), **Export**, `ActionMenu` (Edit rules, Duplicate, Share, Convert to static snapshot, Archive). `Tabs`:

| Tab | Content |
|-----|---------|
| Members | `DataTable`: `PatientCell`, risk tier (`RiskBadge`), Priority chip, last A1C (or the cohort's key measure), last visit, next appointment, PCP, practice, payer, open gaps count, care manager, outreach status. Saved views: All · Priority 1 · Unassigned · Reached · Not reached. Row click opens `PatientQuickView` (Care gaps tab selected) |
| Insights | Four `ChartCard`s: tier distribution, age and sex, by practice, by payer; a "Compare with panel" toggle overlays the whole-panel percentages |
| Rules | The saved logic rendered read-only in the `RuleBuilder` style, with the "Reads as" sentence and **Edit rules** (opens the builder) |
| Outreach | Funnel for work done on this cohort: Listed → Contacted → Booked → Completed, with a campaign list (linked to `/app/crm/campaigns/:campaignId`) and the completion rate |
| Activity | `Timeline` of edits, refreshes, shares, worklists created, and exports |

**KPI strip:** Members, Priority 1 count, Average age, Open gaps, Assigned %, Closed this month.

**Create worklist (modal `md`):** Gap type* (`Select`: the measure or "All open gaps for these patients"), Include* (`RadioGroup`: All members / Priority 1 only / Selected rows), Assign to* (`MultiSelect` of care managers; with "Distribute evenly" toggle), Due date* (default 30 days), Note to care manager. Result: toast "120 gaps added to worklist and assigned to Grace Hall, RN · Open worklist"; each care manager receives a task in `/app/care/coordination` and in My Tasks.

**Push to CRM campaign (modal `lg`):** choose **New campaign** or an existing draft; select Audience (All / P1 only / Selected), Channel (`MultiSelect`: SMS, Phone, Portal message, Letter), Template (`Select` from CRM templates, with a preview), Send window (`DateRangePicker`), Schedule action ("Offer lab slot" or "Offer eye-exam referral"). A compliance row lists exclusions: "12 patients excluded (opted out of SMS)", "3 excluded (deceased or hospice)". Result: a CRM campaign draft is created (`/app/crm/campaigns/:campaignId`), the Outreach tab shows it, and the toast reads "Campaign draft created for 108 patients · Open in CRM".

**States:** a static snapshot shows a "Snapshot of Dec 7, 2026" `InlineAlert`; an archived cohort is read-only; Physician sees the Members tab limited to their own patients (note banner "Showing patients where you are PCP").

---

### 3.5 Risk Stratification — `/app/population/risk`

**Purpose:** segment the panel into four tiers by clinical, utilization, and cost risk, show how patients move between tiers, and define **Priority 1** (the patients who get care-management attention first). Covers "Patient Risk Stratification: segment patients by clinical, utilization, or cost risk tiers" and Step 2 of the end-to-end example.

**Layout:**

```
PageHeader: Risk Stratification     [Scope ▾]  Lens: (• Composite) (Clinical) (Utilization) (Cost)    [Edit tier criteria]
┌ Tier cards (4 × KpiCard-style) ─────────────────────────────────────────────────────────────────────┐
│ Tier 1 Very High 250 (5.0%) │ Tier 2 High 600 (12.0%) │ Tier 3 Rising 1,350 (27.0%) │ Tier 4 Low 2,800 (56.0%) │
├──────────────────────────────────────────────┬───────────────────────────────────────────────────────┤
│ Distribution (stacked BarChart by practice / │ Tier movement, last quarter (Heatmap matrix prior → now) │
│ payer / age band, SegmentedControl)          │ Escalated 255 · Improved 190 · Unchanged 4,555           │
├──────────────────────────────────────────────┴───────────────────────────────────────────────────────┤
│ Priority 1 logic (Card)                                    │ Risk register (DataTable)                │
└──────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Components and behavior:**

- **Lens** `SegmentedControl` recomputes tier assignment from one dimension: **Clinical** (disease burden, control), **Utilization** (ED, inpatient, readmissions), **Cost** (12-month allowed spend percentile), or **Composite** (default, a 0–100 score blending all three). The tier cards, charts, and register all follow the lens.
- **Tier cards** show count, share, and the criteria in three short lines (Clinical, Utilization, Cost). The card is clickable: it filters the register. An info icon opens a `Popover` with the full criteria:

| Tier | Composite score | Clinical criteria | Utilization criteria | Cost criteria |
|------|-----------------|-------------------|----------------------|---------------|
| Tier 1 — Very High | 80 and above | 3 or more chronic conditions with at least one uncontrolled (A1C above 9%, BP at or above 160/100, EF below 35%, FEV1 below 30%) | 3 or more ED visits or 2 or more admissions in 12 months, or a 30-day readmission | Top 5% of allowed spend |
| Tier 2 — High | 60 to 79 | 2 or more chronic conditions, at least one above goal | 2 ED visits or 1 admission | Top 5% to 15% |
| Tier 3 — Rising | 35 to 59 | 1 to 2 chronic conditions or an open priority gap | 1 ED visit | Top 15% to 40% |
| Tier 4 — Low | Below 35 | No chronic conditions, or all controlled | No ED or inpatient use | Bottom 60% |

- **Edit tier criteria** (analyst only) opens a `Drawer` (720px) with editable thresholds (`NumberInput`, `Slider` for composite cut-offs), a **live impact preview** ("Moving Tier 2 cut-off from 60 to 55 adds 118 patients to Tier 2"), and **Apply** (confirm; tiers recompute and a toast reports "Tiers recalculated · 118 patients changed tier"). Changes are audited.
- **Distribution** `BarChart` (stacked, 100% option) by practice, payer, or age band; bars are labeled with counts, and clicking a segment filters the register.
- **Tier movement matrix** `Heatmap` (rows prior quarter, columns now). Seeded values: Tier 1 → 1: 190, 2: 40; Tier 2 → 1: 45, 2: 465, 3: 80; Tier 3 → 1: 10, 2: 80, 3: 1,170, 4: 70; Tier 4 → 1: 5, 2: 15, 3: 100, 4: 2,730. Clicking a cell opens the register filtered to those patients. Below the matrix, three `StatTile`s (Escalated 255, Improved 190, Unchanged 4,555) and "Top reasons for escalation" (new ED visit, A1C rise, new admission).
- **Priority 1 logic card:** a readable block:

```
PRIORITY 1  =  (Risk tier is 1 or 2)  OR  (uncontrolled: last A1C above 9% or last BP at or above 160/100)
               OR  (high utilization: 2 or more ED visits or 1 or more admissions in 12 months)
          AND  the patient has an open gap in a priority measure (A1C completion, BP control, eye exam, statin therapy)
```

  Beside it: counts (Priority 1 gaps 412 across 331 patients; Priority 2 and 3 below), and **Edit Priority 1 logic** (analyst only; opens a modal using `RuleBuilder` with an impact preview "Raising the A1C threshold to 8.0% increases Priority 1 gaps from 412 to 536"). Changing the logic recomputes the Priority chip on every gap and shows a toast "Priority 1 logic updated · 536 gaps". `Priority 2` = Tier 3 with an open priority gap; `Priority 3` = everything else.
- **Risk register `DataTable`:** columns below. Saved views: All · Tier 1 · Escalated this quarter · No care manager · Recently discharged.

| Column | Content |
|--------|---------|
| Patient | `PatientCell` |
| Risk | `RiskBadge` (Tier 1 to 4) with score; trend arrow (▲ escalated, ▼ improved, = unchanged) and prior tier tooltip |
| Top drivers | Up to three `Tag`s such as "A1C 9.4%", "2 ED visits", "CHF" |
| Chronic conditions | Condition `TagList` |
| ED / Admissions (12 mo) | "2 / 1" |
| 12-month cost | `CurrencyCell` |
| Open gaps | Count with Priority chip |
| Care manager | Name or "Unassigned" |
| Program | Program `Tag`s |
| Actions | `ActionMenu`: Open care plan, Enroll in care management (opens `/app/care/enroll` with the patient prefilled), Add to cohort, Create task, Override priority (reason required, audited) |

**Bulk actions:** Enroll in care management, Assign care manager, Add to cohort, Export. **Seeded names:** Kevin O'Brien (Tier 1, CHF, recent admission), Robert Hayes (Tier 1, COPD + CHF, readmission risk 0.38), David Dunn (Tier 2, heart failure with RPM), Ivan Petrov (Tier 2, atrial fibrillation).

---

### 3.6 Chronic Disease Programs — `/app/population/programs`

**Purpose:** run cohort programs for diabetes, CHF, COPD, hypertension, and similar conditions ("Chronic Disease Management").

**Layout:** KPI strip (Programs 4 active · Registry patients 3,190 · Enrolled in care management 840 · Patients with uncontrolled disease 709: A1C above 9% or BP at or above 140/90), then an `EntityCard` grid, one per program. Header primary: **New program**.

**Program card contents:** program name and `StatusBadge` (Active / Draft), registry size, enrolled count, the program's headline control metric with a `Sparkline`, open gaps, and actions **Open registry** and `ActionMenu` (Edit protocol, Pause enrollment, Archive).

| Program | Registry | Enrolled | Headline metric |
|---------|----------|----------|-----------------|
| Diabetes Management | 1,000 | 380 | A1C below 8%: 61.4% |
| Hypertension Control | 1,650 | 290 | BP below 140/90: 66.0% |
| Heart Failure (CHF) | 230 | 96 | 30-day readmission: 14.2% |
| COPD | 310 | 74 | Exacerbations per 100 patients: 18 |
| Chronic Kidney Disease | 420 | 0 | Draft (not launched) |

**Below the cards:** `ChartCard` "Program outcomes over time" (selectable metric per program, with a dashed target line) and a table "Recent program activity" (enrollments, discharges from program, reassessments).

**New program modal (`lg`, two steps with `FormStepper`):** Step 1 Definition: Name*, Condition* (`Combobox` of value sets, for example Diabetes E10–E13), Identification rule (auto-built from the condition; "Edit in Cohort Builder" link), Enrollment mode (`RadioCards`: Auto-enroll all identified / Opt-in by care manager), Owner team. Step 2 Protocol: Key measures (`MultiSelect`), monitoring schedule (rows: service, frequency, trigger), target values, escalation rule ("Escalate to Tier 1 if A1C above 9%"). Result: toast "Program created · CKD registry of 420 patients built".

**Empty state (no programs):** "Start your first chronic disease program" with **New program**.

---

### 3.7 Program Registry — `/app/population/programs/:programId`

**Purpose:** the patient-level registry for one program, with the key clinical metrics and a way to act on overdue items. `:programId` values: `diabetes`, `hypertension`, `chf`, `copd`, `ckd`.

**Layout:** PageHeader (program name, population scope, refreshed time, primary **Add to worklist**, secondary Export, `ActionMenu`: Edit protocol, Enroll selected). KPI strip per program; `Tabs`: **Registry** · **Outcomes** · **Protocol** · **Outreach history**. A live pill "New results (3) · Refresh" appears when the lab simulator releases results that match registry patients; refreshing updates rows with a brief row highlight.

**KPI strips:**

| Program | KPIs |
|---------|------|
| Diabetes | Registry 1,000 · A1C below 8%: 61.4% · A1C above 9%: 14.8% (148) · No A1C in 12 months: 310 · Eye exam overdue: 640 |
| Hypertension | Registry 1,650 · Controlled: 66.0% · Stage 2 or above: 561 · No BP in 6 months: 188 |
| CHF | Registry 230 · On guideline therapy: 78% · Admitted last 30 days: 22 · Daily-weight non-adherent: 31 |
| COPD | Registry 310 · Exacerbation in 12 months: 56 · Spirometry overdue: 94 · Current smokers: 72 |

**Registry columns (shared):** `PatientCell`, risk tier, PCP, last visit, next appointment, enrollment (`Enrolled` badge or "Not enrolled"), open gaps, care manager, actions (`ActionMenu`: Open chart, Open care plan, Enroll in care management, Add to worklist, Create task).

**Program-specific columns:**

| Program | Extra columns |
|---------|---------------|
| Diabetes | **Last A1C** (value + date, colored by band: below 8 success, 8 to 9 warning, above 9 critical-soft with icon), A1C trend `Sparkline` (last 4), Last eye exam, Last foot exam, Last UACR, On statin (check), BP |
| Hypertension | Last BP (value + date), Controlled (check), Home BP average (from RPM), On 2+ agents, Last BMP / eGFR |
| CHF | Last EF %, NYHA class, Last BNP, Daily-weight trend (`Sparkline`), On ACE/ARB/ARNI and beta blocker, Last HF admission, TCM status (link to `/app/care/transitions`) |
| COPD | Last FEV1 % predicted, GOLD stage, Exacerbations (12 mo), Inhaler adherence %, Smoking status, Pneumococcal and flu vaccine status |

**Seeded rows in demo scenarios:** Diabetes: Beatrice Bell (52 F, last A1C 8.1%, metformin 1000 mg BID, PCP Dr. Rao), Carol Chambers (61 F, last A1C 6.9%). CHF: Kevin O'Brien (74 M, recently discharged, TCM enrolled), David Dunn (67 M, RPM readings averaging 168/98, cardiologist Dr. Grant), Robert Hayes (69 M, also in COPD, readmission risk 0.38). COPD: Robert Hayes. Hypertension: Beatrice Bell (new diagnosis, amlodipine 5 mg).

**Saved views:** All · Uncontrolled · Overdue testing · Tier 1 · Not enrolled · Recently discharged. **Filters:** practice, PCP, payer, tier, control band, enrollment, overdue item. **Search:** name, ID. **Bulk actions:** Add to worklist, Enroll in care management, Assign care manager, Push to CRM campaign, Export.

**Outcomes tab:** `LineChart`s of control rate by month with the target line, a practice and provider comparison `BarChart`, and a "Control by risk tier" chart.

**Protocol tab:** table of monitoring rules (Diabetes: A1C every 6 months if controlled and every 3 months if not, eye exam yearly, foot exam yearly, UACR yearly, statin review yearly). Analysts can edit frequency inline; "Save protocol" shows "Protocol updated · 37 gaps recalculated". Changing a protocol re-evaluates gaps.

**Outreach history tab:** `DataTable` of campaigns and worklists touching this registry with reached, booked, and completed counts.

---

### 3.8 Preventive Care Tracking — `/app/population/preventive`

**Purpose:** track screenings, immunizations, and wellness services that are due or overdue for the whole population ("Preventive Care Tracking"). Eligibility rules come from the CDSS preventive recommendations (`/app/cds/preventive`), so one rule set drives chart banners and population tracking.

**Layout:** KPI strip (Services tracked 14 · Due within 30 days 612 · Overdue 1,884 · Up to date 74.2%), `SegmentedControl` **By service / By patient / Due calendar**, and a `FilterBar`.

**By service (default):** `DataTable` grouped by category with columns: Service (for example "Colorectal cancer screening, ages 45–75"), Eligible patients, Up to date (count and %), Due soon (within 60 days), Overdue, Excluded, Compliance (`ProgressBar` with target tick), and actions (**View patients**, **Send reminders**, **Create cohort**).

| Category | Services |
|----------|----------|
| Screenings | Breast cancer (mammogram, 50–74), Colorectal (colonoscopy or FIT, 45–75), Cervical cancer, Lung cancer (low-dose CT, high-risk 50–80), Depression (PHQ-9), Diabetic eye exam, Diabetic foot exam |
| Immunizations | Influenza (annual), COVID-19, Pneumococcal (65 and older), Shingles (50 and older), Tdap / Td |
| Wellness | Annual wellness visit (Medicare), Well-adult preventive visit |

**By patient:** `DataTable` with `PatientCell`, service, last done (date or "Never"), due date, status (`StatusBadge`: Met, Due Soon, Overdue, Excluded), eligibility reason tooltip ("Age 71, no colonoscopy on record"), outreach status. **Seeded example:** Ivan Petrov (71 M) shows Colorectal screening **Overdue**; the row action "Open in CDS" goes to `/app/cds/preventive`, and when the physician places the preventive order in the EHR the row changes to Scheduled, then Met after the result.

**Due calendar:** `Heatmap` of due counts by month (columns) and service (rows). Clicking a cell opens the list for that month.

**Actions:** bulk **Send reminders** (modal: channel SMS / portal message / letter, template preview, consent exclusions, schedule; creates a CRM campaign draft and shows "Reminders queued for 214 patients"), **Mark exclusion** (modal: reason from a list such as hospice, prior surgery, patient declined, documentation upload; status becomes `Excluded` and the patient leaves the denominator), **Record completed outside** (service, date, source document), **Create gap(s)** (turns Due Soon items into worklist gaps early).

**States:** a service with eligibility rules disabled in CDS shows a "Disabled in Clinical Decision Support" `InlineAlert` and is excluded from totals.

---

### 3.9 Care Gap Worklist — `/app/population/care-gaps`

**Purpose:** the working list for closing missing services. It supports assigning to a care manager, bulk outreach to a CRM campaign, and recording the evidence that closes a gap ("Care Gap Identification"). Steps 3 to 5 of the end-to-end example run here.

**Entry points:** sidebar "Care Gaps", Overview gap chart, Cohort Detail "Create worklist", EHR Summary banner "Care gap: 2" (link filtered to the patient), My Tasks.

**Layout:**

```
PageHeader: Care Gap Worklist     Saved views: [All open 5,259] [Priority 1 412] [My worklist] [Unassigned] [Outreach pending] [Closed this month]
KPI strip (seed state): Open 5,259 · Priority 1 412 · Overdue more than 90 days 1,148 · Assigned 71% · Closed this month 0 (counts change as gaps close)
FilterBar: Measure ▾  Priority ▾  Assignee ▾  Practice ▾  PCP ▾  Payer ▾  Tier ▾  Outreach status ▾  Due ▾   [More filters]
┌ DataTable (selection, compact) ──────────────────────────────────────────────────────────────┬ Gap drawer (720px, opens on row click) ┐
│ ☐ Patient · Gap · Priority · Days overdue · Tier · PCP · Last attempt · Outreach · Assignee · Status │ Summary | Evidence | History              │
└──────────────────────────────────────────────────────────────────────────────────────────────┴────────────────────────────────────────┘
Bulk bar: 3 selected · Assign · Push to CRM campaign · Change priority · Exclude · Export · Clear
```

**Table columns:**

| Column | Content |
|--------|---------|
| Patient | `PatientCell` (masked for roles without PHI) |
| Gap | Measure name and code, for example "A1C completion (annual)" |
| Priority | `GapPriorityChip` P1 / P2 / P3 (hover shows the logic that applied) |
| Due / overdue | Due date and "142 days overdue" (`Overdue` badge when past due) |
| Risk tier | `RiskBadge` |
| PCP and practice | `ProviderCell` and location |
| Last attempt | Channel, outcome, and date ("SMS · No answer · Dec 3") |
| Outreach | `StatusBadge`: Not started, Queued, Sent, Reached, Booked, Declined |
| Assignee | `Avatar` + name or "Unassigned" |
| Status | `StatusBadge`: Open, In Progress, Scheduled, Closed, Excluded |
| Actions | `ActionMenu`: Open, Log outreach, Book appointment, Close gap with evidence, Assign, Exclude |

**Row drawer (720px, `Tabs`):**

- **Summary:** `DescriptionList` (patient, measure, rule that created the gap, due date, priority and why), contacts (preferred channel, language, phone with consent flags), next appointment, and quick actions.
- **Evidence:** the **gap closure evidence** record. Empty until closed. A closed gap shows evidence type, date of service, source (for example "Result LAB-… A1C 7.2% · Released Dec 14, 2026" linking to the EHR Results tab, a claim `CLM-…` with CPT 83036, or an uploaded document in `DocumentPreview`), who verified it, and the date the measure numerator was updated.
- **History:** `Timeline` of detection, assignment, outreach attempts, appointments, and closure.

**Actions and visible results:**

| Action | Modal and behavior | Result |
|--------|--------------------|--------|
| **Assign** (single or bulk) | `Combobox` of care managers (workload shown: "Grace Hall, RN · 84 open gaps"), optional due date and note | Assignee column updates; a task appears in `/app/care/coordination` and in the care manager's My Tasks; toast "120 gaps assigned to Grace Hall, RN · View tasks" |
| **Push to CRM campaign** (bulk) | Same modal as Cohort Detail: campaign (new or existing), channel, template, send window, exclusion summary | CRM campaign draft with the selected patients as audience; Outreach status becomes Queued; after launch, the CRM simulator sets Sent, Reached, Booked as events arrive |
| **Log outreach** | Channel (Call, SMS, Portal, Letter), outcome* (Reached, Left message, No answer, Wrong number, Declined), notes, next attempt date | History entry added; Outreach status and Last attempt update; "Declined" asks for a reason and offers **Exclude** |
| **Book appointment** | `SlotPicker` filtered to lab or visit type for the gap (for example "Lab draw, any location", "Eye exam referral") | Creates an appointment on the Practice schedule (`APT-…`) and, for lab gaps, a standing lab order; status becomes Scheduled; toast "Lab visit booked Dec 10 · 8:30 AM · APT-552480" |
| **Close gap with evidence** | `md` modal: Evidence type* (Lab or test result, Claim, Outside record, Patient-reported with document), Date of service*, Source or upload (`FileDropzone`), Notes | Status Closed; numerator for the measure increases; toast "Gap closed · A1C completion now 77.4%" (updates live on Quality Performance) |
| **Exclude** | Reason* (hospice, palliative, declined, deceased, moved, medical contraindication) and optional document | Status Excluded; patient leaves the measure denominator (shown in the Measure Detail exclusions) |
| **Change priority** (bulk) | Select P1 to P3 and a required reason | Manual override badge on the chip; audited |

**Automatic closure:** when the LIS releases a verified result, the mock engine evaluates open gaps for that patient. A matching A1C result closes the gap with evidence "LAB-… · LOINC 4548-4 · A1C 7.2%", the registry row updates, and the Overview, Quality, and Measure Detail pages reflect the change on next refresh.

**Demo control:** in the `ActionMenu` of the page header, **Demo: fast-forward outreach (2 weeks)** advances the outreach simulator: contacts patients, books lab visits, posts mock results through the LIS flow, and closes gaps (used by the guided scenario).

**States:** empty "No open gaps match your filters" with **Clear filters**; for roles without PHI, patient names render masked and actions that reveal identity are disabled with a `Lock` tooltip.

---

### 3.10 Quality Performance — `/app/population/quality`

**Purpose:** monitor measure rates across the population and by provider and practice ("Quality Performance Monitoring").

**Layout:** header (`PopulationScopeSelect`, `DateRangePicker` defaulting to "Measurement year 2026", **Export**), KPI strip (Measures tracked 9 · Met target 2 · Near target 5 · Below target 2 · Attainment 89.3%), and a measure `DataTable`. Below it, a `ScatterPlot` "Provider comparison" (x = denominator, y = rate for the selected measure, dashed panel average line, outliers outlined) with a measure `Select`.

**Measure table columns:**

| Column | Content |
|--------|---------|
| Measure | Name and code |
| Numerator / Denominator | "690 / 1,000" |
| Rate | `MeasureRateCell` |
| Target | Value and source (practice goal or payer contract) |
| Gap to target | Points, plus number of patients needed to reach target |
| Trend | `Sparkline` of 12 months |
| Status | `StatusBadge`: Met, Near Target, Below Target |
| Open gaps | Count (click → Care Gap Worklist filtered by measure) |
| Actions | Open detail, Create cohort from not-met |

**Seeded measures (Sunrise panel, measurement year 2026):**

| Measure | Num / Den | Rate | Target | Status |
|---------|-----------|------|--------|--------|
| Diabetes: A1C completion (internal; supports CMS122 and HEDIS HBD) | 690 / 1,000 | 69.0% | 85% | Below Target |
| Diabetes: A1C poor control above 9% (CMS122, lower is better) | 148 / 1,000 | 14.8% | 15% or lower | Met |
| Diabetes: eye exam (HEDIS EED) | 360 / 1,000 | 36.0% | 65% | Below Target |
| Controlling high blood pressure (CMS165) | 1,089 / 1,650 | 66.0% | 70% | Near Target |
| Breast cancer screening (CMS125) | 546 / 780 | 70.0% | 75% | Near Target |
| Colorectal cancer screening (CMS130) | 923 / 1,420 | 65.0% | 70% | Near Target |
| Statin therapy for cardiovascular disease and diabetes (CMS347) | 1,003 / 1,180 | 85.0% | 80% | Met |
| Depression screening and follow-up (CMS2) | 2,870 / 4,100 | 70.0% | 75% | Near Target |
| Influenza immunization (CMS147) | 2,990 / 4,600 | 65.0% | 70% | Near Target |

**Interactions:** clicking a row opens Measure Detail. The status filter, practice and provider filters, and a "Compare with" `Select` (Prior year, Payer benchmark, Practice goal) apply to the table. The "Eye exam" and "A1C completion" rows show a "Gaps being worked: 120 on worklist" pill when a worklist exists.

**Quality attainment** is the average of (rate divided by target, capped at 100%) across the nine measures, shown with a tooltip describing the method. It feeds the Analytics Quality Measure Reports page.

---

### 3.11 Measure Detail — `/app/population/quality/:measureId`

**Purpose:** drill into one measure: definition, numerator and denominator, performance by practice and provider, trend against target, and the outlier list.

**Layout:** PageHeader (measure name, code, steward such as CMS or NCQA, measurement year, `StatusBadge`; primary **Create cohort from not-met patients**, secondary **Export**). Top row: `Gauge` (rate vs target), `KpiCard`s (Numerator, Denominator, Open gaps, Patients needed to reach target), and the trend `LineChart` (12 months, dashed target line, a marker for "Outreach wave started"). `Tabs`:

| Tab | Content |
|-----|---------|
| Definition | Accordion of Initial population, Exclusions, Denominator, Numerator with plain-language criteria and value sets. Example for A1C completion: Initial population 1,028, Exclusions 28 (hospice 6, palliative 9, other 13), Denominator 1,000, Numerator 690 (A1C test in the last 12 months), Not met 310 |
| By practice | `DataTable` and `BarChart`: Main 337 / 480 (70.2%), Northside 204 / 300 (68.0%), Lakeview 149 / 220 (67.7%), each with trend and open gaps |
| By provider | `DataTable`: provider, denominator, numerator, rate, vs panel (points), open gaps, trend. Seeded for A1C completion: Dr. Lisa Chen 198 / 260 (76.2%), Dr. Anil Rao 152 / 210 (72.4%), Dr. Olivia Reed 80 / 110 (72.7%), Dr. Priya Shah 126 / 180 (70.0%), Dr. Marcus Webb 84 / 150 (56.0%), Dr. Tom Hale 50 / 90 (55.6%) |
| Outliers | The **outlier list**: providers whose rate is more than 10 points below the panel rate with a denominator of 30 or more (Dr. Webb, 13.0 points below; Dr. Hale, 13.4 points below). Columns: provider, rate, deviation, open gaps, top contributing practice, suggested action. Row actions: **Create improvement task** (task for the practice manager, also listed in Analytics → Action Items), **Add providers' gaps to worklist**, **View patients** |
| Not-met patients | `DataTable` of denominator patients without the numerator, with the same bulk actions as the worklist (Add to worklist, Push to CRM campaign, Export) |
| Exclusions | Excluded patients with reason, source document, and **Restore to denominator** (analyst only, audited) |

**Behavior:** changing the practice or provider filter updates the gauge, KPIs, and the trend. **Create cohort from not-met patients** opens the Cohort Builder prefilled with an "Open gap for measure" rule and the current scope. The measure trend point for the current month recalculates live when gaps close in the Care Gap Worklist.

---

## 4. End-to-end workflow in the UI — "Diabetes Care Gap Closure"

Persona switches are noted per step. The Scenario Launcher seeds the 5,000-patient Sunrise panel at Step 1 and sets the role to **ACO / Quality Analyst (Omar Haddad)**.

| Source step | Screen and exact interaction | Visible result |
|-------------|------------------------------|----------------|
| 1. Population filter selects attributed diabetics without A1C in 12 months | As **Omar Haddad**: Cohorts → **New cohort** → Start from template "Diabetics without A1C in 12 months" (or add Condition has Diabetes mellitus, then Last service: A1C test was not done in last 12 months) → read the live count → **Save cohort** with name "Attributed diabetics without A1C in 12 months", visibility Team, refresh Dynamic | Live count shows 310 of 5,000 (funnel 5,000 → 1,000 → 310); toast "Cohort saved · 310 patients"; Cohort Detail opens |
| 2. Risk stratification marks uncontrolled or high-utilization patients as Priority 1 | On Cohort Detail → Members, the Priority column shows P1 / P2 / P3 from the Priority 1 logic; open **Risk Stratification** to review the Priority 1 logic card (last A1C above 9%, 2 or more ED visits, 1 or more admissions, Tier 1 or 2) | 120 of the 310 are P1 (Members saved view "Priority 1"); Risk page shows the tier of each |
| 3. Care managers receive a worklist of 120 patients with overdue A1C | **Create worklist** → Include "Priority 1 only" → Assign to **Grace Hall, RN** → due in 30 days. Switch role to **Care manager (Grace Hall)** → Care Gaps → saved view "My worklist" | Toast "120 gaps added to worklist and assigned to Grace Hall, RN"; the Care Gap Worklist shows 120 rows (P1, "A1C completion"); My Tasks shows the new task |
| 4. Outreach campaign books lab appointments; results flow back to the registry | As Grace Hall: select all 120 → **Push to CRM campaign** → template "A1C lab reminder", channels SMS and Phone → Create. Open the campaign in CRM and **Launch** (CRM role). Back in Care Gaps use **Demo: fast-forward outreach (2 weeks)** | Outreach funnel: 120 listed, 112 reached, 96 booked, 84 completed. Booked visits appear on the Practice schedule; the LIS releases results (HL7 `ORU^R01` rows in the Integration log); the Diabetes registry's Last A1C updates (for example "7.2% · Dec 14"); 84 gaps change to **Closed** with evidence |
| 5. Closed gaps update quality measure performance (A1C completion rate) | Quality Performance → "Diabetes: A1C completion" | Rate moves from 69.0% (690 / 1,000) to **77.4%** (774 / 1,000); Status stays Below Target (target 85%); the trend chart shows the new point; Measure Detail → By provider updates |
| 6. Monthly dashboard shows gap closure %, remaining overdue patients, and outliers | Overview → **Monthly dashboard** → Dec 2026 | Gap closure 27.1% (84 of 310), remaining overdue patients 226 (36 still P1), outliers flagged: Dr. Marcus Webb and Dr. Tom Hale; **Export monthly dashboard (PDF)** downloads the pack |

---

## 5. Practical example demo script — 5,000-patient panel, 640 diabetics overdue for eye exam

1. Open Population Overview for the Sunrise Family Clinic panel (5,000). Note the Eye exam bar in "Open gaps by measure" (640) and the first InsightCard.
2. Open Quality Performance. The row "Diabetes: eye exam" shows 360 / 1,000 (36.0%) against a 65% target, **Below Target**.
3. Click the row, then **Create cohort from not-met patients** (or the InsightCard's **Create cohort**). The builder opens with Condition has diabetes, Last service eye exam not done in last 12 months, scope Sunrise panel. Preview: **640**. Save as "Diabetics overdue for eye exam".
4. On Cohort Detail click **Create worklist**, choose "Eye exam" and distribute evenly across Grace Hall, RN and one more care manager. Use **Generate outreach lists** from the `ActionMenu`: lists by practice (Main 300, Northside 190, Lakeview 150) download as CSV and open as filtered worklists.
5. Click **Push to CRM campaign**, choose SMS and Phone with the eye-exam referral template. Launch in CRM.
6. In Care Gaps use **Demo: fast-forward outreach (2 weeks)**. Open Cohort Detail → **Outreach** tab: Listed 640 → Contacted 590 → Booked 531 → Completed **499 (78.0%)**. Completion evidence comes from outside ophthalmology reports and claims (CPT 92004 / 92014, CPT II 2022F).
7. Reopen Quality Performance: eye exam is now 859 / 1,000 (85.9%), **Met**. Open Measure Detail → Trend to see the jump and the "Outreach wave started" marker, and Diabetes Program Registry → "Last eye exam" values updated for the 499 patients.

---

## 6. Mock data

| Entity | Seed |
|--------|------|
| Populations | Sunrise panel 5,000 (Main 2,400, Northside 1,500, Lakeview 1,100); payers Medicare 1,300, Medicare Advantage / Horizon 700, Commercial 2,150, Medicaid 650, Self-pay 200; ACO scope 12,400 (read from module 12); program-enrolled populations Diabetes 380, Hypertension 290, CHF 96, COPD 74 |
| Panel patients | 5,000 lightweight rows (ID, name, age, sex, conditions, tier, gaps, PCP, practice, payer, last-service dates, last A1C / BP) from the seeded generator (`seed = 2026`) including the 500 detailed patients and the demo cast: Beatrice Bell, Carol Chambers, David Dunn, Kevin O'Brien, Robert Hayes, Ivan Petrov |
| Chronic registries | Hypertension 1,650; Diabetes 1,000; CKD 420; COPD 310; CHF 230 (overlaps allowed). Diabetes: 690 with A1C in last 12 months, 310 without (120 Priority 1), 148 with A1C above 9%, 360 with an eye exam |
| Risk tiers | T1 250, T2 600, T3 1,350, T4 2,800; prior-quarter matrix as in 3.5; Priority 1 gaps 412 |
| Care gaps | 5,259 open gaps across 2,486 patients (Flu 1,610; Depression screening 1,230; Eye exam 640; BP control 561; Colorectal 497; A1C 310; Breast 234; Statin 177); ID format `GAP-NNNNNN`; closed gaps carry evidence records |
| Measures | Nine measures in 3.10 with 12 months of monthly history, practice and provider breakdowns (6 providers, two outliers) |
| Cohorts | Eight seeded cohorts in 3.2, templates for six more; one cohort definition stored as JSON (`{ scope, group: { op, rules[] } }`) |
| Programs | Diabetes, Hypertension, CHF, COPD (Active), CKD (Draft) with protocols |
| Preventive services | 14 services with eligibility rules mirrored from CDS; 612 due within 30 days; 1,884 overdue |
| Campaign link records | Cohort or gap selection to CRM campaign ID, with funnel counts updated by the outreach simulator |
| Users | Grace Hall, RN (care manager), Omar Haddad (analyst), Dr. Rao and Dr. Chen (physicians), Dana White (executive, read-only) |

---

## 7. Feature coverage checklist

| Source feature | Where it lives in the UI |
|----------------|--------------------------|
| Patient Population Management — Define attributed/enrolled populations by practice, payer, or program. | 3.2 Populations tab (type Attributed / Enrolled, basis Practice / Payer / Program, New population modal), 3.3 Cohort Builder, 3.4 Cohort Detail, scope selector on every page |
| Patient Risk Stratification — Segment patients by clinical, utilization, or cost risk tiers. | 3.5 Risk Stratification (lenses Clinical / Utilization / Cost / Composite, tier criteria, distribution, tier movement, Priority 1 logic, risk register), 3.1 risk mix donut |
| Chronic Disease Management — Run cohort programs for diabetes, CHF, COPD, and similar conditions. | 3.6 Chronic Disease Programs (cards, New program), 3.7 Program Registry (diabetes, hypertension, CHF, COPD, CKD; protocols; enrollment into Care Management) |
| Preventive Care Tracking — Track screenings, immunizations, and wellness services due/overdue. | 3.8 Preventive Care Tracking (by service, by patient, due calendar, reminders, exclusions), linked to CDS preventive rules |
| Care Gap Identification — Identify missing services needed for quality and outcomes. | 3.9 Care Gap Worklist (detection, priority, assignment, CRM push, evidence), 3.3 "Open gap for measure" rule, 3.11 Not-met patients, EHR chart banner link |
| Quality Performance Monitoring — Monitor measure rates across the population and by provider. | 3.10 Quality Performance, 3.11 Measure Detail (by practice, by provider, trend, outliers), 3.1 quality summary and Monthly dashboard |

---

## 8. Acceptance criteria

- [ ] The Cohort Builder supports AND/OR groups nested three levels deep, with conditions, labs, last-service dates, payer, PCP, and risk tier rules; the live count updates within a second of each edit and the funnel shows per-rule counts.
- [ ] Building "attributed diabetics without A1C in 12 months" shows 310 of 5,000; saving, sharing, duplicating, and converting to a static snapshot all work and show toasts.
- [ ] Populations can be created as Attributed or Enrolled by practice, payer, or program, and the seeded splits sum to 5,000.
- [ ] Risk Stratification shows four tiers with clinical, utilization, and cost criteria; switching the lens changes counts; the movement matrix totals 5,000; editing Priority 1 logic previews the impact and recomputes the chips.
- [ ] Program Registry tables show program-specific metrics (last A1C, EF, FEV1, last BP); a new LIS result updates the matching row and shows the "New results" pill.
- [ ] Preventive Care Tracking lists due and overdue screenings, immunizations, and wellness services by service, by patient, and by month; exclusions remove patients from the denominator.
- [ ] The Care Gap Worklist supports assign to care manager (creating a task in Care Management), bulk push to a CRM campaign, outreach logging, appointment booking, exclusion, and closure with evidence.
- [ ] Closing a gap (manually or from a released result) updates the measure numerator, the Overview, Quality Performance, and Measure Detail without a page reload beyond the normal refresh.
- [ ] Quality Performance shows numerator, denominator, rate, target, trend, and status for nine measures; Measure Detail shows breakdowns by practice and provider and an outlier list with actions.
- [ ] The "Diabetes Care Gap Closure" scenario runs end to end (310 cohort, 120 P1 worklist, 84 closed, A1C completion 69.0% to 77.4%, monthly dashboard 27.1% closure) without dead ends.
- [ ] The eye-exam practical example reaches 499 of 640 completed (78.0%) and the measure moves from 36.0% to 85.9%.
- [ ] Executives see aggregates only; patient identifiers are masked for roles without PHI permission; physicians see only their own patients on patient-level tables.
- [ ] Every status uses the shared vocabulary, critical states use the critical badge or banner (never plain red text), and each header, modal, and form has at most one primary button.

## 9. Advanced capabilities

Every page in this module meets the [Advanced Experience Standard](../foundation/09-advanced-experience-standard.md): universal capabilities U1–U15 and the requirements of its archetype. The table adds the module-specific advanced features on top of section 3.

**Module-wide:** every population number drills down to the exact patient list behind it; cohorts recompute live as rules change; gap closure is attributed to the outreach that caused it; geographic and social-needs (SDOH) overlays where data allows.

| Page | Advanced functionality | Advanced UI |
|------|------------------------|-------------|
| 3.1 Population Overview | Risk pyramid with movement between tiers since last period; gap closure velocity; forecast of measure performance at year end | Animated risk pyramid; KPI targets; insight strip |
| 3.2 Populations and Cohorts | Cohort comparison (two cohorts side by side); membership change over time; sharing with teams | Card / table toggle; sparkline of size; favorites |
| 3.3 Cohort Builder | Nested rule groups (AND/OR); live rolling count with breakdown; rule templates; save as draft; preview members | Rule chips with drag reorder; live count animation; conditional steps |
| 3.4 Cohort Detail | Member list with risk and gaps; demographics breakdown; export to campaign or care program | Tabs with counts; charts with drill; bulk actions |
| 3.5 Risk Stratification | Model explanation per patient (top contributing factors); rising-risk detection; tier change alerts | Factor bars; tier migration sankey or flow; group by tier |
| 3.6 Chronic Disease Programs | Program outcomes vs targets; enrollment funnel; capacity per care manager | Program cards with progress rings; drill to registry |
| 3.7 Program Registry | Control status per patient (controlled, uncontrolled, unknown); last values with trends; bulk outreach | Row expansion with trend; status chips; saved views |
| 3.8 Preventive Care Tracking | Due and overdue by measure and location; outreach effectiveness; patient-level due lists | Heat map by measure and location; drill chain |
| 3.9 Care Gap Worklist | Prioritized by impact (measure weight, closability); bulk outreach and scheduling; gap closure evidence capture | Group by measure; impact chips; keyboard triage |
| 3.10 Quality Performance | Measure performance vs benchmarks and stars thresholds; patients needed to reach next threshold | Gauge per measure; threshold markers; narrative summary |
| 3.11 Measure Detail | Numerator and denominator lists; exclusions with reasons; trend with annotations | Drill from chart to patient list; exclusion chips |

**Additional acceptance criteria**

- [ ] Every count on these pages opens the list of exactly those patients.
- [ ] The Cohort Builder's live count matches the cohort size after saving.
