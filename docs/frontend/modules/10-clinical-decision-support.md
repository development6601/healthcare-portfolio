# Module 10 — Clinical Decision Support System (CDSS)

> Source: reference document section 10. CDSS delivers real-time clinical alerts, guideline prompts, diagnosis support, preventive recommendations, and patient risk notifications at the point of care.

Foundation documents apply to every page here: [design system](../foundation/02-design-system.md), [components](../foundation/03-component-library.md), [shell and routes](../foundation/04-app-shell-navigation-and-routing.md), [mock data](../foundation/05-mock-data-and-frontend-state.md), [motion](../foundation/07-motion-and-animation.md), [responsive](../foundation/08-responsive-design.md).

CDSS has two faces. **Standalone pages** under `/app/cds` let clinicians, quality staff, and the CDS committee review alerts, look up interactions, browse guidelines, work preventive and risk lists, and manage rules. **Embedded components** (sections 3.10–3.15) appear inside EHR pages at the moment of care; this module owns their content, layout, and settings, and [module 02](02-ehr.md) shows where they are placed.

---

## 1. Module summary

| Item | Value |
|------|-------|
| Route base | `/app/cds` |
| Sidebar group / icon | Clinical / `ShieldAlert` |
| Primary roles | Physician (responds to alerts, uses checker, guidelines, diagnosis support), Nurse (vitals and lab alerts, preventive outreach), Pharmacist (interaction checker, shared knowledge base), Care manager (risk alerts, care gaps), ACO / quality analyst (preventive and risk lists, override analytics read), Super admin and physicians with `cds:manage` (rule library, alert settings) |
| Default facility | All facilities; lists filter by facility via the sidebar facility switcher |
| Sidebar pages | Dashboard · Alerts · Interaction Checker · Guidelines · Diagnosis Support · Preventive Care · Risk Alerts · Rules and Settings (admin) |
| Badges | Alerts (unacknowledged alerts routed to me), Risk Alerts (open high-risk alerts in my scope), Preventive Care (overdue in my panel) |
| Embedded in | EHR Order Entry and e-Prescribe modals, Note Editor side panel, chart Summary, Vitals flowsheet, Clinician Home, Clinical Inbox; Pharmacy processing reuses the interaction knowledge base |

**Alert severity tiers (used everywhere in this module):**

| Tier | Presentation | User obligation |
|------|--------------|-----------------|
| **Severe** | Non-dismissible `CriticalAlertModal` (critical badge "SEVERE") | Must choose Change order, Override with reason, or Cancel; rationale required |
| **Moderate** | Inline `InsightCard` with warning tone inside the form | Must tick "Reviewed" (and optionally comment) before sign/send |
| **Informational** | Inline `InsightCard` with info tone, or a banner row | No obligation; Accept / Dismiss / Snooze available |

---

## 2. Page map

| # | Page | Route | Features covered | Roles |
|---|------|-------|------------------|-------|
| 3.1 | CDS Dashboard | `/app/cds` | All (overview, override analytics summary) | Physician, nurse, quality, admin |
| 3.2 | Clinical Alerts and Notifications | `/app/cds/alerts` | Clinical Alerts and Notifications, Drug Interaction Alerts | All clinical roles |
| 3.3 | Drug Interaction Checker | `/app/cds/interactions` | Drug Interaction Alerts | Physician, pharmacist, nurse |
| 3.4 | Clinical Guidelines and Order Sets | `/app/cds/guidelines` | Clinical Guidelines | Physician, nurse, admin |
| 3.5 | Guideline Detail | `/app/cds/guidelines/:guidelineId` | Clinical Guidelines | Physician, nurse, admin |
| 3.6 | Diagnosis Support | `/app/cds/diagnosis` | Diagnosis Support | Physician |
| 3.7 | Preventive Care Recommendations | `/app/cds/preventive` | Preventive Care Recommendations | Physician, nurse, care manager, quality |
| 3.8 | Patient Risk Alerts | `/app/cds/risk` | Patient Risk Alerts | Physician, care manager, nurse |
| 3.9 | Rule Library and Alert Settings | `/app/cds/rules` | All (configuration), override analytics | Super admin, `cds:manage` |
| 3.10 | Embedded: Order-time safety checks | Inside `/app/ehr/patients/:patientId/orders` and `/prescriptions` modals | Drug Interaction Alerts, Clinical Alerts and Notifications | Physician |
| 3.11 | Embedded: `CriticalAlertModal` (warfarin + ciprofloxacin) | Opens over Order Entry / e-Prescribe | Drug Interaction Alerts | Physician |
| 3.12 | Embedded: Guideline side panel | Note Editor `/app/ehr/patients/:patientId/notes/:noteId` | Clinical Guidelines | Physician |
| 3.13 | Embedded: Diagnosis support panel | Note Editor side panel | Diagnosis Support | Physician |
| 3.14 | Embedded: Preventive care banner | Chart Summary `/app/ehr/patients/:patientId` | Preventive Care Recommendations | Physician, nurse |
| 3.15 | Embedded: Risk alert chips and clinical notifications | Chart Summary, Vitals, Clinician Home, Clinical Inbox, notification bell | Patient Risk Alerts, Clinical Alerts and Notifications | All clinical roles |

---

## 3. Page specifications

### 3.1 CDS Dashboard — `/app/cds`

**Purpose:** a live view of alert activity, safety outcomes, open preventive and risk work, and alert-fatigue indicators.

**Entry points:** sidebar "Clinical Decision Support → Dashboard", Home quick-launch tile, Analytics clinical performance drill-through.

**Layout:**

```
PageHeader: Clinical Decision Support     All facilities · Last 30 days ▾          [Open interaction checker ▸primary]
┌ KPI row ────────────────────────────────────────────────────────────────────────────────────────────────┐
│ Alerts today 342 │ Severe today 18 │ Override rate 46% (target ≤ 50%) │ Open preventive gaps 1,126 │ High-risk patients 87 │
├────────────────────────────────────────────────────┬────────────────────────────────────────────────────┤
│ Alerts by type (stacked bar per day: drug-drug,    │ Live alert feed (ActivityFeed; severe first)        │
│ drug-allergy, lab, vitals, order, preventive, risk)│ 10:41 SEVERE Warfarin ↔ Ciprofloxacin · Petrov, I.  │
├────────────────────────────────────────────────────┼────────────────────────────────────────────────────┤
│ Alert outcomes (donut: changed / overridden /      │ Top overridden rules (horizontal bar, top 10)       │
│ cancelled / acknowledged / snoozed)                │                                                    │
├────────────────────────────────────────────────────┼────────────────────────────────────────────────────┤
│ High-risk patients (table, 5 rows)                 │ Preventive gaps by recommendation (bar)             │
└────────────────────────────────────────────────────┴────────────────────────────────────────────────────┘
```

**Components and behavior:**

