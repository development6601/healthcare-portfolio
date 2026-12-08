# Module 15 — Insurance and Payer Management

> Source: reference document section 15. Payer management supports member enrollment, plan configuration, eligibility verification, claims adjudication, prior authorization, and appeals and grievance handling, all from the health plan's side of the transaction.

Foundation documents apply to every page here: [design system](../foundation/02-design-system.md), [components](../foundation/03-component-library.md), [shell and routes](../foundation/04-app-shell-navigation-and-routing.md), [mock data](../foundation/05-mock-data-and-frontend-state.md), [motion](../foundation/07-motion-and-animation.md), [responsive](../foundation/08-responsive-design.md).

---

## 1. Module summary

| Item | Value |
|------|-------|
| Route base | `/app/payer` |
| Sidebar group / icon | Revenue and Network / `Landmark` |
| Primary roles | Payer reviewer (Linda Brooks, RN: prior auth review, claims review, appeals), Super administrator (all pages, plan configuration), Executive (dashboard and reports, read-only). Provider-side roles (physician, biller, front desk) never see this sidebar group but can submit a prior authorization and an eligibility check from their own modules, and see the payer's responses there. |
| Default facility | Horizon Health Plan (`PAY-HHP`), commercial plus Medicare Advantage |
| Sidebar pages | Dashboard · Members · Plans · Eligibility · Claims · Prior Authorization · Appeals and Grievances |
| Badges | Claims (pended, needs examiner), Prior Authorization (open requests; turns to the warning style when any SLA is at risk), Appeals and Grievances (cases due within 7 days) |

**Status additions.** Statuses use the shared vocabulary. Words not yet in `src/config/statuses.ts` and their tone: `Pended` (Warning), `In Review` (Info), `Upheld` and `Overturned` (rendered as `Tag`s next to a `Closed` badge, not as statuses).

**ID formats used here** (in addition to the foundation list): plan `PLN-<code>` (for example `PLN-PPO-G1000`), appeal `APL-NNNNN`, grievance `GRV-NNNNN`, remittance batch `ERA-NNNNNN`, eligibility inquiry `ELG-NNNNNN`.

**Demo date.** All seed dates are relative to the demo "today" (Monday, Dec 7, 2026); the Scenario Launcher shifts them if the real date differs.

---

## 2. Page map

| # | Page | Route | Features covered | Roles |
|---|------|-------|------------------|-------|
| 3.1 | Payer Operations Dashboard | `/app/payer` | All (overview, SLA and queue health) | Payer reviewer, super admin, executive (read) |
| 3.2 | Members | `/app/payer/members` | Member Management (list, search, new member enrollment wizard) | Payer reviewer, super admin |
| 3.3 | Member Detail | `/app/payer/members/:memberId` | Member Management (demographics, enrollment, coverage periods, accumulators); links to claims, auths, appeals | Payer reviewer, super admin |
| 3.4 | Insurance Plans | `/app/payer/plans` | Insurance Plan Management (plan list, new plan) | Payer reviewer, super admin |
| 3.5 | Plan Builder / Detail | `/app/payer/plans/:planId` | Insurance Plan Management (benefits, networks, copays, deductibles, plan rules, prior-auth-required list) | Super admin, payer reviewer |
| 3.6 | Eligibility Verification | `/app/payer/eligibility` | Eligibility Verification | Payer reviewer, super admin |
| 3.7 | Claims Processing Queue | `/app/payer/claims` | Claims Processing (queue, remittance batches) | Payer reviewer, super admin |
| 3.8 | Claim Adjudication | `/app/payer/claims/:claimId` | Claims Processing (line-level adjudication, edits, auth match, pay/deny/pend, remittance) | Payer reviewer |
| 3.9 | Prior Authorization Queue | `/app/payer/prior-auth` | Prior Authorization (receive, track, SLA) | Payer reviewer, super admin |
| 3.10 | Prior Authorization Review | `/app/payer/prior-auth/:authId` | Prior Authorization (review, approve/deny/pend, letter) | Payer reviewer |
| 3.11 | Appeals and Grievances | `/app/payer/appeals` | Appeals and Grievance Management (intake, queue, due dates) | Payer reviewer, super admin |
| 3.12 | Appeal / Grievance Case | `/app/payer/appeals/:caseId` | Appeals and Grievance Management (review, determination, letters) | Payer reviewer |

Embedded provider-side surfaces (not payer routes): the **New prior authorization** modal (shell "+ New" menu, also reachable from the RCM claim editor and the Practice patient account) and the eligibility result card inside RCM Insurance Verification (`/app/rcm/eligibility`) and Practice patient insurance. Both call the same payer mock services as the pages above.

---

## 3. Page specifications

### 3.1 Payer Operations Dashboard — `/app/payer`

**Purpose:** a live picture of the plan's operations: membership, claims flow, authorization turnaround, and appeals deadlines, with one-click access to each work queue.

**Entry points:** sidebar "Insurance and Payer → Dashboard", Home quick-launch tile, breadcrumb.

**Layout:**

```
PageHeader: Payer Operations     Horizon Health Plan (PAY-HHP) · Live      [Run eligibility check] [Review next auth ▸primary]
┌ KPI row ──────────────────────────────────────────────────────────────────────────────────────────┐
│ Active members 48,200 │ Claims received today 412 │ Pended claims 63 │ Auth pending 24 (5 at risk) │ Appeals open 17 (4 due ≤7d) │
├────────────────────────────────────────────┬─────────────────────────────────────────────────────┤
│ Claims funnel today (FunnelChart: Received │ Claims paid vs denied, last 14 days (stacked bar,    │
│ → Eligible → Priced → Paid / Denied / Pend)│ with denial-rate line, dashed 8% target)             │
├────────────────────────────────────────────┼─────────────────────────────────────────────────────┤
│ Prior auth SLA board (next 8 by time left, │ Appeals and grievances due soon (table, 5 rows,      │
│ countdown chips)                           │ regulatory due date + days left)                     │
├────────────────────────────────────────────┼─────────────────────────────────────────────────────┤
│ Eligibility checks today 1,284 (Donut:     │ Activity feed (new claim from RCM, auth decided,     │
│ active / inactive / not found)             │ remittance sent, appeal received)                     │
└────────────────────────────────────────────┴─────────────────────────────────────────────────────┘
```

**Components and behavior:**

- `KpiCard` × 5. Click-through: Active members → Members; Claims received → Claims queue (today); Pended → Claims queue, view "Pended"; Auth pending → Prior Authorization queue; Appeals open → Appeals queue. The auth card shows "5 at risk" in the warning style when any request has less than 25% of its SLA window left.
- **Claims funnel** (`FunnelChart`) stages: Received 412 → Passed eligibility 398 → Priced 391 → Auto-paid 301 / Pended 63 / Denied 27. Clicking a stage opens the Claims queue with that filter.
- **Paid vs denied** `BarChart` (stacked) with a denial-rate line and a dashed 8% target. "View as table" toggle.
- **Prior auth SLA board**: compact `DataTable` sorted by time remaining: auth ID, member, service, urgency tag (Standard / Urgent), `ProgressCell` for elapsed SLA, countdown chip ("1d 4h left", warning under 24h, critical badge "OVERDUE" past due). Row click → Prior Authorization Review.
- **Appeals due soon**: case ID, type, member, regulatory due date, days left chip; row click → case page.
- **Eligibility** `DonutChart` with the total in the center (1,284), segments Active, Inactive (terminated), Not found; the "Recent checks" link goes to Eligibility Verification history.
- **Activity feed** (`ActivityFeed`) items are driven by the simulators (claim arrival from RCM, ERA sent, new appeal) and link to the record.
- The header primary "Review next auth" opens the most urgent request in Prior Authorization Review. "Run eligibility check" opens the eligibility page.
- Data auto-refreshes every 60s with a "Last updated" caption.

