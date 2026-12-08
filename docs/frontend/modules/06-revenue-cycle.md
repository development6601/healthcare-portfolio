# Module 06 — Revenue Cycle Management (RCM)

> Source: reference document section 6. RCM covers the financial lifecycle of care: insurance verification, charge capture, claims, payment posting, denial work, and revenue reporting.

Foundation documents apply to every page here: [design system](../foundation/02-design-system.md), [components](../foundation/03-component-library.md), [shell and routes](../foundation/04-app-shell-navigation-and-routing.md), [mock data](../foundation/05-mock-data-and-frontend-state.md), [motion](../foundation/07-motion-and-animation.md), [responsive](../foundation/08-responsive-design.md).

---

## 1. Module summary

| Item | Value |
|------|-------|
| Route base | `/app/rcm` |
| Sidebar group / icon | Revenue and Network / `Receipt` |
| Primary roles | Biller / Coder (all pages), Front desk (Insurance Verification, patient payments), Physician (answers coding queries from the Clinical Inbox), Hospital admin and Executive (dashboard and reports, read-only), Super admin |
| Default facility | Summit Orthopedics (`FAC-ORT`) for the scenario; the billing office also works Sunrise Family Clinic (`FAC-SFC`), City General Hospital (`FAC-CGH`), and Community Pharmacy (`FAC-PHR`). Every list has a "Billing entity" filter |
| Sidebar pages | Dashboard · Eligibility · Charge Capture · Claims · Submissions · Payments · Statements · Denials · Reports |
| Badges | Charge Capture (awaiting coding), Claims (scrubber errors), Submissions (rejections), Payments (ERAs to post), Denials (open, for example "Denials 12") |

---

## 2. Page map

| # | Page | Route | Features covered | Roles |
|---|------|-------|------------------|-------|
| 3.1 | RCM Dashboard | `/app/rcm` | All (overview), Revenue and Financial Reports | Biller, admin, executive |
| 3.2 | Insurance Verification | `/app/rcm/eligibility` | Patient Insurance Verification | Front desk, biller |
| 3.3 | Charge Capture | `/app/rcm/charges` | Medical Charge Capture | Biller / coder, physician (queries) |
| 3.4 | Claims Worklist (scrubber) | `/app/rcm/claims` | Claims Management | Biller |
| 3.5 | Claim Editor / Detail | `/app/rcm/claims/:claimId` | Claims Management, Claims Submission and Tracking | Biller |
| 3.6 | Claim Submission and Tracking | `/app/rcm/submissions` | Claims Submission and Tracking | Biller |
| 3.7 | Payment Posting | `/app/rcm/payments` | Payment Posting | Biller, front desk (patient payments) |
| 3.8 | ERA Posting Detail | `/app/rcm/payments/:eraId` | Payment Posting, Denial Management (routing) | Biller |
| 3.9 | Patient Statements | `/app/rcm/statements` | Payment Posting (patient responsibility), Revenue and Financial Reports | Biller |
| 3.10 | Denial Management | `/app/rcm/denials` | Denial Management | Biller |
| 3.11 | Denial / Appeal Workspace | `/app/rcm/denials/:denialId` | Denial Management | Biller |
| 3.12 | Revenue and Financial Reports | `/app/rcm/reports` | Revenue and Financial Reports | Biller, admin, executive |

---

## 3. Page specifications

### 3.1 RCM Dashboard — `/app/rcm`

**Purpose:** one view of revenue cycle health, from charges captured to cash collected, with a work queue for every stage.

**Entry points:** sidebar "Revenue Cycle → Dashboard", the Home "Denials by reason" widget (biller role), the Analytics Financial Performance page.

**Layout:**

