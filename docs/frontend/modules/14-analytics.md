# Module 14 — Healthcare Analytics and Reporting

> Source: reference document section 14. Analytics and Reporting brings clinical, financial, population, quality, provider, and operational metrics together into interactive dashboards and exportable reports, so leaders can spot changes, drill into the cause, and assign follow-up work from the same screen.

Foundation documents apply to every page here: [design system](../foundation/02-design-system.md), [components](../foundation/03-component-library.md), [shell and routes](../foundation/04-app-shell-navigation-and-routing.md), [mock data](../foundation/05-mock-data-and-frontend-state.md), [motion](../foundation/07-motion-and-animation.md), [responsive](../foundation/08-responsive-design.md).

---

## 1. Module summary

| Item | Value |
|------|-------|
| Route base | `/app/analytics` |
| Sidebar group / icon | Platform / `BarChart3` |
| Primary roles | Executive (Dana White: all dashboards, report packs, action items), Hospital admin (Priya Nair: clinical, financial, operational), ACO / Quality analyst (Omar Haddad: quality, population, provider analytics, report builder), Care manager (Grace Hall: receives action items), Biller (financial, read only), Super admin (data refresh status) |
| Default facility | Organization-wide. On first visit the Facility/Practice filter is preselected from the sidebar facility switcher; after that the filter bar is the source of truth for every analytics page |
| Sidebar pages | Overview · Clinical · Financial · Population · Quality · Providers · Operational · Reports · Action Items · Data Status |
| Badges | Action Items (open items assigned to me, plus overdue), Data Status (failed or stale data marts) |
| Permissions | `analytics:view` (dashboards), `analytics:financial` (financial page and financial cards), `analytics:phi` (patient-level drill-down; held by Executive, ACO analyst, Care manager in the seed), `analytics:export` (PDF/Excel/CSV/PNG exports), `analytics:build` (report builder, packs, schedules), `analytics:admin` (targets, "Run now" on pipelines) |

---

## 2. Page map

| # | Page | Route | Features covered | Roles |
|---|------|-------|------------------|-------|
| — | Shared dashboard frame | (used by 3.1–3.7) | All six features (filters, drill-down, export, action items) | All analytics roles |
| 3.1 | Executive Overview | `/app/analytics` | All (overview) | Executive, Hospital admin, ACO analyst |
| 3.2 | Clinical Performance | `/app/analytics/clinical` | Clinical Performance Dashboards | Executive, Hospital admin, Physician leaders |
| 3.3 | Financial Performance | `/app/analytics/financial` | Financial Performance Reports | Executive, Hospital admin, Biller (read) |
| 3.4 | Population Analytics | `/app/analytics/population` | Patient Population Analytics | Executive, ACO analyst, Care manager |
| 3.5 | Quality Measure Reports | `/app/analytics/quality` | Quality Measure Reports | ACO analyst, Executive, Hospital admin |
| 3.6 | Provider Performance | `/app/analytics/providers` | Provider Performance Analytics | Executive, ACO analyst, Hospital admin |
| 3.7 | Operational Reports | `/app/analytics/operational` | Operational Reports | Hospital admin, Executive |
| 3.8 | Report Library, Builder, Schedules and Exports | `/app/analytics/reports` | All six (exportable reports, monthly pack) | Executive, ACO analyst, Hospital admin |
| 3.9 | Action Items | `/app/analytics/actions` | All six (follow-up on findings) | Executive, ACO analyst, Care manager, assignees |
| 3.10 | Data Refresh Status | `/app/analytics/data-status` | All six (data freshness behind every metric) | Super admin, ACO analyst, Executive (read) |

---

## 3. Page specifications

### Shared dashboard frame — module-specific component `AnalyticsFrame` (used by 3.1–3.7)

**Purpose:** give every dashboard the same filter bar, freshness indicator, drill-down, view toggle, export, and "create action item" behavior, so a leader learns the pattern once.

**Layout:**

```
PageHeader: Population Analytics    ✓ Data as of Dec 7, 2026 · 2:14 AM     [Charts | Tables]  [Schedule] [Add to pack] [Export ▾ ▸primary]
┌ Global filter bar (sticky under the header, 56px) ─────────────────────────────────────────────────────────────────┐
│ Date: Nov 2026 ▾   Facility/Practice: All ▾     Provider: All ▾   Payer: All ▾   Compare: Previous period ▾       │
│ Views: [Default] [Steering — Nov 2026] [+ Save view]                                         Reset   ⟳ Refresh      │
└────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
┌ KpiCard ┐┌ KpiCard ┐┌ KpiCard ┐┌ KpiCard ┐┌ KpiCard ┐       ← delta chips compare to the selected Compare period
┌ ChartCard (⋯ menu: Drill down · View as table · Show definition · Add to pack · Create action item · Export card) ┐
```

**Global filter bar:**

| Filter | Control | Options and behavior |
|--------|---------|----------------------|
| Date range | `DateRangePicker` with analytics presets | This month (MTD), Last month (default, Nov 2026), This quarter (QTD), Year to date, Last 12 months, Custom. Monthly-grain charts snap custom ranges to whole months and show "Adjusted to whole months" helper text |
| Facility / Practice | `MultiSelect` grouped by type | City General Hospital; Sunrise Main, Sunrise Northside, Sunrise Lakeview; Summit Orthopedics; Community Pharmacy; Regional Lab; Summit Health ACO TINs (3). "Select all" and group checkboxes |
| Provider | `ProviderPicker` (multi) | Filtered to the selected facilities; providers with fewer than 3 months of data carry an "Insufficient data" tag |
| Payer | `MultiSelect` | Medicare, Medicaid, Aetna, BCBS, Cigna, UnitedHealthcare, Humana, Horizon Health Plan, Self-pay |
| Compare | `Select` | Previous period (default), Same period last year, Target, None. KPI delta chips, a dashed gray comparison series (palette color 3) on line and bar charts, and "Prior" plus "Δ" columns in tables all follow this choice |