**States:** skeleton KPIs and charts while loading; each card handles its own error with an inline retry. Executives see the same page with all actions hidden. Users without PHI permission see members as initials plus the last 4 of the member ID.

---

### 3.2 Members — `/app/payer/members`

**Purpose:** find, review, and enroll plan members (Source feature: Member Management — maintain member demographics, enrollment, and coverage periods).

**Entry points:** sidebar, dashboard KPI, global search, links from claims, auths, and appeals.

**Layout:** PageHeader ("Members", primary **Enroll member**), saved-view tabs, `DataTable`.

**Saved views:** All · Active · Pending effective (future-dated) · Terminated (last 90 days) · Terminating this month · Incomplete enrollment.

**Columns:**

| Column | Content |
|--------|---------|
| Member | `PatientCell`: initials avatar, "Nguyen, Laura", `M123`, "46 y · F" |
| Plan | Plan name tag (Horizon PPO Gold 1000) and product badge (PPO / HMO / MA) |
| Group / Subscriber | Group number; "Subscriber" or "Dependent of M120" |
| Coverage period | Effective date – term date (open-ended shows "Open") |
| Status | `StatusBadge`: Active / Pending / Inactive (terminated) |
| PCP | Assigned primary care provider (HMO and MA) |
| Open items | Count chips: claims pended, auths open, appeals open |
| Actions | `ActionMenu`: Open, Verify eligibility, Change coverage, Terminate coverage, View ID card |

**Filters (`FilterBar`):** Plan, Product (PPO / HMO / EPO / MA), Status, Effective date range, Group, Age range, State, "Has open auth", "Has open appeal".

**Search:** member name, member ID (`M123`), DOB, phone, subscriber ID.

**Row click:** opens a `Drawer` (720px) with Overview, Coverage, and Accumulators summary and "Open full page" → Member Detail. Bulk actions: Export, Send ID cards (toast "ID cards queued for 12 members"), Change group (confirm).

**Empty state:** "No members match these filters" with Clear filters; in the Incomplete view, "All enrollments are complete."

#### Member enrollment (new member wizard)

Opens from **Enroll member** as an `xl` `Modal` containing a `FormStepper` (no separate route; progress is kept as a draft, "Resume draft" banner on the Members page).

| Step | Fields (required *) | Validation and behavior |
|------|---------------------|--------------------------|
| 1. Subscriber | First name*, Last name*, DOB*, Sex*, SSN (masked `SSNInput`, optional), Address*, City*, State*, ZIP*, Phone*, Email, Preferred language, Employer / group* (`Combobox`) | DOB cannot be in the future. A **duplicate check** on name + DOB + ZIP shows "Possible existing member: Laura Nguyen · M123" with Compare and "Use existing" |
| 2. Plan and coverage | Plan* (`Combobox` of Active plans), Coverage tier* (`RadioCards`: Employee only / Employee + spouse / Employee + child(ren) / Family), Effective date* (must be the 1st of a month for commercial; MA follows enrollment periods), Term date (optional), PCP (required for HMO and MA), Enrollment reason* (New hire, Open enrollment, Qualifying life event, Age-in) | Effective date earlier than 60 days ago needs a reason in a note. Plan list filters to plans effective on the date chosen |
| 3. Dependents | Repeating group (max 8): Name*, Relationship*, DOB*, Sex*, Student status, Disabled dependent toggle | Child dependents over 26 flag "Age-out risk" (warning) |
| 4. Documents and consent | `FileDropzone` for enrollment form, proof of eligibility, qualifying-event proof; consent checkboxes (Notice of privacy practices, Electronic delivery) | Required docs depend on enrollment reason |
| 5. Review and enroll | Read-only summary with Edit links, premium and effective-date summary | Primary: **Enroll member** |

**On success:** the mock service assigns the next member ID (for example `M1042`), creates a coverage period, queues an ID card, and writes an audit event. Toast: "Member enrolled · M1042 · Open member". If the effective date is in the future the member shows `Pending` until that date.

**Coverage period changes and terminations** are done from Member Detail (3.3).

---

### 3.3 Member Detail — `/app/payer/members/:memberId`

**Purpose:** the plan's record of one member: who they are, what they are covered for, how much of the deductible and out-of-pocket maximum they have used, and everything the plan has done for them.

**Layout:** a member header (not `PatientBanner`, but built on it): avatar, "Laura Nguyen · 46 y · F · `M123`", plan tag, status badge, coverage dates, and PCP. Actions: **Verify eligibility** (primary; jumps to a prefilled check), `ActionMenu` (Change coverage, Add dependent, Terminate coverage, Reinstate, Print ID card, Send ID card, Open patient in HMS where a match exists).

**Tabs (state in the URL, `?tab=`):**

| Tab | Content |
|-----|---------|
| Overview | `DescriptionList` cards: Demographics, Contact, Subscriber and dependents (linked list), Plan summary (plan, product, group, tier, PCP), Member ID card `DocumentPreview` (front and back), Communication preferences |
| Enrollment and coverage | `Timeline` plus table of **coverage periods**: plan, tier, effective, term, reason, status, changed by. Eligibility history sub-table (inquiries received: source, date of service, result). Actions below |
| Plan and benefits | Read-only snapshot of the member's plan as of a chosen date: benefits by category with the member's cost shares (links to Plan Builder) |
| Accumulators | `ProgressBar` pairs for **Deductible** (individual $1,000.00 of $1,000.00, met) and **Out-of-pocket maximum** (individual $1,846.00 of $5,000.00; family $1,846.00 of $10,000.00), benefit limits (Physical therapy visits 8 of 20; Chiropractic 0 of 12), and a "Year to date by claim" table showing how each paid claim moved the accumulators. A plan-year selector switches 2025 / 2026 |
| Claims | `DataTable` of the member's claims (claim, DOS, provider, billed, allowed, member responsibility, plan paid, status); row → Claim Adjudication |
| Authorizations | Auths for this member: `PA-10422` (MRI lumbar spine, Approved, Dec 1 – Dec 30, 2026) with the usage count (Units 1 of 1, "Used on claim CLM-26005120"); row → Prior Authorization Review |
| Appeals and grievances | Cases for this member with status and due dates; "Start appeal / grievance" opens the intake modal (3.11) prefilled |
| Documents and letters | ID cards, enrollment forms, approval and denial letters, EOBs |

**Change coverage (modal `md`, from Enrollment tab):** change type* (`RadioCards`: Plan change, Tier change, Add dependent, Remove dependent, PCP change, Address change), new value*, effective date* (cannot be before the last paid claim without a retro-adjust warning), reason*, comment. A retroactive change shows an `InlineAlert` "This change affects 3 claims paid after Nov 1, 2026. Claims will be flagged for reprocessing." and saves a new coverage period; the previous period's term date is set the day before.

**Terminate coverage (modal `md`):** termination date*, reason* (Voluntary, Non-payment, Loss of eligibility, Death, Moved out of area, Fraud), COBRA / continuation notice toggle, `ConfirmDialog` that requires typing "TERMINATE". Effect: member status becomes `Inactive` after the date; open auths past the date show a warning; eligibility checks return "Coverage terminated"; toast "Coverage for M123 terminates Dec 31, 2026". **Reinstate** reopens a terminated period (with a gap warning).

**States:** a member with no claims shows an `EmptyState` per tab. Masked identifiers (SSN always `•••-••-6789`) apply when the user lacks PHI permission; every open of this page writes an audit event.

---

### 3.4 Insurance Plans — `/app/payer/plans`

**Purpose:** list and manage the plan products the payer sells (Source feature: Insurance Plan Management — configure benefits, networks, copays, and plan rules).

**Layout:** PageHeader ("Insurance Plans", primary **New plan**), `SegmentedControl` Cards / Table, saved views: Active · Draft · Archived · Medicare Advantage · Commercial.