```
PageHeader: Revenue Cycle   Billing entity: All ▾   Period: This month ▾          [Export] [Create batch ▸primary]
┌ KPI row ──────────────────────────────────────────────────────────────────────────────────────────────────┐
│ Net collection rate 96.2% │ Days in A/R 38.4 ▼2.1 │ Clean claim rate 91.7% │ Denial rate 7.8% ▲0.6 │ A/R > 90 14.2% │
├───────────────────────────────────────────────────┬───────────────────────────────────────────────────────┤
│ Claim lifecycle (FunnelChart): Charges 2,184 →     │ Cash collections vs target (AreaChart, daily, dashed  │
│ Claims 2,102 → Submitted 2,040 → Accepted 1,998 →  │ target line)                                           │
│ Paid 1,712                                         │                                                        │
├───────────────────────────────────────────────────┼───────────────────────────────────────────────────────┤
│ A/R aging by payer (stacked BarChart: 0–30, 31–60, │ Denials by category (DonutChart: Coding, Eligibility, │
│ 61–90, 91–120, 120+)                               │ Authorization, Medical necessity, Timely filing, Dup.) │
├───────────────────────────────────────────────────┴───────────────────────────────────────────────────────┤
│ Work queues (StatTiles): Eligibility exceptions 4 · Awaiting coding 23 · Scrubber errors 9 · Rejections 2 · │
│ ERAs to post 3 · Denials due ≤ 7 days 5 · Statements ready 41                                               │
└────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Components and behavior:**

- `KpiCard` × 5 with sparklines; each links to the matching report in 3.12. Delta chips are "bad" (red) when denial rate or days in A/R rise.
- `FunnelChart` stages click through to the list at that stage (for example "Accepted" → Submissions tracker filtered to Accepted, not yet paid).
- A/R aging bars drill into the A/R aging report filtered by payer and bucket. Donut slices open Denial Management filtered by category.
- Work-queue `StatTile`s link to the corresponding saved view. Counts update live as simulators deliver 999/277CA acknowledgements and ERAs, with a toast "ERA-091144 received · Horizon Health Plan · $180.00 · Post".

**States:** per-card skeletons and inline retry; executives see the page without the "Create batch" action.

---

### 3.2 Insurance Verification — `/app/rcm/eligibility`

**Purpose:** confirm coverage, benefits, and authorization needs before service, using simulated X12 270/271 transactions.

**Layout:** PageHeader (secondary "Run batch", primary "New verification"). Saved views: Upcoming 3 days · Exceptions · Prior auth required · Verified today · History. `DataTable`.

**Columns:**

| Column | Content |
|--------|---------|
| Appointment | Date and time, facility, provider |
| Patient | `PatientCell` |
| Payer / plan | "Horizon Health Plan · Horizon Choice PPO" |
| Member ID | Monospace (`M4471`) |
| Last verified | `DateCell` + "by batch" or user |
| Result | `StatusBadge`: Active, Inactive (critical), Pending, Failed (critical, payer unavailable) |
| Copay | Service-specific copay (specialist $40.00) |
| Deductible remaining | `CurrencyCell` |
| Prior auth | "Required" warning chip with the CPT, "On file PA-10422" success chip, or "—" |
| Actions | Verify · View result · Request prior auth · Update coverage |

**New verification modal (`md`):** Patient* (`PatientSearch`; coverage prefilled), Payer*, Member ID*, Date of service*, Provider (`ProviderPicker`, NPI used in the 270), Service type codes (`MultiSelect`, default 30 Health benefit plan coverage and 98 Professional physician visit – office), Planned procedures (CPT `MultiSelect`, used for the prior auth check). Primary **Verify** (900ms simulated) → opens the result drawer.

**Eligibility result drawer (720px), the 270/271 result card:**

```
┌ Horizon Health Plan · Horizon Choice PPO (Commercial)            [ACTIVE ✓]  Checked Dec 7, 2026 · 8:52 AM ┐
│ Member Frank Garcia · M4471 · Group HHP-55012 · Coverage Jan 1, 2026 – Dec 31, 2026 · In-network ✓          │
├ Benefits ─────────────────────────────────────────────────────────────────────────────────────────────────┤
│ Copay: PCP $25.00 · Specialist $40.00 · Urgent care $75.00 · ER $250.00                                     │
│ Deductible (individual): $1,500.00 · Met $1,500.00 · Remaining $0.00   ▓▓▓▓▓▓▓▓▓▓ 100%                       │
│ Out-of-pocket max: $4,000.00 · Met $1,860.00 · Coinsurance 20% after deductible                              │
├ Authorization ────────────────────────────────────────────────────────────────────────────────────────────┤
│ 99214 Office visit, est. ............ Not required                                                          │
│ 20610 Arthrocentesis, major joint ... Not required                                                          │
│ 73721 MRI knee w/o contrast ......... [Prior auth required]  [Request prior auth]                            │
├ Estimated patient responsibility today: $40.00 (specialist copay)                                            │
└ Tabs: Summary | Raw 271 (CodeBlock) | History                         [Update coverage on record ▸primary] ┘
```

- The **Raw 271** tab shows X12 segments in a `CodeBlock` (for example `EB*B*IND*98***27*40~`, `EB*C*IND*30***23*1500~`).
- **Request prior auth** creates a request in Payer Prior Authorization (`/app/payer/prior-auth`) for Horizon Health Plan members and shows "Pending" here; when the payer approves, the auth number (for example `PA-10422` for Laura Nguyen) flows back to this row and to claim box 23.
- **Update coverage on record** writes copay, deductible, and status to the patient's insurance in Practice (3.4 Insurance tab) or HMS Profile.
- Every verification writes a 270/271 pair to the Integration Message Log; a payer timeout produces Failed and an Error and Retry Queue entry.

**Run batch** (modal `sm`): date range, billing entity, "Only unverified in last 30 days". A progress bar runs; the result toast reads "Batch complete · 42 verified · 2 inactive · 1 failed".

---

### 3.3 Charge Capture — `/app/rcm/charges`

**Purpose:** convert clinical services into accurate billable charges, with coding review, modifiers, and AI coding suggestions.

**Sources (`Tag` per row):** Practice visit charges (module 03), HMS episode charges and invoices (module 01), Telehealth visits (module 05), Pharmacy billing (module 08), and Care Management CCM minutes (module 13). Completed encounters create rows here automatically.

**Layout:** KPI strip (Awaiting coding 23 · In coding review 8 · On hold 3 · Charge lag 1.4 days · Missing charges 2). Saved views: Ready for coding · Coding review · Queries to provider · On hold · Approved today · Missing charges.

**Columns:** encounter (`ENC-######`), DOS, patient, rendering provider, billing entity, source tag, CPT/HCPCS chips (with modifiers, for example `99214-25`), ICD-10 chips, charge total, **AI** chip (`Sparkles` "3 suggestions" when module 17 has suggestions), coder, status (Pending Review, Approved, On Hold, Needs Info), lag (days).

**Coding review drawer (720px, row click):**