- Filters apply immediately (300ms debounce), are written to the URL (`?from=2026-11-01&to=2026-11-30&fac=SFC-NS&cmp=prev`), and are **shared across all analytics pages** for the session, so moving from Quality to Population keeps the same scope. A caption under the bar reads "Filters apply to all analytics dashboards".
- Applied filters appear as filled chips; "Reset" restores the default view. "+ Save view" stores the filters and the Charts/Tables mode as a named view (for example "Steering — Nov 2026"), shown as tabs.
- Fields that are not applicable to a page are shown disabled with a tooltip (for example Payer on Operational staffing cards: "Staffing data is not payer-specific").

**Data freshness chip** (next to the title): `CheckCircle2` "Data as of Dec 7, 2026 · 2:14 AM" when every mart feeding the page refreshed last night. If a mart is stale or failed, it switches to the warning style "Claims and Financial data last refreshed Dec 6 · 2:09 AM" with a link to Data Refresh Status (3.10). When the simulator completes a new run while the page is open, a "New data available · Refresh" pill appears above the KPI row.

**Charts / Tables toggle:** a page-level `SegmentedControl` that switches every `ChartCard` on the page to its table form at once (each card can still be flipped individually with its own "View as table"). Tables keep the same filters and support sort and CSV export.

**Metric definition popover** (ⓘ beside each KPI or chart title): definition, numerator and denominator, exclusions, source data mart, last refresh time, metric owner, target and direction ("Lower is better"). Delta chips are green when the change is good and use the warning tone when it is bad for that metric's direction; a breach of a critical threshold shows the critical badge "OFF TARGET" with `AlertOctagon`, never plain red text.

**Drill-down behavior:**

- Clicking any bar, point, donut slice, heatmap cell, or table row opens the **Drill-down drawer** (720px). Its header shows the metric, the clicked value, and the active filters.
- The drawer walks a fixed hierarchy per metric, shown as an in-drawer breadcrumb: **Organization → Facility/Practice → Provider → Patients** (financial metrics drill **Payer → Claim**; operational metrics drill **Department → Shift/Day → Records**). Each level shows a ranked horizontal `BarChart` and a `DataTable` with the metric, comparison, and Δ; clicking a row goes one level deeper.
- "Pin as filter" applies the current drill selection to the global filter bar and closes the drawer.
- **Patient level** (requires `analytics:phi`): `DataTable` with `PatientCell`, the metric values (for example ED visits in 90 days), risk tier (`RiskBadge`), PCP, assigned care manager (or "None"), last encounter, and open care gaps. Row click opens `PatientQuickView`. Bulk actions: **Create action item**, **Add to cohort** (Population Health), Export. Each patient-level drill writes the audit event "Analytics patient-level drill-down" (module 19). Users without the permission see aggregates only and masked identifiers with the `EyeOff` "Masked" badge; small cells under 11 patients show "<11".
- "Open source list ↗" jumps to the operational list behind the metric (for example `/app/rcm/denials?reason=CO-16&month=2026-11`) with a "← Back to Financial Performance" link.

**Create action item modal (`md`)**, opened from any card's ⋯ menu, the drill-down bulk bar, or a "Notable changes" row:

| Field | Behavior |
|-------|----------|
| Finding snapshot | Read-only: chart thumbnail, metric, value, Δ, and the filter context, attached automatically |
| Title* | Prefilled from the finding (for example "ED follow-up outreach — Sunrise Northside high utilizers") |
| Description | `Textarea` |
| Owner module* | `RadioCards`: Care Management · CRM · Revenue Cycle · Quality · Operations · Other |
| Assignee* | User picker filtered by the owner module's roles (for example Grace Hall, RN) |
| Linked patients | Shown when launched from a patient-level drill: "14 patients attached" with a View link |
| Create linked work | Care Management: `Checkbox` "Create one Care Coordination task per patient" (default on). CRM: "Create outreach campaign draft for this cohort". Revenue Cycle: "Create denial work queue filter" |
| Monitor metric | The source metric with baseline (auto) and target value, plus a review date |
| Due date*, Priority* | `DatePicker`; High / Medium / Low |

Primary "Create action item". Result: toast "Action item ACT-00031 assigned to Grace Hall · 14 care tasks created · View", the item appears in 3.9, the assignee gets a notification and an entry in global My Tasks, and linked work is created in the target module (Care Coordination tasks at `/app/care/coordination`, or a campaign draft at `/app/crm/campaigns/new` with the cohort preselected).

**Export menu (`SplitButton` "Export ▾"):** PDF of the current dashboard (landscape, filter summary on the cover, freshness stamp, page numbers), Excel (one sheet per card plus a "Filters" sheet), CSV of a selected card, and PNG of a selected chart. "Add to pack" adds the selected cards to a report pack (3.8). "Schedule" opens the schedule modal (3.8). Each export writes an audit event and a row in Export history.

**States:** each card loads independently with a chart-shaped `Skeleton`; a failed card shows an inline `ErrorState` with Retry while other cards stay usable; a filter combination with no data shows "No data for these filters" with "Reset filters".

---

### 3.1 Executive Overview — `/app/analytics`

**Purpose:** one screen for leadership that summarizes all six analytic areas, highlights what changed, and links into each dashboard.

**Entry points:** sidebar "Analytics → Overview", Executive Home KPI cards, Home quick-launch tile.

**Layout:**

```
PageHeader: Executive Overview   ✓ Data as of Dec 7, 2026 · 2:14 AM          [Charts | Tables] [Build monthly pack] [Export ▾ ▸primary]
Global filter bar (Nov 2026 · All facilities · Compare: Previous period)
┌ KPI row ──────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ Net revenue $21.6M ▲2.4% │ Net collection 96.1% ▼0.6 │ Operating margin 4.8% ▲0.3 │ Occupancy 77.5% │        │
│ 30-day readmits 13.2% ▼0.8 │ ED visits (attributed) 1,264 ▲6.1% │ Quality composite 78.4 │ NPS 62 ▲3        │
├────────────────────────────────────────────────┬──────────────────────────────────────────────────────────────┤
│ Notable changes this period (ranked list)       │ Revenue vs cost, last 12 months (line, margin % on 2nd axis) │
├────────────────────────────────────────────────┼──────────────────────────────────────────────────────────────┤
│ Area summary tiles (6): Clinical · Financial ·  │ Open action items (table, 5 rows)                            │
│ Population · Quality · Providers · Operational  │                                                              │
└────────────────────────────────────────────────┴──────────────────────────────────────────────────────────────┘
```