**Table columns:** Plan name and `PLN-` code, Product (PPO / HMO / EPO / MA-PPO), Market (Commercial / Medicare Advantage), Metal tier or star rating, Deductible (ind.), OOP max (ind.), Members, Networks, Version (v3), Effective date, Status (Active / Draft / Archived), Actions (Open, Duplicate, Archive).

**Card view:** `EntityCard` per plan with product badge, deductible and OOP summary, member count, and the three headline copays.

**New plan modal (`md`):** Plan name*, Plan code*, Product*, Market*, Effective date*, "Start from" (`Select`: Blank, Duplicate an existing plan). Primary: **Create draft** → opens Plan Builder in Draft.

**Seed plans:** Horizon PPO Gold 1000 (`PLN-PPO-G1000`, 21,400 members), Horizon PPO Silver 3000 (`PLN-PPO-S3000`, 9,800), Horizon HMO Select 500 (`PLN-HMO-S500`, 8,200), Horizon Medicare Advantage Choice (`PLN-MA-CHOICE`, 8,800), and one Draft plan ("Horizon EPO Bronze 2027").

**Actions:** Duplicate (toast "Draft copy created"), Archive (`ConfirmDialog`; blocked while members are enrolled, with the member count in the message).

---

### 3.5 Plan Builder / Detail — `/app/payer/plans/:planId`

**Purpose:** configure everything about a plan: benefits by service category, networks, copays and coinsurance, deductibles, plan rules, and which services require prior authorization.

**Layout:** header with plan name, version chip (v3, Active), status badge, effective date range. Actions: **Publish new version** (primary; enabled when a draft version has changes), `ActionMenu` (Duplicate plan, Archive, Export plan summary PDF, Compare versions). Left vertical `Tabs` (the builder is a long form), right rail "Member cost calculator".

**Tabs:**

| Tab | Content |
|-----|---------|
| Overview | Plan name, code, product, market, effective and term dates, group eligibility, referral required (toggle), PCP required (toggle), description, and version history list |
| Benefits | **Benefits by service category** `DataTable` with inline editing (below) |
| Cost sharing | Deductible (individual $1,000.00, family $2,000.00, embedded or aggregate `RadioGroup`), out-of-pocket maximum (individual $5,000.00, family $10,000.00), default coinsurance 20%, "Copays count toward deductible" and "Copays count toward OOP" toggles, plan-year type (calendar / contract year), out-of-network deductible and OOP |
| Networks | Network assignment list (Horizon Preferred PPO, Horizon Extended PPO, Out-of-network), tier per network (Tier 1 preferred, Tier 2, Out-of-network), participating provider count, and a `SearchInput` to check whether a provider (name or NPI) is in a network (shows "Dr. Lisa Chen · NPI … · In network, Tier 1 since Jan 1, 2024"). Out-of-network rules: covered at 60% of the allowed amount with balance billing allowed; emergency services treated as in-network |
| Plan rules | `DataTable` of rules with an enable `Toggle`, priority, and an edit drawer: timely filing (90 days from DOS), claim edits (NCCI bundling, duplicate claim, unit limits, age and gender edits), coordination of benefits, referral required for specialists (HMO), waiting periods, grace period (30 days), retroactive termination limit, out-of-area emergency handling. Adding a rule opens a form: rule name*, category*, condition (field / operator / value pickers), action* (Deny with CARC, Pend for review, Apply limit), effective date* |
| Prior auth required | The **prior-authorization-required service list**: `DataTable` of CPT/HCPCS or category rows (for example 72148 MRI lumbar spine, 72141, 70553, 73721, 27447, 43239, 95810, J-codes over $1,000), criteria set, urgency SLA, in-network only toggle, and effective date. "+ Add service" uses a CPT `Combobox` with code ranges. Import CSV supported |
| Versions | Version list with effective dates and author; **Compare** opens `DiffView` for benefit and rule changes between two versions |

**Benefits table (Benefits tab) columns:** Service category (Primary care visit, Specialist visit, Preventive care, Urgent care, Emergency room, Inpatient hospital, Outpatient surgery, **Advanced imaging (MRI, CT, PET)**, Diagnostic imaging (X-ray), Laboratory, Physical and occupational therapy, Mental health outpatient, Maternity, Durable medical equipment, Home health, Prescription tiers 1–4) · In-network copay · In-network coinsurance · Out-of-network coinsurance · Deductible applies (toggle) · Visit/day limit · PA required (toggle, synced to the Prior auth required tab) · Notes. Seed values for the Gold plan: Primary care $25 copay; Specialist $50 copay; Preventive $0; Emergency room $350 copay then 20%; **Advanced imaging 20% coinsurance after deductible, PA required**; Physical therapy $40 copay, 20 visits per year; Inpatient 20% after deductible.

**Member cost calculator (right rail):** inputs Service category, Allowed amount, "Deductible met so far", and "Network status"; shows the member's responsibility, the plan payment, and which rule applied. Seed example: Advanced imaging, allowed $412.00, deductible met $1,000.00 → Member pays $82.40 (20% coinsurance), plan pays $329.60.

**Publishing:** **Publish new version** opens a `Modal` (`md`): effective date* (not earlier than the next month start unless super admin), change summary*, a `DiffView` of everything changed, and an `InlineAlert` "This version applies to claims with a date of service on or after Jan 1, 2027. Existing authorizations are unaffected." Toast "Horizon PPO Gold 1000 v4 scheduled for Jan 1, 2027". Draft plans show an additional checklist (Benefits complete, Networks assigned, Rules reviewed) that must be complete before the first publish.

**States:** read-only (no edit controls, `Lock` tooltip) for users without `payer:plans:write`; archived plans open read-only with an "Archived" banner.

---

### 3.6 Eligibility Verification — `/app/payer/eligibility`

**Purpose:** confirm active coverage and benefit details for a member, a provider, and a date of service (Source feature: Eligibility Verification), exactly as a provider system would via X12 270/271.

**Layout:**

```
PageHeader: Eligibility Verification                                  [Export history]
┌ Inquiry form (left 380px) ────────────┬ Result (right) ─────────────────────────────────────────────┐
│ Member*   [ Laura Nguyen · M123      ]│ Laura Nguyen · M123      [ACTIVE ✓]  Horizon PPO Gold 1000   │
│ Provider* [ Dr. Lisa Chen · NPI …    ]│ Coverage Jan 1, 2026 – Open · Date of service Dec 4, 2026    │
│ Date of service* [Dec 4, 2026]        │ Provider network: In network (Tier 1)                        │
│ Service type* [Advanced imaging ▾]    │ ┌ Benefits for Advanced imaging ──────────────────────────┐ │
│ CPT (optional) [72148]                │ │ Coinsurance 20% · Deductible applies · Auth REQUIRED     │ │
│            [Check eligibility ▸primary]│ └──────────────────────────────────────────────────────────┘ │
│ Recent checks (list, 5)               │ Deductible $1,000.00 met · OOP $1,846.00 of $5,000.00        │
│                                       │ [View 271 response ▾]  [Start prior auth] [Open member]       │
└───────────────────────────────────────┴──────────────────────────────────────────────────────────────┘
History DataTable (below)
```

**Form fields:**

| Field | Details |
|-------|---------|
| Member* | `Combobox` by name, member ID, DOB, or subscriber ID; "Search by ID card number" alternative toggle |
| Provider* | `Combobox` by name or NPI (rendering or billing); shows network participation after selection |
| Date of service* | `DatePicker`, defaults to today; dates more than 12 months in the past warn "Historical check" |
| Service type* | `Select` of 270 service type codes mapped to benefit categories (Health benefit plan coverage, Professional visit, Specialist visit, Advanced imaging, Emergency, Inpatient, Pharmacy, and so on) |
| CPT (optional) | `Combobox`; narrows the benefit to the procedure and tells if prior auth is required |

