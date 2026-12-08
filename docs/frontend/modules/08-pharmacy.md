# Module 08 — Pharmacy Management System

> Source: reference document section 8. Pharmacy Management handles medication masters, prescription fulfillment, inventory, interaction alerts, refills, and pharmacy billing.

Foundation documents apply to every page here: [design system](../foundation/02-design-system.md), [components](../foundation/03-component-library.md), [shell and routes](../foundation/04-app-shell-navigation-and-routing.md), [mock data](../foundation/05-mock-data-and-frontend-state.md), [motion](../foundation/07-motion-and-animation.md), [responsive](../foundation/08-responsive-design.md).

---

## 1. Module summary

| Item | Value |
|------|-------|
| Route base | `/app/pharmacy` |
| Sidebar group / icon | Clinical / `Pill` |
| Primary roles | Pharmacist (Sam Okafor, PharmD: all pages and actions, including the technician tasks, because the demo has no separate technician role), Hospital admin and Super admin (inventory, formulary, reports), Biller (read-only on Billing and POS), Physician (read-only view of the Interaction Alert Log entries for their own prescriptions) |
| Default facility | Community Pharmacy (`FAC-PHR`). When opened under another facility, an `InlineAlert` says "Pharmacy data is scoped to Community Pharmacy" and offers a facility switch |
| Sidebar pages | Dashboard · Rx Queue · Drugs and Formulary · Inventory · Purchase Orders · Interaction Alerts · Refills · Billing and POS |
| Badges | Rx Queue (prescriptions in "Incoming", seed 8), Inventory (items at or below reorder point, seed 14), Interaction Alerts (alerts awaiting resolution), Refills (portal requests plus refills due, seed 6) |
| Permissions | `pharmacy:view`, `pharmacy:dispense`, `pharmacy:inventory`, `pharmacy:formulary` (edit catalog), `pharmacy:billing`, `pharmacy:override-alert` |

Status tones follow the shared vocabulary. This module adds three statuses to `src/config/statuses.ts`: **Ready for Pickup** (Info), **Out of Stock** (Critical), and **Rejected Claim** (Critical, same tone as Denied).

---

## 2. Page map

| # | Page | Route | Features covered | Roles |
|---|------|-------|------------------|-------|
| 3.1 | Pharmacy Dashboard | `/app/pharmacy` | All (overview) | Pharmacist, admin |
| 3.2 | Prescription Queue | `/app/pharmacy/queue` | Prescription Management | Pharmacist |
| 3.3 | Prescription Processing | `/app/pharmacy/rx/:rxId` | Prescription Management, Drug Interaction Alerts, Pharmacy Inventory (fill decrements stock), Pharmacy Billing (claim and pickup) | Pharmacist |
| 3.4 | Drug Catalog and Formulary | `/app/pharmacy/drugs` | Medication and Drug Management | Pharmacist, admin |
| 3.5 | Drug Detail | `/app/pharmacy/drugs/:drugId` | Medication and Drug Management, Pharmacy Inventory | Pharmacist, admin |
| 3.6 | Inventory | `/app/pharmacy/inventory` | Pharmacy Inventory | Pharmacist, admin |
| 3.7 | Purchase Orders and Receiving | `/app/pharmacy/inventory/orders` | Pharmacy Inventory | Pharmacist, admin |
| 3.8 | Interaction Alert Log | `/app/pharmacy/alerts` | Drug Interaction Alerts | Pharmacist, admin, physician (own Rx) |
| 3.9 | Refill Management | `/app/pharmacy/refills` | Refill Management | Pharmacist |
| 3.10 | Pharmacy Billing and Point of Sale | `/app/pharmacy/billing` | Pharmacy Billing | Pharmacist, biller (read) |

---

## 3. Page specifications

### 3.1 Pharmacy Dashboard — `/app/pharmacy`

**Purpose:** a live picture of the pharmacy workload: what is waiting, what is at risk (alerts, stock, expiry), and what is ready for pickup.

**Entry points:** sidebar "Pharmacy → Dashboard", Home quick-launch tile, breadcrumb.

**Layout:**

```
PageHeader: Pharmacy Operations     Community Pharmacy · Live            [New prescription] [Open Rx queue ▸primary]
┌ KPI row ────────────────────────────────────────────────────────────────────────────────────────────────┐
│ Rx in queue 38 │ Incoming (unaccepted) 8 │ Ready for pickup 11 │ Avg fill time 14 min │ Open alerts 5 │ Low stock 14 │
├─────────────────────────────────────────────┬──────────────────────────────────────────────────────────┤
│ Queue by stage (horizontal bar: Incoming,   │ Prescriptions filled per hour (line, today vs 7-day avg;  │
│ Verification, Interaction review, Filling,  │ dashed target line = 12/hour)                             │
│ Final check, Ready, On hold)                │                                                           │
├─────────────────────────────────────────────┼──────────────────────────────────────────────────────────┤
│ Needs attention (table, 6 rows): alerts     │ Stock watch (table, 6 rows): low stock and expiring ≤ 90  │
│ awaiting resolution, prescriber callbacks   │ days; "Reorder" button per row                            │
│ overdue, claim rejects, will-call > 7 days  │                                                           │
├─────────────────────────────────────────────┼──────────────────────────────────────────────────────────┤
│ Incoming prescriptions (ActivityFeed, live) │ Today's dispensing and billing (StatTiles: Dispensed 42,  │
│ new NewRx and portal refill requests        │ Claims paid 36, Rejected 3, Collected $1,184.50)          │
└─────────────────────────────────────────────┴──────────────────────────────────────────────────────────┘
```

**Components and behavior:**

- `KpiCard` × 6, each a link: Rx in queue → Queue (board); Incoming → Queue filtered to "Incoming"; Ready for pickup → Queue filtered to "Ready for pickup"; Avg fill time (receipt to ready, delta vs 7-day average) → Queue list sorted by wait; Open alerts → Interaction Alert Log with status "Awaiting resolution"; Low stock → Inventory with filter "Low stock".
- **Queue by stage** `BarChart`: clicking a bar opens the Queue filtered to that stage.
- **Needs attention** is a compact `DataTable` with a "Type" tag (Alert, Callback overdue, Claim reject, Will-call aging), patient, Rx number, age of issue, and an "Open" button that goes to the relevant page (Processing, Billing, Queue).
- **Stock watch**: item, on hand, reorder point, days of supply left, nearest expiry; the "Reorder" button opens the Create PO modal (3.7) with the item preloaded.
- **Incoming prescriptions** `ActivityFeed` is fed by the simulator: new NCPDP NewRx messages from the EHR and Telehealth, plus portal refill requests. Each item shows the time, patient, drug, prescriber, and an "Accept" link that moves the Rx to "Data entry / Verification". A "New prescriptions (2) · Refresh" pill appears when the list is scrolled.
- Data auto-refreshes every 60s; "Last updated 12s ago" with a manual refresh icon.