- Header: patient, DOS, facility, provider, payer, note status, "Open note" (EHR, read-only for coders).
- **Diagnoses** panel: ICD-10 list A–L with drag to reorder; `Combobox` add; specificity hints (warning "Laterality missing: M25.56- needs 1/2").
- **Service lines** table: CPT/HCPCS (`Combobox`), **Modifiers** 1–4 (`Combobox` with descriptions: 25 Significant, separately identifiable E/M; 59; RT/LT; 50; GT/95; QW), units, diagnosis pointers, NDC and unit quantity for drug codes (J3301 → NDC 00003-0293-05, 40 mg), fee (from the facility fee schedule), and line total.
- **AI coding suggestions intake:** suggestions from Healthcare AI coding assistance (`/app/ai/coding/:encounterId`) appear as `InsightCard`s, for example "J3301 units should be 4 (documented 40 mg triamcinolone) · confidence 0.94 · Evidence: 'Kenalog 40 mg injected into right knee'". **Accept** applies the change to the line (highlighted for 3s), **Dismiss** asks for a reason (feeds the AI human-review log), and "Open in Coding Review" goes to module 17.
- **Pre-bill checks:** NCCI and MUE checks run as the user types and show inline hints; the full scrub runs on the claim (3.4).
- **Query provider:** a modal (question template, free text) sends a Clinical Inbox item to the physician and sets the row to Needs Info; the physician's answer returns here with a notification.
- Actions: Save, Hold (reason), **Approve charges** (primary). Approval creates a claim per payer in the Claims Worklist and runs the scrubber. Toast "Charges approved · CLM-26004417 created · 1 scrubber error".

**Missing charges view:** a reconciliation of completed appointments and encounters without charges (for example "Telehealth visit Dec 4 · no charge"), with "Create charge" and "Mark no-charge (reason)".

---

### 3.4 Claims Worklist (scrubber) — `/app/rcm/claims`

**Purpose:** edit, scrub, and manage claims through the billing lifecycle; this is where scrubber edits are found and fixed before submission.

**Layout:** PageHeader (secondary "Scrub all", primary "Submit clean claims"). Saved views: Scrubber errors · Warnings only · Clean (ready) · On hold · Rejected · All open. Count badges on each tab.

**Columns:** claim ID, patient, payer, DOS, rendering provider, billing entity, form type (CMS-1500 / UB-04), total charge, **scrub result** (Clean success badge / "1 ERROR" critical badge / "2 warnings" warning badge), age (days since DOS; timely filing remaining shown in the tooltip), assigned to, status (Draft, Clean, On Hold, Submitted, Rejected, Accepted, Paid, Partially Paid, Denied, Closed), and `ActionMenu` (Open, Scrub, Submit, Hold, Assign, Void).

**Scrubber drawer (560px, click on the scrub result cell):**

```
CLM-26004417 · Frank Garcia · Horizon Health Plan · DOS Dec 7, 2026          [1 ERROR] [0 warnings]
┌ [ERROR] NCCI PTP edit · Line 1 ───────────────────────────────────────────────────────────────────────┐
│ 99214 is bundled into 20610 (Line 2) on the same date unless a separately identifiable E/M is billed      │
│ with modifier 25. Missing modifier.                                                                        │
│ Fix in place:  Line 1  99214  Modifier 1 [ 25 ▾ ]                                  [Apply fix]           │
│ Source: NCCI PTP table (simulated) · Rule NCCI-PTP-20610-99214                                             │
└────────────────────────────────────────────────────────────────────────────────────────────────────────┘
[Re-scrub]                                                                 [Open full claim ↗] [Submit claim ▸primary, disabled while errors]
```

- Edits are grouped by severity: **Error** (critical badge; blocks submission), **Warning** (can submit with an acknowledgement), **Info**. Rule sources: Required field (CMS-1500 box), NCCI PTP, MUE (units), LCD/NCD diagnosis support, payer-specific rule, provider enrollment ("Rendering provider not Ready to Bill with this payer", from module 16), timely filing, duplicate claim.
- **Fix in place:** each edit renders the exact control needed (modifier `Combobox`, diagnosis pointer chips, units `NumberInput`, missing NPI field, "Attach auth number" `Combobox` over approved prior auths). **Apply fix** updates the claim, re-scrubs automatically, and the edit animates to "Resolved ✓". When none remain, the badge becomes Clean and **Submit claim** is enabled.
- "Override" (warnings only) requires a reason and is audited.

**Bulk actions:** Scrub selected, Submit selected (only Clean claims; others are skipped with a summary), Assign, Hold, Export.

**Rejected view:** claims rejected by the 999 or 277CA, with the rejection reason (for example "277CA A7:562 Entity's National Provider Identifier invalid"), Fix, and Resubmit.

---

### 3.5 Claim Editor / Detail — `/app/rcm/claims/:claimId`

**Purpose:** the full claim record, laid out in CMS-1500 sections, with its scrub results, transaction history, and remittance.

**Layout:** `PatientBanner`; header with the claim ID, status badge, and `StatusPipeline`: Draft → Clean → Submitted (837) → Accepted (999) → Acknowledged (277CA) → Adjudicated → Paid / Denied. Actions: Scrub (secondary), `SplitButton` primary **Submit claim ▾** (Submit & next, Save as draft), `ActionMenu` (Print CMS-1500, Create corrected claim, Void claim, Hold, Assign).

**Tabs:**

