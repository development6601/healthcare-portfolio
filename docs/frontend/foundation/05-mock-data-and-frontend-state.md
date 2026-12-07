# 05 — Mock Data, Frontend State, and Simulated Behavior

The frontend must feel like a working product without a backend. This document defines how dummy data is stored, how actions change it, how server-like behavior is simulated, and the shared demo cast used by all 19 modules.

---

## 1. Layers

```
Page component
   │ uses
   ▼
TanStack Query hooks  (useAdmissions, useAssignBed …)   ← loading / error / cache states
   │ call
   ▼
Service layer         src/services/hms.service.ts       ← async functions, API-shaped responses
   │ read/write
   ▼
Mock engine           src/mocks/engine/*                ← latency, error injection, ID generation, event simulators
   │ persists to
   ▼
Zustand stores        src/features/<module>/store.ts    ← persisted to localStorage (key "caresuite:v1:<store>")
   │ seeded from
   ▼
Seed data             src/mocks/data/*.ts               ← deterministic seeded generators + hand-written scenario records
```

Rules:

1. Pages never import from `src/mocks`. They only use hooks that call services.
2. Every service function returns `Promise<T>` and accepts the same parameters a future REST endpoint would (`listClaims({ status, payerId, page, pageSize, sort })` → `{ items, total, page }`).
3. Mutations return the updated entity, invalidate the relevant queries, and write an **audit event** (module 19) when PHI is read or changed.
4. Cross-module side effects run inside the service (for example `ehr.placeLabOrder()` also calls `lab.createOrder()` and `integration.logMessage('ORM^O01')`).
5. IDs are generated with readable prefixes so they look real in the UI.

| Entity | ID format | Example |
|--------|-----------|---------|
| Patient (hospital ID) | `HID-YYYY-NNNNNN` | `HID-2026-004512` |
| Practice MRN | `MRN-NNNNNN` | `MRN-118204` |
| Admission | `ADM-NNNNN` | `ADM-20931` |
| Appointment | `APT-NNNNNN` | `APT-552301` |
| Encounter | `ENC-NNNNNN` | `ENC-778120` |
| Order | `ORD-NNNNNN` | `ORD-330918` |
| Specimen | `LAB-NNNNN` | `LAB-78421` |
| Prescription | `RX-NNNNNNN` | `RX-4410023` |
| Claim | `CLM-NNNNNNNN` | `CLM-26004417` |
| ERA | `ERA-NNNNNN` | `ERA-091144` |
| Denial | `DEN-NNNNN` | `DEN-01288` |
| Invoice | `INV-YYYY-NNNNN` | `INV-2026-00871` |
| Referral | `REF-NNNNN` | `REF-40217` |
| Prior auth | `PA-NNNNN` | `PA-10422` |
| Member (payer) | `M` + digits | `M123` |
| Integration message | `MSG-` + 10 hex | `MSG-8F2A11C9D0` |
| Audit event | `AUD-` + 12 digits | `AUD-202612070001` |
| Clinical note | `NOTE-NNNNNN` | `NOTE-501233` |
| CDS alert / rule / guideline | `CDS-NNNNNN` / `RULE-<CAT>-NNNN` / `GL-NNN` | `CDS-240117` / `RULE-DDI-0042` / `GL-014` |
| Telehealth visit | `TV-NNNNN` | `TV-30117` |
| RPM alert / device | `RPM-ALT-NNNN` / `BPC-NNNNN` | `RPM-ALT-0912` / `BPC-88213` |
| Patient statement / receipt | `STM-NNNNNN` / `RCP-NNNNNN` | `STM-300512` / `RCP-204817` |
| Claim submission batch | `BAT-YYYYMMDD-NN` | `BAT-20261207-04` |
| Purchase order (pharmacy) | `PO-YYYY-NNNN` | `PO-2026-0412` |
| CRM campaign / survey / communication | `CMP-NNNN` / `SRV-NNN` / `COM-NNNNNN` | `CMP-0042` / `SRV-002` |
| Task (global) | `TSK-NNNNN` | `TSK-10234` |
| Care program enrollment | `ENR-NNNNN` | `ENR-00871` |
| Analytics action item | `ACT-NNNNN` | `ACT-00031` |
| Payer plan / eligibility check / appeal / grievance | `PLN-<code>` / `ELG-NNNNNN` / `APL-NNNNN` / `GRV-NNNNN` | `PLN-HPPO` / `APL-30117` |
| Credentialing file / PSV check / payer enrollment / renewal alert | `CRD-NNNN` / `PSV-NNNN` / `PEN-NNNN` / `ALR-NNNN` | `PEN-1030` |
| AI scribe session / chat / escalation / KB article / analysis run | `AIS-` / `CHAT-` / `ESC-` / `KB-` / `RUN-` + digits | `AIS-20461` |
| Integration connection / exchange document | `CON-<CODE>` / `DOC-` + 8 digits | `CON-LAB-RL` / `DOC-26120714` |
| Break-glass event / incident / risk | `BG-NNNNN` / `INC-YYYY-NNN` / `RSK-NNN` | `BG-00012` / `INC-2026-004` |