**Components and behavior:**

- `KpiCard` × 8 with sparklines (last 12 months). Each card links to its dashboard with filters kept (for example ED visits → Population Analytics, Utilization tab).
- **Notable changes** card: a rule-based variance list (changes over 10% versus the compare period, or a target breach), ranked by impact. Each row shows the metric, scope, value, Δ, and two actions: **Investigate** (opens the owning dashboard with filters and the drill-down drawer pre-opened) and **Create action item**. Seeded top row: "ED visits — Sunrise Northside · 177 · ▲18.0% vs Oct (150)". A link "Ask AI about this" opens Healthcare Data Analysis (`/app/ai/analysis`) with the question prefilled.
- **Revenue vs cost** `LineChart` with net revenue and operating cost series and a margin % series on the right axis; dashed target margin line at 5.0%.
- **Area summary tiles**: one `Card` per analytics page with 3 `StatTile`s and a "View dashboard" link (for example Quality: "Measures meeting target 11 of 18 · Open gaps 3,412 · Composite 78.4").
- **Open action items**: compact `DataTable` (ID, title, owner, due, status) with "View all" → 3.9.
- Header secondary "Build monthly pack" opens the pack builder (3.8) with the current filters.

---

### 3.2 Clinical Performance — `/app/analytics/clinical`

**Purpose:** visualize outcomes, readmissions, and clinical KPI trends (source feature "Clinical Performance Dashboards").

**Layout:** `AnalyticsFrame` plus `Tabs`: **Outcomes** · **Readmissions** · **Clinical KPIs**.

**Outcomes tab:**

- KPIs: Inpatient mortality index (observed/expected) 0.91, Hospital-acquired complication rate 2.3%, Average LOS 4.6 days vs geometric mean LOS 4.2, Sepsis bundle compliance 71.0%, Patient falls per 1,000 patient days 2.8.
- `BarChart` "LOS vs expected by department" (actual and expected bars, sorted by excess days); clicking a department drills to provider and then to admissions.
- `LineChart` "Mortality index, 12 months" with a dashed 1.00 reference line.
- `DataTable` "Outcomes by diagnosis group": DRG family (Heart failure, COPD, Pneumonia, AMI, Sepsis, Hip/knee replacement), cases, LOS, mortality, complications, cost per case, Δ.

**Readmissions tab:**

- KPIs: 30-day all-cause readmission rate 13.2% (target ≤ 12.5%), CHF readmissions 19.8%, COPD 17.1%, AMI 11.4%, Pneumonia 12.9%, Readmissions within 7 days 4.1%.
- `LineChart` 12-month trend per condition with the target line; `BarChart` by discharge disposition (Home, Home with services, SNF, LAMA); `BarChart` by facility.
- "Readmitted patients" `DataTable` (patient-level, `analytics:phi`): patient, index discharge date, readmit date, days between, index and readmit diagnoses, discharging attending, TCM call completed (Yes/No from module 13), follow-up visit within 7 days. Row action "Open TCM record" → `/app/care/transitions`.
- Insight strip: "Patients without a TCM call within 48 hours were readmitted at 21.4% vs 9.8%" with Create action item.

**Clinical KPIs tab:** a grid of `ChartCard`s with 12-month trends and target lines: A1C < 8% control, BP < 140/90 control, critical value notification within 30 minutes (from LIS), medication reconciliation at discharge, door-to-ECG within 10 minutes (ER), CDSS severe alert override rate, and time to antibiotic in sepsis. Each card's ⋯ menu offers "Set target" (`analytics:admin`; modal with target value, direction, effective date), which redraws the target line and updates the Notable changes rules.

---

### 3.3 Financial Performance — `/app/analytics/financial`

**Purpose:** report revenue, cost, margin, and collections performance (source feature "Financial Performance Reports"), including the denial rate and A/R aging needed for the monthly pack. Requires `analytics:financial`; other roles see `PermissionState`.

**Layout:** `AnalyticsFrame` plus `Tabs`: **Summary** · **Revenue** · **Cost and Margin** · **Collections** · **Denials** · **A/R Aging**.

**Summary tab:**

```
┌ Gross charges $54.8M ▲1.9% ┐┌ Net revenue $21.6M ▲2.4% ┐┌ Payments $20.3M ▲0.8% ┐┌ Denial rate 7.4% ▲0.9 pts ┐┌ Days in A/R 41.3 ▲2.1 ┐
├──────────────────────────────────────────────┬──────────────────────────────────────────────────────────────┤
│ Monthly collections vs net revenue (bars +    │ A/R aging buckets (stacked bar, $ and %)                     │
│ collection-rate line, target 97%)             │                                                              │
├──────────────────────────────────────────────┼──────────────────────────────────────────────────────────────┤
│ Payer mix (donut, % of net revenue)           │ Denial rate by payer (bar, target ≤ 5.0% dashed)             │
└──────────────────────────────────────────────┴──────────────────────────────────────────────────────────────┘
```

**Revenue tab:** revenue by facility, service line, department, and CPT family (`BarChart`, switchable dimension via `Select`); revenue per encounter; charge lag (days from date of service to charge entry). Drill: facility → department → provider → claim.

**Cost and Margin tab:** operating cost by category (labor, supplies, pharmacy, purchased services, overhead) as a stacked `AreaChart`; margin by service line `BarChart` (negative margins in the warning tone with a "Negative margin" label); cost per case versus reimbursement per case by DRG family `DataTable`.

