# Module 16 — Provider Credentialing System

> Source: reference document section 16. Credentialing manages provider profiles, licenses and certifications, primary-source verification, payer enrollment, renewal alerts, and credentialing compliance reports, and decides whether a provider may be scheduled and billed.

Foundation documents apply to every page here: [design system](../foundation/02-design-system.md), [components](../foundation/03-component-library.md), [shell and routes](../foundation/04-app-shell-navigation-and-routing.md), [mock data](../foundation/05-mock-data-and-frontend-state.md), [motion](../foundation/07-motion-and-animation.md), [responsive](../foundation/08-responsive-design.md).

---

## 1. Module summary

| Item | Value |
|------|-------|
| Route base | `/app/credentialing` |
| Sidebar group / icon | Revenue and Network / `BadgeCheck` |
| Primary roles | Credentialing specialist (Tara Singh: all pages and actions), Super administrator (all), Hospital administrator (read, plus approve or suspend credentialing), Biller (read-only Provider Roster and Enrollment Tracker for Ready to Bill), Executive (Reports, read-only) |
| Default facility | City General Hospital (`FAC-CGH`); the provider directory spans all demo facilities (Sunrise Family Clinic, Summit Orthopedics, Regional Lab) |
| Sidebar pages | Dashboard · Provider Roster · Licenses · Verifications · Payer Enrollment · Renewal Alerts · Reports |
| Badges | Verifications (open checks), Payer Enrollment (follow-ups due), Renewal Alerts (open alerts; warning style when any is within 30 days) |

**Status vocabulary.** Provider credentialing status (a stored field read by every module): `In Process` (Info), `Active` (Success), `Expiring` (Warning), `Expired` (Critical), `Suspended` (Critical). Enrollment stage labels: `Not Started` (Neutral), `Submitted` (Info), `In Review` (Info), `Approved` (Success), `Ready to Bill` (Success). `In Process`, `Suspended`, `Not Started`, and `In Review` are additions to `src/config/statuses.ts`.

**Meaning of the statuses**

| Status | Rule | Schedulable | Billable |
|--------|------|-------------|----------|
| In Process | Onboarding submitted; verifications or committee approval pending | No (`Lock`) | No |
| Active | All required primary-source verifications are Verified, no sanctions, and credentialing approval is recorded | Yes | Per payer ("Ready to Bill") |
| Expiring | Derived: an Active provider with any required credential expiring within 90 days | Yes (warning dot, not a lock) | Per payer |
| Expired | A required credential passed its expiration date without a verified renewal (set automatically) | No (`Lock`) | No |
| Suspended | Manual action, or automatic on a sanctions hit | No (`Lock`) | No |

**ID formats used here:** credentialing file `CRD-NNNN` (for example `CRD-0412`), verification check `PSV-NNNN`, enrollment application `PEN-NNNN`, renewal alert `ALR-NNNN`. Tasks use the shared `TSK-NNNN` format and appear in global My Tasks.

**Demo date.** Seed dates are relative to the demo "today" (Monday, Dec 7, 2026). The credentialing committee meets on Wednesdays (next: Dec 9, 2026).

---

## 2. Page map

| # | Page | Route | Features covered | Roles |
|---|------|-------|------------------|-------|
| 3.1 | Credentialing Dashboard | `/app/credentialing` | All (overview, work queues) | Credentialing, hospital admin, super admin |
| 3.2 | Provider Roster | `/app/credentialing/providers` | Provider Profile Management (roster, status, Ready to Bill), scheduling lock | Credentialing, hospital admin, biller (read) |
| 3.3 | Provider Onboarding (wizard) | `/app/credentialing/providers/new` | Provider Profile Management, License and Certification Tracking (upload), attestation | Credentialing |
| 3.4 | Provider Credential File | `/app/credentialing/providers/:providerId` | Provider Profile Management, License and Certification Tracking, Credential Verification, Insurance Payer Enrollment | Credentialing, hospital admin |
| 3.5 | Licenses and Certifications | `/app/credentialing/licenses` | License and Certification Tracking | Credentialing |
| 3.6 | Primary-Source Verification Queue | `/app/credentialing/verifications` | Credential Verification (primary-source and sanctions) | Credentialing |
| 3.7 | Payer Enrollment Tracker | `/app/credentialing/enrollments` | Insurance Payer Enrollment | Credentialing, biller (read) |
| 3.8 | Renewal Alerts | `/app/credentialing/alerts` | Credential Renewal Alerts | Credentialing |
| 3.9 | Credentialing Reports | `/app/credentialing/reports` | Credentialing Reports | Credentialing, hospital admin, executive |

---

## 3. Page specifications

### 3.1 Credentialing Dashboard — `/app/credentialing`

**Purpose:** show who is credentialed, what is about to expire, and what work is waiting, at a glance.

**Entry points:** sidebar "Provider Credentialing → Dashboard", Home quick-launch tile, HMS Staff Directory "Credentials" links, the shell + New menu "Add provider".

**Layout:**

```
PageHeader: Credentialing      City General Hospital network · 52 providers              [Export]  [Add provider ▸primary]
┌ KPI row ──────────────────────────────────────────────────────────────────────────────────────────────┐
│ Active 41 │ In Process 4 │ Expiring ≤90d 5 │ Expired 1 │ Suspended 1 │ Verifications open 9 │ Avg days to Active 21 │
├─────────────────────────────────────────┬────────────────────────────────────────────────────────────┤
│ Status mix (DonutChart, center 52)      │ Expirations by month, next 12 months (stacked BarChart by   │
│                                         │ type: license / DEA / board / malpractice)                  │
├─────────────────────────────────────────┼────────────────────────────────────────────────────────────┤
│ Payer enrollment pipeline (FunnelChart: │ Needs attention (table, 6 rows: renewal alerts, failed      │
│ Not started → Submitted → In review →   │ verifications, overdue follow-ups)                          │
│ Approved → Ready to Bill)               │                                                            │
├─────────────────────────────────────────┼────────────────────────────────────────────────────────────┤
│ Providers in onboarding (cards with     │ Ready to Bill coverage (HeatMap: top 8 payers × specialties,│
│ StatusPipeline per provider)            │ % of providers ready)                                       │
└─────────────────────────────────────────┴────────────────────────────────────────────────────────────┘
```