**Mock responder behavior:** the service applies the member's coverage periods to the date of service. Responses: **Active** with benefits; **Inactive** ("Coverage terminated Sep 30, 2026", red critical `InlineAlert`, AAA reject 72 equivalent); **Not found** (member ID not on file, with "Search by name and DOB" suggestion); **Future effective** (warning); **Provider out of network** (benefits shown at out-of-network levels). A 400–900ms latency applies.

**Result card:** status badge, plan, coverage dates, subscriber and relationship, PCP, **benefit details** for the service type (copay, coinsurance, deductible applicability, visit limits, auth requirement), **accumulators** (deductible and OOP, individual and family), COB indicator, and a `CodeBlock` collapsible "271 response" with the formatted X12 snippet and a copy button. Buttons: **Start prior auth** (opens the provider-side New prior authorization modal prefilled; shown when auth is required), Open member, Print result (`DocumentPreview`).

**History table columns:** Inquiry ID (`ELG-NNNNNN`), time, source (Payer user, RCM Insurance Verification, Practice front desk, HMS registration, Portal), member, provider, date of service, result, response time. Inquiries made from other modules appear here and in the Integration Message Log (X12 `270`/`271`). Filters: result, source, date range.

**States:** the inquiry form shows field errors on submit; a simulated timeout (error injection) shows an `ErrorState` "Eligibility service did not respond" with Retry.

---

### 3.7 Claims Processing Queue — `/app/payer/claims`

**Purpose:** receive, route, and track every claim the plan receives (Source feature: Claims Processing). A claim submitted from RCM Claim Submission appears here with status `Submitted`.

**Layout:** PageHeader ("Claims Processing", primary **Adjudicate next**), KPI strip (Received today 412, Clean 78%, Pended 63, Denied today 27, Paid today $1.24M), `Tabs`: **Queue** · **Remittances**. A toolbar `Toggle` **Auto-adjudicate clean claims** (default Off in the demo so reviewers can adjudicate by hand; when On, the simulator pays clean claims about 10s after receipt).

**Saved views (Queue):** All open · Submitted (not yet adjudicated) · Pended · Needs examiner (assigned to me) · Denied · High dollar (> $10,000) · Paid today · Missing auth.

**Columns:** Claim ID (`CLM-26005120`), Received, Member ("Nguyen, Laura · M123"), Billing provider (NPI), Rendering / ordering provider, DOS, Claim type (Professional 837P / Institutional 837I), Billed, Allowed, Plan paid, Status (`Submitted` / `In Progress` / `Pended` / `Paid` / `Denied`), Flags (`Tag`s: No auth, Duplicate suspect, Edit count, COB), Age (days), Examiner, Actions (`ActionMenu`: Open, Run adjudication, Assign, Pend, Download 837).

**Filters:** Status, Claim type, Provider, Plan, DOS range, Received range, Examiner, Billed amount range, Flag.

**Row click:** drawer (560px) with claim summary and "Open full page" → Claim Adjudication.

**Bulk actions:** Assign examiner, Run adjudication (batch; shows a progress toast "Adjudicated 14 of 14: 11 paid, 2 pended, 1 denied"), Export.

**Remittances tab:** `DataTable` of remittance batches (`ERA-091210`): payment date, EFT trace, payee (billing provider), claims count, total paid, status (`Sent` Info, `Delivered` Success, `Failed` Critical with Retry), channel (835 over simulated clearinghouse). Row click → drawer with the 835-style claim list and a `CodeBlock` of the 835 snippet. **Create remittance batch** (secondary) gathers all adjudicated, unpaid claims for a payee and generates one ERA. Delivered batches show "Posted to RCM Payment Posting".

**Empty state:** "No claims in this view" with a link to Submitted.

---

### 3.8 Claim Adjudication — `/app/payer/claims/:claimId`

**Purpose:** adjudicate a claim line by line against plan rules, contracted rates, edits, and the authorization on file; then pay, deny, or pend with reason codes and generate the remittance.

**Entry points:** Claims queue row, Member Detail Claims tab, dashboard funnel, Remittance drawer.

**Layout:**

```
Back to Claims   Claim CLM-26005120 · Professional (837P) · Received Dec 7, 2026         [Submitted]
Header: Laura Nguyen · M123 · Horizon PPO Gold 1000 · Billing: City General Hospital (NPI 1558291034) · In network
Actions: [Run adjudication ▸primary]  [Pend ▾]  [Deny…(danger)]  ⋯
┌ Adjudication checks (left 300px) ───┬ Claim lines (center) ─────────────────────────────────────┬ Accumulators (right 280px) ┐
│ ✓ Eligibility    Active on Dec 4    │ # DOS      CPT/Mod  Dx      Units Billed    Contract Allowed │ Deductible 1,000/1,000 met  │
│ ✓ Provider       In network T1      │ 1 Dec 4    72148    M54.16  1     $1,850.00 $412.00  $412.00 │ OOP 1,846.00 → 1,928.40     │
│ ✓ Authorization  PA-10422 matched   │   Edits: none · Auth: PA-10422 ✓ (Dec 1–Dec 30, 1/1 unit)    │ Impact of this claim:       │
│ ✓ Duplicate      None found         │   Decision: Pay · Plan paid $329.60 · Member $82.40          │ Coinsurance +$82.40         │
│ ✓ Timely filing  Day 3 of 90        │   Adjustments: CO-45 $1,438.00 · PR-2 $82.40                 │ Plan pays $329.60           │
│ ✓ Edits (NCCI)   0 triggered        │                                                             │                             │
│ ✓ Pricing        Contract CTR-HHP-0412                                                              │                             │
│ ✓ COB            No other coverage  │ Totals: Billed $1,850.00 · Allowed $412.00 · Paid $329.60    │                             │
└─────────────────────────────────────┴─────────────────────────────────────────────────────────────┴─────────────────────────────┘
Remittance preview / Timeline (tabs below)
```

**Components and behavior:**

- **Header**: claim ID, type, status badge, member link (→ Member Detail), plan, billing and rendering providers with network tier, and an `InlineAlert` summary of the engine result.
- **Adjudication checks** (left, `Accordion` of eight steps run in order): Eligibility (coverage on the DOS), Provider and network, Authorization (match by member, CPT, provider, dates, and remaining units), Duplicate claim, Timely filing, Clinical edits (NCCI bundling, unit and age/gender limits), Pricing (contract fee schedule lookup), Coordination of benefits. Each shows ✓ / ◐ / ✗ with the evidence text (for example "Auth PA-10422 · Approved · Dec 1–Dec 30, 2026 · 1 of 1 unit remaining"). A failed step shows the reason code the engine proposes.
- **Run adjudication** (primary while the status is Submitted): the mock engine runs the steps with a progress animation (about 2s), fills each line's proposed decision, and moves the status to `In Progress`. After running, the header primary becomes **Pay and generate remittance** when every line is Pay, otherwise **Finalize decision**.
- **Claim lines table (`DataTable`, per-line, expandable):**

| Column | Content |
|--------|---------|
| Line | Number |
| DOS / CPT / Modifiers | `72148` with modifier chips; description "MRI lumbar spine without contrast" |
| Dx pointer | `M54.16` with ICD-10 description tooltip |
| Units | 1 |
| Billed | $1,850.00 |
| Contracted rate | $412.00 (fee schedule `CTR-HHP-0412`) with a "Rate source" popover (contract, effective dates) |
| Allowed | $412.00 (editable only with an override reason) |
| Edits | `Tag`s per triggered edit; none here |
| Auth match | `StatusBadge` Matched / No auth / Expired auth / Units exhausted; click opens the auth in the review page |
| Decision | `Select`: Pay / Deny / Pend (per line) |
| Reason codes | CARC/RARC chips, `Combobox` search (for example CO-45, PR-1, PR-2, CO-197, CO-18, CO-16, CO-50, CO-29, CO-242, M62) |
| Member responsibility | Deductible, copay, coinsurance split (here Coinsurance $82.40) |
| Plan paid | $329.60 |