**Collections tab:** net collection rate 96.1% (target 97%), gross collection rate, point-of-service collections ($ and % of patient responsibility), patient payments via portal versus in person, bad-debt write-offs. `LineChart` 12 months. Drill: payer → ERA list (links to `/app/rcm/payments`).

**Denials tab:** denial rate 7.4% (target ≤ 5.0%), denied dollars $1.62M, overturn rate on appeal 58%, average days to resolve 23. `DonutChart` by CARC reason: CO-16 Missing information 28%, CO-197 Precertification absent 19%, CO-50 Not medically necessary 14%, CO-97 Bundled 11%, CO-29 Timely filing 6%, Other 22%. `BarChart` by payer and by facility. Row/slice click → drill to claim list; "Open source list ↗" → `/app/rcm/denials` filtered.

**A/R Aging tab:** total A/R $28.9M in buckets 0–30 $14.2M (49%), 31–60 $6.1M (21%), 61–90 $3.5M (12%), 91–120 $2.0M (7%), 120+ $3.1M (11%). `BarChart` stacked by payer; `DataTable` payer × bucket matrix with totals and % > 90 days; payers above 20% over 90 days show a warning badge. Click a cell → claims in that bucket (links to `/app/rcm/claims`).

---

### 3.4 Population Analytics — `/app/analytics/population`

**Purpose:** analyze demographics, risk mix, and utilization patterns (source feature "Patient Population Analytics"), including ED utilization by cohort.

**Layout:** `AnalyticsFrame` with an extra **Population** selector in the filter bar: Summit Health ACO (12,400 attributed lives, default), Sunrise Family Clinic panel (5,000), All active patients, or any saved cohort from Population Health (`Combobox`). `Tabs`: **Demographics** · **Risk Mix** · **Utilization**.

**Demographics tab:** age-band by sex `BarChart` (horizontal, population-pyramid style), payer mix donut, preferred language and interpreter need, race and ethnicity (with "Not recorded" shown explicitly), ZIP-code table with patient counts and ED rate per 1,000, and a chronic-condition prevalence `BarChart` (hypertension 41%, diabetes 22%, CHF 7%, COPD 9%, CKD 8%, depression 14%).

**Risk Mix tab:** `DonutChart` of risk tiers using the risk ramp (Tier 1 4.8%, Tier 2 11.2%, Tier 3 27.6%, Tier 4 56.4%), average RAF 1.12 with trend, tier migration `DataTable` (from → to counts versus the prior quarter, for example "Tier 3 → Tier 2: 184"), and cost PMPM by tier. Clicking a tier drills to patients (links to `/app/population/risk`).

**Utilization tab:**

```
┌ ED visits/1,000 512 ▲6.1% ┐┌ Admits/1,000 238 ▲1.2% ┐┌ PCP visits/1,000 3,420 ▼2.0% ┐┌ High utilizers 186 ▲14 ┐
├──────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ ED utilization by cohort (horizontal bar: Nov visits, Oct comparison ghost bar, Δ% label)               │
│  Sunrise Northside   177  (Oct 150)  ▲18.0%  [OFF TARGET badge]                      │
│  CHF registry                        141  (Oct 132)  ▲6.8%                                              │
│  COPD registry                       118  (Oct 114)  ▲3.5%                                              │
│  Sunrise Main                96  (Oct 101)  ▼5.0%   …                                          │
├──────────────────────────────────────────────┬───────────────────────────────────────────────────────────┤
│ ED visits by hour of day × weekday (Heatmap) │ Top ED diagnoses for the selected cohort (bar)             │
├──────────────────────────────────────────────┴───────────────────────────────────────────────────────────┤
│ Utilization patterns table: cohort · members · ED/1,000 · admits/1,000 · avoidable ED % · PCP visit rate │
└──────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

- **ED utilization by cohort** cohorts include each practice location and each chronic-disease registry. Selecting a bar filters the heatmap and diagnosis chart to that cohort (Northside: 58% of visits between 6 PM and 8 AM; top diagnoses COPD exacerbation, CHF, asthma, UTI, back pain).
- **High utilizers** (3 or more ED visits in 90 days): clicking the KPI or a cohort bar opens the drill-down drawer at the Patients level. For Northside it lists 14 patients who account for 61 of 177 visits (34%), with ED visits in 90 days, last ED date, risk tier, PCP, care manager ("None" for 11 of 14), and avoidable-ED flag. The bulk bar offers **Assign outreach** (shortcut for Create action item with owner Care Management) and Add to cohort.
- "Avoidable ED %" uses a seeded NYU-style classification (labeled "Demo classification") and links to the metric definition.

---

### 3.5 Quality Measure Reports — `/app/analytics/quality`

**Purpose:** produce measure scorecards and compliance summaries (source feature "Quality Measure Reports"), with rates by practice and provider.

**Layout:** `AnalyticsFrame` plus `Tabs`: **Scorecard** · **By practice and provider** · **Compliance summary**. A `Select` "Program" chooses the measure set: ACO quality (default), HEDIS-style, MIPS, Hospital (readmission, sepsis).

**Scorecard tab:** one `Gauge` card per measure (rate versus target, prior-period marker, benchmark percentile), grouped into Prevention, Chronic disease, Behavioral health, and Utilization. Seeded November rates: Controlling high blood pressure 68.4% (target 70%), Diabetes A1C poor control > 9% 18.2% (inverse; target ≤ 20%, labeled "Lower is better"), Breast cancer screening 74.1% (75%), Colorectal cancer screening 66.0% (70%), Annual wellness visit 58.3% (65%), Statin therapy for CVD 81.7% (80%), Depression screening and follow-up 71.2% (70%), Diabetic eye exam 55.6% (60%). Measures below target show the critical badge "OFF TARGET"; met measures show a success "Met" badge. A summary strip reads "11 of 18 measures meeting target · Composite 78.4".

**By practice and provider tab:** a `Heatmap` matrix (rows: practices, expandable to providers; columns: measures). Cells show the rate and use the warning/success tones by target, with text labels. Hovering shows numerator/denominator ("Dr. Lisa Chen · BP control · 412/583 · 70.7%"). Clicking a cell opens the drill-down drawer at the Patients level showing patients in the denominator with gap status, and "Open gap worklist ↗" goes to `/app/population/care-gaps?measure=CBP&provider=…`.

**Compliance summary tab:** `DataTable` per measure: measure ID and name, numerator, denominator, exclusions, rate, target, prior rate, Δ, national percentile (demo benchmark), open gaps, gaps closed this period, and "Projected year-end rate". Row click → `/app/population/quality/:measureId`. Primary export "Export compliance summary" produces a PDF with a signature block for the quality committee chair.

---

### 3.6 Provider Performance — `/app/analytics/providers`

**Purpose:** compare productivity, quality, and utilization by provider (source feature "Provider Performance Analytics") against peers and benchmarks.

**Layout:** `AnalyticsFrame` with an extra **Specialty** filter and a **Blinded mode** `Toggle` (replaces names with "Provider A, B, C…" for sharing at meetings; exports respect it). `Tabs`: **Comparison** · **Scorecards** · **Benchmarks**.

**Comparison tab:**

```
┌ ScatterPlot: x = cost per attributed patient (PMPM), y = quality composite, bubble = panel size ─────────────┐
│  quadrant labels: High quality / low cost (top-left) … Low quality / high cost (bottom-right)                 │
│  dashed lines at the peer medians; selected provider ringed in --primary-700                                   │
├───────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ Comparison table: provider · specialty · panel · visits · visits/day · wRVUs · no-show % · quality composite · │
│ ED/1,000 attributed · admits/1,000 · imaging rate · referral-out rate · generic Rx % · PMPM · percentile       │
└───────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