**Components and behavior:**

- `KpiCard` × 7; each click-through applies the matching filter on the Provider Roster (Active, In Process, Expiring, Expired, Suspended), the Verifications queue (open), or the Reports page (days to Active trend with a dashed 30-day target). Expired and Suspended cards use the critical badge style, not red text.
- **Status mix** `DonutChart`: segments by status, total in the center; segment click opens the roster filtered.
- **Expirations** stacked `BarChart` by month with a dashed line for the team's renewal capacity; a bar click opens Licenses filtered to that month.
- **Pipeline** `FunnelChart` counts applications by stage (for example Not started 6 · Submitted 14 · In review 18 · Approved 5 · Ready to Bill 61); a stage click opens the Enrollment Tracker filtered.
- **Needs attention** table rows: provider, issue ("NY medical license expires in 45 days", "OIG check returned a match", "Aetna application: follow-up overdue 4 days"), severity, and an "Open" link. Critical rows use the critical badge.
- **Providers in onboarding**: one `EntityCard` per In Process provider (Dr. Emily Evans, Dr. Priya Raman, Dr. Tomas Alvarez, Jenna Foster, NP) with a mini `StatusPipeline` Profile → Documents → Verification → Approval → Active and the next action ("Run SAM check", "Await committee Dec 9").
- **Ready to Bill coverage** `Heatmap` (cells show percent, tooltip lists providers not ready); a cell click opens the roster filtered by specialty and payer.
- The header **Add provider** goes to the Onboarding wizard.

**States:** skeleton KPIs and charts while loading; cards fail independently with a retry. Hospital admin and executive see no action buttons.

---

### 3.2 Provider Roster — `/app/credentialing/providers`

**Purpose:** one list of every provider with their credentialing status and per-payer Ready to Bill indicator (Source feature: Provider Profile Management — store identity, specialties, education, and practice affiliations).

**Layout:** PageHeader ("Provider Roster", primary **Add provider**), saved-view tabs, `DataTable`.

**Saved views:** All · In Process · Active · Expiring (≤90 days) · Expired · Suspended · Not Ready to Bill (any payer) · My assignments.

**Columns:**

| Column | Content |
|--------|---------|
| Provider | `ProviderCell`: avatar, "Evans, Emily, MD", specialty (Internal Medicine), credentialing status dot |
| NPI | Monospace `1629384756` with `CopyToClipboard` |
| Facility / group | Sunrise Family Clinic · TIN `82-4410021` |
| Credentialing status | `StatusBadge`: In Process / Active / Expiring / Expired / Suspended; `Lock` icon shown with the badge when not schedulable |
| Next expiration | Earliest credential expiry with days-left chip (for example "NY license · 88 d" in warning when under 90) |
| Verifications | `ProgressCell` "6 of 7 verified" |
| **Ready to Bill** | Per-payer chip group: `AET`, `BCBS`, `CIG`, `UHC`, `HHP` (others via the Columns menu: `MCR`, `MCD`, `HUM`). Chip states, always with a text label and icon: `CheckCircle2` **Ready to Bill** (success), `Clock` **Approved, effective Dec 10** or "Approved, awaiting Active" (warning), `Info` **Submitted / In review** (info), neutral outline **Not started**, critical **Denied** |
| Assigned to | Credentialing specialist |
| Actions | `ActionMenu`: Open file, Add task, Run checks, Suspend or Reinstate, Print credential file |

**Filters:** Status, Specialty, Facility or group, TIN, Provider type (MD, DO, NP, PA), Ready to Bill with (payer multi-select), Expiring within (30 / 60 / 90 / 180 days), Assigned to, Start-date range. **Search:** name, NPI, license number, DEA number.

**Row click:** opens a `Drawer` (720px) with the same header as the Credential File (status, Ready to Bill chips, checklist progress) and tabs Summary and Expirations; "Open full page" → 3.4. **Bulk actions:** Assign specialist, Export (CSV, Excel, PDF), Run sanctions screening (monthly batch, shows progress toast "Screened 6 of 6: 6 clear").

**Empty state:** "No providers in this view" with "Add provider".

#### Scheduling lock (cross-module enforcement)

The credentialing status is the single source of truth for whether a provider can be placed on a schedule. The rule is a derived flag, `isSchedulable = status is Active or Expiring`, read from the credentialing store by every scheduling surface. Where the lock appears:

| Surface | Behavior for a non-schedulable provider (In Process, Expired, Suspended) |
|---------|--------------------------------------------------------------------------|
| `ProviderPicker` everywhere (HMS OPD booking, HMS admission care team, Practice booking and referral scheduling, Telehealth virtual scheduler, CRM referral scheduling) | The row shows the provider's name with a `Lock` icon and a status badge, is disabled and sorted below schedulable providers, and cannot be selected with keyboard or mouse. Hover or focus shows a tooltip "Not schedulable: credentialing In Process". Clicking opens a `Popover` with the reason, the expected Active date when known ("Committee Dec 9, 2026"), and a link "View credentialing file" (only for roles with credentialing access) |
| `CalendarGrid` (Practice scheduler, HMS OPD calendar, Telehealth scheduler) | The provider's column header shows the `Lock`; the grid is hatched with the label "Credentialing pending"; empty slots cannot be clicked and appointments cannot be dropped onto it. Schedule templates for the provider can be prepared but **Publish template** is disabled |
| HMS Staff Directory and Duty Roster | Cards and rows show the `Lock` and tooltip "Not schedulable — credentialing pending"; doctors cannot be assigned to OPD clinics or inpatient attending roles |
| Patient Portal booking and `SlotPicker` | The provider is omitted from provider choices and from "Next available" |
| Service layer | `practice.bookAppointment`, `hms.bookOpd`, `hms.assignAttending`, and `telehealth.scheduleVisit` re-check the flag and reject with `PROVIDER_NOT_SCHEDULABLE`, so a stale tab or deep link still fails with the field error "Dr. Emily Evans cannot be scheduled: credentialing status is In Process" |
| Existing appointments | When an Active provider becomes Expired or Suspended, a modal in credentialing lists the future appointments that are affected (count and list). On confirmation, those appointments get a critical badge "Provider not credentialed" on every schedule, and a task "Reassign 7 appointments for Dr. X" is created for the Front desk |
| Unlock | When the status becomes Active, all surfaces unlock live (store subscription): the lock disappears, a notification "Dr. Emily Evans is now Active and schedulable" goes to the front desk and the provider, and the credential file records the event |