---

## 2. Simulated server behavior

| Behavior | Implementation | UI result |
|-----------|----------------|-----------|
| Latency | Every service call waits 300–900ms (seeded random). Setting: Off / Normal / Slow (2–3s). | Skeletons and button loading states are visible and testable |
| Errors | "Simulate errors" setting (0%, 10%, 30%) makes reads throw and mutations reject | `ErrorState` with Retry; failed-mutation toast with "Try again" |
| Validation from "server" | Services re-validate with the same Zod schemas and can return field errors (for example duplicate patient by name + DOB) | Field-level error messages and the duplicate-patient modal |
| Background events | `src/mocks/engine/simulators.ts` emits timed events while the app is open: new RPM readings (every 20s for enrolled patients), new HL7 messages (every 15s), new ER arrivals (every 3 min), analyzer results for accessioned specimens (30–90s after accessioning), claim acknowledgements (10s after submission), ERA arrivals (60s after acceptance) | Live counters, toasts, notification bell, "New results (3) · Refresh" pill on lists |
| Payment processing | Fake card form accepts test numbers (`4242 4242 4242 4242` succeeds; `4000 0000 0000 0002` declines) | Success receipt or decline message |
| Eligibility / adjudication / PSV / sanctions checks | Rule-based mock responders keyed on payer, CPT, and provider data | Realistic responses with copay, deductible, edits, and denial reasons |
| AI outputs | Pre-written drafts per scenario with a streaming text effect (30ms per token) and confidence scores | AI features look generated but are deterministic |
| Video | Uses the local camera via `getUserMedia` for the self-view; the remote participant is a looping muted demo video or an avatar tile | Visit room looks and behaves like a live call |
| File uploads | Files are kept as object URLs in memory; metadata persists | Upload progress bar and previews work |
| Exports | Generated client-side (CSV, XLSX, PDF) | Real downloadable files |

---

## 3. Demo controls (avatar menu → "Demo: data controls", also `/app/settings` → Demo tab)

| Control | Effect |
|---------|--------|
| Reset demo data | Clears all `caresuite:*` localStorage keys and reloads the seed (confirm dialog) |
| Latency | Off / Normal / Slow |
| Simulate errors | 0% / 10% / 30% |
| Background simulators | On / Off (individual toggles per simulator) |
| Fast session timeout | 2-minute inactivity timeout to demonstrate module 19 |
| Switch role | Same as the avatar menu role switcher |
| **Guided scenarios** | Opens the Scenario Launcher (section 5) |

A permanent "DEMO" chip sits in the top bar next to the facility name, so reviewers never mistake the data for real.

---

## 4. Demo cast (shared across all modules)

Names are fictional. Each person below appears in the reference document's examples and must exist in the seed with exactly these attributes, so every module tells the same story.

### 4.1 Facilities and organizations