| Tab | Content |
|-----|---------|
| Claim form | `Accordion` of CMS-1500 sections, each editable until submission: **Payer and insured** (boxes 1, 1a member ID, 4, 7, 11 group, 11c plan, 11d other plan); **Patient** (boxes 2, 3, 5, 6, 8); **Other coverage** (box 9 secondary); **Condition and dates** (box 10a–c employment/auto/other accident, 14 date of current illness, 17 referring provider + NPI, 19 additional claim information, 22 resubmission code 7/8 + original reference number, 23 prior authorization number); **Diagnoses** (box 21 A–L, ICD indicator 0); **Service lines** (box 24A–J: dates, place of service 11, EMG, CPT/HCPCS, modifiers, diagnosis pointer, charges, units, rendering NPI; the shaded supplemental line holds NDC `N400003029305 ML1`); **Billing** (boxes 25 TIN, 26 patient account number, 27 accept assignment, 28 total charge, 29 amount paid, 31 signature on file, 32 service facility, 33 billing provider + NPI). Fields with scrub edits show the error inline with the same fix control as 3.4 |
| Preview | `DocumentPreview` of the claim on a CMS-1500 red-ink form layout; Print / Download PDF |
| 837P | Generated X12 837P in a `CodeBlock` (read-only), with copy |
| History | `Timeline`: created from encounter, scrub runs, fixes applied (user, field, before → after), submission batch, 999, 277CA, status inquiries, ERA, denial, appeal, corrected claim |
| Remittance | After ERA: line-level paid, allowed, adjustments with CARC/RARC, patient responsibility, link to the ERA Posting Detail |
| Notes and attachments | Internal notes with @mentions; attachments (operative report, records) with PWK report type for electronic attachments |

**Rules:** after submission the form is read-only; changes require "Create corrected claim" (frequency code 7 with the original claim reference) or "Void" (code 8, confirm). Claims for Horizon Health Plan (`PAY-HHP`) appear in Payer Claims Processing (`/app/payer/claims`) after submission.

---

### 3.6 Claim Submission and Tracking — `/app/rcm/submissions`

**Purpose:** submit claims electronically in batches and track payer acknowledgments and status until payment or denial.

**Tabs:**

| Tab | Content |
|-----|---------|
| Batches | `DataTable`: batch ID (`BAT-20261207-04`), created at, created by, clearinghouse ("Availity · simulated"), claims, total charges, 999 result (Accepted / Partially accepted / Rejected), 277CA accepted / rejected counts, status. "Create batch" (primary on this tab): pick Clean claims by billing entity and payer → "Submit batch". A row click opens a drawer listing each claim with its acknowledgement and the raw 999 in a `CodeBlock` |
| Claim tracker | `DataTable` of submitted claims: claim ID, patient, payer, submitted, current stage, days in stage, expected payment date (payer average), and last status code (for example "277 A2:20 Accepted for processing"). Saved views: Awaiting acknowledgement · Accepted, unpaid > 30 days · Rejected · Paid · Denied |
| Rejections | Front-end rejections with the reason, "Fix" (opens the scrubber drawer), and "Resubmit" |

**Claim tracking drawer (row click):** a vertical `Timeline` of the transaction chain with timestamps:

```
● 837P submitted          Dec 7, 2026 · 10:02 AM   Batch BAT-20261207-04
● 999 Accepted            Dec 7, 2026 · 10:02 AM   (10s later, simulator)
● 277CA Accepted A1:20    Dec 7, 2026 · 10:03 AM   Payer claim # HHP-7731904
● In adjudication A2      Dec 7, 2026 · 10:03 AM   [Check status (276)]
● 835 Paid $180.00        Dec 7, 2026 · 10:04 AM   ERA-091144 → Open posting
```

- **Check status (276)** sends a simulated 276 and appends the 277 response.
- Simulators: the 999 arrives 10s after submission and the ERA 60s after acceptance. If a payer reviewer adjudicates the claim first in `/app/payer/claims/:claimId`, the ERA reflects that decision. Every 837, 999, 277CA, 276/277, and 835 is written to the Integration Message Log.

---

### 3.7 Payment Posting — `/app/rcm/payments`

**Purpose:** post ERA/EOB remittances and patient payments to accounts.

**Tabs:**

| Tab | Content |
|-----|---------|
| ERAs (835) | `DataTable`: ERA ID, payer, EFT trace number, payment date, ERA amount, claims, auto-matched (`ProgressCell` 6/6), exceptions, status (Pending Review, Posted, Partially Paid for partly posted ERAs, Failed for unbalanced files). Row click → ERA Posting Detail |
| Paper EOBs | "Upload EOB" (`FileDropzone`, PDF/JPG). Each upload opens a split screen: `DocumentPreview` of the EOB on the left, a manual posting form on the right (payer, check number, check amount, then per claim: claim search, line paid, allowed, adjustments with group code + CARC, patient responsibility). The "Remaining to post" counter must reach $0.00 before **Post EOB** is enabled |
| Patient payments | Payments from the Practice front desk (copays at checkout), the Patient Portal (`Globe` tag), HMS invoice payments, and mail/phone. Columns: receipt, date, patient, source, method, amount, applied to, unapplied amount. "Post patient payment" (primary on this tab, modal: patient*, amount*, method* card / cash / check / ACH, reference, apply to: oldest statement first or a specific claim/statement) |
| Unapplied and refunds | Credits and unapplied cash with "Apply", "Refund" (confirm with reason), and "Transfer to family member account" |

**Deposits reconciliation strip** (above the tabs): EFTs received today vs ERAs posted (for example "Bank EFTs $12,480.50 · ERAs posted $12,300.50 · Variance $180.00 · 1 ERA pending").

---

### 3.8 ERA Posting Detail — `/app/rcm/payments/:eraId`

**Purpose:** auto-match and post an 835 remittance at line level, including adjustments, patient responsibility, and routing of denied lines.

**Layout:**