**Billing counterpart:** Ready to Bill is evaluated per payer: an enrollment is Ready to Bill only when the application is Approved, its effective date has been reached, and the provider status is Active (or Expiring). RCM reads it in Charge Capture and the Claims scrubber; a claim whose rendering provider is not Ready to Bill with that claim's payer gets the blocking edit "Rendering provider not Ready to Bill with Cigna (effective Dec 10, 2026)".

---

### 3.3 Provider Onboarding (wizard) — `/app/credentialing/providers/new`

**Purpose:** create a provider's credentialing file: identity, specialty, education, affiliations, credentials with expirations, and attestation. This is Steps 1 and 2 of the source example.

**Entry points:** "Add provider" buttons, shell + New menu, HMS Staff Directory prompt "Start credentialing for this provider?" (prefills name, specialty, and NPI), "Resume draft" banner.

**Layout:** full page: `FormStepper`, two-column `FormSection` body, `StickyFormFooter` (Back · Save draft · Next / Submit for credentialing), and a right **Summary rail** (300px) with a completeness `ProgressRing`, the checklist of required items, and the live NPI lookup result.

**Steps:**

| Step | Fields (required *) | Validation and behavior |
|------|---------------------|--------------------------|
| 1. Identity | First name*, Middle, Last name*, Suffix/degree* (MD, DO, NP, PA), Date of birth*, Sex*, **NPI*** with a **Look up NPI** button, CAQH ID, SSN (masked `SSNInput`), Work email*, Mobile*, Home address | NPI is 10 digits and starts with 1 or 2. **NPI lookup simulation:** the mock NPPES service returns after about 700ms; for `1629384756` it shows a result card "Emily Evans, MD · Internal Medicine (taxonomy 207R00000X) · Practice address · Enumerated 2018" with **Use result** to prefill name, specialty, and taxonomy; an unknown NPI shows "NPI not found" (warning); a mismatch between typed name and registry name shows "Name differs from registry" with a `DiffView`. A duplicate NPI already in the roster blocks the step with a link to the existing file |
| 2. Specialty | Provider type*, Primary specialty*, Taxonomy code*, Secondary specialty, Subspecialty, Board certified (toggle), Languages, Hospital privileges needed (toggle), Expected start date*, Employment type (Employed, Contracted) | Specialty `Combobox` restricts taxonomy options; expected start date must be today or later |
| 3. Education and training | Medical school*, Degree*, Graduation year*, ECFMG number (if foreign graduate), Residency (program, specialty, start and end dates)*, Fellowship (repeating), **Work history** for the last 5 years (employer, role, dates) | The form computes **gaps** longer than 6 months in work history and shows a warning card with a required "Explain gap" field per gap |
| 4. Practice affiliations and TIN | Group practice*, **Group TIN*** (format `XX-XXXXXXX`, masked after save), Group NPI, Practice locations* (multi-select), Hospital affiliations (repeating, with privilege status), Supervising or collaborating physician (required for NP and PA), Reassignment of benefits (toggle) | Dr. Evans: Sunrise Family Clinic, TIN `82-4410021`, locations Main and Northside |
| 5. Licenses, DEA, and certifications | Repeating **credential cards**: Type* (State medical license, DEA registration, Board certification, State controlled substance registration, Malpractice insurance, BLS/ACLS), Issuing state or body*, Number*, Issue date*, **Expiration date***, `FileDropzone` upload* (PDF or image, 10 MB) with a simulated progress bar | At least one state license is required; DEA is required when the provider prescribes; expiration must be in the future (a past date shows "This credential is already expired"); DEA number format `AB1234567` plus checksum; each card shows a days-left chip. Dr. Evans: NY license `NY-267134`, issued Mar 2, 2021, expires Jun 30, 2027; DEA `FE1234563`, expires Aug 31, 2029; ABIM Internal Medicine certification, expires Dec 31, 2031; professional liability certificate, expires Dec 31, 2026 |
| 6. Attestation and payers | Standard attestation questions (each Yes/No with a required explanation when Yes): license restrictions or discipline, malpractice claims, sanctions or exclusions, felony convictions, ability to perform duties, hospital privilege restrictions; **Payers to enroll*** (`MultiSelect`, preselects Aetna, Blue Cross Blue Shield, Cigna, UnitedHealthcare, Horizon Health Plan); attestation consent checkbox*; `SignaturePad`* and signature date | Primary: **Submit for credentialing**. Any "Yes" answer shows a warning "Flagged for committee review" |

**On success:** a credentialing file is created (`CRD-0412`) and the provider is added to the shared directory with status `In Process`. The mock service creates: the verification checks (license board, DEA, board certification, education, residency, OIG, SAM, NPDB) in the Verification Queue; one `Not Started` enrollment application per selected payer; a task "Verify credentials for Dr. Emily Evans" for Tara Singh; and renewal alert schedules for every expiration. Toast: "Dr. Emily Evans added · CRD-0412 · Open file". A modal "Onboarding started" shows the provider's `StatusPipeline` and an `InlineAlert` "Dr. Evans cannot be scheduled until credentialing is Active" with "Open file" and "Run checks". An audit event is written.

**Drafts:** Save draft stores progress ("Resume draft" banner on the roster). Leaving a dirty form shows the standard discard dialog.

---

### 3.4 Provider Credential File — `/app/credentialing/providers/:providerId`

**Purpose:** the complete credentialing record for one provider; the place where verification is reviewed and credentialing is approved.

**Layout:**

```
Back to Provider Roster
Header: (EE) Dr. Emily Evans, MD · Internal Medicine · NPI 1629384756 · Sunrise Family Clinic · TIN 82-4410021      [In Process] 🔒
Scheduling: Not schedulable until Active (next committee Dec 9)            Ready to Bill: AET ◐  BCBS ○  CIG ◐  UHC ○  HHP ○
Checklist ▓▓▓▓▓▓░░ Profile ✓ · Documents ✓ · Verifications 7 of 8 · Sanctions: OIG ✓ SAM ○ · Committee approval ○
Actions: [Approve credentialing ▸primary, disabled until all checks are Verified]   ⋯ (Suspend, Add task, Request documents, Print file)
Tabs: Profile · Licenses and certifications · Verifications · Enrollments · Documents · History
```