- An axis `Select` on the scatter plot swaps metrics (for example wRVUs vs quality, ED rate vs panel size).
- Clicking a bubble or a table row opens the **Provider scorecard drawer** (720px): header with `ProviderCell`; sections Productivity (visits, wRVUs, encounters per day: Dr. Lisa Chen 18 per day), Quality (measure rates versus peers as small bars), Utilization (ED, admits, imaging, referrals), Patient experience (NPS from CRM), and a 12-month trend for each section. Actions: Export scorecard PDF, Create action item.
- Providers with fewer than 3 months of data (for example Dr. Emily Evans) are excluded from medians and shown with an "Insufficient data" tag.

**Scorecards tab:** `EntityCard` grid, one per provider, with four `StatTile`s and a percentile ribbon; sort by any metric.

**Benchmarks tab:** for each metric, a `BarChart` of providers against the specialty peer median, the 75th/90th percentile bands, and a "National benchmark (demo)" dashed line. A `Select` picks the peer group (same specialty within the organization, same specialty in the ACO, demo national).

---

### 3.7 Operational Reports — `/app/analytics/operational`

**Purpose:** track volumes, turnaround times, staffing, and throughput (source feature "Operational Reports").

**Layout:** `AnalyticsFrame` plus `Tabs`: **Volumes** · **Turnaround Times** · **Staffing** · **Throughput**.

| Tab | Content |
|-----|---------|
| Volumes | KPIs and 12-month `BarChart`s: OPD visits (≈180/day at City General), clinic visits, telehealth visits, admissions, ER arrivals, lab tests resulted, prescriptions filled, claims submitted. Dimension switch: facility, department, day of week |
| Turnaround Times | Median and 90th percentile with target lines: lab order-to-result (CBC/BMP, for example `LAB-78421` drawn 8:10 AM and verified 9:45 AM), critical value notification (median 9 min), ER door-to-provider (22 min), prescription fill time (14 min), prior authorization turnaround (1.8 days), claim submission lag, bed turnaround (52 min), referral-to-appointment days. Breaches show a warning badge; each metric drills to the slowest records |
| Staffing | Scheduled vs required staff by department and shift (from the HMS roster), overtime hours, nurse-to-patient ratio by ward, open shifts, agency hours, credentialed providers not yet Active (from module 16). `Heatmap` of coverage gaps by day × shift |
| Throughput | ER length of stay, left without being seen %, clinic cycle time (arrive → checkout), discharges before noon (31%), occupancy `Heatmap` by hour × weekday, average daily census trend |

---

### 3.8 Report Library, Builder, Schedules and Exports — `/app/analytics/reports`

**Purpose:** turn dashboards into exportable, scheduled reports and the monthly PDF/Excel performance pack for leadership.

**Layout:** PageHeader (primary "New report ▾": Report · Report pack), `Tabs`: **Library** · **My reports** · **Report packs** · **Schedules** · **Export history**.

**Library tab:** a left category list (Clinical, Financial, Population, Quality, Provider, Operational, Regulatory) and a `DataTable` of 46 standard reports: name, category, description, data mart, owner, last run, format, favorite star. Row click opens the report viewer (`Drawer` 720px with chart + table, date range, filters, Export, Schedule, "Open as dashboard").

**Report builder** (full-screen `xl` modal from "New report → Report"):

| Area | Content |
|------|---------|
| 1. Data source* | `RadioCards` of data marts: Clinical, Claims and Financial, Operational, Population and Quality, Patient Experience (each shows its last refresh) |
| 2. Fields | Searchable field list grouped into Dimensions (facility, practice, provider, payer, month, cohort, diagnosis group) and Measures (counts, rates, sums, averages). Drag into Rows, Columns, Values, Filters drop zones |
| 3. Visualization | `SegmentedControl`: Table · Bar · Line · Donut · Heatmap · Scatter; options for sort, top-N, target line, compare period |
| 4. Preview | Live preview against mock data with row count; validation messages (for example "Select at least one measure") |

Footer: Cancel · Save as draft · **Save report** (name*, category*, sharing: Private / Team / Organization). Saved reports appear in My reports.