- `KpiCard` × 5: Alerts today → `/app/cds/alerts?date=today`; Severe today → `?severity=severe`; Override rate (delta chip red when rising) → Rules → Override analytics tab; Open preventive gaps → `/app/cds/preventive?status=overdue`; High-risk patients → `/app/cds/risk?tier=high`.
- **Alerts by type** `BarChart` (stacked); clicking a segment opens the Alerts list filtered by type and day.
- **Live alert feed** `ActivityFeed`: each item shows time, severity badge, rule name, patient (`PatientQuickView` link), clinician, and outcome once responded. New items animate in as clinicians trigger alerts anywhere in the app.
- **Alert outcomes** `DonutChart` with a center total; segments link to the filtered list.
- **Top overridden rules** `BarChart` (horizontal): rule name, override %, fires; bars over 90% override show a warning tag "Review candidate"; clicking opens the rule in 3.9.
- **High-risk patients** compact `DataTable`: patient, risk type, `RiskBadge`, top driver, assigned to, and "Open".
- **Preventive gaps** `BarChart`: colorectal screening, breast cancer screening, influenza vaccine, pneumococcal vaccine, diabetic eye exam, A1C test overdue, AAA screening.
- Period selector in the header (Today, Last 7 days, Last 30 days, This quarter) applies to all cards.

---

### 3.2 Clinical Alerts and Notifications — `/app/cds/alerts`

**Purpose:** every alert fired by CDS rules, triggered by vitals, labs, orders, or chart context, with its response and documented rationale. Clinicians also manage the non-interruptive notifications routed to them.

**Layout:** saved-view tabs **Routed to me** · All alerts · Severe · Overridden · Pending response · Lab and vitals; `FilterBar`; `DataTable`; row click opens an alert `Drawer` (720px). No primary button in the header (alerts are created by rules, not by hand); the toolbar has Export.

**Columns:**

| Column | Content |
|--------|---------|
| Alert ID | `CDS-240117` (monospace) |
| Fired | Date and time (relative tooltip) |
| Patient | `PatientCell` |
| Alert | Rule name, for example "Warfarin + fluoroquinolone: bleeding risk" |
| Type | `Tag`: Drug-drug, Drug-allergy, Drug-condition, Dose range, Duplicate therapy, Lab value, Vital signs, Order context, Preventive, Risk |
| Severity | Severe (critical badge), Moderate (warning), Informational (info) |
| Trigger | Context link: "Order entry · ORD-331204", "Vitals flowsheet · ENC-778120", "Result · LAB-78421" |
| Clinician | `ProviderCell` |
| Outcome | `StatusBadge`: Pending, Order changed, Overridden, Cancelled, Acknowledged, Snoozed, Dismissed, Expired (no response before the encounter closed) |
| Response time | Seconds from display to action |

**Filters:** type, severity, outcome, rule, clinician, department, facility, patient, date range, and "Has rationale".

**Alert drawer tabs:**

- **Alert:** the exact content shown to the clinician (severity, clinical effect, mechanism, patient factors, recommendation, evidence), rendered in a read-only replica of the original modal or card.
- **Response:** outcome, chosen option, override reason, free-text rationale, the resulting order change shown as a `DiffView` ("Warfarin 5 mg daily → 2.5 mg daily; INR order added Dec 10"), and where the rationale was documented (note link, order link).
- **Trigger data:** the chart values the rule evaluated (active medications, latest INR, QTc, eGFR, vitals) with timestamps.
- **Audit:** `Timeline` of display, response, and subsequent views (audit events from module 19).
- Footer: "Open chart" (→ the EHR tab of the trigger) and "Open rule" (→ 3.9, admin only).

**Routed to me (notifications):** non-order alerts (lab and vitals rules, overdue follow-ups, risk alerts) that are routed to a clinician or pool appear here and in the EHR Clinical Inbox "CDS notifications" folder. Each row has Acknowledge (primary inside the drawer), Snooze (1 h, 4 h, 24 h), Reassign, and Escalate. Unacknowledged routed alerts escalate per the routing settings in 3.9 (for example to the charge nurse after 15 minutes) and show an "Escalated" warning tag.

**Examples seeded:**

| Trigger | Alert | Severity |
|---------|-------|----------|
| Order | Warfarin + ciprofloxacin (Ivan Petrov) | Severe |
| Order | Citalopram with QTc 520 ms (Ivan Petrov) | Severe |
| Lab | Potassium 6.4 mmol/L (Julia Martin), mirrored from the LIS critical value protocol (`/app/lab/critical`), read-only here | Severe |
| Vitals | SIRS criteria ≥ 2 with suspected infection (inpatient, City General) → sepsis screen | Severe |
| Vitals | Elevated BP on 2 readings ≥ 140/90 without hypertension diagnosis (Beatrice Bell) | Informational |
| Chart context | Metformin active and eGFR < 30 | Moderate |
| Order | Duplicate A1C within 90 days | Informational |

---

### 3.3 Drug Interaction Checker — `/app/cds/interactions`

**Purpose:** check a patient's medication list, or an ad hoc list, for unsafe combinations and allergy conflicts using the same knowledge base that drives order-time alerts and the Pharmacy interaction checks.

**Layout:**

```
PageHeader: Drug Interaction Checker                                               [Check interactions ▸primary]
┌ Medication list (left, 380px) ──────────────┬ Results ─────────────────────────────────────────────────────┐
│ Patient (optional) [Ivan Petrov ▾]          │ Summary: 1 Severe · 2 Moderate · 0 Allergy conflicts        │
│ ☑ Warfarin 5 mg PO daily     (proposed)     │ ┌ Matrix ─────────── Warf  Cipro  Citalo  Metop  Lisin ┐    │
│ ☑ Ciprofloxacin 500 mg BID   (active)       │ │ Warfarin            —    SEVERE  MOD     —      —    │    │
│ ☑ Metoprolol succ. 50 mg     (active)       │ │ Ciprofloxacin              —    SEVERE  —      —    │    │
│ ☑ Lisinopril 10 mg           (active)       │ │ Citalopram                       —      —      —    │    │
│ [+ Add drug  Combobox]                      │ └─────────────────────────────────────────────────────┘    │
│ Allergies: NKDA   Conditions: AF, HTN       │ Interaction list (Accordion, severe first)                 │
│ QTc 520 ms · eGFR 64 · Age 71               │                                                            │
└─────────────────────────────────────────────┴─────────────────────────────────────────────────────────────┘
```

**Components and behavior:**