**Tabs (URL `?tab=`):**

| Tab | Content |
|-----|---------|
| Profile | `DescriptionList` cards with inline Edit: Identity (NPI, CAQH, taxonomy, DOB masked), Specialty, Education and training (table), Work history with gap flags, Practice affiliations (group, TIN, locations, hospital privileges, supervising physician), Contact. Edits to identity fields need a reason and are audited; the History tab shows a `DiffView` for each change |
| Licenses and certifications | Cards per credential (type, issuer, number, issue and expiration, days-left chip, verification status, document link). Actions: Add credential, Renew (modal: new expiration, new upload, creates a verification task), Mark not applicable. Provider-level expiration timeline (`Timeline`) shows the alert dates 90/60/30 days before each expiration (for the NY license: Apr 1, May 1, and May 31, 2027) |
| Verifications | Table of this provider's checks (type, source, requested, completed, result, evidence link); **Run all pending checks** (secondary) and per-row Run / Re-verify; a **validity bar** shows "Verified within 180 days of committee decision" per check; a `Toggle` "Monthly OIG/SAM sanctions monitoring" (on by default) with the last screening dates |
| Enrollments | One `StatusPipeline` per payer application (Not started → Submitted → In review → Approved/Effective → Ready to Bill), with the application ID, payer reference number, dates, and per-row actions as in 3.7; "Add payer" button |
| Documents | Document library by category (CV, State license copy, DEA certificate, Board certificate, Malpractice COI, W-9, CAQH attestation, ID, Verification evidence); `FileDropzone`, `DocumentPreview` drawer, versions, "Request from provider" (sends a simulated email and creates a task) |
| History | `Timeline` of profile changes, verifications, enrollment updates, status changes, approvals, notifications, and audit entries; filter by event type; export to PDF as the credentialing audit trail |

**Approve credentialing (primary action):** enabled only when every required check is Verified (or manually verified with evidence), sanctions are clear, no attestation flag is unresolved, and required documents are present; otherwise the button is disabled and a tooltip lists what is missing. It opens a `Modal` (`md`): Committee* (Credentialing Committee), Decision date* (defaults to the next meeting date or today), Credentialing level* (Initial / Recredentialing), Re-credentialing due date* (default decision date plus 36 months, Dec 9, 2029), Notes, and a `Checkbox` "I confirm the file is complete". **Confirm** moves the status to **Active**, which: lifts the scheduling lock on every module (see 3.2), adds `Ready to Bill` where an approved enrollment's effective date has been reached, notifies the front desk and the provider, and shows a toast "Dr. Emily Evans is Active · scheduling unlocked · View schedule".

**Suspend and Reinstate:** **Suspend** (`danger`) requires a reason* (Sanctions match, License action, Voluntary leave, Pending investigation, Other), an effective date, a note, and typing "SUSPEND"; it triggers the existing-appointments modal in 3.2. **Reinstate** requires re-running the verifications that caused the suspension and a committee note; the status returns to Active only after approval.

**Print credential file:** `DocumentPreview` of the credentialing packet (profile, credentials, verification evidence, attestation) with Print and Download PDF.

**States:** read-only for hospital admin without credentialing write access (edit controls hidden, Approve and Suspend remain for hospital admin). Providers with a sanctions match show a critical banner "Sanctioned: OIG exclusion match found Dec 3, 2026" above the tabs.

---

### 3.5 Licenses and Certifications — `/app/credentialing/licenses`

**Purpose:** one tracker for every state license, DEA registration, board certification, and other credential with expiration dates (Source feature: License and Certification Tracking).

**Layout:** PageHeader ("Licenses and Certifications", primary **Add credential**), KPI strip (Total 214 · Expiring ≤90d 12 · Expiring ≤30d 3 · Expired 2 · Missing document 4), `SegmentedControl` **Table / Calendar**, saved views.

**Saved views:** All · Expiring in 90 days · Expiring in 60 days · Expiring in 30 days · Expired · State licenses · DEA · Board certifications · Malpractice · Missing documents.

**Columns:**

| Column | Content |
|--------|---------|
| Provider | `ProviderCell` |
| Credential type | State license, DEA registration, Board certification, State controlled substance registration, Malpractice insurance, BLS/ACLS |
| Issuer / state | NY State Education Department; DEA; American Board of Internal Medicine |
| Number | Monospace |
| Issued | Date |
| Expires | Date with days-left chip: neutral over 90, warning at 90/60/30, critical badge "EXPIRED" past due |
| Verification | `StatusBadge`: Verified / Pending / Failed, with the verification date |
| Document | File link and thumbnail; missing shows a warning "Upload" button |
| Alert | Next alert date ("90-day alert Apr 1, 2027") |
| Actions | `ActionMenu`: View, Renew, Upload document, Verify now, Open provider file |

**Calendar view:** `CalendarGrid` Month view with expiration counts per day, color-coded by threshold; clicking a day opens a `Drawer` listing the credentials expiring that day.

**Add credential modal (`md`) and Renew modal:** provider* (`Combobox`), type*, issuer*, number* (format check by type), issue date*, expiration date* (must be after issue date), upload*, notes. **Renew** prefills the existing credential, requires the new expiration date and a document, supersedes the old record, and creates a verification check `PSV-…`. Toast "NY medical license renewed to Jun 30, 2030 · Verification queued".

**Filters:** provider, type, issuer or state, expiration range, verification status, facility. Export CSV, Excel, PDF.

---

### 3.6 Primary-Source Verification Queue — `/app/credentialing/verifications`

**Purpose:** run and document primary-source verification and sanctions checks (Source feature: Credential Verification — support primary-source verification of credentials and sanctions checks).

**Layout:** PageHeader ("Verifications", primary **Run selected checks**), KPI strip (Open 9 · Due this week 4 · Discrepancies 1 · Sanctions matches 1 · Median turnaround 1.4 days), saved views: My queue · Pending · In progress · Verified (last 30 days) · Discrepancy · Sanctions.