- **Accumulators panel**: before and after values for deductible and OOP so the examiner sees the effect. Paying posts the change to Member Detail (Accumulators and Claims tabs).
- **Decision actions:**
  - **Pay and generate remittance** (primary): a confirmation `Modal` (`md`) shows paid total, member responsibility, payee, payment method (EFT), and the contract used; confirms with "Pay $329.60". Result: status `Paid`, an ERA (`ERA-091210`) with an 835-style `CodeBlock` is generated, the claim timeline records "Paid by Linda Brooks, RN", and a toast "Claim CLM-26005120 paid $329.60 · Remittance ERA-091210 · View". The simulator delivers the 835 to RCM about 60s later ("Posted to RCM Payment Posting").
  - **Deny** (`danger`): `ConfirmDialog` with required reason code* (CARC with RARC), denial explanation (template editable), appeal rights text, and "Notify provider". The claim becomes `Denied` (critical badge); an 835 with the denial is generated and appears in RCM Denial Management.
  - **Pend** (`SplitButton`: Pend for info, Pend for medical review, Pend for COB): required reason*, request text sent to the provider, due date (default 30 days), assigned examiner. Status `Pended`; the claim leaves the auto queue and appears under "Needs examiner".
- **Manual override of a line**: changing the Decision or Allowed amount requires a reason (modal) and is logged on the timeline.
- **Tabs below:** **Remittance preview** (`DocumentPreview` of the payment advice with the line adjustments, available once adjudicated), **Documents** (837 data in readable form, attachments), **Timeline** (every engine step and manual action), **Related** (authorization, other claims for the member in the last 30 days).

**Seed variants for demo:** `CLM-26005121` (duplicate suspect, pends under CO-18), `CLM-26005133` (Laura Nguyen, thoracic spine MRI 72146, no auth on file, engine proposes Deny CO-197 / M62), `CLM-26005140` (out-of-network provider, pays at 60%).

**States:** a Paid or Denied claim is read-only with a banner and a "Reopen for reprocessing" action (reason required, creates a reprocess entry). Claims with a missing provider NPI show a critical `InlineAlert` and cannot be paid until corrected.

---

### 3.9 Prior Authorization Queue — `/app/payer/prior-auth`

**Purpose:** receive and track authorization requests from providers, with SLA timers (Source feature: Prior Authorization — receive, review, approve/deny, and track).

**Entry points:** sidebar (badge), dashboard SLA board, Member Detail Authorizations tab, notification "New prior authorization PA-10422".

**Layout:** PageHeader ("Prior Authorization", primary **Review next**), `SegmentedControl` **Board / List**, KPI strip (Open 24, At risk 5, Overdue 0, Approved this week 61, Avg turnaround 1.6 days).

**Saved views:** My queue · All open · Needs info · Urgent (expedited) · SLA at risk · Approved (last 30 days) · Denied · Expiring auths (within 7 days).

**Board (`KanbanBoard`) columns:** `Submitted` → `In clinical review` → `Needs info` → `Decided (today)`. Cards show auth ID, member, service (CPT and short name), urgency tag, requesting provider, and an SLA countdown chip (warning under 24h, critical badge "OVERDUE" past due). Dragging to Decided is blocked with a tooltip ("Open the request to record a decision"); dragging to Needs info opens the pend modal.

**List columns:** Auth ID (`PA-10422`), Received, Member, Service (CPT, description, units), Diagnosis, Requesting / rendering provider, Setting (Outpatient, Inpatient, Home), Urgency (Standard / Urgent), SLA due (date and countdown), Status (`Submitted`, `In Progress`, `Needs Info`, `Approved`, `Denied`, `Expired`), Reviewer, Actions (`ActionMenu`: Open, Assign, Request info, Print letter).

**Filters:** Status, Urgency, Service category, Provider, Reviewer, Plan, SLA state, Received range.

**SLA rules (drawer from the "SLA settings" toolbar button, super admin edits):** Standard decision due 7 calendar days from receipt; Urgent (expedited) 72 hours; time spent in "Needs info" pauses the clock; a request becomes "At risk" when under 25% of the window remains. Seed `PA-10422`: received Nov 30, 2026 · 9:12 AM, Standard, decided Dec 1 · 2:40 PM (1 day 5 hours, within SLA).

**Provider-side "New prior authorization" modal (`lg`, opened from + New, the RCM claim editor, or Eligibility "Start prior auth"; roles physician, biller, front desk):** Member* (`Combobox`; shows eligibility mini-result), Requesting provider* (`ProviderPicker`), Servicing provider or facility*, Service* (CPT `Combobox`; shows "Prior auth required: Yes" from the plan list), Diagnosis* (ICD-10 `Combobox`), Units*, Requested date range*, Setting*, Urgency* (Standard / Urgent with attestation text for Urgent), Clinical summary* (`Textarea`), Attachments (`FileDropzone`: clinic note, therapy summary, imaging reports). Primary: **Submit request**. Result: toast "Prior authorization PA-10422 submitted · Track status"; the request lands in this queue as `Submitted`; an X12 `278` request is written to the Integration Message Log. The provider sees status changes on the order or referral and in the RCM claim editor's Authorization field.

**Empty state:** "No requests in your queue" with "View all open".

---

### 3.10 Prior Authorization Review — `/app/payer/prior-auth/:authId`

**Purpose:** a nurse reviewer assesses the request against clinical criteria, then approves with validity dates, denies with a reason, or pends for more information; the page issues the auth letter (Source feature: Prior Authorization).

**Layout:**

```
Back to Prior Authorization   PA-10422 · MRI lumbar spine without contrast (72148)        [In Progress]
Header: Laura Nguyen · M123 · 46 y · F · Horizon PPO Gold 1000 (Active)      SLA: Standard · due Dec 7, 9:12 AM · ▓▓▓░░ 1d 5h used
StatusPipeline: Received → Intake complete → Clinical review → Decision → Letter sent
Actions: [Approve ▸primary]  [Pend for info]  [Refer for denial…]  ⋯
┌ Request (left 340px) ──────────┬ Clinical review (center) ───────────────────────────────┬ Documents (right 320px) ──┐
│ Service 72148 · 1 unit         │ Criteria set: Advanced imaging – low back pain           │ ▣ Clinic note Nov 24.pdf  │
│ Dx M54.16 Lumbar radiculopathy │ ☑ Pain >= 6 weeks with conservative therapy documented   │ ▣ PT summary (8 visits)   │
│ Requested Dec 1 – Dec 30       │ ☑ Radicular symptoms or neurologic deficit documented    │ ▣ X-ray lumbar spine.pdf  │
│ Requesting Dr. Lisa Chen       │ ☑ No lumbar MRI in the past 12 months                    │ (DocumentPreview on click)│
│ Facility City General Radiology│ ☑ Servicing facility in network                          │                           │
│ Setting Outpatient · Std       │ ☐ Red-flag symptoms (fever, cancer history, cauda equina)│ Nurse notes (Textarea)    │
│ Clinical summary (text)        │ Criteria result: MET (4 of 4 required)                   │ Template: "Criteria met…" │
└────────────────────────────────┴──────────────────────────────────────────────────────────┴───────────────────────────┘
Tabs: Decision · History · Related claims
```

**Components and behavior:**