| ID | Name | Type | Used by |
|----|------|------|---------|
| `FAC-CGH` | City General Hospital | Hospital (320 beds, CCU, ICU, Med-Surg, Maternity, Pediatrics, ER) | HMS, EHR, LIS, Care Mgmt, Analytics |
| `FAC-SFC` | Sunrise Family Clinic | Ambulatory practice, TIN `82-4410021`; 3 locations: Sunrise Main (410 Maple Ave), Sunrise Northside, Sunrise Lakeview | Practice, EHR, Portal, Telehealth, RCM |
| `FAC-ORT` | Summit Orthopedics | Specialty clinic | RCM (knee injection), CRM (referrals) |
| `FAC-PHR` | Community Pharmacy | Retail / outpatient pharmacy | Pharmacy |
| `FAC-LAB` | Regional Lab | Reference laboratory | LIS, Integration |
| `ACO-SUM` | Summit Health ACO | ACO (12,400 attributed lives, 86 participating providers). TINs: Sunrise Family Clinic `82-4410021` (5,000 lives), Riverside Medical Group `82-4410378` (4,300), Lakeside Community Health Partners `82-4410592` (3,100) | ACO, Population Health, Security (TIN scopes) |
| `PAY-HHP` | Horizon Health Plan | Payer (commercial + Medicare Advantage) | Payer Management |

### 4.2 Patients (scenario patients)

| Ref in source | Seed name | Age / sex | Key data | Primary scenarios |
|---------------|-----------|-----------|----------|-------------------|
| Mr. A | **Aaron Adams** | 58 M | `HID-2026-004512`; chest pain; ER → CCU Room 204 / Bed B; Cardiology; 3-day stay; ECG, troponin, meds | HMS end-to-end and practical example |
| Ms. B | **Beatrice Bell** | 52 F | `MRN-118204`; DOB Mar 3, 1974; Horizon Health Plan PPO; type 2 diabetes (2019), hypertension (new); A1C 8.1%; metformin 500 mg BID → 1000 mg BID; new penicillin allergy; amlodipine 5 mg e-Rx; PCP Dr. Rao | EHR end-to-end and practical example; CDS preventive |
| Mrs. C | **Carol Chambers** | 61 F | `MRN-118377`; portal user; PCP Dr. Chen; invite code `SFC-7Q4K-22`; A1C 6.9%; lipid panel LDL 162 mg/dL; atorvastatin refill; $45 copay balance | Patient Portal end-to-end and practical example |
| Mr. D | **David Dunn** | 67 M | `HID-2026-003318`; heart failure; RPM home BP cuff; 3-day readings averaging 168/98; cardiologist Dr. Grant | Telehealth end-to-end and practical example |
| New patient | **Ethan Ford** | 34 M | `MRN-118391`; new to Sunrise Family Clinic; Aetna PPO; 30-min new-patient slot with Dr. Chen, Tuesday 10:00 AM | Practice Management end-to-end |
| Ortho patient | **Frank Garcia** | 49 M | Horizon Choice PPO (commercial), member `M4471`; claim `CLM-26004417`; 99214 + labs; knee injection (20610 + J-code); $40 specialist copay; $180 payer payment | RCM end-to-end and practical example |
| Referral patient | **Hannah Lee** | 44 F | `MRN-118455`; referral `REF-40217`; PCP referral to Orthopedics; SMS invite; schedules; survey | CRM end-to-end |
| Pharmacy patient | **Nora Quinn** | 57 F | `HID-2026-007316`; atorvastatin 20 mg e-Rx `RX-4410041`; existing clarithromycin course triggers interaction; separate amoxicillin Rx with penicillin allergy alert | Pharmacy end-to-end and practical example |
| Lab patient | **Julia Martin** | 63 F | `HID-2026-006204`; order `ORD-330952` by Dr. Rao; CBC + BMP; specimen `LAB-78421` drawn 8:10 AM, verified 9:45 AM; critical potassium 6.4 mmol/L | LIS end-to-end and practical example |
| CDSS patient | **Ivan Petrov** | 71 M | `MRN-120377`; atrial fibrillation; active ciprofloxacin; warfarin order triggers bleeding-risk alert; overdue colonoscopy; QTc 520 ms for QT scenario | CDSS end-to-end and practical example |
| Care patient | **Kevin O'Brien** | 74 M | `HID-2026-005871`; admission `ADM-20944`; CHF discharge from City General; TCM enrollment; transport barrier; daily weights; CCM weekly check-ins | Care Management end-to-end and practical example |
| Payer member | **Laura Nguyen** (`M123`) | 46 F | Horizon Health Plan PPO; MRI lumbar spine prior auth `PA-10422` approved for 30 days | Payer end-to-end and practical example |
| AI patient | **Robert Hayes** | 69 M | `MRN-120412`; encounter `ENC-781455`; COPD + CHF; ambient note; elevated 30-day readmission risk (0.38) | Healthcare AI end-to-end |
| Security scenario | Out-of-scope patient **Sophia Turner** | 39 F | Attributed to Lakeside Community Health Partners (TIN `82-4410592`), which is outside Grace Hall's scope (Sunrise `82-4410021` + Riverside `82-4410378`) | Security end-to-end (denied search, masking) |

