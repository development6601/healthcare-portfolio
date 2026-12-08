# Module 03 — Practice Management System

> Source: reference document section 3. Practice Management runs the ambulatory clinic: provider and location setup, patient panels, scheduling, insurance capture, visit billing, and practice performance reporting.

Foundation documents apply to every page here: [design system](../foundation/02-design-system.md), [components](../foundation/03-component-library.md), [shell and routes](../foundation/04-app-shell-navigation-and-routing.md), [mock data](../foundation/05-mock-data-and-frontend-state.md), [motion](../foundation/07-motion-and-animation.md), [responsive](../foundation/08-responsive-design.md).

---

## 1. Module summary

| Item | Value |
|------|-------|
| Route base | `/app/practice` |
| Sidebar group / icon | Clinical / `Stethoscope` |
| Primary roles | Front desk (check-in, scheduling, patient accounts, checkout), Physician and Nurse (flow board, rooming, own schedule), Biller (visit charges, practice claims, balances), Hospital admin acting as practice administrator (setup, reports), Executive (reports, read-only) |
| Default facility | Sunrise Family Clinic (`FAC-SFC`), three locations: Sunrise Main (410 Maple Ave), Sunrise Northside, Sunrise Lakeview |
| Sidebar pages | Front Office · Schedule · Patients · Payers & Plans · Charges · Claims · Balances · Reports · Setup |
| Badges | Front Office (patients waiting > 15 min), Charges (visits awaiting charge posting), Claims (claims with scrubber errors), Balances (accounts > 90 days) |

---

## 2. Page map

| # | Page | Route | Features covered | Roles |
|---|------|-------|------------------|-------|
| 3.1 | Front Office Dashboard (patient flow board) | `/app/practice` | Appointment Scheduling, Medical Billing (checkout), Insurance Management (eligibility at check-in) | Front desk, nurse, physician |
| 3.2 | Appointment Scheduler | `/app/practice/schedule` | Appointment Scheduling | Front desk, physician (own), nurse |
| 3.3 | Patient List | `/app/practice/patients` | Patient Management | Front desk, nurse, physician, biller |
| 3.4 | Patient Account | `/app/practice/patients/:patientId` | Patient Management, Insurance Management, Medical Billing | Front desk, biller, nurse, physician |
| 3.5 | Payers and Plans | `/app/practice/insurance` | Insurance Management | Front desk, biller, admin |
| 3.6 | Visit Charges | `/app/practice/billing/charges` | Medical Billing | Biller, physician (own charges), front desk (read) |
| 3.7 | Practice Claims | `/app/practice/billing/claims` | Medical Billing | Biller |
| 3.8 | Patient Balances and Collections | `/app/practice/billing/balances` | Medical Billing | Biller, front desk |
| 3.9 | Practice Performance Reports | `/app/practice/reports` | Practice Performance Reports | Admin, executive, biller |
| 3.10 | Practice Setup | `/app/practice/settings` | Practice and Provider Management | Admin, super admin |

---

## 3. Page specifications

### 3.1 Front Office Dashboard — `/app/practice`

**Purpose:** a live patient-flow board for today's clinic session, showing where every scheduled patient is (Scheduled → Arrived/Checked-In → Roomed → With provider → Checkout → Completed), who is waiting too long, and who has not shown. It is the front office's home screen and the place where check-in, rooming, and checkout happen.

**Entry points:** sidebar "Practice → Front Office", Home "Patient flow board mini" widget for the front desk role, the Scheduler's "Open flow board" link.

**Layout:**