```
PageHeader: ERA-091144 · Horizon Health Plan · EFT 1HHP20261207-88213 · Dec 7, 2026     [Raw 835] [Post ERA ▸primary]
Balance check: ERA total $180.00 = Claim payments $180.00 − PLB adjustments $0.00  ✓ Balanced
┌ Claim CLM-26004417 · Frank Garcia · DOS Dec 7, 2026 · Payer claim HHP-7731904 · Auto-matched ✓ ────────────────┐
│ Line  Code      Billed    Allowed   Paid     Adjustments                        Patient resp.  Action           │
│ 1     99214-25  $185.00   $98.00    $58.00   CO-45 $87.00 · PR-3 $40.00          $40.00         Post            │
│ 2     20610-RT  $160.00   $72.00    $72.00   CO-45 $88.00                        $0.00          Post            │
│ 3     J3301 ×4   $24.00    $8.00     $8.00   CO-45 $16.00                        $0.00          Post            │
│ 4     85025      $28.00   $18.00    $18.00   CO-45 $10.00                        $0.00          Post            │
│ 5     86140      $22.00   $14.00    $14.00   CO-45 $8.00                         $0.00          Post            │
│ 6     36415      $12.00   $10.00    $10.00   CO-45 $2.00                         $0.00          Post            │
│ Totals          $431.00  $220.00   $180.00   CO $211.00 · PR $40.00              $40.00                         │
└──────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

- **Auto-match:** each 835 claim (CLP) is matched to an open claim by claim ID, then patient + DOS + charge. Unmatched claims show "Needs match" with a claim search `Combobox`.
- **Adjustments:** each adjustment shows group code (CO contractual, PR patient responsibility, OA other, PI payer initiated) and the CARC with its description on hover (CO-45 "Charge exceeds fee schedule/maximum allowable", PR-3 "Co-payment amount", CO-11 "The diagnosis is inconsistent with the procedure"), plus RARCs. Users can edit an adjustment only with a reason (audited).
- **Patient responsibility** is transferred to the patient balance and queued for the next statement (3.9); deductible (PR-1), coinsurance (PR-2), and copay (PR-3) are labeled separately.
- **Denied lines** (paid $0 with a CO/PI denial CARC) are highlighted with the critical "DENIED" badge and the action "Route to denials" (default on), which creates a denial in 3.10 when the ERA is posted.
- **Secondary billing:** when the patient has secondary coverage, "Create secondary claim" is offered after posting.
- **Post ERA** (primary): posts all lines, sets claim statuses (Paid, Partially Paid, Denied), updates the ledger in Practice/HMS, and shows the toast "ERA-091144 posted · 1 claim · $180.00 · $40.00 to patient". **Raw 835** opens a `CodeBlock`.

---

### 3.9 Patient Statements — `/app/rcm/statements`

**Purpose:** generate and send patient statements for patient responsibility after insurance, and track them through payment.

**Layout:** PageHeader (primary "Generate statements"). Saved views: Ready to send · Sent · Viewed in portal · Paid · Payment plans · Collections hold. `DataTable` columns: statement ID (`STM-######`), patient, guarantor, statement date, amount due, aging, dunning stage (1st statement, 2nd statement, Final notice), delivery (Portal, Email, Mail), status (Draft, Sent, Delivered, Partially Paid, Paid, On Hold), and actions (Preview, Send, Post payment, Set up payment plan, Hold).

**Generate statements modal (`md`):** billing entity, cycle (all / by last-name range), minimum balance ($5.00 default), exclude accounts with open appeals or claims in process (toggle), delivery preference (use patient preference), message on statement. A preview count ("41 statements · $6,215.40") and **Generate** → Draft statements appear.

**Statement preview (`DocumentPreview`):** clinic letterhead, statement date, account number, a summary (previous balance, new charges, insurance payments, adjustments, patient payments, amount due), service detail lines (DOS, description, charges, insurance paid, adjustments, patient owes, for example "Dec 7, 2026 · Office visit 99214 · $185.00 · $58.00 · $87.00 · $40.00"), a "Pay online" block with the portal URL and QR code, and a detachable remittance stub. Sending to the portal makes the statement appear in Portal Billing and Statements (`/portal/billing`).

**Payment plan modal:** total, number of months or monthly amount, start date, card on file (test card), auto-pay toggle; creates a schedule visible here and in the Practice account.

---

### 3.10 Denial Management — `/app/rcm/denials`

**Purpose:** queue, appeal, and resolve denied or rejected claims, tracking root causes and deadlines.

**Layout:** PageHeader (primary "New denial" for manual entry from correspondence), KPI strip (Open denials 12 · Denied $ $8,460.00 · Due ≤ 7 days 5 · Overturn rate 62% · Preventable 71%), `SegmentedControl` **Board / List**.

**Board (`KanbanBoard`) by stage:** New → Root cause analysis → Appeal in progress → Submitted, awaiting payer → Resolved. Cards show the denial ID, claim ID, patient, payer, denied amount, CARC chip ("CO-11"), category tag, assignee avatar, and a deadline chip ("Due in 172 days"; ≤ 7 days warning; past due shows the critical "OVERDUE" badge). Moving a card into "Submitted" requires a submitted appeal or corrected claim; moving into "Resolved" opens the outcome modal (Overturned – paid, Partially overturned, Upheld, Written off with adjustment code).

**List columns:** denial ID, claim, patient, payer, DOS, denied amount, CARC/RARC, category (Coding, Eligibility, Authorization, Medical necessity, Timely filing, Duplicate, Bundling, Other), root cause, preventable (Yes/No), stage, appeal level, deadline, assigned to.

**Filters:** payer, category, CARC, billing entity, provider, assignee, deadline range, amount range. **Analytics strip** (collapsible): top 5 CARCs `BarChart`, denials by category trend, and root causes by department.

**Automatic intake:** denied lines posted from ERAs (3.8) and 277CA rejections create denials in "New" with an appeal task assigned to the biller, which also appears in global My Tasks.

---

### 3.11 Denial / Appeal Workspace — `/app/rcm/denials/:denialId`