**Report packs tab:** pack cards (name, period, sections count, last generated, schedule). Seeded: "Monthly Performance Pack" (Executive steering template). "New report → Report pack" or "Edit" opens the **Pack builder** (`FormStepper` in an `xl` modal):

| Step | Content |
|------|---------|
| 1. Pack details | Name* ("Monthly Performance Pack — Nov 2026"), Period* (month picker), Audience (Steering committee), Template (Steering / Board / Quality committee), Global filters (defaults to the current analytics filters) |
| 2. Sections | A drag-to-reorder list of everything added with "Add to pack" plus "+ Add section" (pick any dashboard card or saved report). Default steering sections: Executive KPIs, Quality scorecard by practice and provider, Collections and denial rate, A/R aging, ED utilization by cohort, Readmissions, Operational turnaround, Open action items |
| 3. Commentary | Executive summary `Textarea` and an optional note under each section; "Insert notable changes" pulls the variance rows from 3.1 as bullet text |
| 4. Format and delivery | Format: PDF, Excel, or both (default both); cover page with logo and period; "Confidential — internal use" footer; **Exclude patient-level detail** `Toggle` (on by default; when off, a warning explains PHI is included and access is audited); recipients for email (simulated) |
| 5. Preview | `DocumentPreview` of the PDF (cover, table of contents, one section per page) and a sheet list for the Excel workbook |

Primary on step 5: **Generate pack**. The button shows "Generating… 3 of 9 sections" (simulated 4s), then both files download (`Monthly_Performance_Pack_Nov-2026.pdf`, `.xlsx`), a toast "Monthly Performance Pack — Nov 2026 generated · 2 files · View history" appears, and a row is added to Export history.

**Schedules tab:** `DataTable`: report/pack, frequency (Daily, Weekly, Monthly on business day N), next run, format, recipients, owner, status (Active / On Hold), actions (Run now, Edit, Pause, Delete). Schedule modal (`md`): frequency*, day and time*, format*, recipients* (users and distribution lists), "Skip if data is stale" toggle (checks 3.10 first). Seeded: Monthly Performance Pack, business day 3 at 7:00 AM, to the leadership list. Scheduled runs are simulated: "Run now" produces a history row and a "Sent" status.

**Export history tab:** `DataTable`: file name, type (PDF/XLSX/CSV/PNG), source (dashboard, report, pack), filters summary, generated by, generated at, contains PHI (Yes/No badge), and Download again. Every export is also an audit event in module 19.

---

### 3.9 Action Items — `/app/analytics/actions`

**Purpose:** track work assigned from analytics findings to resolution, and show whether the metric moved.

**Layout:** PageHeader (primary "Create action item"), `SegmentedControl` **List / Board**, saved views: All open · Assigned to me · Created by me · Overdue · Completed.

**Columns:**

| Column | Content |
|--------|---------|
| ID | `ACT-00031` (monospace) |
| Title | "ED follow-up outreach — Sunrise Northside high utilizers" |
| Source finding | Metric chip plus "Open source view ↗" (reopens the dashboard with the exact saved filters and drill level) |
| Owner module | `Tag`: Care Management, CRM, Revenue Cycle, Quality, Operations |
| Assignee | User avatar and name |
| Linked work | `ProgressCell` "6 of 14 tasks done" (live from the target module) |
| Due | Date; overdue uses the critical badge "OVERDUE" |
| Priority | High / Medium / Low |
| Metric trend | `Sparkline` of the monitored metric since creation with the target line |
| Status | `StatusBadge`: Open, In Progress, On Hold, Completed, Cancelled |

**Board view:** `KanbanBoard` columns Open → In Progress → On Hold → Completed. Moving to Completed asks for an outcome note.

**Row click → Action item drawer (720px):** finding snapshot (chart image with filters), description, linked work list (each patient task with its status and a link to `/app/care/coordination?id=…`), **Metric monitor** (baseline 177 ED visits, target ≤ 150 by Jan 31, 2027, current value and a `LineChart`), comments with @mentions, and an activity `Timeline`. Actions: Reassign, Change due date, Add linked work, Mark complete, Cancel (`ConfirmDialog` with reason).

**Cross-module:** tasks created by an action item carry an "From Analytics · ACT-00031" tag in Care Management, CRM, and global My Tasks; completing them there updates Linked work here.

---

### 3.10 Data Refresh Status — `/app/analytics/data-status`

**Purpose:** show when every metric was last refreshed, from simulated nightly pipeline runs, so users can trust the numbers in dashboards and packs.

**Layout:**