- **Request panel**: `DescriptionList` of the submitted data, member eligibility mini-card (live check result as of the requested dates, with a warning if coverage ends inside the window), prior requests for the same service ("No MRI lumbar spine in the past 12 months").
- **Clinical criteria checklist** (center): a plan-specific criteria set chosen by CPT (here "Advanced imaging: low back pain", adapted from public appropriateness criteria and presented as the plan's own policy `MP-RAD-014`). Required items show a `Checkbox` plus an evidence `Select` ("Clinic note Nov 24, p.2") and an `Info` tooltip with the policy text. Optional red-flag items live in a separate group. The result chip updates live: **Criteria MET**, **Criteria NOT MET** (critical badge), or **Incomplete**. Checking an item can highlight the matching passage in the `DocumentPreview`.
- **Attached documents** (right): file list; clicking opens `DocumentPreview` in a drawer (zoom, page navigation). The reviewer can mark a document "Reviewed" and add a request for missing documents.
- **Nurse review notes**: `Textarea` with templates (Criteria met, Criteria not met, Peer review needed); notes are saved to the request history and shown on the Timeline.
- **SLA timer**: header progress with elapsed vs allowed; changes tone near the limit; paused (info chip "Clock paused: awaiting information") while in Needs info.
- **Decision tab:**
  - **Approve** (primary): `Modal` (`md`) with Approved CPT/units* (prefilled 72148, 1), Validity start* (default requested start, Dec 1, 2026), Validity end* (default start + 30 days, Dec 30, 2026), Authorized facility or provider (any in-network, or specific), Place of service, Conditions (textarea; for example "Contrast not authorized"), Letter delivery (Provider portal / Fax / Member mail checkboxes). Confirm: "Approve PA-10422". Result: status `Approved` (success), auth number `PA-10422` becomes active and is written to the provider's order, referral, and RCM claim editor; `StatusPipeline` advances; toast "PA-10422 approved Dec 1 – Dec 30, 2026 · View letter"; X12 `278` response logged; Integration log entry; the requesting provider receives a notification.
  - **Pend for info**: modal with checklist of requested items (Additional clinic notes, Imaging results, Therapy records, Peer-to-peer, Other), message to the provider*, due date* (default 14 days). Status `Needs Info` (warning); SLA clock pauses; if the due date passes without a response the request is flagged "Auto-deny pending" with a one-click action.
  - **Refer for denial**: nurses cannot deny alone. The modal requires **Denial reason*** (`Select`: Clinical criteria not met, Not medically necessary, Out of network, Benefit exclusion, Duplicate request), the specific criterion cited*, alternatives suggested (for example "Trial of physical therapy"), peer-to-peer offer (toggle), and **Medical director co-signature** (simulated: select "Dr. Helen Park, MD" and enter a note). Confirm uses the `danger` variant "Deny PA-…". Result: status `Denied` (critical badge), denial letter with appeal rights is generated, and the provider sees the reason and a "File appeal" shortcut.
- **Auth letter**: after any decision, **View letter** opens `DocumentPreview` with Horizon letterhead, member, provider, authorization number, approved service, validity dates, limitations, reference "This authorization is not a guarantee of payment; payment depends on eligibility and plan terms on the date of service", and appeal rights for denials. Actions: Print, Download PDF, Resend to provider portal.
- **History tab**: `Timeline` (received, intake, assigned, reviewed, decisions, letters, views). **Related claims**: claims that used this auth, with units consumed (`CLM-26005120` consumes 1 of 1).

**Rules:** expired validity changes the status to `Expired` (critical badge) automatically; extending an approved auth is done from the page's `ActionMenu` ("Extend validity", reason required) and generates an amended letter.

---

### 3.11 Appeals and Grievances — `/app/payer/appeals`

**Purpose:** log and track member and provider appeals and grievances to resolution within regulatory due dates (Source feature: Appeals and Grievance Management).

**Layout:** PageHeader ("Appeals and Grievances", primary **New case**), KPI strip (Open 17, Due within 7 days 4, Overdue 0, Overturn rate 38%, Avg days to resolve 21), `SegmentedControl` Table / Board.

**Saved views:** My cases · All open · Due within 7 days · Overdue · Expedited · Provider appeals · Member appeals · Grievances · Closed (last 90 days).

**Columns:** Case ID (`APL-30117`, `GRV-20441`), Type (Member appeal, Provider appeal, Grievance), Level (Level 1, Level 2, External review), Filed by, Member, Related item (claim or auth link), Reason, Received, **Acknowledgement due**, **Resolution due** (date plus days-left chip, critical badge "OVERDUE" when past), Urgency (Standard / Expedited), Reviewer, Status (`Open`, `In Progress`, `Needs Info`, `Closed`, `Overdue`), Outcome (`Tag` Upheld / Overturned / Partially overturned once closed), Actions.

**Board columns:** Received → Acknowledged → In review → Determination → Letter sent → Closed.

**New case modal (`lg`, intake; also opened from Member Detail and from RCM Denial Workspace "Submit appeal"):**

| Field | Details |
|-------|---------|
| Case type* | `RadioCards`: Member appeal / Provider appeal / Grievance |
| Filed by* | Member, Authorized representative, Provider (selecting Provider requires the provider NPI and a signed waiver of liability upload for non-contracted providers) |
| Member* | `Combobox` (prefilled from context) |
| Related item* (appeals) | `Combobox` of the member's denied claims and auths (for example "CLM-26005133 · Denied CO-197 · Dec 7, 2026"); the original decision summary appears on the right |
| Date of original decision* | `DatePicker` (prefilled); the **filing window** card shows "Filed within 180 days of the notice ✓" or a critical banner "Past the filing limit, good-cause exception required" |
| Urgency* | Standard / Expedited (expedited requires a clinician statement upload) |
| Grievance category (grievances) | Quality of care, Access, Service, Billing, Benefit interpretation, Other |
| Description* | `Textarea`, 1,000 characters |
| Received via* | Phone, Portal, Mail, Fax, Provider system (RCM) |
| Attachments | `FileDropzone` |
| Request for specific remedy | `Textarea` |

**Due-date engine (shown in a read-only card under the form):** acknowledgement due 5 calendar days from receipt; pre-service appeal resolution 30 days; post-service (payment) appeal 60 days; expedited 72 hours; grievances resolved in 30 days (extendable once by 14 days with a notice). The card lists the computed dates and the regulation label ("Medicare Advantage Part C reconsideration" or "State commercial appeal rules"), all configurable in a rules `Drawer` (super admin).

On **Create case**: ID assigned (`APL-30118`), acknowledgement letter task created, toast "Appeal APL-30118 created · Acknowledge by Dec 12", and the case appears in the queue. Provider-filed appeals from RCM carry the provider's denial reference back to RCM Denial Workspace.

**Empty state:** "No open cases" with "New case".

---

### 3.12 Appeal / Grievance Case — `/app/payer/appeals/:caseId`

**Purpose:** review the case, record the determination, and issue the final determination letter.

**Layout:** header with case ID, type, urgency tag, status badge, member, level, and a **Timers card** (Acknowledgement due, Resolution due with a `ProgressBar`, regulatory label, days left; extension control for grievances). `StatusPipeline`: Received → Acknowledged → In review → Determination → Letter sent → Closed. Actions: **Record determination** (primary, enabled once review checklist is complete), `ActionMenu` (Assign reviewer, Escalate to Level 2, Request external review (IRO), Extend due date, Withdraw case).

**Tabs:**

| Tab | Content |
|-----|---------|
| Summary | Case intake data, original decision card (claim or auth details with denial reason code, for example "CO-197 Precertification/authorization absent"), filing window result, requested remedy |
| Review | **Side-by-side `DiffView`**: "Original decision" vs "Reviewer's finding" per line; review checklist (Original decision followed policy, Medical necessity reviewed, Clinical documents received, Regulatory timeline met, Conflict-of-interest check: reviewer differs from the original decision maker); reviewer notes `Textarea`; specialty reviewer assignment (`ProviderPicker`, for Level 2 and clinical appeals); attached documents with `DocumentPreview` |
| Communications | Acknowledgement letter (generated at intake), requests for information, correspondence log |
| Determination | Final determination form: **Outcome*** (Upheld / Overturned / Partially overturned), Rationale*, Policy or criteria cited*, Corrective action (for example "Reprocess claim CLM-26005133 with retro-authorization"), Next-level rights text (auto-included; external review rights) |
| Timeline | `Timeline` of every action with timestamps and actors |

**Record determination:** `Modal` (`md`) confirming the outcome and corrective action; result: status moves to `Determination`, a **final determination letter** is generated (`DocumentPreview`: letterhead, case and member details, decision and rationale, appeal rights and external review instructions, signature block). **Send letter** (primary in the letter step) marks `Letter sent`, then **Close case** sets `Closed` with an `Overturned` or `Upheld` `Tag`.

**Cross-module effects:** an Overturned claim appeal creates a reprocess entry on the claim in 3.8 (the engine re-runs with a retro-authorization override, the claim pays, and a new ERA reaches RCM Payment Posting); the RCM Denial Workspace shows the case status and the final determination. An overturned auth appeal reissues the authorization (new validity dates). Closing writes `Closed` to the Integration log when the appeal came through the provider system.

**States:** overdue cases show a critical banner "Resolution is past the regulatory due date. Document the delay reason" and require a reason on closure; read-only after Closed with a "Reopen (compliance)" action for super admin.

---

## 4. End-to-end workflow in the UI — "Prior Auth to Claim Payment"

The Scenario Launcher seeds Laura Nguyen (`M123`) with an active Horizon PPO Gold 1000 coverage, accumulators as in 3.3, and no auth. Persona switches are noted per step.

| Source step | Screen and exact interaction | Visible result |
|-------------|------------------------------|----------------|
| 1. Provider submits prior authorization for MRI lumbar spine | As **Front desk (Maria Lopez)** or **Physician (Dr. Lisa Chen)**: **+ New → New prior authorization** → select member M123, service CPT 72148, Dx M54.16, units 1, Standard, summary text, attach three documents → **Submit request** | Toast "Prior authorization PA-10422 submitted"; request appears in the payer queue as `Submitted`; X12 278 logged; Payer dashboard "Auth pending" increases by 1 |
| 2. Payer nurse reviews clinical criteria and approves auth for 30 days | Switch to **Payer reviewer (Linda Brooks, RN)**: Prior Authorization → PA-10422 → Clinical criteria checklist (4 of 4 required met) → **Approve** → validity Dec 1 – Dec 30, 2026 → confirm | Status `Approved`; auth letter generated; the provider-side order shows "Authorized · PA-10422"; badge on the sidebar decrements |
| 3. Service is rendered; claim is submitted with authorization number | Switch to **Biller (Jordan Blake)**: RCM Claim Editor for Laura Nguyen's MRI → Authorization field shows **PA-10422** (prefilled) → scrubber passes → **Submit claim** (module 06) | Claim `CLM-26005120` appears in the payer's Claims queue as `Submitted` ("Received Dec 7"); X12 837 and 277CA acknowledgement logged |
| 4. Claims processing validates eligibility, auth, and contracted rates | As **Payer reviewer**: Claims → open `CLM-26005120` → **Run adjudication** | Eight checks show ✓: eligibility, in-network, auth PA-10422 matched, no duplicate, timely filing, edits, pricing (contract rate $412.00), COB; line shows Allowed $412.00, Plan paid $329.60, Member $82.40 |
| 5. Claim is paid; remittance is generated to the provider | **Pay and generate remittance** → confirm "Pay $329.60" | Status `Paid`; remittance `ERA-091210` created; about 60s later an ERA arrives in RCM → Payment Posting (module 06), and Member Detail accumulators update (OOP $1,928.40) |
| 6. If denied, provider files an appeal; case is tracked to final determination | Denied branch (seed `CLM-26005133`, thoracic spine MRI 72146 without auth, denied CO-197): as **Biller**, RCM Denial Workspace → **Submit appeal** (or Payer → Appeals → **New case**, type Provider appeal) → as **Payer reviewer** open case `APL-30117`, review documents, **Record determination** Overturned (retro-authorization for urgent clinical need), **Send letter**, **Close case** | Case moves through Received → Acknowledged → In review → Determination → Letter sent → Closed; claim CLM-26005133 reprocesses and pays; a new ERA appears in RCM; the case page shows the final determination letter |

---

## 5. Practical example demo script — Member M123, spinal MRI (Horizon Health Plan)

1. Switch facility to Horizon Health Plan and role to **Payer reviewer** (Linda Brooks). The Payer Operations Dashboard shows 5 requests at risk and 412 claims received today.
2. Open **Members** → search `M123` → Laura Nguyen. Overview shows Horizon PPO Gold 1000; the Accumulators tab shows Deductible $1,000.00 of $1,000.00 met and OOP $1,846.00 of $5,000.00.
3. Open **Eligibility Verification** → Member M123, Provider Dr. Lisa Chen, DOS Dec 4, 2026, Service type Advanced imaging → **Check eligibility**. Result: Active, in network, 20% coinsurance, **auth required**; open the 271 `CodeBlock`.
4. Click **Start prior auth** (or open **Prior Authorization** → `PA-10422`). The request shows the criteria checklist 4 of 4 met, the three attached documents, and the status Approved from Dec 1 to Dec 30, 2026. Open **View letter**.
5. Open **Claims** → `CLM-26005120` (Submitted, billed $1,850.00). Click **Run adjudication**: eight ✓ checks, contract $412.00, member $82.40, plan $329.60.
6. Click **Pay and generate remittance** → confirm. Open the Remittances tab to see `ERA-091210`.
7. Wait about 60s (or use Demo: data controls → "Deliver pending ERAs"). Switch role to **Biller** and open RCM → Payment Posting: the ERA from Horizon Health Plan appears with $329.60 paid, CO-45 $1,438.00, PR-2 $82.40, and auto-posts to the claim.
8. Back in **Members** → M123 → Authorizations: `PA-10422` shows "Used on CLM-26005120"; Accumulators show OOP $1,928.40.
9. Optional denial branch: open `CLM-26005133` (denied CO-197) and walk through the appeal in 3.11–3.12.

---

## 6. Mock data

| Entity | Seed |
|--------|------|
| Payer | Horizon Health Plan (`PAY-HHP`), 48,200 active members across 5 plans (commercial and Medicare Advantage) |
| Plans | `PLN-PPO-G1000` (21,400), `PLN-PPO-S3000` (9,800), `PLN-HMO-S500` (8,200), `PLN-MA-CHOICE` (8,800), Draft "Horizon EPO Bronze 2027"; benefits per category for each; 3 networks; 40 PA-required services |
| Members | 2,400 detailed members (seed 2026) with coverage periods, dependents, accumulators; Laura Nguyen `M123` (46 F, Horizon PPO Gold 1000, effective Jan 1, 2026, deductible met, OOP $1,846.00); one terminated member with an Inactive eligibility response; one future-effective member |
| Claims | 3,200 claims across 90 days (mix of Paid 71%, Denied 8%, Pended 6%, in-process); `CLM-26005120` (Laura, MRI 72148, Submitted, billed $1,850.00, contract $412.00), `CLM-26005121` (duplicate suspect), `CLM-26005133` (Laura, 72146, no auth, Denied CO-197), `CLM-26005140` (out-of-network) |
| Contracts | `CTR-HHP-0412` with City General Hospital (fee schedule with 300 CPT rates; 72148 = $412.00); 2 other provider contracts |
| Remittances | `ERA-091210` generated on payment of `CLM-26005120` ($329.60, EFT trace `20261207-HHP-0418`); 40 historical batches |
| Prior auths | 140 requests in 90 days; `PA-10422` (Laura, MRI 72148, received Nov 30 · 9:12 AM, Approved Dec 1 · 2:40 PM by Linda Brooks, valid Dec 1 – Dec 30, 2026, 1 of 1 unit); 24 open, 5 at risk; a denied example; an expiring-soon example |
| Appeals and grievances | 60 cases in 12 months; `APL-30117` (provider appeal on `CLM-26005133`, filed Dec 7, ack due Dec 12, resolution due Jan 6, 2027); `GRV-20441` (grievance, access); 17 open, 4 due within 7 days |
| Eligibility inquiries | 1,284 today; history of 2,000 with sources RCM, Practice, HMS, Portal, Payer |
| Rule and code sets | CARC/RARC subset (45, 1, 2, 3, 16, 18, 27, 29, 50, 96, 109, 197, 242; M62, N130), NCCI edit pairs (≈100), 20 criteria sets |
| Reviewers | Linda Brooks, RN (payer UM nurse); simulated medical director "Dr. Helen Park, MD" |

---

## 7. Feature coverage checklist

| Source feature | Where it lives in the UI |
|----------------|--------------------------|
| Member Management — Maintain member demographics, enrollment, and coverage periods | 3.2 Members list, saved views, enrollment wizard (subscriber, plan and coverage, dependents, documents, review); 3.3 Member Detail (Overview demographics, Enrollment and coverage periods, change coverage, terminate and reinstate, Accumulators for deductible and OOP, Claims, Authorizations, Appeals tabs) |
| Insurance Plan Management — Configure benefits, networks, copays, and plan rules | 3.4 Plans list and new plan; 3.5 Plan Builder (Benefits by service category, Cost sharing with copays, coinsurance, deductibles, Networks, Plan rules, Prior auth required list, Versions with `DiffView`, cost calculator) |
| Eligibility Verification — Confirm active coverage and benefit details for a date of service | 3.6 Eligibility Verification (by member, provider, and date of service; benefit-detail result; 271 `CodeBlock`; history from RCM, Practice, HMS, Portal), embedded eligibility card in RCM and Practice |
| Claims Processing — Adjudicate claims against plan rules, contracts, and edits | 3.7 Claims Processing Queue (queue, auto-adjudicate toggle, bulk run, Remittances tab); 3.8 Claim Adjudication (eight engine checks, line-level contract rate, edits, auth match, pay/deny/pend with reason codes, remittance generation) |
| Prior Authorization — Receive, review, approve/deny, and track authorization requests | 3.9 Prior Authorization Queue (board and list, SLA timers, provider-side submission modal); 3.10 Prior Authorization Review (clinical criteria checklist, attached documents, nurse review, approve with validity dates, deny with reason and co-signature, pend for info, SLA timer, auth letter) |
| Appeals and Grievance Management — Manage member/provider appeals and grievance cases to resolution | 3.11 Appeals and Grievances (intake, queue, regulatory due-date engine); 3.12 Appeal / Grievance Case (review, `DiffView` of original decision, determination, final determination letter, timeline, cross-module reprocess) |
| E2E: Prior Auth to Claim Payment (Steps 1–6) | Section 4 table; cross-module links to RCM Claim Editor, Payment Posting, and Denial Workspace |
| Practical example: M123 spinal MRI | Section 5 demo script and section 6 seed |

---

## 8. Acceptance criteria

- [ ] The dashboard KPIs and queues link to the correct filtered lists, and counts update as the user acts (approving an auth decrements the sidebar badge).
- [ ] A member can be enrolled through the wizard with duplicate detection, and a future-dated enrollment shows `Pending` until its effective date.
- [ ] Coverage can be changed (including a retroactive change warning) and terminated with a typed confirmation; eligibility checks reflect the new state immediately.
- [ ] Member Detail shows deductible and out-of-pocket accumulators that change after a claim is paid (M123 OOP moves from $1,846.00 to $1,928.40).
- [ ] A plan can be built with benefits by service category, cost sharing, networks, rules, and a prior-auth-required list; the cost calculator returns $82.40 member and $329.60 plan for the MRI example; publishing shows a `DiffView` and an effective date.
- [ ] Eligibility Verification returns Active, Inactive, Not found, Future effective, and out-of-network results with benefit details for the chosen date of service, and logs X12 270/271 entries.
- [ ] A claim submitted in RCM appears in the Claims queue as `Submitted`; adjudication evaluates eight checks per claim and prices each line at the contracted rate.
- [ ] A line can be paid, denied, or pended only with reason codes; denials and pends require a reason; overrides are logged on the timeline.
- [ ] Paying a claim generates a remittance (`ERA-091210`) that arrives in RCM Payment Posting about 60 seconds later and updates the member's accumulators.
- [ ] A prior authorization submitted from the provider side appears in the queue with a running SLA timer that pauses in Needs Info and shows an overdue critical badge when late.
- [ ] Approval records validity dates (default 30 days), produces an auth letter, and the auth number prefills the RCM claim; denial requires a reason and co-signature; pend requests specific information.
- [ ] Appeals and grievances compute acknowledgement and resolution due dates, enforce the filing window, and cannot close without a determination and letter; an overturned claim appeal reprocesses the claim and sends a new ERA.
- [ ] Every PHI view and change in this module writes an audit event; users without PHI permission see masked identifiers.
- [ ] The Scenario Launcher runs "Prior Auth to Claim Payment" end to end (including the denial and appeal branch) without dead ends.

## 9. Advanced capabilities

Every page in this module meets the [Advanced Experience Standard](../foundation/09-advanced-experience-standard.md): universal capabilities U1–U15 and the requirements of its archetype. The table adds the module-specific advanced features on top of section 3.

**Module-wide:** regulatory SLA clocks (urgent and standard prior auth, appeals, grievances) on every case; auto-adjudication rules with explanations; fraud, waste, and abuse flags (labeled "Predicted"); member accumulators (deductible, OOP) update on every adjudicated claim.

| Page | Advanced functionality | Advanced UI |
|------|------------------------|-------------|
| 3.1 Payer Operations Dashboard | Auto-adjudication rate, PA turnaround, and SLA compliance with targets; medical loss ratio trend; pending inventory aging | KPI targets; aging chart with drill; insight strip |
| 3.2 Members | Eligibility history; accumulators; care management flags; bulk ID card reissue | Saved views; row expansion with coverage; accumulator rings |
| 3.3 Member Detail | Claims, authorizations, appeals, and accumulators in one view; communication history | Tabs with counts; accumulator rings; related-records rail |
| 3.4 Insurance Plans | Plan comparison (benefits side by side); enrollment counts | Comparison table; card / table toggle |
| 3.5 Plan Builder / Detail | Benefit configuration with cost-share tiers; effective dating and versioning; validation of conflicting rules | Diff before publish; impact summary; live member cost preview |
| 3.6 Eligibility Verification | Real-time 270/271 simulation; batch verification; coverage discrepancies | Result chips; bulk progress |
| 3.7 Claims Processing Queue | Pend reasons with routing; auto-adjudication explanation; FWA flags; bulk actions by pend reason | Group by pend reason; SLA chips; totals footer |
| 3.8 Claim Adjudication | Line-by-line pricing with contract and benefit explanations; edits (NCCI, MUE); accumulator impact preview | Lines resolving in sequence; explanation disclosures; pre-finalize checklist |
| 3.9 Prior Authorization Queue | Urgent vs standard SLA; auto-approval for criteria-met requests (labeled rule); bulk assign to reviewers | SLA countdown rings; group by urgency |
| 3.10 Prior Authorization Review | Criteria checklist (medical necessity) with evidence links; peer-to-peer scheduling; decision letter generation | Three panes on desktop; evidence highlights; step-up MFA for denial |
| 3.11 Appeals and Grievances | Regulatory clocks; case routing; outcome analytics | Kanban with aging; critical style on breach |
| 3.12 Appeal / Grievance Case | Case timeline; independent reviewer assignment; decision letters; overturn tracking | Workspace with document preview; activity with diffs |

**Additional acceptance criteria**

- [ ] Every adjudicated claim line shows a plain-language explanation of its pricing and any edit that changed it.
- [ ] Every prior auth, appeal, and grievance shows its regulatory clock and escalates visibly before breach.