**Purpose:** work one denial from root cause to resolution, including the appeal letter.

**Layout:** `PatientBanner`; header with the denial ID, stage `StatusPipeline` (the board stages), deadline countdown, and assignee. Left column (40%): denial facts; right column (60%): resolution tabs.

**Left column cards:** Claim summary (link to Claim Editor), Remittance detail (denied lines, CARC CO-11 "The diagnosis is inconsistent with the procedure", RARC M76 "Missing/incomplete/invalid diagnosis or condition"), Payer appeal rules (Horizon Health Plan: Level 1 reconsideration within 180 days of the remittance date; submission by portal, fax, or mail), and Activity `Timeline`.

**Right column tabs:**

| Tab | Content |
|-----|---------|
| Root cause | Category* (`Select`), root cause* (for example "Symptom code billed; documented diagnosis M17.12 not coded"), responsible area (Coding, Front desk, Provider documentation, Payer error), preventable (toggle), and a "Create prevention rule" link that proposes a payer-specific scrubber rule |
| Resolution path | `RadioCards`: **Appeal** (reconsideration), **Corrected claim** (opens a frequency-7 copy of the claim in the Claim Editor), **Write off** (adjustment code and approval for amounts over $500), **Bill patient** (only for PR denials) |
| Appeal builder | Template `Select` (Coding correction, Medical necessity, Authorization on file, Timely filing proof, Bundling/modifier), a letter editor prefilled with merge fields (payer address, member, claim and payer claim numbers, DOS, codes, denial reason, argument paragraphs) that stay editable, and attachments (`Checkbox` list pulled from the EHR and the claim: visit note, injection procedure note, X-ray report, payer policy excerpt; plus upload). Appeal level, submission method, and the computed **deadline** with a `DatePicker` for reminders. `DocumentPreview` of the full packet. Primary **Submit appeal** |
| Notes and tasks | Comments with @mentions; tasks (for example "Call payer to confirm receipt in 14 days") that appear in My Tasks |

**Submit appeal result:** the stage becomes "Submitted, awaiting payer", the letter and attachments are filed on the claim, and a toast reads "Appeal submitted · DEN-01288 · Follow-up task Dec 21". For Horizon Health Plan, the appeal appears in Payer Appeals and Grievances (`/app/payer/appeals`); the payer's decision (or the simulator after 2 minutes) updates the outcome, and an overturn produces a new ERA in Payment Posting.

---

### 3.12 Revenue and Financial Reports — `/app/rcm/reports`

**Purpose:** produce aging, collection rate, denial rate, and revenue dashboards.

**Layout:** a report library on the left and a viewer on the right with `DateRangePicker`, Billing entity, Payer, Provider, "Compare to previous period", Export (PDF, Excel, CSV), and Schedule.

| Report | Content (chart + table) |
|--------|-------------------------|
| A/R aging | Stacked `BarChart` by bucket (0–30, 31–60, 61–90, 91–120, 120+) for insurance and patient A/R, by payer; table with totals per bucket and percentage over 90 days; drill to claims |
| Collection rate | Gross and net collection rate trend (`LineChart` with a dashed 95% target), by payer and billing entity; table of charges, allowed, payments, adjustments |
| Denial rate | Denial rate by payer, category, and CARC; first-pass resolution rate; overturn rate; `Gauge` for the denial rate vs the 5% target |
| Revenue dashboard | Charges, payments, and adjustments by month (`BarChart`); revenue by provider, CPT, and location; payer mix `DonutChart` |
| Claim performance | Clean claim rate, rejection rate (999/277CA), days to submit, days to pay by payer (`BarChart` of averages plus a table with average and 90th-percentile days) |
| Days in A/R and cash | Days in A/R trend, cash collections vs target, ERA-to-post lag |
| Patient responsibility | Statements sent, patient collections, payment plan performance, portal payment share |

Every chart drills down to the underlying claims or payments. Analytics (module 14) Financial Performance reads the same metrics.

---

## 4. End-to-end workflow in the UI — "Claim from Visit to Payment"

The Scenario Launcher seeds Frank Garcia (49 M, Horizon Choice PPO, member `M4471`) with a 9:30 AM visit today with Dr. Paul Ortiz at Summit Orthopedics, and starts as **Biller (Jordan Blake)**. The copay is not collected at the visit (the patient asked to be billed).

| Source step | Screen and exact interaction | Visible result |
|-------------|------------------------------|----------------|
| 1. Eligibility check confirms active commercial insurance with $40 specialist copay | Insurance Verification → "Upcoming 3 days" → Frank Garcia → **Verify** (planned CPT 99214, 20610) → result drawer → **Update coverage on record** | Active ✓, specialist copay $40.00, deductible remaining $0.00, prior auth Not required; 270/271 in the Integration log |
| 2. After the visit, charges (99214 + labs) are captured and coded | Charge Capture → `ENC-778160` (source Practice/Summit) → coding drawer shows 99214, 20610-RT, J3301, 85025, 86140, 36415 with M17.11 and M25.461 → AI `InsightCard` "J3301 units should be 4" → **Accept** → **Approve charges** | Claim `CLM-26004417` created ($431.00); toast reports 1 scrubber error |
| 3. Claim scrubber flags a missing modifier; biller corrects and submits | Claims Worklist → "Scrubber errors" → CLM-26004417 "1 ERROR" → drawer: NCCI edit on 99214 → Modifier 1 = **25** → **Apply fix** → Clean → **Submit claim** | Claim in batch `BAT-20261207-04`; status Submitted; 837P in the Integration log; claim visible in Payer Claims Processing |
| 4. Payer accepts; remittance posts $180 payment and $40 patient responsibility | Submissions → Claim tracker → 999 Accepted (10s) → 277CA Accepted → ERA arrives (60s; or a **Payer reviewer** adjudicates in `/app/payer/claims`) → toast **Post** → ERA Posting Detail `ERA-091144` → **Post ERA** | Claim Paid; $180.00 posted, CO-45 $211.00, PR-3 $40.00 moved to patient balance |
| 5. Patient statement generated; payment posted when received | Statements → **Generate statements** → `STM-300512` for $40.00 → **Send** (Portal + Email). Then Payments → Patient payments → **Post patient payment** $40.00 card 4242 4242 4242 4242 | Statement Paid; receipt `RCP-204833`; Frank's balance $0.00 |
| 6. A similar claim denied for coding creates an appeal task | Payments → ERAs → `ERA-091187` (Thomas Reed knee injection `CLM-26004429`, 20610-LT and J3301 denied CO-11) → **Post ERA** with "Route to denials" on → Denial Management | `DEN-01288` in "New" with a CO-11 Coding tag; appeal task in My Tasks for Jordan Blake; Denials badge increments |