```
PageHeader: Data Refresh Status     Next nightly run: Dec 8, 2026 · 1:00 AM          [Notify me on failure] [Run now ▸primary]
┌ Summary: Marts 5 · Refreshed last night 5 · Stale 0 · Failed runs (14 days) 1 · Avg pipeline duration 1h 14m ┐
├ Data marts (table) ──────────────────────────────────────────────────────────────────────────────────────────┤
│ Mart                  Sources                         Last refresh          Rows loaded  Duration  Status    │
│ Clinical              EHR, HMS, LIS, CDSS             Dec 7 · 1:38 AM       1,420,118    38m       Completed │
│ Claims and Financial  RCM, Payer, Pharmacy billing    Dec 7 · 1:52 AM         884,302    47m       Completed │
│ Operational           HMS, Practice, Pharmacy, LIS…   Dec 7 · 2:05 AM         612,770    51m       Completed │
│ Population & Quality  Population, ACO, Care Mgmt      Dec 7 · 2:14 AM         402,515    36m       Completed │
│ Patient Experience    CRM, Portal                     Dec 7 · 1:21 AM          58,904    16m       Completed ⚠2│
├ Run history, last 14 nights (horizontal bar timeline per mart; failed runs use the critical badge) ──────────┤
└──────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Components and behavior:**

- **Run history** chart: one row per mart, one bar per night (start → end time). Dec 3 shows the Claims and Financial run as **FAILED** at 1:31 AM ("Source timeout: Payer remittance extract"), then Retrying, then Completed at 4:10 AM.
- **Run detail drawer** (row or bar click): run ID (`RUN-20261207-CLM`), `StatusPipeline` Extract → Validate → Transform → Load → Publish with timestamps, rows per source, and **Data quality checks** (null rate, duplicate keys, referential integrity, row-count variance vs 7-day average), each Passed / Warning / Failed with counts. Patient Experience shows 2 warnings ("Survey responses without encounter link: 41").
- **Dashboards fed by this mart** list, with links, so users see which numbers a failure affects.
- **Run now** (`analytics:admin`): confirm modal with mart selection (all or one). The simulator then advances the pipeline stages over about 25 seconds with live status; on completion, open dashboards show the "New data available · Refresh" pill and the freshness chip time updates. With "Simulate errors" on (demo controls), a run can fail; that mart turns to Failed, the Data Status badge increments, subscribers get a notification, and dashboards using that mart show the stale-data warning chip.
- **Notify me on failure** toggles a subscription for the current user.

---

## 4. End-to-end workflow in the UI — "Monthly Performance Pack"

The Scenario Launcher seeds November 2026 data, last night's run (Dec 7), the Northside ED spike, and an empty Monthly Performance Pack. Persona switches are noted per step.

| Source step | Screen and exact interaction | Visible result |
|-------------|------------------------------|----------------|
| 1. Nightly pipelines refresh clinical, claims, and operational data marts | As **ACO analyst (Omar Haddad)**: Analytics → **Data Status** → open the Dec 7 run for Clinical, Claims and Financial, and Operational; optionally click **Run now** to watch the stages advance | All five marts show Completed with Dec 7 times; the freshness chip on every dashboard reads "Data as of Dec 7, 2026 · 2:14 AM" |
| 2. Quality dashboard updates measure rates by practice and provider | Quality → **By practice and provider** tab with Date = Nov 2026 → hover the Sunrise Northside row → card ⋯ → **Add to pack** | Heatmap shows November rates per practice and provider (for example BP control 68.4% organization-wide, OFF TARGET); toast "Added to Monthly Performance Pack" |
| 3. Finance report shows monthly collections, denial rate, and A/R aging | As **Executive (Dana White)**: Financial → Summary tab → **Add to pack** on "Monthly collections", "Denial rate by payer", and "A/R aging buckets" | Cards show payments $20.3M, net collection 96.1%, denial rate 7.4% (OFF TARGET vs ≤ 5.0%), A/R $28.9M with 17.6% over 90 days; the pack shows 4 sections |
| 4. Population analytics highlights rising ED utilization in one cohort | Overview → Notable changes row "ED visits — Sunrise Northside ▲18.0%" → **Investigate** → Population Analytics, Utilization tab with the cohort bar selected → **Add to pack** | ED by cohort shows Northside 177 vs 150 (▲18.0%); heatmap shows after-hours concentration |
| 5. Leadership exports a monthly PDF/Excel pack for the steering meeting | Reports → **Report packs** → Monthly Performance Pack → Edit → steps 1–4 (period Nov 2026, add executive summary, both formats, patient-level detail excluded) → Preview → **Generate pack** | Two files download; Export history shows both rows; a pack card shows "Last generated Dec 7, 2026" |
| 6. Action items are assigned (for example ED follow-up outreach) based on findings | Population Analytics → click High utilizers → Drill-down drawer (Patients, 14 rows) → select all → **Assign outreach** → owner Care Management, assignee Grace Hall, "Create one Care Coordination task per patient" on, due Dec 18 → **Create action item**. Switch to **Care manager (Grace Hall)** → `/app/care/coordination` | `ACT-00031` appears in Action Items; Grace sees 14 tasks tagged "From Analytics · ACT-00031" and a notification; Linked work shows 0 of 14 done |

## 5. Practical example demo script — Practice X ED visits up 18% MoM

"Practice X" is seeded as **Sunrise Northside**.

1. As Dana White, open Analytics → Overview (Nov 2026, compare Previous period). The KPI "ED visits (attributed) 1,264 ▲6.1%" and the top Notable change "Sunrise Northside · 177 · ▲18.0% vs Oct (150)" are visible.
2. Click **Investigate**. Population Analytics opens on the Utilization tab with Northside selected; the heatmap shows 58% of visits between 6 PM and 8 AM and the top diagnoses are COPD exacerbation and CHF.
3. Click the **High utilizers** KPI. The drill-down drawer opens at Patients: 14 patients with 3+ ED visits in 90 days, 61 of 177 visits, 11 with no care manager.
4. Select all 14 → **Assign outreach** → Grace Hall, Care Management, due Dec 18 → **Create action item**. Toast "Action item ACT-00031 assigned to Grace Hall · 14 care tasks created".
5. Open Action Items → `ACT-00031` drawer: Metric monitor shows baseline 177 and target ≤ 150 by Jan 31, 2027. Switch to Grace Hall and complete two tasks in Care Coordination; return and see "2 of 14 tasks done".

## 6. Mock data

| Entity | Seed |
|--------|------|
| Metric facts | 24 months (Dec 2024 – Nov 2026) of monthly aggregates per facility, practice location, provider, payer, and cohort for every KPI on 3.1–3.7; daily grain for the last 90 days of operational metrics |
| Northside spike | ED visits Oct 150 → Nov 177 (▲18.0%); 14 high utilizers with 61 visits; 58% after hours |
| Financial | Nov 2026: gross charges $54.8M, net revenue $21.6M, payments $20.3M, denial rate 7.4%, A/R $28.9M by bucket and payer, CARC mix as in 3.3 |
| Quality | 18 measures with numerator, denominator, exclusions, targets, and demo national percentiles per practice and provider |
| Providers | 86 ACO participating providers plus City General physicians, with productivity, utilization, and PMPM; Dr. Emily Evans flagged "Insufficient data" |
| Data marts and runs | 5 marts; 14 nights of run history including the Dec 3 Claims and Financial failure and retry; data quality check results |
| Reports | 46 library reports; 3 saved custom reports; Monthly Performance Pack template with schedule (business day 3, 7:00 AM) |
| Action items | 12 historical (`ACT-00019` – `ACT-00030`) across Care Management, CRM, Revenue Cycle, Quality; `ACT-00031` created during the scenario |
| Export history | 20 prior exports, including October's pack |

## 7. Feature coverage checklist

| Source feature | Where it lives in the UI |
|----------------|--------------------------|
| Clinical Performance Dashboards — visualize outcomes, readmissions, and clinical KPI trends | 3.2 Outcomes, Readmissions, and Clinical KPIs tabs; 3.1 KPI row and Clinical tile; drill-down drawer to patients; target settings |
| Financial Performance Reports — report revenue, cost, margin, and collections performance | 3.3 Summary, Revenue, Cost and Margin, Collections, Denials, and A/R Aging tabs; 3.1 revenue vs cost chart; 3.8 library reports and pack sections |
| Patient Population Analytics — analyze demographics, risk mix, and utilization patterns | 3.4 Demographics, Risk Mix, and Utilization tabs (ED utilization by cohort, high utilizers, heatmap); population selector tied to Population Health cohorts |
| Quality Measure Reports — produce measure scorecards and compliance summaries | 3.5 Scorecard gauges, practice/provider heatmap, Compliance summary table and PDF export |
| Provider Performance Analytics — compare productivity, quality, and utilization by provider | 3.6 scatter plot comparison, comparison table, provider scorecard drawer, peer benchmarks, blinded mode |
| Operational Reports — track volumes, turnaround times, staffing, and throughput | 3.7 Volumes, Turnaround Times, Staffing, and Throughput tabs |

Supporting capabilities from the source examples: shared filter bar, drill-down, and export (frame); monthly PDF/Excel pack, builder, and schedules (3.8); action items assigned from findings (frame modal, 3.9); nightly data refresh (3.10).

## 8. Acceptance criteria

- [ ] The global filter bar (date range, facility/practice, provider, payer, compare period) appears on 3.1–3.7, updates every card, persists across analytics pages, and is reflected in the URL.
- [ ] Changing the compare period changes KPI delta chips, comparison series, and table Δ columns.
- [ ] Every chart supports click-to-drill through the defined hierarchy; patient-level drill requires `analytics:phi`, masks identifiers otherwise, and writes an audit event.
- [ ] The page-level Charts/Tables toggle switches all cards; each card can also be toggled individually.
- [ ] Dashboard export produces a real PDF, Excel, CSV, or PNG file, and each export appears in Export history.
- [ ] An action item can be created from any card, the drill-down bulk bar, or Notable changes; it creates linked tasks in Care Management (or a CRM campaign draft) and appears in global My Tasks; linked progress updates live.
- [ ] The Financial page shows collections, denial rate with CARC breakdown, and A/R aging buckets, and drills to RCM lists.
- [ ] Population Analytics shows ED utilization by cohort with Northside at 177 vs 150 (▲18.0%) and drills to 14 high utilizers.
- [ ] Quality shows scorecards, a practice/provider heatmap, and a compliance summary; below-target measures use the critical badge with text.
- [ ] Provider Performance shows a scatter plot with peer median lines, scorecards, benchmarks, and a working blinded mode.
- [ ] The pack builder generates a PDF and an Excel workbook containing the selected sections, with patient-level detail excluded by default.
- [ ] Data Refresh Status lists 5 marts with last refresh times; Run now advances through stages; a simulated failure marks dependent dashboards as stale.
- [ ] The Scenario Launcher runs "Monthly Performance Pack" end to end without dead ends.

## 9. Advanced capabilities

Every page in this module meets the [Advanced Experience Standard](../foundation/09-advanced-experience-standard.md): universal capabilities U1–U15 and the requirements of its archetype (section 3.11, Reports and analytics, applies to every page). The table adds the module-specific advanced features on top of section 3.

**Module-wide:** a shared metric dictionary (definition, formula, owner, refresh time) available from every metric's info icon; anomaly detection on every time series (labeled); global filters (date range, comparison, facility) that persist across analytics pages; every chart supports shared-element drill-down to a drawer.

| Page | Advanced functionality | Advanced UI |
|------|------------------------|-------------|
| 3.1 Executive Overview | Balanced scorecard across clinical, financial, operational, and quality; anomaly callouts; narrative monthly summary (labeled AI) | Scorecard with targets; insight strip; presentation mode |
| 3.2 Clinical Performance | Outcomes (mortality, readmissions, LOS) risk-adjusted vs expected; drill to service line and provider | Observed vs expected charts; funnel plots; drill chain |
| 3.3 Financial Performance | Revenue, cost, and margin by service line; budget vs actual variance; forecast | Waterfall; variance chips; annotations |
| 3.4 Population Analytics | Risk distribution, utilization, and cost trends; cohort comparison | Pyramid and trend charts; cohort selector |
| 3.5 Quality Measure Reports | Measure trends vs benchmarks; provider and site variation | Threshold markers; variation charts |
| 3.6 Provider Performance | Peer comparison with case-mix adjustment; productivity and quality composite; private vs shared views | Scatter plot with quadrants; scorecards |
| 3.7 Operational Reports | Throughput, wait times, and capacity; hour-of-day patterns | Heat maps; drill to lists |
| 3.8 Report Library, Builder, Schedules, Exports | Drag-and-drop builder (measures, dimensions, filters, visualization); calculated fields; scheduled delivery; version history; sharing with permissions | Live preview while building; step sheets on phones; template gallery |
| 3.9 Action Items | Actions created from insights with owners and due dates; impact tracking after completion | Kanban with aging; link back to the source chart |
| 3.10 Data Refresh Status | Per-source freshness and SLA; failed loads with retry; data quality checks | Status tiles; freshness chips; timeline of loads |

**Additional acceptance criteria**

- [ ] Every metric shows its definition, and the same metric has the same value on every page that shows it.
- [ ] A report built in the builder can be saved, scheduled, shared, and reopened with the same filters.