Background population: **500 detailed patients** generated with a seeded generator (`seed = 2026`), plus **aggregate datasets** for large populations (5,000-patient panel, 12,400 ACO lives) stored as lightweight rows (ID, name, age, sex, conditions, risk tier, gaps, PCP, TIN) so registries, worklists, and filters operate on real arrays.

### 4.3 Providers and staff

| Seed name | Role / specialty | Notes |
|-----------|------------------|-------|
| **Dr. Anil Rao** | Internal Medicine, PCP | Ms. B's physician |
| **Dr. Lisa Chen** | Family Medicine, Sunrise Family Clinic | 18 patients scheduled on the demo day |
| **Dr. Michael Grant** | Cardiology, City General | Attending for Mr. A; telehealth cardiologist for Mr. D |
| **Dr. Ben Carter** | Emergency Medicine | ER assessment of Mr. A |
| **Dr. Paul Ortiz** | Orthopedics, Summit Orthopedics | Knee injection; referral target |
| **Dr. Sara Iyer** | Pathologist, Regional Lab | Critical value review |
| **Dr. Emily Evans** ("Dr. E") | Internal Medicine, new hire | Credentialing onboarding; 5 payer enrollments; blocked from scheduling until Active |
| Nina Patel, RN | Nurse, CCU / clinic | Vitals, allergies, portal messages |
| Grace Hall, RN | Care Manager | TCM, CCM, worklists |
| Sam Okafor, PharmD | Pharmacist | Rx verification |
| Lee Kim | Lab Technologist | Accessioning, verification |
| Jordan Blake | Biller / Coder | Claims, denials, coding |
| Maria Lopez | Front Desk | Registration, scheduling |
| Linda Brooks, RN | Payer UM Nurse Reviewer | Prior auth review |
| Tara Singh | Credentialing Specialist | — |
| Ken Watanabe | Integration Engineer | — |
| Rachel Green | Privacy Officer | Weekly access audit |
| Dana White | Executive | Monthly performance pack |
| Omar Haddad | ACO Analyst | Attribution, HCC |
| Dr. Marcus Webb | Family Medicine, Sunrise Northside | Background provider |
| Jenna Cole, NP | Nurse Practitioner, Sunrise Lakeview | Background provider |
| Elena Ruiz, LCSW | Social Worker | Care team member (Kevin O'Brien) |
| Owen Price | Care Coordinator (`care_manager` permission set) | Ride assistance and coordination tasks |
| Megan O'Brien | Caregiver (daughter) | Authorized caregiver for Kevin O'Brien |
| Dr. Helen Park | Payer Medical Director (simulated) | Prior auth physician review escalations |

Generated directory: 120 additional staff (doctors, nurses, technicians, admin) across 14 departments.

### 4.4 Reference catalogs (static seed)

- ICD-10 subset (≈400 common codes), CPT/HCPCS subset (≈300), LOINC subset for the lab catalog (≈150 tests), NDC-style drug catalog (≈350 drugs with strengths, forms, formulary tier, interaction pairs), payers (Medicare, Medicaid, Aetna, BCBS, Cigna, UnitedHealthcare, Humana, Horizon Health Plan), CARC/RARC denial reason codes (≈60), quality measures (≈20: A1C control, BP control, breast cancer screening, colorectal screening, AWV, eye exam, statin therapy, depression screening, etc.), HCC categories (≈80 with RAF weights).

---

## 5. Guided scenarios (Scenario Launcher)

To make every end-to-end example in the reference document demonstrable, the app ships a **Scenario Launcher** (`Demo: data controls → Guided scenarios`, also a card on the Home dashboard for `super_admin`).

- It is a modal listing 19 scenario cards (one per module) with the title from the source ("Emergency Admission to Discharge", "Clinic Visit Documentation", …), the persona used, and an estimated duration.
- **Start scenario**: resets only the records involved to the scenario's Step 1 state, switches to the right role, and navigates to the first screen.
- A **Scenario Guide** panel (floating, collapsible, bottom-left, 320px) then shows the six steps from the source. The current step is highlighted in red, with a "Show me" button that highlights the next UI element to click (spotlight outline), and the step auto-advances when the user performs the action. The guide can be minimized to a pill "Scenario · Step 3 of 6".
- Scenario definitions live in `src/mocks/scenarios/<module>.ts` and are listed in [../flows/end-to-end-user-flows.md](../flows/end-to-end-user-flows.md).

### 5.1 Scenario clock

Several source examples span days ("3-day stay", "within 48 hours", "no appointment in 7 days", "follow-up in 7 days", "90/60/30 days before renewal"). The mock engine keeps a **simulated clock** (`src/mocks/engine/clock.ts`) that every date calculation reads instead of `Date.now()`.

| Control (in the Scenario Guide) | Effect |
|---------------------------------|--------|
| **Advance time ▾** | Presets (+1 hour, +1 day, +3 days, +7 days) or "Jump to…" a scenario milestone (for example "Visit day · Tue, Dec 15", "Dec 11, 9:00 AM"). Rules, timers, SLA clocks, survey triggers, and simulators run for the skipped interval |
| **Fast-forward ▸** | Scenario-specific shortcuts, such as "Complete the Jan 12 visit" (portal), "Fast-forward 3 days of RPM readings" (telehealth), and "Fast-forward outreach" (population health and ACO outreach results) |
| **Reset clock** | Returns to the real current date |

While the clock is not at the real date, a warning chip "Simulated date · Tue, Dec 15, 2026" sits in the top bar next to the DEMO chip.

Demo toggles used by specific scenarios live in the same panel: simulated staff replies to portal messages (45s), auto-progressing refills (20s per stage), and "Simulate payer response" for claims, prior auths, appeals, and credentialing enrollments.

---

## 6. Persistence and versioning

- Each store persists under `caresuite:v1:<store>`. On a schema change, bump the version so old data is discarded and reseeded.
- Session (role, facility, MFA state, last activity) persists in `sessionStorage`, so closing the tab signs out.
- User preferences (table density, saved views, sidebar collapsed, dismissed banners) persist in `localStorage` under `caresuite:prefs:<userId>`.

---

## 7. What changes when the backend arrives

| Today (frontend phase) | Later (backend phase) |
|------------------------|-----------------------|
| `src/services/*` call mock engine | Same function signatures call REST/FHIR endpoints |
| Zustand stores hold entity data | Stores keep only UI state; server data lives in the TanStack Query cache |
| Simulators push events | WebSocket/SSE subscriptions push the same event types |
| Demo login accepts seeded users | Real identity provider (OIDC/SAML) and MFA |
| Audit events stored locally | Audit events written server-side (immutable) |

No page or component should need rework. This is the acceptance test for the frontend phase architecture.