## 5. Practical example demo script — Summit Orthopedics knee injection claim

1. Select facility Summit Orthopedics → RCM Dashboard; note "ERAs to post" and "Denials due ≤ 7 days".
2. Open Claims Worklist → All open → `CLM-26004417` (Frank Garcia, 20610-RT + J3301 ×4 + 99214-25) → History tab shows the scrub fix (modifier 25 added by Jordan Blake).
3. Open Submissions → Claim tracker → CLM-26004417 → the timeline shows 837P → 999 Accepted → 277CA Accepted → 835 Paid.
4. Open Payments → `ERA-091144` → line-level posting: $180.00 paid, CO-45 contractual adjustments, PR-3 $40.00 patient responsibility; balance check ✓.
5. Open Denials → Board → `DEN-01288` (Thomas Reed, CO-11, $184.00) → Root cause "Symptom code M25.562 billed; M17.12 documented" → Appeal builder → template "Coding correction" → attach the injection procedure note and X-ray report → **Submit appeal** → the card moves to "Submitted, awaiting payer" and the case appears in the payer's appeals queue.

## 6. Mock data

| Entity | Seed |
|--------|------|
| Billing entities | Summit Orthopedics, Sunrise Family Clinic, City General Hospital (UB-04 institutional claims), Community Pharmacy |
| Payers | 8 payers from the reference catalog with EDI payer IDs, timely filing limits, and appeal rules; Horizon Health Plan (`PAY-HHP`) linked to module 15 |
| Eligibility responses | Rule-based mock 271s keyed on payer, plan, and CPT; Frank Garcia: Active, specialist copay $40.00, deductible met; 73721 requires prior auth; 4 seeded inactive members |
| Charges | ≈ 2,200 encounters this month; 23 awaiting coding; 31 AI suggestion sets from module 17 |
| Claims | ≈ 6,000 claims over 12 months across all statuses; `CLM-26004417` (Frank Garcia, $431.00) and `CLM-26004429` (Thomas Reed, 56 M, background patient, DOS Nov 23, 2026, 99213-25 $135.00 + 20610-LT $160.00 + J3301 ×4 $24.00 = $319.00) |
| Scrubber rules | ≈ 60 rules: required fields, NCCI PTP pairs (including 99214/20610 needing modifier 25), MUE limits, laterality, payer rules, provider enrollment |
| Batches and acknowledgements | 90 days of batches with 999 and 277CA results; 2 open rejections |
| ERAs | 3 to post today, including `ERA-091144` ($180.00, generated by the simulator in the scenario) and `ERA-091187` (Thomas Reed, 20610 and J3301 denied CO-11 / M76, 99213 paid) |
| Denials | 48 historical and 12 open across categories; `DEN-01288` created in the scenario |
| Statements and patient payments | 41 statements ready; payment plans; portal and front-desk payments; ID formats `STM-######`, `RCP-######`, `BAT-YYYYMMDD-NN` |
| CARC/RARC catalog | ≈ 60 codes from the shared reference catalog |

## 7. Feature coverage checklist

| Source feature | Where it lives in the UI |
|----------------|--------------------------|
| Patient Insurance Verification — confirm coverage, benefits, and authorization needs before service | 3.2 Insurance Verification (batch and single 270/271, result card with coverage, benefits, copay, deductible, prior auth required flag, Request prior auth); shared result card in Practice 3.5 |
| Medical Charge Capture — convert clinical services into accurate billable charges | 3.3 Charge Capture (multi-source intake, coding review drawer, modifiers, NDC, AI coding suggestions, provider queries, missing charges reconciliation) |
| Claims Management — edit, scrub, and manage claims through the billing lifecycle | 3.4 Claims Worklist with scrubber and fix-in-place, 3.5 Claim Editor (CMS-1500 sections, preview, 837P, history, corrected/void claims) |
| Claims Submission and Tracking — submit claims electronically and track payer acknowledgments/status | 3.6 Submissions (batches, 999, 277CA, 276/277 status checks, rejections, tracking timeline), `StatusPipeline` in 3.5 |
| Payment Posting — post ERA/EOB remittances and patient payments to accounts | 3.7 Payment Posting (ERAs, paper EOB upload with manual posting, patient payments, unapplied/refunds, deposit reconciliation), 3.8 ERA Posting Detail (auto-match, line-level posting, CARC adjustments, patient responsibility), 3.9 Patient Statements |
| Denial Management — queue, appeal, and resolve denied or rejected claims | 3.10 Denial Management (board by stage, list, deadlines, analytics), 3.11 Denial / Appeal Workspace (root cause, resolution path, appeal builder with letter templates, deadlines, outcomes) |
| Revenue and Financial Reports — aging, collection rate, denial rate, and revenue dashboards | 3.12 Reports (A/R aging buckets, collection rate, denial rate, revenue dashboard, claim performance, days in A/R, patient responsibility), 3.1 Dashboard |