- **Patient picker** (`PatientSearch`, optional): loads active medications, allergies, conditions, and relevant values (QTc, eGFR, potassium, age, weight). Without a patient, the list is ad hoc and patient-factor checks are skipped with an info note.
- **Add drug** `Combobox` (≈350 drugs) with strength; each list item has a checkbox to include/exclude and a "proposed" or "active" tag.
- **Matrix:** a drug × drug grid; cells show the critical badge "SEVERE", a warning "MOD", an info "MINOR", or "—". Clicking a cell scrolls to the interaction in the list. "View as table" alternative.
- **Interaction list** (`Accordion`): for each pair, the severity badge, title, clinical effect, mechanism, management recommendation, documentation level (Established, Probable, Suspected), onset (rapid/delayed), and references (mock monographs). Example "Ciprofloxacin + citalopram — additive QT prolongation; avoid in QTc > 500 ms."
- **Other checks section:** drug-allergy and cross-sensitivity (for example amoxicillin vs penicillin allergy), drug-condition (NSAID with CKD), duplicate therapy (two SSRIs), dose range by age and renal function, and **QT burden** (a count of QT-prolonging drugs with the patient's QTc).
- **Actions:** "Check interactions" (primary; re-runs after list edits, shows "Checking…"), Print report (`DocumentPreview`), Copy summary to note (choose an open draft note for the patient), and "Open in order entry" (opens the patient's Orders tab).
- **Shared knowledge base:** a caption reads "Knowledge base v2026.11 · shared with Pharmacy". Pharmacy's `/app/pharmacy/alerts` log and prescription processing use the same interaction pairs.

---

### 3.4 Clinical Guidelines and Order Sets — `/app/cds/guidelines`

**Purpose:** a library of evidence-based pathways and order-set recommendations that surface in the EHR.

**Layout:** `SegmentedControl` Cards / Table; `FilterBar`: specialty, condition, source organization, status (Active, Draft, Retired), has order set; `SearchInput`; header primary "New guideline" (admin only; non-admins see no primary).

**Table columns:** guideline ID (`GL-014`), title, specialty, conditions (ICD-10 `TagList`), source and version (for example "ACC/AHA/ACCP/HRS AF guideline · 2023 · local adaptation v3"), order sets (count), linked rules (count), last reviewed (overdue review > 12 months uses the critical "Overdue" badge), status, and uses (30 days: times the panel was opened, order sets applied).

**Card view:** `EntityCard` per guideline with the specialty icon, title, top conditions, status, and "Open" / "Preview pathway".

**Seeded guidelines (64):** Atrial fibrillation — anticoagulation (GL-014), Hypertension in adults with diabetes (GL-021), Type 2 diabetes pharmacologic therapy (GL-003), Colorectal cancer screening (GL-030), Sepsis early management (GL-008), Heart failure guideline-directed therapy (GL-011), Acute chest pain evaluation (GL-017), Community-acquired pneumonia (GL-025), COPD exacerbation (GL-019), and others.

**New guideline modal (`lg`):** title*, specialty*, conditions* (ICD-10 `MultiSelect`), source organization*, version*, summary, review date*, and owner. Primary "Create draft" → Guideline Detail in edit mode.

---

### 3.5 Guideline Detail — `/app/cds/guidelines/:guidelineId`

**Purpose:** show one guideline's pathway, graded recommendations, and order sets, and let clinicians apply it to a patient.

**Layout:** PageHeader with the title, status badge, source/version caption, and actions: "Use for patient" (primary), Edit (admin), `ActionMenu` (Duplicate, Retire, Export PDF).

**Tabs:**

| Tab | Content |
|-----|---------|
| Pathway | A vertical decision flow of steps (cards connected by lines; decision nodes show branches as labeled chips). Example GL-014: Confirm AF → Calculate CHA2DS2-VASc → Score ≥ 2 (men) → Assess bleeding risk (HAS-BLED) → Choose agent (DOAC preferred unless contraindicated; warfarin with INR target 2.0–3.0) → Check interactions → Monitoring plan |
| Recommendations | `DataTable`: recommendation text, class (I, IIa, IIb, III), level of evidence (A, B, C), population, linked rule |
| Order sets | Each set as a card with its items (checkbox list with default details, preselected flags). Example "AF anticoagulation start": INR baseline, CBC, BMP, warfarin or apixaban (choice group), anticoagulation education, INR recheck 3–5 days |
| Linked rules | Rules from 3.9 that reference this guideline (for example RULE-DDI-0142), with status and fire counts |
| References | Citation list with links (open in a new tab) |
| Versions | Version history with `DiffView` between versions and the approver |

**Use for patient:** a `PatientSearch` modal; confirming opens the patient's Note Editor (current draft or a new progress note) with the Guideline side panel (3.12) open on this guideline.

**Edit mode (admin):** each tab becomes editable; the pathway uses add/remove/reorder step controls; order set items use an orderable `Combobox`. "Publish" creates a new version (`StickyFormFooter`: Cancel · Save draft · Publish). Published order sets appear read-only in `/app/ehr/settings/templates` with a "Managed by CDS" tag.

---

### 3.6 Diagnosis Support — `/app/cds/diagnosis`

**Purpose:** suggest differential considerations from symptoms and findings.

**Layout:**

```
PageHeader: Diagnosis Support          Decision support only — clinician judgment required      [Generate differentials ▸primary]
┌ Inputs (left 420px) ─────────────────────────┬ Differential (right) ────────────────────────────────────────────┐
│ Patient (optional) [Aaron Adams ▾] 58 y · M  │ 1 NSTEMI (I21.4)           Likelihood HIGH   [■ CAN'T MISS]      │
│ Chief complaint [Chest pain               ]  │   Supports: chest pain radiating to L arm, diaphoresis,           │
│ Symptoms  [Chest pressure ✕][Diaphoresis ✕]  │   troponin 0.08 ng/mL ↑   Against: —   Missing: repeat troponin   │
│           [Left arm radiation ✕] + add       │   [Add to assessment] [Order workup] [Open guideline GL-017]      │
│ Onset [2 hours]  Duration  Severity          │ 2 Unstable angina (I20.0)  HIGH                                   │
│ Findings (from chart ✓) BP 148/90, HR 104,   │ 3 Pulmonary embolism (I26.99) LOW  [■ CAN'T MISS]                 │
│ ECG: nonspecific ST changes, Troponin 0.08   │ 4 Aortic dissection (I71.00) LOW   [■ CAN'T MISS]                 │
│ Risk factors [Hypertension][Smoker]          │ 5 GERD (K21.9) LOW · 6 Chest wall pain (R07.89) LOW              │
└──────────────────────────────────────────────┴──────────────────────────────────────────────────────────────────┘
```

**Components and behavior:**

- **Inputs:** patient picker (prefills age, sex, problems, vitals, and recent results as removable "from chart" chips), chief complaint, symptom chips (`Combobox` over a symptom vocabulary), onset/duration/severity, findings (vitals, exam, labs, imaging), and risk factors.
- **Generate differentials** (primary): the mock engine returns a ranked list after a short "Analyzing…" state. Each item shows the diagnosis with ICD-10, a likelihood band (High / Moderate / Low, text plus a bar), a critical "CAN'T MISS" badge for dangerous diagnoses, supporting findings (✓), findings against (✗), missing data that would discriminate ("Consider: D-dimer, CT angiography"), and actions: Add to assessment (choose an open note), Order workup (opens Order Entry with suggested tests preselected), Open guideline.
- **Explain:** each item has a "Why?" `Popover` listing the weighted findings.
- **Feedback:** thumbs up/down per item with an optional comment, stored for the CDS committee.
- **States:** fewer than two inputs → the primary is disabled with the hint "Add at least 2 symptoms or findings".

---

### 3.7 Preventive Care Recommendations — `/app/cds/preventive`

**Purpose:** recommend screenings and immunizations based on age, sex, and conditions, and track whether each recommendation has been addressed.

**Layout:** saved-view tabs **Overdue** · Due in 30 days · Addressed · Completed · Declined / Not applicable; `FilterBar`: recommendation, PCP, facility, age range, condition, payer; `DataTable`; header primary "Send reminders" (enabled when rows are selected; otherwise the bulk bar is used); secondary "Recommendation catalog".

**Columns:**

| Column | Content |
|--------|---------|
| Patient | `PatientCell` |
| Recommendation | For example "Colorectal cancer screening" |
| Basis | "Age 71 · USPSTF grade A (45–75) · last colonoscopy Nov 2014 (10-year interval)" |
| Due | Date; overdue shows the critical "Overdue" badge with "by 2 y" |
| Status | `StatusBadge`: Overdue, Due Soon, Addressed (order placed or scheduled), Completed, Declined, Not applicable |
| PCP | `ProviderCell` |
| Next visit | Date or "None scheduled" |
| Last action | "Order placed Dec 7 · Dr. Rao" |
| Actions | `ActionMenu`: Place order (opens the patient's EHR Order Entry with the recommended orderable), Mark completed elsewhere (date + source), Patient declined (reason), Not applicable (reason, for example "Total colectomy"), Send portal reminder, Assign to care manager, Add to CRM campaign |

**Bulk actions:** Send portal reminders, Assign to care manager (creates Care Management tasks), Push to CRM outreach campaign (`/app/crm/campaigns/new` with the cohort prefilled), Export.

**Recommendation catalog (`Drawer`, 720px):** each recommendation with its eligibility logic (age, sex, conditions, intervals), source and grade, orderable(s), and status. Admins edit via the linked rule in 3.9. Seeded: colorectal screening (45–75), breast cancer screening (40–74 F, biennial), cervical cancer screening, lung cancer screening (50–80 with smoking history), AAA screening (65–75 M ever-smokers), influenza (annual), pneumococcal (≥ 50 or risk conditions), shingles (≥ 50), Tdap (every 10 years), diabetic eye exam, diabetic foot exam, urine albumin-creatinine ratio, A1C every 6 months.

**Cross-module:** addressed and completed statuses update Population Health care gaps (`/app/population/care-gaps`) and quality measures; the same recommendations appear in the EHR chart Summary banner (3.14) and in Risk Alerts as care gaps (3.8).

---

### 3.8 Patient Risk Alerts — `/app/cds/risk`

**Purpose:** highlight high-risk patients for deterioration, readmission, or care gaps, so they get timely action.

**Layout:**

```
PageHeader: Patient Risk Alerts                                                          [Assign selected ▸primary]
Summary strip: Deterioration 6 · Readmission 31 · Care gaps 412 · Uncontrolled chronic 58 · RPM threshold 4  (filter toggles)
Saved views: Open · Assigned to me · High tier · Addressed today · Closed
DataTable
```

**Columns:** patient (`PatientCell`), risk type (`Tag`: Clinical deterioration, 30-day readmission, Sepsis, Fall, Care gap, Uncontrolled chronic disease, RPM threshold), score / tier (`RiskBadge`, for example "0.38 · High"), top drivers (2–3 chips), source (Rule, AI model, RPM, LIS), trend (`Sparkline` of the score), status (`StatusBadge`: Open, Acknowledged, In Progress, Addressed, Closed), assigned to, and updated.

**Seeded rows:** Robert Hayes (30-day readmission 0.38, AI model, COPD + CHF), Kevin O'Brien (readmission High after CHF discharge, TCM active), David Dunn (RPM BP average 168/98 over 3 days, created by Telehealth), Ivan Petrov (Care gap: colorectal cancer screening overdue; and Bleeding risk: anticoagulant + interacting antibiotic), an inpatient at City General with NEWS2 7 (deterioration).

**Risk drawer (720px):** header with `RiskBadge` and status; sections:

- **Why flagged:** drivers with values and weights (for example "2 admissions in 6 months · ejection fraction 30% · lives alone · missed 2 appointments"); AI-sourced alerts show the model name, version, and "AI-generated · verify" (module 17 governance link).
- **Trend:** `LineChart` of the score over 90 days with a dashed threshold line.
- **Care gaps:** a list of the patient's open gaps with status; for Ivan Petrov, "Colorectal cancer screening — Overdue" becomes "Addressed · Colonoscopy referral ORD-331260 placed Dec 7" after Step 6 of the end-to-end example.
- **Recommended actions:** Create care task (→ Care Management `/app/care/coordination`), Notify care team (Inbox notification), Schedule follow-up (Practice), Enroll in RPM (`/app/telehealth/rpm/enroll`), Open chart.
- **Footer:** Acknowledge (primary when Open), Mark addressed, Close (reason), Snooze.

**Filters:** risk type, tier, source, status, assigned to, PCP, facility, program (CCM, TCM, RPM).

**Real-time behavior:** RPM threshold breaches from Telehealth and AI risk predictions create new rows live, with a "New alerts (2) · Refresh" pill; the Risk Alerts sidebar badge updates.

---

### 3.9 Rule Library and Alert Settings — `/app/cds/rules`

**Purpose:** manage the rules that drive every alert, configure how alerts are presented and routed, maintain the interaction knowledge base, and monitor override analytics to control alert fatigue.

**Layout:** `Tabs`: **Rule library** · **Alert settings** · **Interaction knowledge base** · **Override analytics**. Access: super admin and `cds:manage`; others see `PermissionState`.

**Rule library (`DataTable`; primary "New rule"):**

| Column | Content |
|--------|---------|
| Rule ID | `RULE-DDI-0142` |
| Name | "Warfarin + fluoroquinolone: bleeding risk" |
| Category | Drug-drug, Drug-allergy, Drug-condition, Dose, Duplicate, Lab, Vitals, Order context, Preventive, Risk |
| Trigger | Order select, Order sign, Result received, Vitals saved, Chart open, Note diagnosis added, Scheduled (nightly) |
| Severity | Severe / Moderate / Informational |
| Presentation | Interruptive modal, Inline card, Banner, Notification |
| Status | Active, Testing (silent: fires and logs without showing), Inactive |
| Fires (30 d) | 214 |
| Override rate | 38% (`ProgressCell`; > 90% shows a "Review candidate" warning tag) |
| Linked guideline | GL-014 |
| Last reviewed / owner | Date · CDS committee |

**Rule editor (`Drawer`, 720px, tabs):**

- **Basics:** name*, category*, description, owner*, linked guideline, review date*.
- **Trigger and scope:** trigger event*, facilities, departments, care settings (inpatient, ambulatory, telehealth), and roles shown to.
- **Logic:** a condition builder with rows "IF [Active medication] [in class] [Fluoroquinolones] AND [New order drug] [is] [Warfarin]"; operators AND/OR with grouping; value pickers for drugs, classes, labs (with thresholds, for example "QTc ≥ 500 ms within 30 days"), vitals, diagnoses, age, sex.
- **Alert content:** severity*, title template, clinical effect, mechanism, recommendation options (each with an optional order change: dose change, alternative drug, add monitoring order), evidence links, override reasons list (from Alert settings, selectable per rule), and "Rationale required" toggle (always on for Severe).
- **Test:** pick a seeded patient and a hypothetical order; "Run test" renders a live preview of the exact modal or card that would appear.
- **Versions:** `DiffView` between versions, approver, and effective date.
- Footer: Cancel · Save as testing · **Activate** (primary; `ConfirmDialog` "Activate RULE-DDI-0142 for all facilities?").

**Alert settings (forms with `Toggle`s and `Select`s; primary "Save settings"):**

| Setting | Options |
|---------|---------|
| Severity → presentation | Severe = interruptive `CriticalAlertModal` (fixed); Moderate = inline card with required "Reviewed"; Informational = passive card |
| Override reasons | Editable list: Benefit outweighs risk · Will monitor closely · Patient previously tolerated combination · Alert not clinically applicable · Dose already adjusted · Other (free text) |
| Rationale minimum length | 15 characters (Severe), optional for Moderate |
| Duplicate suppression | Do not re-show the same alert for the same patient and drug pair within 24 h after a response |
| Snooze durations | 1 h, 4 h, 24 h, 7 days (risk and preventive only) |
| Routing | Lab and vitals alerts → ordering clinician + unit nurse pool; escalation after 15 min to charge nurse; after 30 min to attending |
| Role-based display | Hide Informational cards for nurses in order entry; show Severe to all |
| Silent mode | New rules run in Testing for 14 days before activation (default) |

**Interaction knowledge base:** `DataTable` of drug pairs (drug A, drug B, severity, effect, mechanism, management, documentation level, source, last updated). Local overrides (for example downgrading a pair to Moderate) require a reason and show a "Local" tag. Caption: "Shared with Pharmacy (`/app/pharmacy/alerts`)". "Import update" simulates loading knowledge base v2026.12 with a change summary `DiffView`.

**Override analytics:**

```
Period: Last 90 days ▾   Facility ▾   Department ▾
┌ KPIs: Alerts per 100 orders 7.4 │ Interruptive alerts 1,240 │ Override rate 46% │ Order changed after alert 31% ┐
├ Override rate trend (LineChart, target 50% dashed)    │ Override rate by rule (top 15, horizontal bar)      ┤
├ Top override reasons (DonutChart)                      │ Override rate by clinician / department (table)     ┤
├ Review candidates: rules with > 90% override and > 50 fires (table with "Open rule", "Set to Testing")      ┤
└────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

Every chart drills down to `/app/cds/alerts` with matching filters. Export (PDF/Excel) and "Send to Analytics" (adds the report to `/app/analytics/reports`). Clinician-level rows are visible only to `cds:manage` users and are labeled "For quality improvement; not for discipline".

---

### 3.10 Embedded: Order-time safety checks — inside EHR Order Entry and e-Prescribe

**Placement:** the "CDS checks" area at the bottom of each item in the EHR Order Entry modal (`/app/ehr/patients/:patientId/orders`) and the "Safety checks" strip in the e-Prescribe modal (`/app/ehr/patients/:patientId/prescriptions`). Also runs in Telehealth consultation e-Rx.

**Behavior:**

- Checks run when an item is added, when dose/frequency changes, and again on Sign / Send.
- The strip lists each check category with a ✓ or the finding count: Drug-drug · Drug-allergy · Drug-condition · Duplicate therapy · Dose range (age/weight/renal) · QT burden · Lab-based (for example potassium for potassium-sparing drugs).
- **Informational** findings render as an info `InsightCard` ("Duplicate order: Hemoglobin A1c resulted Jun 12, 2026"; "Order set suggestion: Diabetes annual labs").
- **Moderate** findings render as a warning `InsightCard` with a required "Reviewed" checkbox and optional comment; the primary button stays disabled until it is ticked. Example: "Sertraline + warfarin: SSRIs may increase bleeding risk. Monitor for bleeding; check INR within 1 week."
- **Severe** findings open the `CriticalAlertModal` (3.11) over the form as soon as the item is added; signing is blocked until it is resolved.
- Each displayed finding creates an alert instance in `/app/cds/alerts` with its outcome. The order drawer in the EHR shows a "CDS decisions" section listing them.

---

### 3.11 Embedded: `CriticalAlertModal` — warfarin + ciprofloxacin

**Placement:** opens over the EHR Order Entry modal when Dr. Rao adds warfarin for Ivan Petrov while ciprofloxacin is active. The same layout is used for every Severe rule (for example the QT rule in section 5).

**Exact content and layout (`lg`, non-dismissible: no ✕, `Esc` and outside clicks do nothing; focus starts on the recommendation group):**

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│ [■ SEVERE]  Drug–drug interaction: increased bleeding risk                       CDS-240117 │
│ Warfarin 5 mg PO daily (new order)  ↔  Ciprofloxacin 500 mg PO BID (active since Dec 4,     │
│ ends Dec 10 · prescribed by Dr. Lisa Chen)                                                   │
│ Ivan Petrov · 71 y · M · Atrial fibrillation (I48.91)                                        │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│ Severity        SEVERE · Major interaction · Documentation: Established · Onset: 3–5 days    │
│ Clinical effect Enhanced anticoagulant effect; INR may rise sharply, with risk of serious    │
│                 bleeding.                                                                    │
│ Mechanism       Ciprofloxacin inhibits CYP1A2 metabolism of warfarin (R-enantiomer) and may  │
│                 reduce vitamin K-producing gut flora.                                        │
│ Patient factors Age 71 · Baseline INR 1.1 (Dec 2) · eGFR 64 · Weight 82 kg ·                 │
│                 CHA2DS2-VASc 2 · HAS-BLED 1 · No prior bleeding                              │
│ Recommendation  (choose one to change the order)                                             │
│   ◉ Start warfarin 2.5 mg PO daily (reduced) and check INR on Dec 10, then weekly until      │
│     stable after ciprofloxacin ends.                    → adds INR order Dec 10              │
│   ○ Use apixaban 5 mg PO BID instead (no clinically significant interaction).                │
│   ○ Defer warfarin start until the ciprofloxacin course ends (Dec 10).                       │
│ Evidence        Linked guideline GL-014 Atrial fibrillation — anticoagulation ↗ · Monograph ↗│
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│ Clinical rationale* (documented in the chart)                                                │
│ [ AF stroke prevention needed; ciprofloxacin ends Dec 10. Starting reduced dose with INR… ] │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│ [Cancel order]                                  [Override with reason]   [Change order ▸primary] │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Actions:**

| Action | Behavior | Documentation |
|--------|----------|---------------|
| **Change order** (primary) | Requires a selected recommendation and a rationale (min 15 characters). Closes the modal and returns to the order form with the change applied and highlighted (`DiffView` chip "5 mg → 2.5 mg daily"; linked "INR — Dec 10" order added to the cart, or the item replaced by apixaban, or the item moved to "Pending — start Dec 10"). The re-check no longer fires Severe; a Moderate card "Interaction managed — monitoring ordered" remains for the "Reviewed" tick | Outcome "Order changed" |
| **Override with reason** (secondary) | Expands an override section in place of the recommendation group: reason `RadioGroup`* (list from 3.9), rationale* (pre-filled from the field above if entered), and "Add monitoring order" checkbox (INR in 3 days). Footer switches to [Back] [Confirm override ▸primary]. The order keeps 5 mg | Outcome "Overridden"; the order drawer and the Pharmacy prescription show an "Override" warning tag with the reason; a notification goes to the Pharmacy verification queue |
| **Cancel order** (`danger`) | `ConfirmDialog` "Remove warfarin 5 mg from this order?"; removes the item from the cart; rationale optional | Outcome "Cancelled" |

**Documentation of rationale (all outcomes):**

- Stored on the alert instance `CDS-240117` (outcome, chosen option, reason, rationale, clinician, timestamp) and visible in `/app/cds/alerts` → drawer Response tab.
- Inserted as a structured line in the active note's Plan: "CDS alert CDS-240117 reviewed (warfarin–ciprofloxacin, Severe). Order changed: warfarin 2.5 mg daily; INR Dec 10. Rationale: … — Dr. Anil Rao, Dec 7, 2026 10:41 AM".
- Shown in the EHR order drawer "CDS decisions" section.
- Written as an audit event "CDS alert response" (module 19).
- Toast after Change order: "Alert resolved · Order changed · Rationale documented".

---

### 3.12 Embedded: Guideline side panel — Note Editor

**Placement:** the "Guidelines" tab of the Note Editor right side panel (400px) at `/app/ehr/patients/:patientId/notes/:noteId`. It is also reachable from Guideline Detail → "Use for patient".

**Layout:** a list of matched guideline cards, most relevant first, each with the title, match reason ("Matched on I10 + E11.9"), and an expand chevron. The expanded card shows:

- **Key recommendations** (3–5 bullets with class/LOE tags), for example "BP target < 130/80 in adults with diabetes (Class I)"; "ACE inhibitor or ARB preferred if albuminuria; otherwise ACEi/ARB, thiazide, or CCB (Class I)".
- **Patient-specific status** rows: "Current BP 152/94 — above target"; "Urine albumin-creatinine ratio — not done in 12 months".
- **Order set** button "Apply order set: Hypertension initial workup" → opens Order Entry with BMP, lipid panel, urine albumin-creatinine ratio, and 12-lead ECG preselected.
- **Insert into plan** → inserts the recommendation text as a smart text block in Plan.
- **Open full guideline ↗** → `/app/cds/guidelines/:guidelineId`.
- "Not relevant" (thumbs down) hides the card for this note and records feedback.

The panel re-matches when diagnoses are added or removed in the Assessment section; new matches animate in with a "New" tag.

---

### 3.13 Embedded: Diagnosis support panel — Note Editor

**Placement:** the "Diagnosis" tab of the Note Editor side panel.

**Behavior:** the panel reads the HPI, ROS positives, vitals, and recent results from the note and chart and shows the detected findings as removable chips ("BP 152/94, 150/92", "BMI 31.0", "A1C 8.1%", "Morning headaches"). "Suggest differentials" (panel primary) returns a ranked list in the same format as 3.6, compacted: diagnosis + ICD-10, likelihood band, supporting ✓ and missing findings, "CAN'T MISS" critical badge when applicable, and "Add to assessment" (adds an ICD-10 chip in Assessment). Example for Beatrice Bell: Essential hypertension (I10) High; White-coat hypertension (R03.0) Moderate — "Missing: home BP readings"; Obstructive sleep apnea (G47.33) Moderate — "Missing: STOP-BANG"; Chronic kidney disease (N18.9) Low — "Missing: urine albumin-creatinine ratio"; Primary aldosteronism (E26.09) Low.

---

### 3.14 Embedded: Preventive care banner — chart Summary

**Placement:** the top of the EHR chart Summary tab (`/app/ehr/patients/:patientId`), above all cards. It appears only when at least one recommendation is Overdue or Due.

**Layout for Ivan Petrov:**

```
┌ ShieldAlert  Preventive care · 2 recommendations ─────────────────────────────────────── Snooze ▾ ┐
│ [■ OVERDUE] Colorectal cancer screening — last colonoscopy Nov 2014 (12 y ago). Age 71;           │
│             USPSTF grade A (45–75).                                                               │
│             [Order colonoscopy referral] [Other options ▾ FIT · Stool DNA]  [Declined ▾]  Why?    │
│ [DUE]       Influenza vaccine 2026–27 season                                                       │
│             [Order]  [Given elsewhere]  [Declined ▾]                                               │
└───────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Behavior:**

- The container is an `InlineAlert` in warning style; Overdue items use the critical "OVERDUE" badge, Due items the warning badge.
- **Order colonoscopy referral** opens EHR Order Entry with "Referral — Gastroenterology: screening colonoscopy (CPT 45378)", indication Z12.11, preselected. On sign, the row is removed with a toast "Colorectal screening addressed · Order placed", the recommendation status becomes Addressed in 3.7, the care gap in 3.8 and in Population Health updates to Addressed, and a CRM referral is created.
- **Other options** opens alternatives (FIT annually, stool DNA every 3 years) as orderables.
- **Declined** asks for a reason (Patient refused, Cost, Will discuss next visit) and optionally a reminder date; **Given elsewhere** asks for a date and location; both update 3.7.
- **Why?** opens a `Popover` with the eligibility logic and guideline citation (GL-030).
- **Snooze** hides the banner for this user for 24 hours (recorded in 3.2 as Snoozed).

---

### 3.15 Embedded: Risk alert chips and clinical notifications

**Placement and behavior:**

| Location | Presentation |
|----------|--------------|
| EHR chart Summary "Risk alerts" card and `PatientBanner` | `RiskBadge` chips ("Readmission · High 0.38", "Bleeding risk"); clicking opens the 3.8 risk drawer in place |
| EHR Vitals flowsheet (on save) | Vitals rules: info `InsightCard` for elevated BP; `CriticalAlertModal` for hypertensive urgency (≥ 180/120) or sepsis screen positive; NEWS2 ≥ 7 creates a deterioration alert routed to the rapid response pool |
| EHR Results / Inbox | Lab rules (for example "Metformin active and eGFR < 30") appear as `InsightCard`s on the result drawer and in the Inbox "CDS notifications" folder; LIS critical values use the LIS-owned modal |
| Clinician Home | Top 3 risk `InsightCard`s for the clinician's patients |
| Notification bell / `/app/notifications` | Severe routed alerts pinned until acknowledged |
| Care Management | Risk alerts with "Create care task" become tasks in `/app/care/coordination` and the global My Tasks |

---

## 4. End-to-end workflow in the UI — "Point-of-Care Safety Alert"

The Scenario Launcher seeds Ivan Petrov at Step 1: office visit `ENC-778305` with Dr. Rao at Sunrise Family Clinic on Dec 7, 2026; new atrial fibrillation (I48.91) from Dr. Grant's cardiology consult on Dec 2 recommending anticoagulation; ciprofloxacin 500 mg BID started Dec 4 for a urinary tract infection; last colonoscopy Nov 2014. Persona: **Physician (Dr. Rao)** throughout, with a role switch to **Care manager (Grace Hall)** in Step 6.

| Source step | Screen and exact interaction | Visible result |
|-------------|------------------------------|----------------|
| 1. Physician starts an order for warfarin for an atrial fibrillation patient | EHR chart for Ivan Petrov → Orders → **New order** → search "warfarin" → warfarin 5 mg tablet, 5 mg PO daily, indication I48.91, routing **Prescribe to pharmacy** (Community Pharmacy) | Item added to the cart; the Safety checks strip shows "Checking…" |
| 2. CDSS detects an active antibiotic that increases bleeding risk | The check finds active ciprofloxacin and rule `RULE-DDI-0142` fires | `CriticalAlertModal` opens (3.11) with the critical badge "SEVERE", alert `CDS-240117`; the Live alert feed on `/app/cds` shows the new alert as Pending |
| 3. Alert explains interaction severity and recommends monitoring/alternative | Dr. Rao reads Severity, Clinical effect, Mechanism, and Patient factors; reviews the three recommendation options and opens the linked guideline GL-014 in a new tab | Recommendation option 1 (reduced dose + INR Dec 10) is preselected |
| 4. Physician acknowledges alert, adjusts therapy, and documents rationale | Keeps option 1 → types the rationale "AF stroke prevention needed (CHA2DS2-VASc 2); ciprofloxacin ends Dec 10; reduced start with INR monitoring." → **Change order** → back in Order Entry: warfarin 2.5 mg daily + INR Dec 10 → tick "Reviewed" on the remaining Moderate card → **Sign orders** | Toast "Alert resolved · Order changed · Rationale documented"; `RX-4410031` sent to Community Pharmacy; INR order `ORD-331258`; alert outcome "Order changed" in `/app/cds/alerts`; rationale line in the note Plan; audit event written |
| 5. Separately, CDSS recommends overdue colonoscopy based on age/guidelines | Chart **Summary** tab → the preventive banner shows "OVERDUE Colorectal cancer screening — last colonoscopy Nov 2014" → **Why?** shows USPSTF grade A (45–75) | The recommendation is also listed in `/app/cds/preventive` (Overdue) and as a Care gap risk alert in `/app/cds/risk` |
| 6. Preventive order is placed; risk dashboard updates the care gap as addressed | **Order colonoscopy referral** → Order Entry prefilled (CPT 45378, Z12.11, Gastroenterology) → **Sign orders**. Switch to **Care manager (Grace Hall)** → `/app/cds/risk` → Ivan Petrov | Banner row removed; toast "Colorectal screening addressed · Order placed"; risk drawer care gap shows "Addressed · Colonoscopy referral ORD-331260 placed Dec 7"; status Addressed; Dashboard "Open preventive gaps" decrements; Population Health care gap updates; CRM referral created |

## 5. Practical example demo script — QT-prolonging drug with QTc 520 ms, alternative chosen before signing

Seed: Ivan Petrov's ECG on Dec 5, 2026 shows QTc 520 ms; ciprofloxacin is active; warfarin 2.5 mg daily is active from the end-to-end example; PHQ-9 score 12 recorded today.

1. As **Dr. Rao**, open Ivan Petrov's chart → Problems & History → Clinical assessments: PHQ-9 = 12 (moderate depression).
2. Results → ECG Dec 5: "QTc 520 ms" (warning flag).
3. Orders → **New order** → citalopram 20 mg tablet, 20 mg PO daily, routing Prescribe to pharmacy.
4. The `CriticalAlertModal` opens: "[SEVERE] QT prolongation risk — citalopram", alert `CDS-240118`. Patient factors: QTc 520 ms (Dec 5), additive QT risk from ciprofloxacin (active), age 71, potassium 3.9, magnesium 2.0. Recommendation options: "Use sertraline 25 mg PO daily (low QT risk)" (preselected), "Defer until ciprofloxacin ends and repeat ECG", "Use mirtazapine 7.5 mg PO at bedtime".
5. Keep the sertraline option, enter the rationale "QTc 520 ms with ciprofloxacin; choose low-QT-risk SSRI", and click **Change order**.
6. Back in Order Entry the item now reads sertraline 25 mg daily (`DiffView` chip "Citalopram 20 mg → Sertraline 25 mg"). A Moderate card appears: "Sertraline + warfarin: monitor for bleeding; INR within 1 week". Tick **Reviewed**.
7. **Sign orders**. The order is signed with sertraline; citalopram was never signed.
8. Open `/app/cds/alerts` → `CDS-240118` → Response tab shows "Order changed · alternative selected before signing" with the rationale and the `DiffView`.
9. Open `/app/cds/rules` → Override analytics → the rule "QT-prolonging drug with QTc ≥ 500 ms" shows the new "Order changed" outcome in its counts.

## 6. Mock data

| Entity | Seed |
|--------|------|
| Ivan Petrov | 71 M, `MRN-120377`, PCP Dr. Rao, cardiologist Dr. Grant; I48.91 atrial fibrillation, I10 hypertension; metoprolol succinate 50 mg daily, lisinopril 10 mg daily, ciprofloxacin 500 mg BID (Dec 4–Dec 10, Dr. Chen); INR 1.1 (Dec 2), eGFR 64, weight 82 kg, ECG QTc 520 ms (Dec 5), K 3.9, Mg 2.0; last colonoscopy Nov 2014; encounter `ENC-778305` |
| Alert instances | 18,420 over 90 days (`CDS-NNNNNN`), all tiers and outcomes, with rationale text on overrides; scenario alerts `CDS-240117` (warfarin), `CDS-240118` (QT), `CDS-240119` (sertraline + warfarin, Moderate) |
| Rules | 186 rules (`RULE-<CAT>-NNNN`), including `RULE-DDI-0142` warfarin + fluoroquinolone, `RULE-QT-0031` QT drug with QTc ≥ 500 ms, `RULE-PREV-0007` colorectal screening, `RULE-VIT-0012` hypertensive urgency, `RULE-LAB-0004` metformin with eGFR < 30, `RULE-RISK-0020` RPM BP average; 9 in Testing |
| Interaction knowledge base | ≈1,400 drug pairs over the ≈350-drug catalog, shared with Pharmacy; version v2026.11 with a pending v2026.12 import |
| Guidelines | 64 guidelines (`GL-NNN`) with pathways, graded recommendations, and 38 order sets |
| Preventive recommendations | 14 recommendation types; 1,126 open (overdue or due) across the 5,000-patient panel |
| Risk alerts | 511 open across types; scenario rows for Robert Hayes (0.38), Kevin O'Brien, David Dunn (168/98), Ivan Petrov, Julia Martin (K 6.4, from LIS) |
| Diagnosis support | Symptom vocabulary (≈300 terms) and 120 differential profiles; Aaron Adams chest pain and Beatrice Bell hypertension examples pre-scripted |

## 7. Feature coverage checklist

| Source feature | Where it lives in the UI |
|----------------|--------------------------|
| Clinical Alerts and Notifications — trigger alerts based on vitals, labs, orders, or chart context | 3.2 Alerts list and drawer (all trigger types, routed notifications, escalation), 3.10 order-time checks, 3.15 vitals/lab/chart alerts and notifications, 3.9 trigger configuration and routing, 3.1 Dashboard feed |
| Drug Interaction Alerts — warn about unsafe medication combinations or allergy conflicts | 3.11 `CriticalAlertModal` (Severe), 3.10 Moderate/Informational `InsightCard`s in Order Entry and e-Prescribe, 3.3 Drug Interaction Checker (matrix, allergy cross-sensitivity, QT burden), 3.9 interaction knowledge base shared with Pharmacy |
| Clinical Guidelines — surface evidence-based pathways and order-set recommendations | 3.4 Guidelines library, 3.5 Guideline Detail (pathway, graded recommendations, order sets, versions), 3.12 Guideline side panel in the Note Editor with "Apply order set" |
| Diagnosis Support — suggest differential considerations from symptoms and findings | 3.6 Diagnosis Support page (inputs, ranked differentials, can't-miss flags, workup), 3.13 Diagnosis tab in the Note Editor side panel |
| Preventive Care Recommendations — recommend screenings/immunizations based on age and conditions | 3.7 Preventive Care worklist and recommendation catalog, 3.14 chart Summary preventive banner (overdue colonoscopy for Ivan Petrov), links to Population Health care gaps and CRM campaigns |
| Patient Risk Alerts — highlight high-risk patients for deterioration, readmission, or gaps | 3.8 Patient Risk Alerts (deterioration, readmission, care gaps, RPM, AI-sourced, drivers, trends, actions), 3.15 risk chips in the chart and Clinician Home, 3.1 Dashboard high-risk table |

## 8. Acceptance criteria

- [ ] Adding warfarin for Ivan Petrov with active ciprofloxacin opens a non-dismissible `CriticalAlertModal` with severity, clinical effect, mechanism, patient factors, three recommendation options, evidence links, and a required rationale.
- [ ] "Change order" applies the selected option to the order form with a visible diff; "Override with reason" requires a reason and rationale; "Cancel order" confirms and removes the item.
- [ ] Every alert response is stored on the alert instance, inserted into the note Plan, shown in the order's "CDS decisions", and written as an audit event.
- [ ] Moderate findings block Sign / Send until "Reviewed" is ticked; Informational findings never block.
- [ ] The Drug Interaction Checker loads a patient's medications, shows the drug × drug matrix and allergy, duplicate, dose, and QT checks, and uses the same knowledge base as Pharmacy.
- [ ] Guideline order sets can be applied from Guideline Detail and from the Note Editor side panel, opening Order Entry with items preselected.
- [ ] Diagnosis Support produces ranked differentials with supporting, against, and missing findings, flags can't-miss diagnoses, and can add a diagnosis to a note.
- [ ] The chart Summary preventive banner shows the overdue colonoscopy for Ivan Petrov; placing the referral marks the recommendation and care gap Addressed in 3.7, 3.8, and Population Health.
- [ ] Risk alerts from rules, AI models, RPM, and LIS appear live in 3.8 with drivers, trend, and actions that create Care Management tasks.
- [ ] Rules can be created, tested against a seeded patient with a live preview, run in Testing mode, activated, and versioned.
- [ ] Alert settings change presentation, routing, suppression, and override reasons, and the change is visible in the next alert shown.
- [ ] Override analytics show rates by rule, clinician, department, and reason, list review candidates, and drill down to the alert list.
- [ ] The QT practical example ends with sertraline signed, citalopram never signed, and alert `CDS-240118` recorded as "Order changed".
- [ ] The Scenario Launcher runs "Point-of-Care Safety Alert" end to end without dead ends.

## 9. Advanced capabilities

Every page in this module meets the [Advanced Experience Standard](../foundation/09-advanced-experience-standard.md): universal capabilities U1–U15 and the requirements of its archetype. The table adds the module-specific advanced features on top of section 3.

**Module-wide:** every alert shows its evidence (rule, data points, guideline citation) and its firing logic in plain language; alert fatigue metrics (fire rate, override rate) on every rule; tiered interruptiveness (passive, soft stop, hard stop) consistently styled.

| Page | Advanced functionality | Advanced UI |
|------|------------------------|-------------|
| 3.1 CDS Dashboard | Alert volume, acceptance, and override rates with targets; top noisy rules; outcomes (prevented events, simulated) | KPI targets; insight strip recommending rule tuning |
| 3.2 Clinical Alerts and Notifications | Triage by severity; snooze with reason; bulk acknowledge low-severity alerts; route to care team | Group by patient or severity; critical style; live insert |
| 3.3 Drug Interaction Checker | Multi-drug regimen check; severity and mechanism; alternatives with formulary tier; patient-specific factors (renal function, QTc) | Interaction matrix view; evidence disclosure; print summary |
| 3.4 Guidelines and Order Sets | Search by condition; applicability to the current patient; version and evidence grade | Card / table toggle; evidence chips; favorites |
| 3.5 Guideline Detail | Step-by-step pathway with decision points; one-click order set; patient applicability check | Interactive flowchart; citations; related order sets |
| 3.6 Diagnosis Support | Differential ranked with likelihood and supporting/contradicting findings (labeled); suggested tests to discriminate | Ranked list with evidence bars; Accept / Dismiss |
| 3.7 Preventive Care Recommendations | Due and overdue items by guideline; bulk order or schedule; patient outreach handoff | Group by measure; due-date chips |
| 3.8 Patient Risk Alerts | Risk scores (sepsis, readmission, deterioration) with contributing factors; trend over time; acknowledgment workflow | Factor contribution bars; trend sparkline; critical style |
| 3.9 Rule Library and Alert Settings | Rule builder (conditions, actions, interruptiveness); test mode against sample patients; fire-rate simulation before publish; versioning | Rule logic preview; diff before publish; impact summary |
| 3.10–3.15 Embedded components | Context-aware suppression (don't re-fire on the same encounter); one-click alternative orders; feedback on every alert ("Not helpful") | Consistent placement and tiered styling; inline evidence |

**Additional acceptance criteria**

- [ ] A rule in test mode reports how often it would have fired on seed patients before it can be published.
- [ ] Every alert can be traced from the embedded component to its rule, its evidence, and its audit entry.