```
PageHeader: Front Office · Sunrise Main · Mon, Dec 7, 2026 ◀ ▶   Location ▾  Provider ▾   [Book appointment] [Walk-in ▸primary]
┌ KPI row ───────────────────────────────────────────────────────────────────────────────────────────────┐
│ Scheduled today 64 │ Arrived 31 │ Waiting > 15 min 2 ⚠ │ No-shows 3 │ Copays collected $455.00 │ Elig. issues 1 │
├────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ Flow board  (SegmentedControl: Board | List)      Provider filter chips: [All] [Dr. Chen 18] [Dr. Rao 16] … │
│ SCHEDULED 22 │ ARRIVED/CHECKED-IN 4 │ ROOMED 3     │ WITH PROVIDER 4 │ CHECKOUT 2   │ COMPLETED 26 │
│ ┌──────────┐ │ ┌──────────────────┐ │ ┌──────────┐ │ ┌─────────────┐ │ ┌──────────┐ │ ┌──────────┐ │
│ │10:00 New │ │ │09:45 Follow-up   │ │ │Room 3    │ │ │Dr. Chen     │ │ │Copay $30 │ │ │✓ 9:15    │ │
│ │Ford, E.  │ │ │Bell, B.  ⏱ 18m ⚠ │ │ │⏱ 6m      │ │ │⏱ 12m        │ │ │[Checkout]│ │ │Paid $25  │ │
│ │Dr. Chen  │ │ │Elig ✓  Copay $25 │ │ │[Provider]│ │ │[Done]       │ │ └──────────┘ │ └──────────┘ │
│ │Elig ✓    │ │ │[Room]            │ │ └──────────┘ │ └─────────────┘ │              │              │
│ │[Check in]│ │ └──────────────────┘ │              │                 │              │              │
│ └──────────┘ │                      │              │                 │              │              │
├────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ No-shows and cancellations today (collapsible strip): 3 no-shows · 1 late cancel · [Waitlist matches 2]  │
└────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Components and behavior:**

- `KpiCard` × 6. Clicking "Waiting > 15 min" filters the board to those cards; "No-shows" expands the bottom strip; "Copays collected" opens the End-of-Day Collections report (3.9) for today; "Elig. issues" opens Payers and Plans → Eligibility tab filtered to today's exceptions.
- **Flow board:** a `KanbanBoard` with six fixed lanes. Each card shows appointment time, appointment type, `Last, F.` name (click → `PatientQuickView`), provider, an eligibility chip (`CheckCircle2` "Elig ✓", warning "Elig ?" when not yet checked, critical badge "INACTIVE" when coverage failed), copay due, and a **time-in-status timer** (`Clock` + minutes). Timers turn to the warning style at 15 minutes and to the critical badge "WAIT 30m+" at 30 minutes. Each card has one lane-specific action button plus an `ActionMenu` (Open account, Open chart (EHR), Reschedule, Cancel, Mark no-show, Print superbill, Send portal invite).
- Dragging a card forward runs the same action as its button (dropping into "Arrived" opens the Check-in modal). Backward moves ask for a reason ("Checked in by mistake"). "Completed" accepts cards only from "Checkout".
- Lane statuses use `StatusBadge`: Scheduled (info), Arrived / Checked-In (info), Roomed, With Provider and Checkout are module statuses added to `src/config/statuses.ts` with the info tone, Completed (success), No Show (neutral), Cancelled (neutral).
- **List view:** `DataTable` with the same data: time, patient, provider, type, status, room, time in status, eligibility, copay due, copay collected, and actions. Useful for printing the day sheet (Export → PDF "Day sheet").
- **No-show handling:** 15 minutes after a Scheduled appointment's start time with no check-in, the card shows a warning chip "Late 15m". The front desk can **Mark no-show** (`ConfirmDialog`: optional no-show fee per the practice policy, "Send reschedule SMS" toggle). The card moves to the bottom strip; the open slot is offered to the waitlist (toast "Slot 10:30 AM opened · 2 waitlist matches · Offer").
- **Walk-in** (primary): opens the Book Appointment modal (3.2) with today's date, the next open slot, and "Walk-in" preselected; the result lands directly in "Arrived/Checked-In".
- Live behavior: portal check-ins and telehealth arrivals (`Video` icon cards) move cards automatically; a "Last updated 8s ago" caption and a refresh icon sit above the board.

**Modals and drawers:**

| Modal | Content and result |
|-------|--------------------|
| **Check-in** (`lg`) | Four sections: (1) Identity: photo, DOB confirm, address/phone confirm with an "Update" link; (2) Insurance: card images (`FileDropzone` with webcam capture, "Rescan card"), payer/plan/member ID, and the latest eligibility result card (Active ✓, copay, deductible remaining) with "Re-check eligibility" (mock eligibility service, 800ms, writes an X12 270/271 pair to the Integration Message Log); (3) Forms: checklist of intake forms (HIPAA acknowledgement, consent to treat, financial policy) with `SignaturePad` or "Completed in portal ✓"; (4) Payment: copay due with "Collect now" (opens the Checkout payment panel) or "Collect at checkout". Primary **Check in** → card moves to Arrived/Checked-In, toast "Ethan Ford checked in · Dr. Chen · 10:00 AM", timer starts. When eligibility is Inactive, an `InlineAlert` (critical) offers "Convert to self-pay", "Update insurance", or "Check in anyway (reason)". |
| **Room patient** (`sm`) | Exam room `Select` (only free rooms at this location, from Setup), clinical staff (nurse/MA), "Vitals taken" checkbox. Result: Roomed, room shown on card. |
| **Send to provider** | One click from the Roomed card ("Provider"); notifies the provider; status With Provider. The card shows "Open chart" which goes to `/app/ehr/patients/:patientId`. |
| **Done with provider** | From the With Provider card; requires the encounter to exist (the EHR note may still be unsigned, shown as a warning chip "Note unsigned"). Moves to Checkout and creates a pending charge in Visit Charges (3.6). |
| **Checkout** (`lg`) | Left: visit summary (provider, type, codes posted so far, follow-up orders from the provider such as "Return in 3 months"); middle: **Follow-up booking** with an inline `SlotPicker` filtered to the same provider and the requested interval; right: **Payment panel** (copay due today, prior balance, total due; method `RadioCards` Card / Cash / Check; card uses the test card flow; cash shows amount tendered and change; check shows check number; "Defer payment" requires a reason). Primary **Complete checkout** → payment posted to the patient account and RCM patient payments, receipt `RCP-######` generated (Print / Email / Send to portal), card moves to Completed. Toast "Checkout complete · $30.00 collected · Receipt RCP-204817". |

**States:** an empty board before the session shows `EmptyState` "No appointments scheduled for this location today · Book appointment". The physician role sees only their own cards by default (toggle "Show all providers").

---

### 3.2 Appointment Scheduler — `/app/practice/schedule`

**Purpose:** book, reschedule, cancel, and track appointment slots and no-shows across providers and locations, including waitlists, recurring series, and appointment types with fixed durations.

**Layout:**

```
PageHeader: Schedule   [Find next available] [Waitlist (5)] [Book appointment ▸primary]
┌ Left rail 240px ─────────┬ CalendarGrid ─────────────────────────────────────────────────────┬ Waitlist ┐
│ ◀ December 2026 ▶        │ Tue, Dec 15, 2026   [Day|Week|Month]   Sunrise Main ▾  ◀ Today ▶  │ (toggle)  │
│ mini month               │        Dr. Chen      Dr. Rao       Dr. Webb     Jenna Cole NP  🔒Dr. Evans│
│ Location ▾ Sunrise Main  │ 9:00  [Follow-up ]  [Physical  ]  ░ Admin ░   [Sick 15  ]    ░░░░░░░░ │
│ Providers                │ 9:30  [Bell, B.  ]  [          ]               [         ]    ░ Not    ░ │
│ ☑ ● Dr. Lisa Chen        │ 10:00 [NEW Ford,E ]                            [Nurse vis]    ░ schedul-░ │
│ ☑ ● Dr. Anil Rao         │ 10:30 [  30 min   ]  [Follow-up]                              ░ able    ░ │
│ ☑ ● Dr. Marcus Webb      │ 12:00 ░░░░ Lunch ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│ ☑ ● Jenna Cole, NP       │ …                                                                  │           │
│ ☐ 🔒 Dr. Emily Evans     │ Utilization: Chen 94% · Rao 88% · Webb 71% · Cole 63%               │           │
│ Appointment types legend │                                                                    │           │
└──────────────────────────┴────────────────────────────────────────────────────────────────────┴───────────┘
```