**Columns:** Check ID (`PSV-5021`), Provider, Check type, Source, Credential, Requested, Due, Status (`Pending`, `In Progress`, `Verified`, `Failed`, `Sanctioned`; "Clear" results from sanctions databases show as `Verified` with the text "Clear"), Result summary, Evidence (paperclip with count), Assigned, Actions (`ActionMenu`: Run check, View evidence, Mark verified manually, Flag discrepancy, Re-verify).

**Check types and simulated sources:**

| Check type | Simulated source | Mock results (rules keyed on provider and credential data) |
|------------|------------------|------------------------------------------------------------|
| State license (license board check) | State licensing board (for example NY Office of the Professions) | **Verified**: "Active, no disciplinary actions, name matches, registered through Jun 30, 2027"; **Failed**: "Expired" or "Probation" for flagged licenses (seed `Dr. Victor Hale`) |
| DEA registration | DEA registration validation | Verified with schedules II–V; or "Not found" |
| Board certification | American Board of Internal Medicine (or specialty board) | Verified "Certified since 2020, valid through Dec 31, 2031" |
| Education | AMA Physician Masterfile / medical school registrar | Verified with graduation year |
| Residency and training | Program director letter / ACGME | Verified or Pending response |
| OIG sanctions | OIG List of Excluded Individuals and Entities (LEIE) | **Verified (Clear)** or **Sanctioned** (exclusion match with date and basis) |
| SAM exclusions | SAM.gov | Clear or match |
| NPDB query | National Practitioner Data Bank | "No reports" or report summary |

**Run check:** the row button opens a `Drawer` (720px) "Primary-source check": request payload (name, NPI, license number, state), a progress sequence ("Contacting NY Office of the Professions… Matching record… Result"), then a result card with the structured fields, a match score (name, DOB, number), and a `StatusBadge`. A 600–1500ms latency is applied. **Capture evidence** saves a simulated source-page report as a PDF `DocumentPreview` (source name, URL, retrieval timestamp, reference number `VER-NY-20261203-0412`, verifier name) into the provider's Documents tab; evidence is mandatory before **Verify** is saved. **Mark verified manually** (for sources with no online lookup) requires an evidence upload and a reason. **Flag discrepancy** records the mismatch (field, expected, found) and creates a follow-up task.

**Batch behavior:** **Run selected checks** runs multiple checks sequentially with a progress toast ("Verified 5 of 6 · 1 needs review"). Monthly sanctions screening runs OIG and SAM for all Active providers and logs a screening report.

**Sanctions match handling:** a `Sanctioned` result raises a `CriticalAlertModal` (not dismissible without an action: "Open file", "Suspend provider", "Mark false positive with reason"). Choosing **Suspend provider** sets status `Suspended`, applies the scheduling lock, and records the event; false positives require a reason and a second reviewer note. The roster and dashboard show the critical banner.

**Validity rule:** results older than 180 days at the time of committee approval show an `Expired verification` warning and must be re-run before **Approve credentialing** is enabled.

---

### 3.7 Payer Enrollment Tracker — `/app/credentialing/enrollments`

**Purpose:** manage payer network enrollment applications from preparation to Ready to Bill (Source feature: Insurance Payer Enrollment — manage applications and status for payer network enrollment).

**Layout:**

```
PageHeader: Payer Enrollment                               [Export] [New application ▸primary]   Board | List
KPI: Open applications 43 · Follow-ups due 5 · Avg days to approval 74 · Ready to Bill this month 9
Filters: Payer ▾  Provider ▾  Plan type ▾  Assigned ▾  Stage ▾
┌ Not Started ┬ Submitted ──────┬ In Review ────────┬ Approved / Effective ────┬ Ready to Bill ──────┐
│ PEN-1036    │ PEN-1032 Evans  │ PEN-1031 Evans    │ PEN-1033 Evans · Cigna   │ PEN-1030 Evans·Aetna│
│ Raman · AET │ BCBS · Dec 4    │ UHC · day 3       │ Eff Dec 10, 2026         │ Eff Dec 1, 2026     │
│ …           │ …               │ …                 │ …                        │ …                   │
└─────────────┴─────────────────┴───────────────────┴──────────────────────────┴─────────────────────┘
```

**Board (`KanbanBoard`)** columns: `Not Started` → `Submitted` → `In Review` → `Approved` (shows effective date) → `Ready to Bill`. Cards show the application ID, provider, payer logo or abbreviation, plan type tag (Commercial / Medicare Advantage / Medicaid), day count in stage, and a follow-up chip (warning when due, critical badge "OVERDUE" when past). Dragging a card to the next column opens the stage action modal; moving backward and moving to Ready to Bill by drag are blocked (Ready to Bill is derived). **List view columns:** Application ID (`PEN-1031`), Provider, Payer, Plan type, Stage, Submitted on, Payer reference no., Expected decision, Effective date, Days in stage, Follow-up due, Assigned, Ready to Bill (derived), Actions.

**Stage actions (modals):**

| Action | Fields and behavior |
|--------|--------------------|
| **Submit application** (Not Started → Submitted) | A packet checklist (CAQH attestation current, State license, DEA, Board certificate, Malpractice COI, W-9, Group contract) with ✓ per document found in the file; missing items block submission with links to upload. Method* (Payer portal, CAQH ProView, Email, Fax), submitted date*, confirmation or payer reference no.*, expected decision date (auto: 60–120 days by payer). A **Preview packet** button opens the packet in `DocumentPreview`. Toast "Application PEN-1032 submitted to Blue Cross Blue Shield" |
| **Mark in review** (Submitted → In Review) | Payer acknowledgment date*, reviewer contact, note |
| **Record approval** (→ Approved) | Approval date*, **Effective date*** (may be in the future), provider ID assigned by the payer*, network and tier, contract type, upload approval letter. If the effective date is today or earlier and the provider is Active, the application becomes `Ready to Bill` automatically; otherwise it shows "Approved, effective Dec 10" or "Approved, awaiting Active" |
| **Record denial** | Reason* (Missing information, Network closed, Credentialing issue, Other), letter upload; the card shows a critical `Denied` badge with "Resubmit" and "Appeal" actions |
| **Log follow-up** | Date, contact, outcome, next follow-up date; creates a task for the follow-up date |
| **Simulate payer response** (Demo, drawer only) | Advances the application on demand (Submitted → In Review → Approved) so reviewers can see Ready to Bill without waiting; when the simulator is on, applications advance automatically 30–90s after each stage change |