**States:** skeleton KPI cards and charts while loading; each card handles its own error with an inline retry. Users without `pharmacy:view` see `PermissionState`.

---

### 3.2 Prescription Queue — `/app/pharmacy/queue`

**Purpose:** manage every prescription from receipt to pickup (source feature "Prescription Management": receive, validate, fill, and dispense).

**Entry points:** sidebar badge "Rx Queue 8", Dashboard cards, EHR/Telehealth e-prescribing, portal refill approvals.

**Layout:** PageHeader (primary "New prescription"), `SegmentedControl` **Board / List**, saved-view tabs: All active · My work · Urgent · Waiting on prescriber · Ready for pickup · Picked up (today) · Cancelled/Rejected. `FilterBar` with Source, Prescriber, Payer, Priority, Drug class, Promise time, and "Has alert".

**Board view (`KanbanBoard`)** with nine columns:

`Incoming` → `Data entry / Verification` → `Interaction review` → `Filling` → `Final check` → `Ready for pickup` → `Picked up`; plus the side lane `On hold / Needs prescriber`.

- **Card content:** Rx number (monospace), patient name and age, drug + strength + form, quantity / days supply, prescriber, source badge (E-Rx, Telehealth, Portal refill, Phone, Walk-in), priority (Urgent shown with a filled warning chip), promise time ("Promised 3:30 PM"; warning when within 15 minutes, `Overdue` critical badge when past), icons for allergy alert (`AlertOctagon` critical badge when unresolved), interaction alert (warning `AlertTriangle`), insurance status (`CheckCircle2` verified, `Clock` pending, `AlertTriangle` reject), and the assigned pharmacist avatar.
- **Interaction review** cards with unresolved severe alerts use the critical badge "SEVERE ALERT" and sort to the top.
- **Ready for pickup** cards show the will-call bin ("Bin C-14") and age; more than 7 days uses the warning style, and at 10 days the card shows "Return to stock?" (see Actions).
- **On hold / Needs prescriber** cards carry a reason tag: Awaiting prescriber callback, Awaiting prior authorization, Out of stock, Insurance issue, Patient request.
- **Drag rules:** forward progress is completed on the Prescription Processing page. On the board, only these moves are allowed: Incoming → Data entry / Verification (accept), any stage → On hold / Needs prescriber (reason modal), and On hold → its previous stage (resume). Other drops snap back with a tooltip "Complete this step on the prescription page". Card click opens the Rx drawer; double-click or "Open" goes to Processing.

**List view columns:**

| Column | Content |
|--------|---------|
| Rx | `RX-4410041`, source badge |
| Patient | `PatientCell` (name, ID, age/sex) |
| Drug | "Atorvastatin 20 mg tablet", qty / days supply |
| Prescriber | `ProviderCell` + clinic |
| Stage | `StatusBadge` for the stage |
| Alerts | Count with severity icons |
| Insurance | Verified / Pending / Reject (NCPDP reject code) / Self-pay |
| Received | `DateCell` |
| Promise time | Time with warning/overdue style |
| Assigned to | Avatar |
| Actions | `ActionMenu`: Open, Accept, Put on hold, Resume, Reassign, Print label, Cancel Rx |

**Rx drawer (720px):** tabs Summary (Rx details, patient allergies, last fill), Alerts, Contact log, History (`Timeline`), and Claim. Footer: "Open full page" (↗) and the stage's next action.

**Bulk actions:** Accept selected, Assign to me, Print labels, Export.

**New prescription modal (`lg`)** for phone, fax, or walk-in prescriptions: Patient* (`PatientSearch`), Source* (Phone, Fax, Walk-in, Transfer in), Prescriber* (`Combobox` with NPI), Drug* (`Combobox` from the catalog, shows strength, form, formulary tier), Sig* (free text plus common sig picker), Quantity* (`NumberInput`), Days supply* , Refills authorized* (0–11), Date written*, DAW code, Diagnosis (ICD-10, optional), Notes. Validation: written date not in the future and not older than the state limit (one year; the mock uses 365 days), quantity greater than zero, sig required. Primary "Add to queue" creates an Rx in Incoming and toasts "RX-4410040 added · Open".

**Actions and results:**

| Action | Result |
|--------|--------|
| Accept | Card moves to Data entry / Verification, assigned to the current user; toast "RX-4410041 accepted" |
| Reject Rx (from Incoming, reason required: Illegible, Prescriber not authorized, Duplicate, Cannot fill, Other) | Status Rejected; an NCPDP `RxResponse` (denied) row is logged in the Integration Message Log; the prescriber's EHR Prescriptions page shows "Pharmacy rejected" |
| Put on hold | Reason and expected resolution date required; card moves to On hold / Needs prescriber |
| Return to stock (will-call 10 days) | `ConfirmDialog`; claim reversal is submitted; stock lots are re-added; status Cancelled |
| Cancel Rx | `ConfirmDialog` with reason; if a claim exists it is reversed |

**Real-time behavior:** the simulator adds an incoming NewRx every 90 seconds. EHR e-prescriptions created during the session appear in "Incoming" immediately.

**States:** empty board column shows "No prescriptions here". Empty queue state: "Queue is clear · New prescription".

---

### 3.3 Prescription Processing — `/app/pharmacy/rx/:rxId`

**Purpose:** the single working page that carries one prescription through verification, alert review, prescriber contact, counseling, fill, label and final check, and dispense (source steps 2–6 of the end-to-end example).

**Entry points:** Queue card "Open", Dashboard "Needs attention" rows, Refills "Process", Billing "Resolve reject", `/app/pharmacy/rx/RX-4410041`.

**Layout:**