**Components and behavior:**

- `CalendarGrid` **Day** view with one column per provider (15-minute grid lines, 30-minute labels, session hours from the provider's schedule template, 8:00 AM–5:00 PM). Blocked time (lunch, admin, hospital rounds) is hatched with a label. **Week** view shows one provider × 7 days; **Month** view shows booked/available counts per day with a utilization tint.
- Appointment blocks use the `CalendarGrid` type styling and show patient name, type, duration, status badge, and icons: `Video` (virtual), `Repeat` (recurring series), `Globe` (booked in the Patient Portal), `HeartHandshake` (scheduled from a CRM referral).
- **Credentialing lock:** providers whose credentialing status (module 16) is not Active appear with a `Lock` in the provider list and in `ProviderPicker`; their column renders fully hatched with "Not schedulable — credentialing in process (module 16)". Clicking it shows a `Tooltip` with the status and a link to the Provider Credential File for users with credentialing access. Dr. Emily Evans is seeded in this state. When her status becomes Active, the column unlocks in the same session.
- Click an empty slot → Book Appointment modal prefilled with provider, date, time, and location. Drag a block → reschedule confirm ("Move Ethan Ford to Tue, Dec 15 · 11:00 AM with Dr. Chen? Send updated reminder ✓"). Drag across providers asks to confirm the provider change. Dropping onto a blocked or locked area snaps back with a tooltip.
- A per-column footer shows **schedule utilization** (booked minutes ÷ available minutes) for the visible day.
- **Find next available** (modal `md`): appointment type, provider(s) or "Any provider", location, preferred days and times (morning / afternoon), and earliest date. It returns the first 10 slots via `SlotPicker` with "Book" on each.

**Book Appointment modal (`lg`):**

| Field | Required | Behavior |
|-------|----------|----------|
| Patient | * | `PatientSearch`; "+ New patient" opens the New Patient modal (3.3) and returns here with the patient selected. Shows insurance and the last eligibility result inline |
| Appointment type | * | `Select` from Setup (New patient 30 min, Established follow-up 15, Annual physical 30, Sick visit 15, Procedure 30, Nurse visit 15, Virtual visit 20, Well child 30). Selecting a type sets the duration and filters providers allowed to see that type |
| Provider | * | `ProviderPicker` (credentialing lock applies; shows next available per provider) |
| Location | * | Defaults to the provider's location that day |
| Date and slot | * | `DatePicker` + `SlotPicker`; only slots of the full duration are offered. Overbooking (double-booking) is allowed only with the "Allow overbook" permission and shows a warning `InlineAlert` |
| Reason for visit | * | Text, 200 characters; feeds the EHR encounter |
| Recurring | — | `Toggle`. When on: frequency (Weekly / Every 2 weeks / Monthly / Custom), day(s), end after N occurrences or end date. A preview list shows each occurrence with ✓ available or ⚠ conflict and an alternative slot per conflict |
| Referring provider / referral | — | Optional; prefilled when booked from a CRM referral (`REF-#####`) |
| Reminders | — | SMS / Email / Voice toggles, timing (48h and 2h default from Setup) |
| Run eligibility now | — | Checkbox, default on for new patients |
| Notes for front desk | — | Textarea |

Primary **Book appointment** → toast "Appointment booked · APT-552318 · Tue, Dec 15 · 10:00 AM · Dr. Chen · Confirmation sent". Patient conflicts (same patient already booked within 2 hours) show a warning in the modal before saving.

**Appointment drawer (block click, 560px):** header with status badge and `StatusPipeline` (Scheduled → Arrived/Checked-In → Roomed → With provider → Checkout → Completed). Details: patient, type, provider, location, room, reason, booked by and channel (front desk, portal, CRM, telehealth), reminder history (sent / delivered / confirmed by patient), eligibility snapshot. Actions: Check in (opens 3.1 modal), Reschedule (`SlotPicker`), Cancel (reason `Select`: patient request, provider unavailable, weather, other; "Late cancellation" auto-tagged inside 24h with an optional fee; "Offer slot to waitlist" toggle on), Mark no-show, Edit series (for recurring: "This appointment / This and following / Entire series"), Print appointment card, Open account.

**Waitlist (`WaitlistPanel`, right, toggled):** patients waiting for earlier slots with preferred provider, appointment type, availability windows ("Weekday mornings"), date added, and priority. When a slot opens (cancel, no-show, reschedule), matching rows highlight with "Match" chips. **Offer slot** sends a simulated SMS; after 10s the mock patient accepts (or declines for seeded "decliner" rows), and the appointment is booked automatically with toast "Waitlist offer accepted · Ruth Diaz · Thu 2:30 PM". "+ Add to waitlist" opens a short modal.

**States:** a provider with no template for the day shows a gray column "No session"; a location with no providers shows `EmptyState` with a link to Setup.

---

### 3.3 Patient List — `/app/practice/patients`

**Purpose:** maintain outpatient panels and find any clinic patient quickly.

**Layout:** PageHeader ("Patients", primary "New patient"), saved-view tabs, `DataTable`.

**Saved views:** My panel (physician default: patients with this PCP) · All patients · New this month · Balance due · Missing insurance or expired card · No visit in 18 months · Inactive.

**Columns:**

| Column | Content |
|--------|---------|
| Patient | `PatientCell`: "Ford, Ethan", `MRN-118391`, "34 y · M" |
| DOB | Mar 22, 1992 |
| Phone | (555) 013-8842 |
| PCP / panel | `ProviderCell` (Dr. Lisa Chen) |
| Primary insurance | "Aetna · Open Access PPO" tag, or "Self-pay" neutral badge; eligibility dot (verified within 30 days ✓ / stale warning) |
| Preferred pharmacy | "Community Pharmacy · Maple Ave" |
| Last visit | Date + type |
| Next appointment | Date + provider, or "—" |
| Balance | `CurrencyCell`; > 90 days shows a warning chip |
| Portal | Active / Invited / Not invited |
| Status | Active / Inactive / Deceased |
| Actions | `ActionMenu`: Open account · Book appointment · Check eligibility · Collect payment · Send portal invite · Open chart (EHR) · Mark inactive |

**Filters:** PCP, Location, Payer, Age range, Balance range, Last visit range, Portal status, Has upcoming appointment. **Search:** name, MRN, DOB, phone, member ID.

**Row click:** `PatientQuickView` drawer; "Open full page" → Patient Account. **Bulk actions:** Export, Send portal invites, Reassign PCP (panel transfer modal with reason), Run eligibility.

**New Patient modal (`xl`, `FormStepper`, no separate route):**

| Step | Fields (required *) | Validation and behavior |
|------|---------------------|--------------------------|
| 1. Demographics | First*, Last*, Preferred name, DOB*, Sex at birth*, Gender identity, Preferred language*, Race, Ethnicity, Photo | Duplicate check on Last name + DOB against the shared patient index (HMS and Practice); a match shows "Possible duplicate" with Compare / Use existing |
| 2. Contact and pharmacy | Mobile*, Email, Address*, Preferred contact method, Emergency contact (name*, relationship*, phone*), **Preferred pharmacy** (`Combobox` over the pharmacy directory showing name, address, NCPDP ID, 24h badge, e-Rx enabled ✓) | ZIP and phone masks; pharmacy becomes the EHR e-Rx default |
| 3. Insurance | `RadioCards` Insured / Self-pay. Card capture: front and back via `FileDropzone` or webcam, then **Read card** (simulated OCR, 1.2s) fills payer, plan, member ID, group, and copays printed on the card, each field marked "From card" until edited. Fields: Payer*, Plan*, Member ID*, Group, Subscriber relationship*, Effective date, "+ Secondary". "Check eligibility" button | Member ID format per payer mock rule (Aetna: `W` + 9 digits) |
| 4. Panel and preferences | PCP (`ProviderPicker`), Primary location*, Communication consents, Portal invite (toggle, default on) | — |
| 5. Review | Summary with Edit links; "Create patient" (primary) | — |

On success: toast "Patient created · Ethan Ford · MRN-118391 · Book appointment", with the patient added to the shared patient index (visible from HMS, EHR, CRM, Portal admin) and an audit event "Patient record created". If the portal toggle was on, an invite code appears in Portal admin accounts.

---

### 3.4 Patient Account — `/app/practice/patients/:patientId`

**Purpose:** the clinic's administrative record for one patient: demographics, preferred pharmacy, insurance, visit history, and account balance.

**Layout:** `PatientBanner` pinned (shows MRN, PCP Dr. Chen, payer, and a balance chip "Balance $0.00"); PageHeader actions: Edit (secondary), `SplitButton` primary **Book appointment ▾** (Book appointment, Collect payment, Check eligibility), `ActionMenu` (Print face sheet, Print statement, Send portal invite, Merge records, Mark inactive, Open EHR chart).

**Tabs:**

| Tab | Content |
|-----|---------|
| Overview | `DescriptionList` cards: Demographics, Contact and emergency contact, **Preferred pharmacy** (name, address, phone, NCPDP ID, "Change" opens the pharmacy `Combobox`; a pharmacy history list shows prior choices), Panel (PCP, location, patient since), Communication preferences and consents, Portal status, Alerts (for example "Collect updated card at next visit") |
| Insurance | Policy cards ordered Primary / Secondary / Tertiary: payer, plan, member ID, group, subscriber, effective and term dates, card images (click → zoom), copays (PCP / specialist / urgent care), and the **latest eligibility result** (Active ✓, checked date, deductible met/remaining, OOP met). Actions per card: Re-verify, Edit, Set as primary, Terminate (end date). "Eligibility history" table: date, checked by (user or batch), result, copay, link to the raw 271 (`CodeBlock`) |
| Appointments | Upcoming and past `DataTable` (date, provider, type, status, channel); no-show count with a warning chip at 2+; "Book appointment" |
| Visit history | `Timeline` of visits: date, provider, type, diagnoses, CPT codes posted, charge total, claim status (`StatusBadge`, link to Practice Claims or RCM claim), and "Open note" (EHR). Filter by provider and year |
| Billing | Account ledger `DataTable` (date, description, charges, insurance payments, adjustments, patient payments, running balance), aging summary (Current, 31–60, 61–90, 90+), payment plans, statements sent (links to RCM statements), receipts. Actions: **Collect payment** (payment panel from Checkout), Create payment plan (monthly amount, start date, card on file, auto-pay toggle), Send statement |
| Documents | Insurance cards, intake forms, consents, referral letters; upload; `DocumentPreview` |
| Audit | Admin/privacy roles only: views and changes from module 19 |

**Edit:** inline editable `FormSection`s with `StickyFormFooter`; changes to name, DOB, or member ID require a reason and are audited.

---

### 3.5 Payers and Plans — `/app/practice/insurance`

**Purpose:** store payer details and plan information, and manage eligibility-related practice data, including batch eligibility before the clinic day.

**Tabs:**

| Tab | Content |
|-----|---------|
| Payers | `DataTable`: payer name, EDI payer ID, type (Commercial, Medicare, Medicaid, Medicare Advantage), clearinghouse route, claims address, provider phone, timely filing limit (days), plans count, patients count, practice enrollment status (from module 16 "Ready to Bill" per provider: "4/5 providers Ready to Bill"). Row click → drawer with contacts, portal URL, EDI settings (270/837/835 enabled toggles), and the per-provider enrollment list (Dr. Evans shows "Enrollment pending" with a `Lock`) |
| Plans | `DataTable`: plan name, payer, product (PPO, HMO, EPO, POS, Medicare Advantage), network status (In-network / Out-of-network), default copays (PCP, specialist, urgent care), referral required (Yes/No), prior auth rules count, fee schedule linked, patients. "Add plan" modal: payer*, plan name*, product*, network status*, copays, referral required, eligibility service type codes, notes |
| Eligibility | Daily batch view for the selected date: `DataTable` of scheduled appointments with patient, provider, payer/plan, member ID, last checked, result (`StatusBadge` Active / Inactive / Pending / Error), copay, deductible remaining, and "View 271". Toolbar: date picker, **Run batch for Tue, Dec 15 (42 appointments)** (simulated progress bar, ~3s; each result writes a 270/271 pair to the Integration Message Log), and saved views All / Exceptions / Not checked. Exceptions (inactive coverage, plan mismatch, missing member ID) show the critical badge and a "Fix" action that opens the patient's Insurance tab |

Primary page action: "Add payer" (modal: name*, EDI payer ID*, type*, clearinghouse*, timely filing days*, addresses). The detailed eligibility response layout (benefits, prior auth flag) is shared with RCM Insurance Verification (module 06, 3.2); clicking "View 271" opens that same result card in a drawer.

---

### 3.6 Visit Charges — `/app/practice/billing/charges`

**Purpose:** create charges from visits. Each completed visit becomes a charge slip with CPT/HCPCS procedures and ICD-10 diagnoses priced from the practice fee schedule.

**Layout:** KPI strip (Visits awaiting charges 7 · Posted today 26 · Charge lag avg 0.6 days · Charges today $3,145.00). Saved views: Awaiting charges · Draft · Posted today · On hold · All.

**Columns:** visit date, patient, provider, appointment type, encounter (`ENC-######`, link to EHR note), note status (Signed / Unsigned warning), CPT codes (chips), ICD-10 codes (chips), total (`CurrencyCell`), status (Draft, Pending Review, Posted, On Hold), and actions.

**Charge slip drawer (720px, row click):**

- Header: patient, DOS, provider, location, payer, and "Open note".
- **Diagnoses:** ordered list (A–L pointers) with an ICD-10 `Combobox`; codes the provider selected in the EHR note arrive pre-filled (for example M54.50 Low back pain, unspecified).
- **Procedures:** line table with CPT/HCPCS (`Combobox`), modifiers (up to 4), units, diagnosis pointers, fee (auto from the fee schedule, read-only unless the user has override permission), and line total. A quick-pick strip of the practice's common codes: 99202–99205, 99212–99215, 99395/99396, 36415, 81002, 90471, 90686, 93000.
- Inline checks: missing diagnosis pointer, E/M level not allowed for the appointment type (for example a new-patient code on an established patient shows a warning).
- Actions: Save draft, Hold (reason), **Post charges** (primary). Posting sets the slip to Posted, adds the charges to the patient ledger, and creates the same charge record in RCM Charge Capture (`/app/rcm/charges`) where the enterprise coding review can see it. Toast "Charges posted · Ethan Ford · 99203 · $165.00".

**Batch actions:** Post selected (only slips with no errors), Print superbills.

---

### 3.7 Practice Claims — `/app/practice/billing/claims`

**Purpose:** prepare claims from posted charges and follow them to payment, from the practice's point of view. The claim record is shared with RCM; RCM holds the full editor, submission batches, and remittance tools.

**Layout:** PageHeader (primary "Prepare claims"), saved views: Ready to prepare · Scrubber errors · Submitted · Paid · Denied · All. `DataTable` columns: claim ID (`CLM-########`), patient, payer, DOS, provider, charges, scrub result (Clean ✓ / "1 error" critical badge / "2 warnings"), status (Draft, Clean, Submitted, Accepted, Rejected, Paid, Partially Paid, Denied), paid amount, patient responsibility, age (days), and actions (Open, Scrub, Submit, Open in RCM).

**Prepare claims** (modal `md`): lists posted charge slips without a claim (grouped by payer), checkboxes, and "Create claims". Each claim is scrubbed by the shared RCM scrubber; self-pay visits are skipped with a note "Self-pay visits go to patient statements".

**Claim drawer (560px):** header with the RCM claim `StatusPipeline`, service lines, scrub results with the same fix-in-place controls as RCM (module 06, 3.4), payer, totals, and a short history. Actions: **Send to payer** (primary when Clean; adds the claim to the next RCM submission batch, writes an `837P` row to the Integration log, and the 999 acknowledgement arrives 10s later), Hold, and "Open full claim" (↗ `/app/rcm/claims/:claimId`).

**States:** billers without RCM access still see the drawer, but "Open full claim" is hidden.

---

### 3.8 Patient Balances and Collections — `/app/practice/billing/balances`

**Purpose:** manage patient balances, collect copays and balances, and follow up on overdue accounts.

**Layout:** KPI strip (Patient A/R $18,420.00 · Over 90 days $3,105.00 · Copay capture rate 93% · Payment plans active 14). Saved views: All balances · Over 90 days · Payment plans · Collected today · Small balances (< $10).

**Columns:** patient, guarantor, balance (`CurrencyCell`), aging buckets (mini stacked bar), last statement date, last payment, payment plan (Yes/No), next appointment (so the front desk can collect at check-in), follow-up status (None, Called, Promise to pay, Sent to collections hold), and actions (Collect payment, Send statement, Create task, Write off small balance).

**Collect payment** (modal `md`): the payment panel from Checkout plus "Apply to" (Oldest first / Specific visit). Result: ledger updated, receipt generated, and a patient payment row in RCM Payment Posting → Patient payments. Payments made in the Patient Portal arrive here automatically with a `Globe` "Portal" tag.

**Copays collected today** (tab): every copay and balance payment for the date with time, patient, provider, method, amount, collected by, and receipt; totals by method; "Close day" (primary) locks the day and produces the End-of-Day Collections report (3.9). Deferred copays are listed with their reason.

---

### 3.9 Practice Performance Reports — `/app/practice/reports`

**Purpose:** report visit volume, provider productivity, collections, schedule utilization, and the end-of-day collections summary.

**Layout:** report library on the left (grouped list), viewer on the right. Viewer header: `DateRangePicker`, Location, Provider, "Compare to previous period" toggle, Export (PDF, Excel, CSV), Schedule (modal: frequency, day, recipients, format).

```
┌ Library ──────────────────┬ End-of-Day Collections · Sunrise Main · Mon, Dec 7, 2026 ─────────────────┐
│ DAILY                      │ Scheduled 18 (Dr. Chen) · Arrived 17 · No-show 1 · Charges $3,145.00       │
│ ▸ End-of-day collections   │ ┌ Collections by method (DonutChart) ┐ ┌ By provider (table) ──────────────┐ │
│   Day sheet                │ │ Card $485 · Cash $120 · Check $60  │ │ Dr. Chen  17 visits  $665.00      │ │
│ WEEKLY / MONTHLY           │ └────────────────────────────────────┘ └──────────────────────────────────┘ │
│   Visit volume             │ Detail DataTable: time · patient · type · copay due · collected · method · │
│   Provider productivity    │ receipt · deferred reason                                                   │
│   Collections              │ Footer totals: Copays $455.00 · Prior balances $210.00 · Total $665.00     │
│   Schedule utilization     │ Deferred: 2 copays $60.00 · Day status: Closed by Maria Lopez 5:42 PM      │
│   Outstanding balances     │                                                                            │
└────────────────────────────┴────────────────────────────────────────────────────────────────────────────┘
```

| Report | Content (chart + table) |
|--------|-------------------------|
| End-of-day collections | Copays and balance payments by method, provider, and user; deferred copays; reconciliation against the cash drawer ("Counted cash" input shows over/short) |
| Day sheet | All appointments with status, charges posted, and payments |
| Visit volume | `BarChart` of visits by day/week, stacked by appointment type and location; new vs established patients |
| Provider productivity | Per provider: visits, new patients, wRVUs, charges, average charge per visit, E/M level distribution (`BarChart` 99212–99215), days to close notes; `ScatterPlot` visits vs wRVUs |
| Collections | Charges vs payments trend, net collection rate, copay capture rate, payer vs patient payments |
| Schedule utilization | `Heatmap` (provider × hour) of booked vs available minutes, no-show rate, late cancellation rate, average lead time, waitlist fills |
| Outstanding balances | Patient and insurance balances by aging bucket, with a "Create follow-up task" action per row (tasks appear in global My Tasks) |
| Weekly provider productivity and balances | The E2E step 6 combined report: provider productivity table plus outstanding balances, scheduled every Monday 7:00 AM by default |

Every chart drills down to the underlying list (for example clicking Dr. Chen's bar opens the Day sheet filtered to her). Analytics (module 14) reads the same metrics.

---

### 3.10 Practice Setup — `/app/practice/settings`

**Purpose:** configure locations, providers, schedules, specialties, appointment types, fee schedules, and practice settings.

**Tabs:**

| Tab | Content |
|-----|---------|
| Practice profile | Legal name, group NPI, TIN, taxonomy, billing address, logo; settings: copay collection policy (at check-in / at checkout), no-show fee amount and grace minutes, late-cancel window (24h), reminder timing, portal self-scheduling on/off (read by Portal booking), eligibility batch time (6:00 PM the day before) |
| Locations | `DataTable` of locations (name, address, phone, hours, place of service code 11, exam rooms count, status); edit drawer with exam rooms list (Room 1–8, type, equipment) used by the Room patient modal |
| Providers | `EntityCard` grid: provider, credentials, specialty, NPI, locations, credentialing status from module 16 (Active ✓ / `Lock` In process), per-payer "Ready to Bill" chips, panel size and panel cap. Edit drawer: specialties, locations per weekday, appointment types allowed, panel cap, default schedule template. "Add provider" saves and asks "Start credentialing for this provider?" (→ `/app/credentialing/providers/new`) |
| Schedule templates | Weekly template grid per provider (weekday × time): sessions, slot length, blocks (lunch, admin, hospital rounds) and which appointment types each block accepts; exceptions (vacation, holidays) with a date range; "Apply template" from a date forward with a preview of affected appointments |
| Appointment types | `DataTable`: name, duration, color/style, new vs established, virtual allowed, portal bookable, default CPT hint (for example New patient → 99203), allowed providers, status. Inline edit; durations must be multiples of 5 minutes |
| Fee schedule | `DataTable` of CPT/HCPCS: code, description, practice fee, effective date, and expected allowed amounts per payer (columns per contracted payer, for example Aetna 99203 $118.40). Import CSV, "Increase all by %" (modal with preview), version history |

Changes write audit events. Unsaved edits trigger the discard guard.

---

## 4. End-to-end workflow in the UI — "New Patient Clinic Visit"

The Scenario Launcher seeds Sunrise Family Clinic with Dr. Chen's template and starts at Step 1 as **Front desk (Maria Lopez)**. "Next Tuesday" is Tue, Dec 15, 2026. The Scenario Guide's "Jump to visit day" button sets the demo date for the Practice module to Dec 15 (a "Simulated date" chip appears in the PageHeader).

| Source step | Screen and exact interaction | Visible result |
|-------------|------------------------------|----------------|
| 1. Front office creates a new patient and captures insurance card details | Patient List → **New patient** → Demographics: Ethan Ford, DOB Mar 22, 1992, M → Contact and pharmacy: Community Pharmacy, Maple Ave → Insurance: upload card front/back → **Read card** fills Aetna · Open Access PPO, member ID W284613307, group 0871652 → **Create patient** | Toast "Patient created · Ethan Ford · MRN-118391"; card images stored in the Insurance tab |
| 2. Scheduler books a 30-minute new-patient slot with Dr. Chen next Tuesday at 10:00 AM | Toast action **Book appointment** (or Schedule → Day view Tue, Dec 15 → Dr. Chen column → click 10:00) → type **New patient (30 min)** → **Book appointment**. Dr. Emily Evans appears locked in `ProviderPicker` | Block "NEW · Ford, E." 10:00–10:30 in Dr. Chen's column; `APT-552318`; reminder SMS shown as Sent |
| 3. Day of visit: eligibility checked; patient arrives and is marked Arrived/Checked-In | Scenario Guide **Jump to visit day** → Payers and Plans → Eligibility shows the overnight batch result for Ethan: Active ✓, copay $30. Front Office board → Ethan's card → **Check in** → confirm identity and card → **Check in** | Card moves to Arrived/Checked-In with a timer; 270/271 pair in the Integration Message Log |
| 4. Visit completed; CPT/ICD charges posted from the encounter | **Room** (Room 3, Nina Patel) → **Provider**. Switch role to **Physician (Dr. Chen)**: Open chart → sign the note with M54.50 and 99203 → back on the board → **Done with provider**. Switch to **Biller**: Visit Charges → Ethan Ford → review → **Post charges** | Slip Posted, $165.00; the same charge appears in RCM Charge Capture; ledger shows the charge |
| 5. Claim prepared and sent; copay collected at checkout | As **Front desk**: Checkout lane → **Checkout** → card 4242 4242 4242 4242 → **Complete checkout**. As **Biller**: Practice Claims → **Prepare claims** → `CLM-26004471` scrubs Clean → **Send to payer** | Receipt `RCP-204817` for $30.00; claim Submitted → Accepted (999 after 10s); `837P` and `999` rows in the Integration log |
| 6. Weekly report shows provider productivity and outstanding balances | As **Hospital admin**: Reports → **Weekly provider productivity and balances** → week of Dec 14 | Dr. Chen's row shows the new-patient visit and wRVUs; Ethan's $88.40 expected Aetna payment ($118.40 allowed − $30.00 copay) appears in Outstanding (insurance) until the ERA posts; "Create follow-up task" works |

## 5. Practical example demo script — Sunrise Family Clinic, Dr. Chen's day

1. Select facility Sunrise Family Clinic → Front Office (Mon, Dec 7, 2026), filter provider chip **Dr. Chen 18**.
2. The board shows 18 cards across the lanes; move two Scheduled cards through check-in, rooming, and provider to show arrival tracking and timers; mark the 3:30 PM patient as **No show** (one of the 18).
3. Open Visit Charges → "Posted today" → 17 slips for Dr. Chen totaling $3,145.00; open one slip to show CPT/ICD lines priced from the fee schedule.
4. Open Balances → "Copays collected today" → **Close day**.
5. Open Reports → **End-of-day collections**: Card $485.00, Cash $120.00, Check $60.00; copays $455.00 + prior balances $210.00 = $665.00; 2 deferred copays ($60.00). Export to PDF.

## 6. Mock data

| Entity | Seed |
|--------|------|
| Practice and locations | Sunrise Family Clinic (`FAC-SFC`), group NPI, TIN; Sunrise Main (8 exam rooms), Northside (6), Lakeview (5) |
| Providers | Dr. Lisa Chen (Family Medicine, Main), Dr. Anil Rao (Internal Medicine, Main), Dr. Marcus Webb (Family Medicine, Northside), Jenna Cole, NP (Lakeview), Dr. Emily Evans (Internal Medicine, credentialing In process, locked) |
| Schedule templates | Mon–Fri 8:00 AM–5:00 PM, lunch 12:00–1:00, 15-minute grid; Dr. Chen Tuesday admin block 9:00–9:30 |
| Appointment types | 8 types listed in 3.2 with durations and colors |
| Patients | 500 detailed patients shared with the patient index (Sunrise panel ≈ 1,900 of them plus the 5,000-row aggregate panel); Ethan Ford created during the scenario (`MRN-118391`) |
| Appointments | 4 weeks back and 6 weeks forward, ≈ 64 per day at Main; Dr. Chen 18 on Dec 7 (17 arrived, 1 no-show); 12 recurring series; 5 waitlist entries |
| Payers and plans | 8 payers from the reference catalog; 22 plans (for example Aetna Open Access PPO, BCBS Blue Choice HMO, Medicare Part B, Horizon Choice PPO) |
| Fee schedule | ≈ 120 CPT/HCPCS codes with practice fees and expected allowed amounts for 5 payers (99203 $165.00 / Aetna $118.40) |
| Charges, claims, payments | 3 months of history; Dec 7 copays $455.00 and prior balances $210.00 by method as in section 5; patient A/R $18,420.00 |
| Receipt / ID formats | Receipt `RCP-######`; uses shared `APT-`, `ENC-`, `CLM-` formats |

## 7. Feature coverage checklist

| Source feature | Where it lives in the UI |
|----------------|--------------------------|
| Practice and Provider Management — configure locations, provider schedules, specialties, and practice settings | 3.10 Practice Setup (Practice profile, Locations with exam rooms, Providers with specialties and credentialing status, Schedule templates, Appointment types, Fee schedule); credentialing lock in `ProviderPicker` and Scheduler columns (3.2) |
| Patient Management — maintain outpatient panels, demographics, preferred pharmacy, and visit history | 3.3 Patient List (panel views, New Patient modal, panel reassignment), 3.4 Patient Account (Overview with preferred pharmacy, Visit history timeline, Appointments, Documents) |
| Appointment Scheduling — book, reschedule, cancel, and track appointment slots and no-shows | 3.2 Scheduler (`CalendarGrid` provider columns, Book modal, drag reschedule, cancel, recurring series, waitlist, find next available), 3.1 Front Office flow board (arrival tracking, no-show handling, walk-ins) |
| Insurance Management — store payer details, plan info, and eligibility-related practice data | 3.5 Payers and Plans (Payers, Plans, Eligibility batch), 3.4 Insurance tab (policy cards, card images, eligibility history), Check-in modal eligibility re-check (3.1), New Patient card capture (3.3) |
| Medical Billing — create charges from visits, prepare claims, and manage patient balances | 3.6 Visit Charges (charge slips from encounters, fee schedule pricing), 3.7 Practice Claims (prepare, scrub, send), 3.8 Balances and Collections, Checkout modal copay collection (3.1), 3.4 Billing ledger |
| Practice Performance Reports — visit volume, productivity, collections, and schedule utilization | 3.9 Reports (Visit volume, Provider productivity, Collections, Schedule utilization, End-of-day collections, Outstanding balances, Weekly combined report), KPI row in 3.1 |

## 8. Acceptance criteria

- [ ] The flow board moves cards through Scheduled → Arrived/Checked-In → Roomed → With provider → Checkout → Completed with the correct modal at each step; timers turn to warning at 15 minutes and critical at 30 minutes.
- [ ] Marking a no-show moves the card to the no-show strip, applies the fee policy, and offers the slot to matching waitlist entries.
- [ ] The scheduler books, drags to reschedule (with confirm), cancels with a reason, and marks no-shows; appointment types set durations; recurring series preview conflicts and support "this / following / all" edits.
- [ ] Providers whose credentialing status is not Active show a `Lock` in `ProviderPicker` and a hatched column, and cannot be booked; activating them in module 16 unlocks them in the same session.
- [ ] New patients can be created with card capture and simulated OCR; duplicates are detected; the preferred pharmacy becomes the EHR e-Rx default.
- [ ] Eligibility can be checked per patient and in a batch; each check writes a 270/271 pair to the Integration Message Log; inactive coverage blocks a silent check-in.
- [ ] Posting a charge slip prices lines from the fee schedule, updates the ledger, and creates the charge in RCM Charge Capture.
- [ ] Practice claims scrub through the shared scrubber and send to the RCM submission batch with 837P/999 traffic in the Integration log.
- [ ] Checkout collects copays by card (test cards), cash with change, or check; produces a receipt; and updates Balances and RCM patient payments. Portal payments appear in Balances.
- [ ] The end-of-day collections report totals by method, provider, and user, matches the closed day, and exports to PDF/Excel/CSV.
- [ ] The Scenario Launcher runs "New Patient Clinic Visit" end to end without dead ends.

## 9. Advanced capabilities

Every page in this module meets the [Advanced Experience Standard](../foundation/09-advanced-experience-standard.md): universal capabilities U1–U15 and the requirements of its archetype. The table adds the module-specific advanced features on top of section 3.

**Module-wide:** a practice-day simulation that moves patients through the flow board in real time; no-show risk scoring on every appointment; eligibility status reused everywhere a patient appears; cost estimates before the visit.

| Page | Advanced functionality | Advanced UI |
|------|------------------------|-------------|
| 3.1 Front Office Dashboard | Patient flow board with stage timers (Arrived → Roomed → With provider → Checkout); bottleneck detection ("Room wait above 15 min for 3 patients"); provider running-late alerts with patient notification | Flow board with live movement; wait-time rings; TV mode for the front desk |
| 3.2 Appointment Scheduler | Multi-provider grid with conflict detection, credentialing lock, and room resources; smart "Find next available" across providers by visit type; waitlist auto-offer; recurring series; bulk reschedule for provider absence | Drag and resize blocks; availability shading; now line; mini month with density dots; agenda on phones |
| 3.3 Patient List | Saved views (new patients, balance due, missing insurance); recall lists (due for follow-up); bulk outreach to CRM | Row expansion with balance, next appointment, and alerts; favorites; completeness meters |
| 3.4 Patient Account | Ledger with running balance; payment plan management; statement history; insurance coverage timeline | Account summary header; activity with diffs; print statement |
| 3.5 Payers and Plans | Payer performance (days to pay, denial rate); fee schedule comparison by payer; contract expiry alerts | Comparison table; sparklines; expiry countdown chips |
| 3.6 Visit Charges | Charge lag tracking; missing-charge detection (visit completed without charges); coding suggestions; bulk submit to claims | Totals footer; aging chips; inline edit of codes with validation |
| 3.7 Practice Claims | Claim scrubber results inline; status tracking from RCM; bulk resubmit | Status pipeline cells; group by payer; currency totals |
| 3.8 Patient Balances and Collections | Propensity-to-pay segmentation; automated reminder cadence (simulated); payment plan offers; bulk statement send | Aging buckets chart with drill; segment chips; totals footer |
| 3.9 Practice Performance Reports | Provider productivity (RVUs, visits, no-show rate); comparison periods; benchmarks; narrative summary | Drill-down chain; chart / table toggle; scheduled reports |
| 3.10 Practice Setup | Visit type templates (duration, resources, color); scheduling rules builder; change history | Section search; diff before save; impact summary |

**Additional acceptance criteria**

- [ ] Scheduling never books a locked provider, a double-booked room, or a slot outside the visit type's rules, and explains every rejection.
- [ ] Missing-charge detection lists every completed visit without charges within one refresh.