**Drawer (row or card click):** application summary, `StatusPipeline` with dates, follow-up log, documents sent, payer reference, and notes. When a Horizon Health Plan application becomes Ready to Bill, the provider is added to the Horizon Preferred PPO network (module 15 Plan Builder, Networks tab provider search).

**Ready to Bill propagation:** the derived status updates the Provider Roster chips, the Credential File, the Reports matrix, and RCM (Charge Capture chip and Claims scrubber rule). A toast "Dr. Emily Evans is Ready to Bill with Aetna" appears for the credentialing user and a notification goes to the biller.

**New application modal (`md`):** Provider* (`Combobox`), Payer* (`Combobox`), Plan type*, Group or individual enrollment, Assigned to. Creates an application at `Not Started`.

---

### 3.8 Renewal Alerts — `/app/credentialing/alerts`

**Purpose:** notify the credentialing team before licenses and certifications expire, and turn each alert into work (Source feature: Credential Renewal Alerts).

**Layout:** PageHeader ("Renewal Alerts", secondary **Run alert check**), KPI strip (Open 8 · 30-day 2 · 60-day 3 · 90-day 3 · Expired 1), `Tabs`: **Active alerts** · **Upcoming** · **Rules** · **Notification log**.

**Active alerts (`DataTable`):** Alert ID (`ALR-2041`), Provider, Credential, Expiration date, Threshold (`90`, `60`, `30` chips or "Expired"), Days left, Notified (recipient avatars), Task (link `TSK-…` or "Create task"), Status (`Open`, `Acknowledged`, `Snoozed`, `Resolved`), Assigned, Actions (`ActionMenu`: Acknowledge, Create task, Snooze 7 days, Request renewal documents, Open credential, Mark renewed). Seeds: Dr. Ben Carter NY medical license (45 days, 60-day alert), Dr. Paul Ortiz DEA (29 days, 30-day alert), Dr. Karen Mills board certification (Expired Nov 30, 2026). **Resolved** automatically when a renewal is added and verified.

**Upcoming tab:** the schedule of future alerts, grouped by date (for example Apr 1, 2027: Dr. Emily Evans · NY medical license · 90-day), with "Notify now" per row.

**Rules tab:** the alert rule table and editor:

| Setting | Behavior |
|---------|----------|
| Thresholds | 90, 60, and 30 days before expiration (default), plus "On expiration". Per credential type overrides (board certification 180/90/60; malpractice 60/30; DEA 90/60/30) |
| Recipients per threshold | Credentialing team (always), provider, department head (from 60 days), Chief Medical Officer (30 days and expired) |
| Channels | In-app notification, email, SMS (UI shows "Sent" only; no delivery) |
| Task creation | Toggle "Create task automatically" with assignee (default Tara Singh), due date (threshold date plus 7 days), priority by threshold (30-day = High) |
| Escalation | If no renewal document is uploaded 14 days after the 30-day alert, escalate to hospital admin and add a critical entry on the dashboard |
| On expiration | Status becomes `Expired`, scheduling lock applies, existing-appointments workflow from 3.2 runs |

**Notification log:** every alert sent (time, channel, recipient, template, delivery status `Sent` / `Failed`) with "Resend".

**Run alert check:** evaluates all credentials against the rules for a chosen "as of" date (demo `DatePicker`, default today). With the date set to Apr 1, 2027, a 90-day alert, a notification to Tara Singh and Dr. Evans, and task `TSK-5530` "Renew NY medical license for Dr. Emily Evans (due Apr 8, 2027)" are produced. Alerts also appear in the notification bell and My Tasks.

**States:** empty "No renewal alerts — all credentials are current."

---

### 3.9 Credentialing Reports — `/app/credentialing/reports`

**Purpose:** report credentialing status, expirations due, and enrollment progress (Source feature: Credentialing Reports).

**Layout:** a report library on the left (grouped list) and a viewer on the right. The viewer header has a `DateRangePicker`, filters (Facility, Specialty, Payer, Status), "Compare to previous period" toggle, **Export** (PDF, Excel, CSV; primary) and Schedule (modal: frequency, recipients, format).

| Group | Reports (each is a chart plus a table, with drill-down to the roster, licenses, or enrollment list) |
|-------|--------------------------------------------------------------------|
| Status | **Credentialing status** (counts and percentages by status, specialty, facility; In Process aging), Providers in onboarding with days in stage |
| Expirations | **Expirations due** (30 / 60 / 90 / 180 days by credential type, bar by month, table with provider and owner), Expired credentials, Re-credentialing due (36-month cycle) |
| Enrollment | **Enrollment progress** (applications by payer and stage, average days per stage, aging beyond 90 days), **Ready-to-Bill matrix** (providers × payers `Heatmap` of Ready to Bill / Approved awaiting / In review / Not started) with "Providers not ready for payer X" drill-down |
| Compliance | Verification timeliness (percent verified within 180 days of committee decision), Sanctions screening coverage (monthly OIG/SAM completed), File completeness, Alert response time |

The Ready-to-Bill matrix shows Dr. Emily Evans with five green cells after her enrollments complete (E2E Step 6). All reports use client-side generation from mock data; the PDF includes a header with the facility and date.

---

## 4. End-to-end workflow in the UI — "New Provider Onboarding"

The Scenario Launcher resets Dr. Emily Evans to "not yet in the system". Persona: **Credentialing specialist (Tara Singh)** unless noted.