## 8. Acceptance criteria

- [ ] Single and batch eligibility checks return a result card with coverage, benefits, copay, deductible, and a per-CPT prior auth flag; each writes a 270/271 pair to the Integration Message Log.
- [ ] "Request prior auth" creates a request in Payer Prior Authorization, and the approved auth number appears on the claim in box 23.
- [ ] Completed encounters from Practice, HMS, Telehealth, Pharmacy, and Care Management appear in Charge Capture; AI suggestions can be accepted or dismissed with a reason; approving charges creates scrubbed claims.
- [ ] The scrubber flags the missing modifier 25 on 99214 billed with 20610; applying the fix in place re-scrubs to Clean and enables submission; errors block submission and warnings require an acknowledged override.
- [ ] The Claim Editor shows all CMS-1500 sections, a printable preview, the 837P, and a full history; submitted claims are read-only except through corrected or void claims.
- [ ] Submitted claims receive a 999 after 10s and an ERA after 60s from acceptance; the tracking timeline shows 837 → 999 → 277CA → 835; Horizon claims appear in Payer Claims Processing.
- [ ] ERA posting balances, auto-matches claims, posts line-level payments and CARC adjustments, moves PR amounts to patient balances, and routes denied lines to Denial Management.
- [ ] Paper EOBs can be uploaded and posted manually only when the remaining amount is $0.00; patient payments from checkout and the portal appear in Patient payments.
- [ ] Statements generate with a correct preview, send to the portal, accept payment plans, and change to Paid when payments are posted.
- [ ] Denials move across the board by stage with guarded transitions; deadlines show warning and overdue styles; the appeal builder produces a letter packet and creates follow-up tasks in My Tasks.
- [ ] Every report renders a chart and a table, filters by period, entity, payer, and provider, drills down, and exports.
- [ ] The Scenario Launcher runs "Claim from Visit to Payment" end to end without dead ends.

## 9. Advanced capabilities

Every page in this module meets the [Advanced Experience Standard](../foundation/09-advanced-experience-standard.md): universal capabilities U1–U15 and the requirements of its archetype. The table adds the module-specific advanced features on top of section 3.

**Module-wide:** denial-risk prediction on every claim before submission (labeled "Predicted"); work queues prioritized by dollars at risk and timely-filing deadlines; currency totals on every list; every claim shows its full lifecycle across modules (visit, charges, submission, 277CA, 835, posting, statement).

| Page | Advanced functionality | Advanced UI |
|------|------------------------|-------------|
| 3.1 RCM Dashboard | Days in A/R, clean-claim rate, denial rate, and net collection rate with targets and comparison; cash forecast for 30 days; top denial reasons with dollar impact | KPI targets with progress; waterfall from charges to collections; insight strip with actions |
| 3.2 Insurance Verification | Batch eligibility for tomorrow's schedule; coverage discovery for self-pay patients (simulated); benefit details (copay, deductible met, OOP); re-verify on change | Bulk progress toast; result chips; row expansion with benefits |
| 3.3 Charge Capture | Charge lag tracking; missing-charge detection; code validation (NCCI edits, modifier hints); bulk release | Totals footer; inline edit with validation; aging chips |
| 3.4 Claims Worklist | Scrubber with rule explanations and one-click fixes; denial-risk score; timely-filing countdowns; group by payer; bulk submit with partial-failure summary | Saved views with counts and dollar totals; risk chips; keyboard triage |
| 3.5 Claim Editor / Detail | Line-level edits with live scrubber; attachments (PWK); claim history with diffs; secondary claim creation | Workspace with live validation rail; sticky Submit; lifecycle pipeline |
| 3.6 Claim Submission and Tracking | Batch tracking (999/277CA/835) with rejection reasons; auto-resubmission of corrected claims; clearinghouse status | Animated acknowledgement timeline; batch progress; drill to claims |
| 3.7 Payment Posting | Auto-posting of ERAs with exceptions queue; unapplied cash tracking; deposit reconciliation | Totals footer; exception chips; split view ERA vs ledger |
| 3.8 ERA Posting Detail | Line-level CARC/RARC explanations in plain language; underpayment detection vs contract (simulated); route to denials | Line expansion; variance highlighting; activity |
| 3.9 Patient Statements | Statement cycles; e-statement vs paper preference; dunning cadence; payment plan status | Statement preview; cycle timeline; bulk send progress |
| 3.10 Denial Management | Root-cause categories with dollar impact; appeal deadline countdowns; assign by rules; prevention insights back to front-end processes | Kanban by stage with WIP limits and totals; aging chips; group by reason |
| 3.11 Denial / Appeal Workspace | AI-drafted appeal letter (labeled) with cited documentation; attachment checklist; outcome tracking | Split workspace; document preview; pre-submit checklist |
| 3.12 Revenue and Financial Reports | Payer mix, collections, A/R aging, and denial trends with drill-down; comparison periods; scheduled packs; narrative summary | Drill chain with breadcrumbs; chart / table toggle; export |

**Additional acceptance criteria**

- [ ] Every worklist sorts by dollars at risk and filing deadline by default, and totals match the filtered rows.
- [ ] A claim's lifecycle pipeline shows the same status in Practice Claims, RCM, Payer Management, and the Patient Portal.