```
PatientBanner: Nora Quinn  57 y · F  DOB …  HID-2026-007316  [ALLERGY: Penicillin (severe)]  Horizon Health Plan PPO
Header: RX-4410041 · Atorvastatin 20 mg tablet · Qty 30 · 30 days · Refills 5     Prescriber: Dr. Lisa Chen, Sunrise Family Clinic
StatusPipeline: Incoming ✓ → Data entry/Verification ◐ → Interaction review ○ → Filling ○ → Final check ○ → Ready for pickup ○ → Picked up ○
                                                                              [Put on hold ▾]  [Verify and continue ▸primary]
┌ Steps (left 320px, sticky) ──────────┬ Working area ────────────────────────────────────────────────────────┐
│ ◐ 1 Verify                           │                                                                      │
│ ○ 2 Review alerts (DUR)       ⚠ 1    │   (content of the selected step)                                     │
│ ○ 3 Prescriber contact               │                                                                      │
│ ○ 4 Counseling note                  │                                                                      │
│ ○ 5 Fill and scan                    │                                                                      │
│ ○ 6 Label and final check            │                                                                      │
│ ○ 7 Dispense                         │                                                                      │
│ Progress ▓░░░░░░ 0/7                 │                                                                      │
└──────────────────────────────────────┴──────────────────────────────────────────────────────────────────────┘
```

The header's primary button changes with the step ("Verify and continue", "Mark filled", "Pass final check", "Dispense"); only one is primary at a time. Steps unlock in order, but a completed step can be reopened until Final check is passed. Steps map to the pipeline: 1 → Data entry / Verification, 2–3 → Interaction review, 4–5 → Filling, 6 → Final check, then Ready for pickup, and 7 → Picked up.

**Step 1: Verify (identity, insurance, Rx details).**

| Block | Fields and behavior |
|-------|--------------------|
| Patient identity | `DescriptionList` comparing the e-prescription demographics (name, DOB, address, phone) with the pharmacy profile; matches show ✓, mismatches show a warning with "Update profile" or "Wrong patient" (puts the Rx On hold). Two required confirmations (`Checkbox`): "Name and DOB match" and "Address matches". "Profile updates" quick-edit for new allergies, phone, and conditions; adding an allergy re-runs the alert check |
| Insurance | Primary plan (Horizon Health Plan PPO, `PAY-HHP`), member ID, BIN 610999 · PCN HHPRX · Group RX1042, eligibility chip (Active/Inactive from the mock eligibility service), secondary coverage, "Self-pay instead" toggle. "Run test claim" returns the plan's copay ($10.00 Tier 1 generic) or a reject without billing |
| Rx details | Prescribed vs dispensed product (generic substitution `Toggle`, DAW code), strength, form, sig with a plain-language expansion ("Take 1 tablet by mouth once daily"), quantity, days supply (auto-checked against quantity ÷ sig; mismatch shows a warning), refills authorized and remaining, written date, expiration (one year), prescriber NPI, diagnosis. A "View original NewRx" link opens the raw message in a `CodeBlock` |
| Validation | Missing sig, expired Rx, invalid prescriber, or non-matching quantity/days supply puts a blocking `InlineAlert` with "Put on hold: Needs prescriber" |

"Verify and continue" runs DUR (the drug-utilization review) against the shared interaction knowledge base used by CDSS (module 10). No alerts: the Rx skips to step 4. Alerts found: step 2 opens.

**Step 2: Review alerts (DUR, drug interaction and allergy).**

- A severe alert opens a non-dismissible `CriticalAlertModal` immediately; moderate and informational alerts show as `InsightCard`s in the step, each requiring a decision before the step can complete.
- The alert list shows type (Drug-drug, Drug-allergy, Duplicate therapy, Dose range), severity (`Severe` critical badge, `Moderate` warning, `Minor` info), drugs involved, clinical effect, recommendation, and source.
- **Seeded E2E alert (RX-4410041):** "Severe drug interaction: atorvastatin + clarithromycin." Clarithromycin (RX-4398876, filled here 4 days ago, 7-day course) inhibits CYP3A4 and raises atorvastatin exposure, increasing the risk of myopathy and rhabdomyolysis. Recommendation: do not exceed atorvastatin 20 mg daily during clarithromycin, or hold the statin until the course ends, and counsel on muscle pain. The modal's actions: **Contact prescriber** (primary, opens the contact log), **Acknowledge with reason**, **Override with reason**, and **Put on hold**. Reasons are a required `Select` (Prescriber consulted and approved, Dose is within the recommended limit, Short course ending, Benefit outweighs risk) plus a required note. Overrides need `pharmacy:override-alert`.
- **Seeded practical-example alert (amoxicillin):** "Allergy: Penicillin (severe). Amoxicillin is a penicillin; reaction on file: hives and throat swelling." Actions: **Contact prescriber** (primary), **Override with reason** (requires a clinical rationale and is flagged for pharmacist-in-charge review), **Reject Rx**.
- Every decision writes a row to the Interaction Alert Log (3.8) with the outcome and the override reason, and an audit event.

**Step 3: Prescriber contact (contact log).**