| Source step | Screen and exact interaction | Visible result |
|-------------|------------------------------|----------------|
| 1. New physician profile is created with NPI, specialty, and practice TIN | Provider Roster → **Add provider** → Step 1: type NPI `1629384756` → **Look up NPI** → **Use result**; Step 2: Internal Medicine, start date Dec 14; Step 4: Sunrise Family Clinic, TIN `82-4410021` | Profile prefilled from the registry; summary rail shows the NPI and TIN; completeness 60% |
| 2. Licenses and board certifications are uploaded with expiration dates | Wizard Step 5: add NY license (expires Jun 30, 2027), DEA (Aug 31, 2029), ABIM certification (Dec 31, 2031), liability certificate; upload a PDF to each; Step 6: answer attestation "No" to all, select the five payers, sign → **Submit for credentialing** | `CRD-0412` created, status `In Process` with a `Lock`; verification checks, five `Not Started` applications, and a task are created |
| 3. Primary-source verification confirms license is active; OIG check is clear | Verifications → filter provider Evans → **Run check** on the license (Verified: active, no discipline), DEA, board, education; **Run check** on OIG (Clear) and SAM (Clear); **Capture evidence** on each; open the file → **Approve credentialing** | Checks show `Verified`; the Approve button enables; after confirmation the status becomes `Active`. As **Front desk (Maria Lopez)** (role switch) the lock was visible before approval and disappears after |
| 4. Payer enrollment packets are submitted to major commercial payers | Payer Enrollment → for each of Aetna, Blue Cross Blue Shield, Cigna, UnitedHealthcare, Horizon Health Plan: **Submit application** (packet checklist all ✓) | Five cards appear in `Submitted`; follow-up tasks created; the simulator or "Simulate payer response" moves them to In Review and Approved |
| 5. System alerts 90/60/30 days before medical license renewal | Renewal Alerts → **Run alert check** with as-of date Apr 1, 2027 (then May 1 and May 31, 2027) | A 90-day alert `ALR-…` for the NY license, notifications to Tara Singh and Dr. Evans, and a renewal task; 60- and 30-day runs add alerts with escalating recipients |
| 6. Credentialing report shows Ready-to-Bill status once enrollments complete | Payer Enrollment → record approval with effective dates today or earlier for the remaining applications → Reports → Enrollment → **Ready-to-Bill matrix** | The row for Dr. Evans shows `Ready to Bill` for all five payers; the roster chips are green and RCM stops flagging her claims |

---

## 5. Practical example demo script — Dr. E joins the group

1. As **Credentialing specialist**, open the Provider Roster. Dr. Emily Evans shows `In Process`, a `Lock`, and Ready to Bill chips: Aetna "Approved, awaiting Active", Cigna "Approved, effective Dec 10", UnitedHealthcare and Horizon "In review", Blue Cross "Submitted".
2. Switch role to **Front desk** and open Practice → Schedule (or HMS → OPD Appointments): Dr. Evans's column is hatched with the `Lock`; in the Book appointment modal the `ProviderPicker` lists her disabled with the tooltip "Not schedulable: credentialing In Process". Try to select her: nothing happens.
3. Switch back to **Credentialing specialist** → Provider Credential File → Verifications tab: license, DEA, board, education, and OIG are `Verified`; SAM is Pending. **Run check** on SAM (Clear) and **Capture evidence**.
4. Check the checklist: "Verifications 8 of 8". Click **Approve credentialing**, confirm with decision date Dec 9, 2026. The status becomes `Active`; toast "Dr. Emily Evans is Active · scheduling unlocked".
5. Roster: Aetna becomes `Ready to Bill`; Cigna stays "Approved, effective Dec 10" until that date. Open Payer Enrollment and use **Simulate payer response** on the remaining three (Approved, effective today): the five chips turn green.
6. Switch to **Front desk** again: the lock is gone, Dr. Evans can be selected and a new-patient appointment can be booked for Dec 14.
7. As **Biller**, open an RCM claim with Dr. Evans as rendering provider and Cigna as payer: before step 5 the scrubber shows "Rendering provider not Ready to Bill with Cigna"; afterwards the claim is clean.
8. Open Reports → Ready-to-Bill matrix to see Dr. Evans with five green cells, and Renewal Alerts → Upcoming to see the 90, 60, and 30-day alert dates for the NY license.

---

## 6. Mock data

| Entity | Seed |
|--------|------|
| Providers | 52 in the credentialing roster: 41 Active, 4 In Process (Dr. Emily Evans `CRD-0412`, Dr. Priya Raman, Dr. Tomas Alvarez, Jenna Foster, NP), 5 Expiring (Dr. Ben Carter, Dr. Paul Ortiz, three generated), 1 Expired (Dr. Karen Mills), 1 Suspended (Dr. Victor Hale, OIG match); includes Dr. Rao, Dr. Chen, Dr. Grant, Dr. Carter, Dr. Ortiz, Dr. Iyer as Active or Expiring |
| Dr. Emily Evans | NPI `1629384756`, Internal Medicine (taxonomy 207R00000X), Sunrise Family Clinic, TIN `82-4410021`, CAQH ID `12345678`, start date Dec 14, 2026; file created Dec 1, documents uploaded Dec 2, checks Dec 3 |
| Credentials | ≈214 across providers; Dr. Evans: NY license `NY-267134` (issued Mar 2, 2021, expires Jun 30, 2027), DEA `FE1234563` (expires Aug 31, 2029), ABIM certification (expires Dec 31, 2031), professional liability COI (expires Dec 31, 2026). Dr. Carter NY license expires Jan 21, 2027; Dr. Ortiz DEA expires Jan 5, 2027; Dr. Mills board certification expired Nov 30, 2026 |
| Verification checks | 300 historical; `PSV-5021` to `PSV-5028` for Dr. Evans (license, DEA, board, education, residency, OIG, SAM, NPDB) with SAM pending at the start of the demo script; one Failed (Dr. Hale license probation) and one Sanctioned (OIG match) |
| Payer enrollments | 120 applications across 8 payers (Medicare, Medicaid, Aetna, BCBS, Cigna, UnitedHealthcare, Humana, Horizon Health Plan); Dr. Evans: `PEN-1030` Aetna (Approved, effective Dec 1), `PEN-1031` UHC (In review), `PEN-1032` BCBS (Submitted Dec 4), `PEN-1033` Cigna (Approved, effective Dec 10), `PEN-1034` Horizon (In review) |
| Alerts and tasks | 14 alerts (3 at 90, 3 at 60, 2 at 30, 1 expired, others resolved); rules with the default thresholds; 6 open credentialing tasks for Tara Singh |
| Notifications | History of 60 sent alerts for the log |
| Documents | Generated PDFs per credential and verification evidence (simulated) |
| Committee | Weekly meeting calendar; next meeting Dec 9, 2026 |

---

## 7. Feature coverage checklist

| Source feature | Where it lives in the UI |
|----------------|--------------------------|
| Provider Profile Management — Store identity, specialties, education, and practice affiliations | 3.3 Onboarding wizard (identity with NPI lookup simulation, specialty, education and training, practice affiliations and TIN), 3.4 Credential File Profile tab, 3.2 Roster |
| License and Certification Tracking — Track state licenses, DEA, board certs, and expiration dates | 3.3 wizard Step 5 (uploads with expirations), 3.4 Licenses and certifications tab, 3.5 Licenses and Certifications tracker (table and calendar, renew) |
| Credential Verification — Support primary-source verification of credentials and sanctions checks | 3.6 Verification Queue (license board, DEA, board certification, education, OIG and SAM sanctions, NPDB; simulated results; evidence capture), 3.4 Verifications tab and Approve credentialing |
| Insurance Payer Enrollment — Manage applications and status for payer network enrollment | 3.7 Payer Enrollment Tracker (stages Not Started, Submitted, In Review, Approved and effective date, Ready to Bill), 3.4 Enrollments tab, Ready to Bill chips in 3.2 |
| Credential Renewal Alerts — Notify credentialing teams before license/cert expirations | 3.8 Renewal Alerts (90/60/30-day rules, notifications, task creation, escalation), alert dates in 3.4 and 3.5, notification bell and My Tasks |
| Credentialing Reports — Report credentialing status, expirations due, and enrollment progress | 3.9 Reports (status, expirations due, enrollment progress, Ready-to-Bill matrix, compliance), 3.1 Dashboard |
| E2E: New Provider Onboarding (Steps 1–6) | Section 4 table |
| Practical example: Dr. E, 5 payers, scheduling blocked until Active | 3.2 Scheduling lock, 3.4 Approve credentialing, section 5 demo script |

---

## 8. Acceptance criteria

- [ ] The onboarding wizard validates NPI, TIN, license, DEA, and expiration formats; the NPI lookup prefills the profile; work-history gaps over 6 months require an explanation; attestation "Yes" answers require an explanation.
- [ ] Submitting the wizard creates a credentialing file with status `In Process`, verification checks, one `Not Started` application per selected payer, and a task.
- [ ] A non-Active provider shows a `Lock` and cannot be selected in `ProviderPicker` in HMS, Practice, and Telehealth, shows a hatched column in `CalendarGrid`, and is omitted from Portal booking; booking through the service layer returns `PROVIDER_NOT_SCHEDULABLE`.
- [ ] Approving credentialing is disabled until every required check is Verified with evidence; approving sets `Active`, removes the lock everywhere without a reload, and notifies the front desk and the provider.
- [ ] Verification checks return simulated Verified, Failed, and Sanctioned results; a Sanctioned result raises a `CriticalAlertModal` and can suspend the provider; evidence must be captured before a check is saved.
- [ ] Suspending a provider or a credential expiring lists affected future appointments, flags them, and creates a reassignment task.
- [ ] Enrollment applications move through Not Started → Submitted → In Review → Approved → Ready to Bill with required fields at each stage; Ready to Bill requires an effective date that has been reached and an Active provider.
- [ ] The Provider Roster shows per-payer Ready to Bill chips with text and icons, and RCM shows the same state and blocks claims for non-ready payers.
- [ ] Renewal alerts fire at 90, 60, and 30 days and on expiration, notify the configured recipients, create tasks that appear in My Tasks, escalate after 14 days without renewal, and resolve when a verified renewal is added.
- [ ] Reports render a chart and a table, filter by facility, specialty, payer, and status, drill down, and export to PDF, Excel, and CSV; the Ready-to-Bill matrix matches the roster.
- [ ] Every view and change of credentialing data writes an audit event; SSN and DOB are masked for users without PHI permission.
- [ ] The Scenario Launcher runs "New Provider Onboarding" end to end without dead ends.

## 9. Advanced capabilities

Every page in this module meets the [Advanced Experience Standard](../foundation/09-advanced-experience-standard.md): universal capabilities U1–U15 and the requirements of its archetype. The table adds the module-specific advanced features on top of section 3.

**Module-wide:** credential status drives the `ProviderPicker` lock rule everywhere in real time; expiry countdowns on every license and certification; automated primary-source verification (simulated) with evidence snapshots; the provider's time-to-revenue (days until enrolled with all payers) tracked per provider.

| Page | Advanced functionality | Advanced UI |
|------|------------------------|-------------|
| 3.1 Credentialing Dashboard | Pipeline by stage with average days; expirations in the next 30/60/90 days; time-to-revenue impact | Pipeline funnel; KPI targets; insight strip |
| 3.2 Provider Roster | Status, expiry, and enrollment filters; bulk reminders; completeness score | Saved views; expiry chips; row expansion |
| 3.3 Provider Onboarding | CAQH import (simulated) to prefill; document checklist with OCR (simulated); draft autosave; duplicate NPI check | Conditional steps; live checklist rail; success with next actions |
| 3.4 Provider Credential File | Complete packet with verification evidence; committee decision workflow; recredentialing cycle | Tabs with counts; document preview; activity with diffs |
| 3.5 Licenses and Certifications | Multi-state tracking; auto-verification on renewal; expiry escalation chain | Countdown chips; group by state; calendar view |
| 3.6 Primary-Source Verification Queue | Batch verification; evidence snapshots with timestamps; exception handling | Group by source; SLA chips; bulk progress |
| 3.7 Payer Enrollment Tracker | Enrollment status per payer with follow-up cadence; effective dates; revenue at risk while pending | Matrix (provider × payer); aging chips; Kanban |
| 3.8 Renewal Alerts | Escalation tiers; bulk notify; auto-created tasks | Critical style on expired; countdown rings |
| 3.9 Credentialing Reports | Cycle time, expirations, and enrollment reports; scheduled delivery | Drill chain; export |

**Additional acceptance criteria**

- [ ] Changing a provider's status locks or unlocks them in every scheduler immediately, with the reason shown.
- [ ] Every verification stores an evidence snapshot with source and timestamp.