- Table of contact attempts: date/time, method, contacted person, reason, outcome, pharmacist. Primary "Log contact" opens a modal (`md`): Method* (Phone, Fax, Electronic change request), Contacted person* (prefilled from the prescriber's office), Date/time* (defaults to now), Reason* (Interaction, Allergy, Clarification, Out of stock, Prior authorization, Too soon, Other), Outcome* (Approved as written, Change approved, Cancel Rx, Left message, No answer), Notes. If the outcome is "Change approved", a nested form creates the replacement Rx (drug `Combobox`, sig, quantity, days supply, refills) as a new Rx (for example RX-4410032), re-runs DUR on it automatically (a clean result shows "No alerts"), and marks the original "Cancelled: replaced".
- **Electronic change request:** sends an NCPDP `RxChangeRequest` (logged in the Integration Message Log); the simulator returns an `RxChangeResponse` after 20 seconds and a toast "Dr. Chen's office responded: approved". This demonstrates the asynchronous prescriber response.
- While waiting, the Rx sits in On hold / Needs prescriber; a callback reminder is added to My Tasks.

**Step 4: Counseling note.** A `Textarea` with a template picker (for example "Statin counseling": take at the same time daily, report unexplained muscle pain or dark urine, avoid large amounts of grapefruit juice, interaction reminder), a key-points `Checkbox` list, counseling method (In person, Phone), language and interpreter, and "Counseling required by plan" tag. The note is saved to the patient's pharmacy profile and is shown again at dispense for acknowledgement. The step is complete when at least one key point is selected or "Counseling offered" is set with a reason.

**Step 5: Fill and scan.**

| Element | Behavior |
|---------|----------|
| Product selection | Stock list for the dispensed drug, sorted first-expire-first-out: NDC, manufacturer, lot, expiry, on hand. The default is the earliest non-expired lot with enough stock (for example NDC `68180-0518-09`, lot `AT24117`, expires Aug 2027, 168 on hand; NDC values are fictional). Expired lots are disabled with a critical `Expired` badge; lots expiring within 90 days show a warning |
| Quantity dispensed | `NumberInput` (default equals the prescribed quantity; partial fill creates a remaining-balance Rx) |
| Barcode scan check | Two fields: "Scan stock bottle" and "Scan prescription label". A "Scan simulator" row offers **Simulate correct scan** and **Simulate wrong scan**. A match shows ✓ "NDC matches prescribed product"; a mismatch shows a critical banner "NDC does not match RX-4410041" and blocks filling until the correct bottle is scanned or the mismatch is overridden with a reason |
| Packaging | Container type, child-resistant cap, auxiliary labels (checkboxes, for example "May cause muscle pain: report to doctor") |
| Fill confirmation | Primary "Mark filled" |

**On Mark filled:** the lot quantity decreases (168 → 138), a transaction "Issue · RX-4410041 · 30 tablets" is written to Inventory, and if stock falls to or below the reorder point (150) a **Low stock** alert is raised, a toast appears ("Atorvastatin 20 mg is below reorder point · Create PO"), and the Dashboard badge updates.

**Step 6: Label and final check.**

- `DocumentPreview` of the 4 × 2.5 in prescription label: pharmacy name and phone, Rx number, patient, drug and strength, sig, quantity, refills remaining, prescriber, fill date, discard-after date, NDC, auxiliary warnings, and a Code 128 barcode of the Rx number. Toolbar: Print label (simulated), Reprint, Zoom.
- Final check checklist (all required): right patient, right drug and strength, right quantity, label matches Rx, auxiliary labels applied, counseling note ready. A second `Checkbox` "Pharmacist final verification" records the verifying pharmacist and time.
- Primary "Pass final check": status becomes **Ready for Pickup**, a will-call bin is suggested (Bin C-14, editable), the pharmacy claim is submitted automatically to the mock PBM (see 3.10), the claim response card shows "Paid · Plan paid $18.40 · Patient copay $10.00", and the patient is notified (portal "Medications and Refills" shows "Ready for pickup"; the SMS/email "sent" status is shown only). Claim rejects show the NCPDP code (for example 75 Prior authorization required) and a "Resolve reject" button that goes to Billing and POS.

**Step 7: Dispense.**

- Pickup panel: ID verification (`Checkbox` "Photo ID checked" plus picked-up-by `RadioGroup`: Patient / Representative with name and relationship), counseling acknowledgement (`RadioGroup`: Counseled and understands / Counseling offered and declined (reason required)), payment (copay $10.00 due; cash, card with the test cards, HSA/FSA, account), and `SignaturePad` for pickup signature.
- Primary "Dispense": status becomes **Picked up** (`Dispensed` badge); the receipt opens in `DocumentPreview` (Print, Send to portal); the record is written to the patient's medication history; the original fill is recorded as fill 1 of 6 (refills remaining stays 5; each later refill decrements it by one); the EHR Prescriptions page shows "Dispensed"; and the charge posts to RCM Charge Capture. Toast: "RX-4410041 dispensed to Nora Quinn · Receipt · View".

**Other actions (header `ActionMenu`):** Print Rx copy, View patient profile (`PatientQuickView`), Transfer out, Return to stock (before pickup; reverses the claim and re-adds the lot), Cancel Rx, Audit trail.

**States:** an expired lot or out-of-stock drug blocks step 5 with "Out of stock · Create PO · Put on hold: Out of stock". A claim reject banner stays pinned under the header until resolved. Users without `pharmacy:dispense` see steps as read-only.

---

### 3.4 Drug Catalog and Formulary — `/app/pharmacy/drugs`

**Purpose:** maintain the medication master: drugs, strengths, forms, and formulary status (source feature "Medication and Drug Management").

**Layout:** PageHeader (primary "Add drug"), saved-view tabs: All · Formulary · Non-formulary · Restricted (PA required) · Controlled substances · Inactive. `DataTable` with a `SegmentedControl` Table / Cards.

**Columns:**

| Column | Content |
|--------|---------|
| Drug | Generic name (bold) and brand in parentheses, for example "Atorvastatin (Lipitor)" |
| Strength and form | "20 mg · Tablet · Oral" |
| NDC | Primary NDC, count of other NDCs |
| Therapeutic class | For example "HMG-CoA reductase inhibitor" |
| Schedule | None, CII to CV |
| Formulary tier | `Tag` Tier 1 Preferred generic, Tier 2 Preferred brand, Tier 3 Non-preferred, Tier 4 Specialty |
| Formulary status | Formulary, Restricted (PA required), Non-formulary |
| On hand | Quantity with a `Low Stock` or `Out of Stock` badge when applicable |
| Status | Active / Inactive |
| Actions | `ActionMenu`: Open, Edit, View inventory, Set formulary status, Deactivate |

**Filters:** Therapeutic class, Form, Route, Schedule, Tier, Formulary status, Has interaction rules, Stock state. Search by generic, brand, NDC.

**Add / Edit drug modal (`lg`, three sections):** Identity (generic name*, brand name, drug class*, route*, dosage form*, schedule), Strengths and packages (repeating rows: strength*, NDC*, manufacturer, package size*, unit of measure*, AWP/unit price), and Formulary (tier*, status*, PA required toggle, quantity limit, step-therapy note, preferred alternatives `MultiSelect`). Validation: NDC format `NNNNN-NNNN-NN` and unique; strength must be numeric plus unit. Changing formulary status requires a reason and is audited. Primary "Save drug".

**Row click:** goes to Drug Detail (3.5). **Bulk actions:** Set formulary status, Deactivate, Export. **Import:** "Import catalog (CSV)" modal with a mapped preview.

---

### 3.5 Drug Detail — `/app/pharmacy/drugs/:drugId`

**Purpose:** everything known about one drug: identity, packages, formulary and alternatives, interactions, stock, and use.

**Layout:** header with generic and brand name, schedule badge, formulary status `Tag`, and actions: Edit (secondary), `ActionMenu` (Set formulary status, Deactivate, Create PO). Tabs:

| Tab | Content |
|-----|---------|
| Overview | `DescriptionList`: class, route, forms, indications (reference), standard sig examples, storage (room temperature, protect from light), pregnancy and lactation note, and counseling points used by the Counseling note templates |
| Strengths and packages | Table of strengths and NDCs: strength, NDC, manufacturer, package size, unit price, on hand, active toggle |
| Formulary and alternatives | Current tier and status with the payer overrides table (plan, tier, PA, quantity limit; for example Horizon Health Plan PPO Tier 1, no PA, 90-day limit). **Alternatives** section with two groups: *Generic equivalents* (same ingredient, AB-rated) and *Therapeutic alternatives* (same class, for example rosuvastatin 10 mg, Tier 1), each row showing tier, status, relative cost, and a "View" link; "Suggest alternative" is used by the contact log when an Rx is not covered |
| Interactions and allergy classes | Known interaction pairs from the shared knowledge base (with severity and recommendation, for example clarithromycin: Severe), allergy cross-reactivity class, and duplicate-therapy classes. Read-only in this phase with the note "Managed in Clinical Decision Support" and a link to `/app/cds/interactions` |
| Inventory | On hand by lot (lot, expiry, quantity, location), reorder point and par level, recent transactions; "Adjust stock" and "Create PO" actions |
| Usage | `LineChart` of monthly dispensed quantity, top prescribers, and top plans |

**States:** deactivated drugs show an `InlineAlert` "Inactive: cannot be dispensed or ordered".

---

### 3.6 Inventory — `/app/pharmacy/inventory`

**Purpose:** track stock, expiry, receipts, issues, and reorder points (source feature "Pharmacy Inventory").

**Layout:** KPI strip (Total SKUs 412, Inventory value $214,300, Low stock 14, Out of stock 2, Expiring ≤ 90 days 9, Expired 1). PageHeader primary "Adjust stock". `Tabs`: **Stock**, **Expiry**, **Transactions**, **Reorder settings**.

**Stock tab (`DataTable`):** drug and strength, NDC, on hand, reserved (for filled Rx not yet picked up), available, reorder point, par level, days of supply, nearest expiry, location (shelf, fridge), status badge (In stock, Low Stock, Out of Stock). Row expand shows lots (lot number, expiry, quantity, supplier, received date). Filters: Status, Location, Class, Supplier, Expiry window.

**Expiry tab:** lots grouped by horizon: Expired (critical `Expired` badge), ≤ 30 days, 31–60, 61–90, with quantity and value at risk. Row actions: Mark for return to vendor, Dispose (reason: Expired, Damaged, Recall), Move to front (FEFO flag). A "Quarantine lot" action blocks the lot from being selected during fill.

**Transactions tab:** immutable ledger: date/time, type (Receipt, Issue (dispensed), Return to stock, Adjustment, Disposal, Transfer), drug and lot, quantity (+/−), balance after, reference (PO number or RX number, linked), user, and reason. Filters by type, date, drug, user. Export CSV.

**Reorder settings tab:** editable table of reorder point, par level, preferred supplier, and pack size per drug, with a "Suggested reorder point" computed from 30-day usage and lead time (`InsightCard` style hint "Based on 6.2 units/day × 5 days lead time + safety stock"). "Apply suggestion" per row. "Auto-draft POs when below reorder point" `Toggle`.

**Adjust stock modal (`md`):** Drug and lot* (`Combobox`), Adjustment type* (Count correction, Damage, Expired disposal, Return to vendor, Loss or theft, Transfer out), Quantity* (signed), Reason note* (required for every type), Date. An adjustment over 10% of on hand shows a warning "Large adjustment. A second pharmacist must approve" and creates a pending approval (the approve action is simulated by the pharmacist role switching). Primary "Post adjustment". Toast: "Stock adjusted · Atorvastatin 20 mg · −12".

**Alerts:** low-stock and expiring alerts appear as rows in the "Needs attention" list on the Dashboard, as `InlineAlert`s at the top of this page (collapsible: "14 items at or below reorder point · Create purchase order"), and as notifications. "Create purchase order" from selected rows opens the PO modal with suggested quantities.

**Simulated behavior:** filling a prescription issues stock; receiving a PO adds a lot and clears the low-stock state; both update this page immediately.

---

### 3.7 Purchase Orders and Receiving — `/app/pharmacy/inventory/orders`

**Purpose:** reorder low stock and receive deliveries into inventory.

**Layout:** PageHeader (primary "Create purchase order"), saved-view tabs: Draft · Submitted · Partially received · Received · Cancelled. `DataTable`: PO number (`PO-2026-0412`), supplier, created by, created date, expected delivery, lines, total value, status, actions (Open, Submit, Receive, Cancel).

**Create PO modal (`xl`):** Supplier* (MedSource Wholesale, NorthStar Pharma Distribution), expected delivery*, a lines table (drug `Combobox`*, current stock, reorder point, suggested quantity, order quantity*, pack size, unit cost, line total), shipping and notes. "Add suggested items" adds every item below reorder point. Validation: order quantity a multiple of pack size. Buttons: "Save draft" (secondary) and "Submit order" (primary). Submitting changes status to **Submitted** (Info), logs the order, and toasts "PO-2026-0412 submitted to MedSource Wholesale".

**PO detail drawer (720px):** header status, supplier, and `StatusPipeline` (Draft → Submitted → Partially received → Received); lines table with ordered, received, and outstanding quantities; `Timeline` of events; "Receive" opens the receiving workflow.

**Receiving workflow (modal `xl`):** per line: quantity received*, lot number*, expiry date*, NDC scan (simulated scan field validates the NDC against the ordered product), condition (OK, Damaged, Short), and storage location. Rules: an expiry date within 6 months shows a warning "Short-dated"; a past expiry blocks the line; a quantity differing from ordered flags a discrepancy and requires a note. Primary "Post receipt": creates lots, writes Receipt transactions (+), updates the PO to Partially received or Received, clears matching low-stock states, and toasts "Receipt posted · 5 lines · Atorvastatin 20 mg +500".

**States:** empty "No purchase orders yet · Create purchase order".

---

### 3.8 Interaction Alert Log — `/app/pharmacy/alerts`

**Purpose:** a reviewable record of every drug-drug, allergy, and other DUR alert raised during verification, with the pharmacist's decision (source feature "Drug Interaction Alerts").

**Layout:** KPI strip (Alerts last 7 days 64, Severe 9, Override rate 11.0%, Prescriber changes 18, Awaiting resolution 5). `DataTable`; saved views: Awaiting resolution · Severe · Overridden · Prescriber changed Rx · Allergy · Drug-drug · All.

**Columns:**

| Column | Content |
|--------|---------|
| Time | Raised date/time |
| Patient | `PatientCell` |
| Rx | Link to Processing |
| Type | Drug-drug, Drug-allergy, Duplicate therapy, Dose range |
| Severity | Severe (critical badge), Moderate (warning), Minor (info) |
| Drugs / allergen | "Atorvastatin + Clarithromycin" or "Amoxicillin × Penicillin allergy" |
| Outcome | Awaiting resolution, Acknowledged, Overridden, Prescriber changed Rx, Rx cancelled, Filled as written after consult |
| Override reason | Text (required when Overridden) |
| Prescriber contacted | ✓ with time, or — |
| Resolved by | Pharmacist and time |

**Filters:** date range, severity, type, outcome, drug, prescriber, pharmacist. **Row click:** detail drawer (720px) with the knowledge-base excerpt (mechanism, recommendation, source), patient context (allergy record, concurrent medications), the decision `Timeline` (alert raised, prescriber contacted, outcome, replacement Rx link), and the override reason. Severe overrides show a "Review by pharmacist-in-charge" button (marks reviewed, adds a comment). Export CSV/PDF. Physicians see only alerts on their own prescriptions, read-only.

---

### 3.9 Refill Management — `/app/pharmacy/refills`

**Purpose:** handle refill eligibility, refill requests, and automatic refill workflows (source feature "Refill Management").

**Layout:** KPI strip (Requests to review 6, Due in 7 days 23, Auto-refill enrolled 148, Needs renewal 4). `Tabs`: **Requests**, **Due for refill**, **Auto-refill**, **Needs renewal**, **Rules**.

**Requests tab (`DataTable`):** request time, source (Patient Portal, Phone, Auto-refill, Walk-in), patient, drug, last fill date and days supply, refills remaining, **eligibility** badge, and actions. Seed includes the portal request from Carol Chambers for atorvastatin (forwarded from `/app/portal-admin/refills`, see module 04). Row click opens a drawer showing the Rx, fill history table, and the eligibility rule results.

**Eligibility (computed per request), shown as a checklist:** refills remaining > 0, prescription not expired, drug not a restricted controlled substance for refill, **too-soon rule** (for example refillable when at least 75% of days supply has elapsed; earlier shows "Too soon: eligible Dec 12" with an override reason option such as "Vacation supply"), insurance active, and no unresolved alert on the last fill. Results: **Eligible** (success), **Too soon** (warning), **Needs renewal** (warning, no refills left), **Not eligible** (critical, for example expired Rx).

**Actions:** *Approve and process* (creates an Rx fill in the queue "Data entry / Verification", status of the portal request becomes Approved), *Deny* (reason required: Too soon, Expired, Not eligible, Other; the portal request shows the reason), *Request renewal from prescriber* (sends an NCPDP `RxRenewalRequest` to the EHR Clinical Inbox as a refill request and moves the request to "Needs renewal"; the simulator returns an approval after 30 seconds), *Contact patient* (logs a call). Bulk: Approve eligible, Request renewals.

**Due for refill tab:** patients whose supply will run out within 7 days: patient, drug, days left, last fill, auto-refill toggle, and "Send reminder" (status "sent"). **Auto-refill tab:** enrolled patients with next fill date, payment method on file, last outcome; "Enroll patient" modal (patient, Rx, preferred pickup or delivery, notification preferences, consent `Checkbox`), "Pause" and "Unenroll" (`ConfirmDialog`). The simulator creates a queue entry when an auto-refill reaches its fill date. **Rules tab:** editable rules for the too-soon percentage (default 75%), controlled-substance exclusion, maximum days of supply, and the auto-refill lead time (default 5 days); changes are audited.

**Cross-module effects:** approving or denying updates the portal "Medications and Refills" page and the status in `/app/portal-admin/refills`; the EHR Clinical Inbox shows renewals.

---

### 3.10 Pharmacy Billing and Point of Sale — `/app/pharmacy/billing`

**Purpose:** bill the payer and the patient for dispensed medications and track payments (source feature "Pharmacy Billing").

**Layout:** KPI strip (Claims today 39, Paid 36, Rejected 3, Patient collected today $1,184.50, Outstanding $212.00). `Tabs`: **Claims**, **Point of Sale**, **Payments and till**.

**Claims tab (`DataTable`):** claim number (`CLM-26005102`), Rx, patient, payer and plan, billed, plan paid, patient copay, status (Submitted, Paid, Rejected Claim, Reversed), NCPDP reject code, submitted time. Filters: status, payer, date, reject code. Row click opens the claim drawer.

**Claim drawer:** request summary (BIN/PCN/Group, member ID, NDC, quantity, days supply, ingredient cost, dispensing fee), the mock adjudication response (`CodeBlock` with the NCPDP-style response), and the pricing breakdown: **Plan paid $18.40 · Patient pay $10.00 · Deductible $0 · Plan discount applied**. Reject codes handled: 75 Prior authorization required (action "Request prior authorization" creates an entry in `/app/payer/prior-auth`), 79 Refill too soon (action "Submit with override code", note required), 70 Product not covered (action "Suggest alternative" opens the Formulary alternatives), 65 Patient not covered (action "Re-verify eligibility"). Actions: Resubmit, Reverse claim, Convert to self-pay, Print.

**Adjudication behavior:** when an Rx passes Final check the service submits the claim; the mock payer responds in about 2 seconds with Paid or Rejected based on plan rules. The claim also appears in Payer Claims Processing (`/app/payer/claims`) as type "Pharmacy" for `PAY-HHP`, and a charge appears in RCM Charge Capture; both receive the same claim number. A reversal here reverses them.

**Point of Sale tab:** left side is a will-call search (`SearchInput` by patient name, phone, Rx number, or barcode scan) listing ready prescriptions grouped by patient with bin numbers; selecting items builds the cart. Right side is the **cart and checkout panel**: lines (Rx and copay, optional OTC items from a small catalog), discounts (loyalty, cash discount), tax, total due, payment method (cash with change calculation, card using test numbers `4242 4242 4242 4242` success and `4000 0000 0000 0002` decline, HSA/FSA, account), photo ID check, counseling acknowledgement per Rx, and `SignaturePad` for pickup signature. Primary "Complete sale and dispense" marks every selected Rx as Picked up (same effects as step 7 of 3.3), prints the receipt in `DocumentPreview`, and toasts "Sale complete · $10.00 · Receipt".

**Payments and till tab:** today's payments (time, patient, method, amount, receipt, cashier), refunds (with reason and `ConfirmDialog`), and "Close till" modal (counted cash vs expected, variance with reason).

**States:** a payer timeout (simulated at 30% error rate) shows a warning "Payer not responding · Retry" and lets the pharmacist continue as "Pending claim". Biller sees all tabs read-only.

---

## 4. End-to-end workflow in the UI — "E-Prescription to Dispense"

The Scenario Launcher seeds Nora Quinn at Step 1 (clarithromycin RX-4398876 active, atorvastatin stock 168 tablets, reorder point 150). Role: **Pharmacist (Sam Okafor)** unless noted.

| Source step | Screen and exact interaction | Visible result |
|-------------|------------------------------|----------------|
| 1. Clinic sends e-prescription for atorvastatin 20 mg to the pharmacy | As **Physician (Dr. Chen)**: EHR → Nora Quinn → Prescriptions → e-prescribe atorvastatin 20 mg, 30 tablets, 5 refills → Send to Community Pharmacy. Role switch to **Pharmacist**: Pharmacy → Dashboard "Incoming prescriptions" feed | Dashboard feed and the Queue "Incoming" column show `RX-4410041` (source E-Rx); an NCPDP `NewRx` row appears in the Integration Message Log; the sidebar badge increments |
| 2. Pharmacist verifies patient identity, insurance, and prescription details | Queue → open `RX-4410041` → step 1: tick "Name and DOB match", "Address matches", run **Run test claim** (copay $10.00), review sig and quantity → **Verify and continue** | Step 1 shows ✓; card moves to Data entry / Verification, then Interaction review |
| 3. System alerts a potential interaction with the patient's existing medication | Step 2 opens a `CriticalAlertModal`: "Severe drug interaction: atorvastatin + clarithromycin" | Non-dismissible modal listing mechanism, recommendation, and the clarithromycin fill; card shows the "SEVERE ALERT" badge; an Alert Log row is created as "Awaiting resolution" |
| 4. Pharmacist consults clinician, proceeds with counseling note, and fills Rx | Click **Contact prescriber** → Log contact: Phone, Dr. Chen, reason Interaction, outcome "Approved as written", note "Continue 20 mg; clarithromycin ends in 3 days" → **Acknowledge with reason** (Prescriber consulted and approved). Step 4: pick the Statin counseling template and key points. Step 5: lot `AT24117` preselected → **Simulate correct scan** → **Mark filled**. Step 6: review label, tick final-check items → **Pass final check** | Alert Log row becomes "Filled as written after consult"; step 4 shows ✓; the label preview renders; status becomes Ready for Pickup (Bin C-14) |
| 5. Inventory quantity decreases; low-stock alert triggers reorder if needed | On Mark filled (step 5), then sidebar Inventory (badge increments) → atorvastatin 20 mg row → **Create purchase order** → modal prefilled with 500 tablets → **Submit order** | Stock 168 → 138 (below reorder point 150), transaction "Issue · RX-4410041 · −30", `Low Stock` badge and toast; `PO-2026-0412` Submitted |
| 6. Claim is billed to the payer; patient picks up medication with counseling | Auto-claim after Final check: Billing and POS → Claims shows `CLM-26005102` Paid (patient copay $10.00). Point of Sale → find Nora Quinn → cart → Photo ID ✓, counseling acknowledged, card `4242 4242 4242 4242`, signature → **Complete sale and dispense** | Claim Paid; Rx status Picked up (`Dispensed`); receipt preview; EHR Prescriptions shows Dispensed; the claim also appears in `/app/payer/claims` and RCM Charge Capture |

---

## 5. Practical example demo script — Community Pharmacy, antibiotic Rx (amoxicillin) with penicillin allergy

1. Switch facility to **Community Pharmacy** (role Pharmacist). Open the Dashboard; the Incoming feed shows `RX-4410031` amoxicillin 500 mg capsules, qty 21, from Dr. Lisa Chen for Nora Quinn.
2. Queue → **Accept** → open the Rx. Complete step 1 (identity, Horizon Health Plan PPO eligibility Active).
3. **Verify and continue**: the allergy `CriticalAlertModal` opens: "Allergy: Penicillin (severe). Amoxicillin is a penicillin." Click **Contact prescriber**.
4. In the contact log choose **Electronic change request**, reason Allergy, and write "Please advise a non-penicillin alternative." Send. The card moves to On hold / Needs prescriber; an `RxChangeRequest` appears in the Integration log.
5. After 20 seconds a toast reports "Dr. Chen's office responded: approved doxycycline hyclate 100 mg, 1 capsule twice daily, 7 days". Click **Create replacement Rx** (`RX-4410032`); DUR re-runs and shows "No alerts" (no clarithromycin course in this scenario's seed). The original Rx shows "Cancelled: replaced".
6. Open `RX-4410032`: add the counseling note (take with a full glass of water, avoid lying down for 30 minutes, sun protection), fill from lot `DX25018` with **Simulate correct scan**, and **Pass final check**. The claim `CLM-26005118` returns Paid, copay $10.00.
7. Point of Sale → Nora Quinn → pay by card, tick photo ID and counseling acknowledgement, sign, **Complete sale and dispense**.
8. Open Interaction Alert Log: the allergy alert row shows outcome "Prescriber changed Rx" with the contact time and replacement Rx link. Open Billing → Claims to see the paid claim, and Inventory → Transactions for the doxycycline issue.

---

## 6. Mock data

| Entity | Seed |
|--------|------|
| Drug catalog | ≈350 drugs, ≈520 strengths/NDC packages (fictional NDCs), tiers 1–4, 40 controlled-substance entries, ≈900 interaction pairs shared with CDSS |
| Inventory | 412 SKUs, ≈1,100 lots; 14 at or below reorder point; 2 out of stock; 9 expiring ≤ 90 days; 1 expired lot (quarantined); atorvastatin 20 mg lot `AT24117` expiring Aug 2027 with 168 on hand, reorder point 150, par 600 |
| Suppliers | MedSource Wholesale, NorthStar Pharma Distribution; 12 historical POs; `PO-2026-0412` created in the scenario |
| Prescriptions | 38 active in the queue (8 Incoming, 6 Verification, 5 Interaction review, 5 Filling, 3 Final check, 11 Ready for pickup, 4 On hold), 900 historical fills over 12 months |
| Scenario Rx | `RX-4410041` atorvastatin 20 mg qty 30 · 5 refills (Nora Quinn, Dr. Chen); `RX-4398876` clarithromycin 500 mg, 7-day course (active); `RX-4410031` amoxicillin 500 mg qty 21; replacement `RX-4410032` doxycycline hyclate 100 mg qty 14 |
| Pharmacy patients | Nora Quinn (57 y · F, `HID-2026-007316`, Horizon Health Plan PPO, penicillin allergy severe); Carol Chambers (atorvastatin refill request from the portal); 120 generated pharmacy patients |
| Alerts | 64 in the last 7 days (9 severe, 7 overridden), plus the two scenario alerts |
| Refills | 6 open requests, 23 due within 7 days, 148 auto-refill enrollees |
| Claims | 39 today (36 paid, 3 rejected with codes 75, 79, 70); `CLM-26005102`, `CLM-26005118` |
| Staff | Sam Okafor, PharmD (pharmacist) |

---

## 7. Feature coverage checklist

| Source feature | Where it lives in the UI |
|----------------|--------------------------|
| Medication and Drug Management — maintain drug catalog, strengths, forms, and formulary status | 3.4 Drug Catalog and Formulary (columns, add/edit modal with strengths, forms, NDCs, tier, status), 3.5 Drug Detail (strengths and packages, formulary and alternatives tabs) |
| Prescription Management — receive, validate, fill, and dispense prescriptions | Receive: 3.2 Queue "Incoming" (NewRx, new prescription modal); validate: 3.3 step 1 (identity, insurance, Rx details); fill: 3.3 steps 5–6 (NDC, lot, expiry, barcode scan, label); dispense: 3.3 step 7 and 3.10 Point of Sale |
| Pharmacy Inventory — track stock, expiry, receipts, issues, and reorder points | 3.6 Inventory (stock, Expiry tab, Transactions ledger, Reorder settings, adjustments, alerts), 3.7 Purchase Orders and Receiving, fill-time stock issue in 3.3 step 5, 3.1 Stock watch |
| Drug Interaction Alerts — warn pharmacists of drug-drug or allergy interaction risks | 3.3 step 2 `CriticalAlertModal` and `InsightCard`s, step 3 prescriber contact log, 3.8 Interaction Alert Log (outcome, override reason), 3.5 Interactions tab |
| Refill Management — manage refill eligibility, requests, and automatic refill workflows | 3.9 Refill Management (Requests, Due for refill, Auto-refill, Needs renewal, Rules; too-soon rules; portal requests) |
| Pharmacy Billing — bill insurance/patient for dispensed medications and track payments | 3.10 Claims (adjudication, copay response, rejects), Point of Sale (patient payment, pickup signature), Payments and till; 3.3 steps 6–7 |

---

## 8. Acceptance criteria

- [ ] An e-prescription sent from the EHR appears in the Queue "Incoming" column and on the Dashboard feed, and an NCPDP NewRx row is written to the Integration log.
- [ ] A prescription advances through Verification, Interaction review, Filling, Final check, Ready for pickup, and Picked up; steps cannot be skipped, and board drags follow the allowed-move rules.
- [ ] Step 1 flags identity, insurance, and Rx-detail problems and can put the Rx on hold with a reason.
- [ ] The atorvastatin + clarithromycin severe interaction opens a non-dismissible `CriticalAlertModal`; the Rx cannot proceed until the alert is acknowledged or overridden with a reason, and the decision is written to the Alert Log.
- [ ] The amoxicillin Rx for a penicillin-allergic patient raises the allergy alert; the electronic change request receives a simulated response after about 20 seconds, and the replacement Rx re-runs DUR.
- [ ] The prescriber contact log records method, contact, outcome, and notes for every attempt.
- [ ] Fill requires a non-expired lot (first-expire-first-out default); a wrong barcode scan blocks the fill with a critical banner.
- [ ] Marking filled decreases inventory, writes an Issue transaction, and raises a low-stock alert when stock reaches the reorder point; creating and receiving a PO restores stock and clears the alert.
- [ ] Dispensing requires photo ID, counseling acknowledgement (or a decline reason), payment, and a signature; it updates the EHR and portal status and posts the charge to RCM.
- [ ] The claim is submitted at Final check; Paid shows plan-paid and copay amounts, rejects show an NCPDP code with a resolving action, and reversals propagate to the Payer and RCM views.
- [ ] Refill eligibility applies the too-soon, refills-remaining, and expiry rules; portal refill requests can be approved, denied, or sent for renewal, and auto-refill enrollment creates queue entries on the fill date.
- [ ] The drug catalog supports add, edit, deactivate, and formulary-status changes with an audited reason, and the Drug Detail shows alternatives.
- [ ] The Inventory Expiry tab lists expired and soon-to-expire lots with dispose and return actions; an expired lot cannot be selected at fill.
- [ ] The Scenario Launcher runs "E-Prescription to Dispense" end to end without dead ends.

## 9. Advanced capabilities

Every page in this module meets the [Advanced Experience Standard](../foundation/09-advanced-experience-standard.md): universal capabilities U1–U15 and the requirements of its archetype. The table adds the module-specific advanced features on top of section 3.

**Module-wide:** barcode-driven workflow everywhere (scan field accepts simulated scans and camera scan on mobile); inventory reacts to every dispense and receipt in real time; controlled-substance actions require step-up MFA and witness where required; promise-time tracking for every prescription.

| Page | Advanced functionality | Advanced UI |
|------|------------------------|-------------|
| 3.1 Pharmacy Dashboard | Queue throughput with promise-time compliance; stock-out risk forecast; interaction overrides trend; revenue today | Queue stage KPIs with targets; insight strip; TV mode for the pharmacy floor |
| 3.2 Prescription Queue | Priority by promise time and patient waiting; workload balancing between pharmacists; bulk move between stages; filters by insurance status | Stage board with WIP limits and timers; tabs on phones; live insert |
| 3.3 Prescription Processing | DUR checks (interaction, allergy, duplicate therapy, dose range) with severity; therapeutic substitution suggestions; insurance adjudication simulation with rejection codes; barcode verification; label and counseling sheet preview | Step workspace with pre-submit checklist; critical alert modal; scan feedback flashes |
| 3.4 Drug Catalog and Formulary | Formulary tiers by plan; generic alternatives with cost savings; NDC search | Comparison table; tier chips; saved views |
| 3.5 Drug Detail | Monograph sections; interaction list; stock across locations; price history | Tabs with counts; sparkline price trend; related prescriptions |
| 3.6 Inventory | Reorder points with suggested quantities from usage trends; expiry tracking with FEFO; lot recall search; cycle counts | Expiry countdown chips; totals footer; heat map by shelf |
| 3.7 Purchase Orders and Receiving | Auto-generated POs from reorder points; receive by scan with discrepancy capture; vendor performance | Receiving workspace with scan field; PO status pipeline |
| 3.8 Interaction Alert Log | Override analytics (by prescriber, drug pair); alert fatigue insights; export for P&T committee | Group by severity; drill chain; narrative summary |
| 3.9 Refill Management | Refill-due predictions; auto-refill enrollment; prescriber authorization requests with tracking | Calendar of due refills; SLA chips; bulk request |
| 3.10 Pharmacy Billing and POS | Split tender; insurance copay and discount cards; receipts; end-of-day reconciliation | POS layout optimized for touch; running totals; success animation |

**Additional acceptance criteria**

- [ ] Every dispense decrements inventory by lot, and expired or recalled lots cannot be dispensed.
- [ ] Every interaction override records a reason and appears in the Interaction Alert Log and the audit log.
