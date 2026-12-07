# End-to-End User Flows

This document connects the 19 modules into one product. It defines how users enter the application, how each persona moves through their daily work, how a single patient travels across every module, which actions in one module produce visible results in another, and the 19 guided scenarios that reproduce every end-to-end example from the reference document.

Page-level detail lives in the module blueprints. This document only references pages by module and section number (for example "HMS 3.9 Bed Board").

---

## 1. Global entry and navigation flow

```mermaid
flowchart TD
  start(["Open app /"]) --> hasSession{"Session?"}
  hasSession -- "Staff" --> appHome["/app Home (role dashboard)"]
  hasSession -- "Patient" --> portalHome["/portal Patient Home"]
  hasSession -- "None" --> login["/login Staff sign-in"]
  login -- "Patient? link" --> portalLogin["/portal/login"]
  login --> mfaReq{"MFA required for role?"}
  mfaReq -- "Yes, enrolled" --> mfa["/mfa challenge"]
  mfaReq -- "Yes, not enrolled" --> mfaSetup["/mfa/setup wizard"]
  mfaReq -- "No" --> policy{"New policy version?"}
  mfa --> policy
  mfaSetup --> policy
  policy -- "Yes" --> ack["Policy acknowledgement modal"] --> appHome
  policy -- "No" --> appHome
  portalLogin --> portalMfa["Portal one-time code"] --> portalHome
  portalLogin -- "First time" --> activate["/portal/activate wizard"] --> portalHome
  appHome --> sidebar["Sidebar: module pages allowed by role"]
  appHome --> palette["Ctrl K palette / + New menu"]
  appHome --> kpi["KPI card deep links to filtered lists"]
  sidebar --> modulePages["Module dashboards, lists, detail pages"]
  modulePages --> drawer["Drawers: quick view"]
  modulePages --> detail["Full detail pages / wizards"]
  detail --> crossModule["Cross-module links (section 4)"]
  portalHome --> visitRoom["/visit/:id Virtual Visit Room"]
```

Rules that keep the app free of dead ends:

1. Every page has at least one entry point (sidebar, list row, KPI card, palette, notification, or cross-module link) and a way back (breadcrumbs, "← Back to <origin>", or the sidebar).
2. Every primary action ends in a visible result: a toast with a "View" link, a status change on the page, a new row in a queue, or navigation to the created record.
3. Every queue has a badge in the sidebar, so work created elsewhere is discoverable.
4. Every notification deep-links to the record that caused it.
5. Unauthorized destinations render `PermissionState` inside the shell, never a blank page.

---

## 2. Persona daily loops

Each persona lands on the role-based Home (`/app`, see [foundation 06](../foundation/06-auth-and-global-pages.md) section 6) and then follows the loop below. Module references point to section 3 of each blueprint.

| Persona (demo user) | Daily loop (page → page) |
|---------------------|--------------------------|
| Front desk (Maria Lopez) | Home → Practice 3.1 Front Office Dashboard (flow board) → check in arrivals (eligibility re-check) → Practice 3.2 Scheduler (book, reschedule, no-shows) → HMS 3.3 Register Patient for walk-ins/ER → HMS 3.7 New Admission → Practice 3.8 Balances (copay at checkout) |
| Hospital admin (Priya Nair) | Home → HMS 3.1 Dashboard → HMS 3.9 Bed Board (bottlenecks, cleaning) → HMS 3.15 Discharge Tracker (blockers) → HMS 3.13 Duty Roster (coverage gaps, publish) → HMS 3.20 Reports |
| Physician (Dr. Rao / Dr. Chen / Dr. Grant) | Home (today's schedule) → EHR 3.2 Clinical Inbox (results, refills, messages) → EHR 3.4 Chart → EHR 3.8 Note Editor (AI scribe 17 3.3, CDS panels 10) → EHR 3.11 Orders / 3.12 e-Prescribe (CDS alerts) → sign → Telehealth 3.3 Waiting Room → `/visit/:id` → HMS 3.16 Discharge Workspace (clearance) |
| Nurse (Nina Patel) | Home (assigned patients) → EHR 3.13 Vitals → EHR 3.6 Allergies → Portal admin 3.21 Message Pools (reply) → Telehealth 3.8 RPM Dashboard (alert triage) → HMS 3.9 Bed Board (ward view) |
| Pharmacist (Sam Okafor) | Home → Pharmacy 3.2 Rx Queue → 3.3 Rx Processing (verify → interaction review → fill → final check) → 3.9 Refills → 3.6 Inventory (low stock) → 3.7 Purchase Orders → 3.10 Billing / POS |
| Lab tech / Pathologist (Lee Kim / Dr. Iyer) | Home → Lab 3.5 Collection → 3.6 Accessioning → 3.8 Worklists → 3.9 Result Verification → 3.11 Critical Value Log (notify, read-back) → 3.12 Reports (TAT) |
| Biller / Coder (Jordan Blake) | Home → RCM 3.3 Charge Capture (AI 17 3.5 suggestions) → 3.4 Claims Worklist (scrubber fixes) → 3.6 Submissions → 3.7 Payment Posting (ERA) → 3.10 Denials → 3.11 Appeal Workspace → 3.12 Reports |
| Care manager (Grace Hall) | Home → Care 3.1 My Caseload → 3.11 TCM queue (48-hour calls) → 3.4 Care Plan → 3.6 CCM time → 3.10 Coordination tasks → Population 3.9 Care Gap Worklist → ACO 3.8 Opportunity Worklist → CRM 3.7 Follow-ups |
| ACO / quality analyst (Omar Haddad) | Home → ACO 3.1 Dashboard → 3.4 Attribution (monthly file) → 3.5 HCC → 3.7 Quality → Population 3.10 Quality Performance → 3.3 Cohort Builder → push worklists to Care / CRM → ACO 3.10 Reports |
| Payer reviewer (Linda Brooks) | Home → Payer 3.9 Prior Auth Queue (SLA timers) → 3.10 Review (approve / deny / pend) → 3.7 Claims Queue → 3.8 Adjudication → 3.11 Appeals |
| Credentialing (Tara Singh) | Home → Credentialing 3.8 Renewal Alerts → 3.6 PSV Queue → 3.7 Payer Enrollment → 3.4 Provider Credential File → 3.9 Reports |
| Integration engineer (Ken Watanabe) | Home → Integration 3.1 Health Dashboard → 3.10 Error and Retry Queue → 3.5 Message Viewer → 3.3 Connection Detail (test) → 3.9 API Monitoring |
| Privacy officer (Rachel Green) | Home → Security 3.9 Access Reviews (weekly) → 3.8 Audit Logs → 3.10 Break-Glass Events → 3.11 HIPAA Compliance Center |
| Executive (Dana White) | Home → Analytics 3.1 Executive Overview → drill into 3.2–3.7 → 3.8 Report Library (monthly pack export) → 3.9 Action Items |
| Patient (Mrs. C) | `/portal` Home → Appointments (book) → Results → Messages → Medications (refill) → Billing (pay) → Virtual Visits → `/visit/:id` |

---

## 3. One patient across the whole platform — "Connected care" walkthrough

This walkthrough shows that the 19 modules behave as one product. It follows **Beatrice Bell** (Ms. B, 52 F, `MRN-118204`, Horizon Health Plan PPO, PCP Dr. Rao, Sunrise Family Clinic) and touches every module. It is the recommended client demo after the individual scenarios.

| # | Module | Screen and action | What the user sees elsewhere |
|---|--------|-------------------|------------------------------|
| 1 | Patient Portal | Beatrice books a follow-up with Dr. Rao (`/portal/appointments/book`) | The appointment appears on the Practice Scheduler with source "Portal" |
| 2 | Practice Management | Front desk checks her in on the Front Office Dashboard; eligibility re-check runs | An `X12 270/271` pair appears in the Integration Message Log; the RCM Insurance Verification history updates |
| 3 | Security and Compliance | Opening her chart writes a PHI access audit event | The event appears in Security 3.8 Audit Logs with user, patient, time, and action |
| 4 | EHR | Nurse records vitals and adds the penicillin allergy; Dr. Rao documents the visit (AI scribe draft), adds hypertension, and orders A1C | The allergy shows in the `PatientBanner` everywhere; an AI documentation session appears in AI 3.2 |
| 5 | CDSS | The A1C order and the amlodipine e-Rx run safety checks; the preventive banner suggests an overdue eye exam | The alert outcome appears in CDS 3.2 Alerts and the override analytics |
| 6 | Laboratory | The A1C order lands in LIS Test Orders → collected → accessioned → resulted 8.1% → verified and released | The result posts to the EHR Results tab and Clinical Inbox, the Portal (per release rules), and the diabetes registry; `ORM^O01` / `ORU^R01` messages appear in the Integration log |
| 7 | Pharmacy | The amlodipine and metformin e-Rx arrive in the Pharmacy Rx Queue → verified → filled → ready | The Portal "Medications and Refills" status changes to "Ready for pickup"; `NCPDP NewRx` appears in the Integration log |
| 8 | Healthcare AI | The signed note produces coding suggestions (99214, E11.65, I10) | Suggestions appear in RCM Charge Capture as `InsightCard`s |
| 9 | Revenue Cycle | The charge is coded and the claim is scrubbed and submitted to Horizon Health Plan | A row appears in Payer 3.7 Claims Processing Queue |
| 10 | Insurance and Payer | The payer adjudicates and pays the claim | The ERA posts in RCM 3.7 Payment Posting; the patient responsibility generates a statement |
| 11 | Patient Portal | Beatrice sees her statement and pays online | The payment appears in RCM patient payments and Practice Balances |
| 12 | Population Health | The A1C result updates the diabetes registry; her eye exam gap stays open | The care gap shows in Population 3.9 and the measure rate updates in 3.10 |
| 13 | ACO and Value-Based Care | Her attributed record shows the visit and a documented HCC | ACO 3.5 HCC status moves to Documented |
| 14 | Healthcare CRM | An eye exam recall campaign includes her; she schedules; a satisfaction survey follows | The campaign funnel and NPS dashboard update |
| 15 | Care Management | Her risk tier qualifies her for CCM; a care manager enrolls her and sets an A1C goal | The care plan is also readable in the EHR Care Plans tab |
| 16 | Telehealth | Her 90-day follow-up is booked as a virtual visit | The visit shows in Telehealth 3.1 and in her Portal Virtual Visits |
| 17 | Credentialing | Dr. Rao's Active credentialing status lets him be scheduled; Dr. Evans would be locked | The `Lock` icon appears in `ProviderPicker` for non-Active providers |
| 18 | Analytics | Leadership sees her clinic's A1C control rate and collections in the monthly pack | The Analytics dashboards reflect the session's changes |
| 19 | HMS | If Beatrice is later admitted, HMS registration finds her existing record through the duplicate check, and the admission links to the same master patient | One patient record across hospital and clinic |

---

## 4. Cross-module handoff matrix

Every handoff below is a real UI effect that must work with mock data in the same browser session.

| Trigger (module · page · action) | Result (module · page) | Visible signal |
|----------------------------------|------------------------|----------------|
| HMS 3.3 Register patient | EHR chart created; Practice patient list (shared master index) | Toast with the HID; patient searchable everywhere |
| HMS 3.7 Admit patient | Bed Board tile occupied; EHR inpatient encounter; staff notifications; Integration `ADT^A01` | Bed tile changes; bell notifications |
| HMS 3.16 Complete discharge | Bed → Cleaning; summary to EHR/Portal; Care 3.11 TCM queue row (eligible diagnoses); Integration `ADT^A03` | TCM badge increments |
| Practice 3.1 check-in | RCM eligibility record; Integration `270/271` | Eligibility chip on the flow card |
| EHR 3.11 Place lab order | LIS 3.4 Test Orders; Integration `ORM^O01` | LIS sidebar badge; "Transmitted ✓" on the order |
| LIS 3.9 Verify and release | EHR 3.10 Results and 3.2 Inbox; Portal 3.10 (per release rules); Population registries; Integration `ORU^R01` | Inbox badge; portal notification |
| LIS critical value | `CriticalAlertModal` for the ordering clinician; LIS 3.11 log; CDS 3.2 (read-only) | Pinned critical notification |
| EHR 3.12 / Telehealth 3.5 e-Prescribe | Pharmacy 3.2 Incoming; Portal 3.9 medications; Integration `NCPDP NewRx` | Rx Queue badge |
| EHR order or e-Rx with interaction | CDSS `CriticalAlertModal` (module 10 3.11); outcome logged in CDS 3.2; override flagged to Pharmacy verification | Modal; "Override" tag in Pharmacy |
| EHR note signed / encounter closed | RCM 3.3 Charge Capture; AI 3.5 Coding queue; AI risk re-score | Charge row; coding queue badge |
| AI 3.6 Coder validates codes | RCM 3.3 charge tagged "AI-assisted · Coder validated" | Tag on the charge |
| AI 3.7 Route to care management | Care 3.1 `InsightCard`; CDS 3.8 risk alert | Insight on My Caseload |
| RCM 3.6 Submit claim (Horizon) | Payer 3.7 Claims Queue; Integration `837P` → `999` → `277CA` | Submission timeline updates |
| Payer 3.8 Pay claim | RCM 3.7 ERA (simulator about 60s later); Integration `835` | ERA row "New" |
| Payer 3.10 Approve prior auth | Auth number on the provider order and RCM claim box 23; Integration `278` | Auth chip on the claim |
| RCM 3.11 Submit appeal | Payer 3.11 Appeals and Grievances case | Case appears with due date |
| Portal 3.9 Refill request | Portal admin 3.22 queue → EHR 3.2 Inbox → Pharmacy 3.9 Refills | Status chips in the portal |
| Portal 3.12 Send message | Portal admin 3.21 pool; EHR 3.2 Inbox | Unread badge |
| Portal 3.15 Pay balance | RCM patient payments; Practice 3.8 / HMS invoices balance | Receipt; balance zero |
| Portal 3.8 Book appointment | Practice 3.2 Scheduler (source "Portal") | Calendar block |
| Telehealth 3.7 Sign consultation note | EHR encounter note; RCM charge (modifier 95, POS 10) | Note in chart |
| Telehealth RPM breach | Notification; CDS 3.8 risk alert; Care 3.10 task | Critical-style RPM alert |
| CRM 3.6 Schedule referral | Practice 3.2 appointment; status back to CRM | Referral moves to Scheduled |
| CRM automation (no appointment in 7 days) | CRM 3.7 Follow-up task; global My Tasks | Task badge |
| Population 3.9 / ACO 3.8 Assign worklist | Care 3.10 tasks; My Tasks | Task count |
| Population 3.9 / ACO 3.8 Push to CRM campaign | CRM 3.9 Campaign Builder with audience imported | Campaign draft |
| Analytics 3.9 Create action item | Care 3.10 task or CRM campaign draft; My Tasks | "Linked work" progress in Analytics |
| Credentialing status not Active | `ProviderPicker` lock in HMS, Practice, Telehealth, Portal booking; RCM scrubber enrollment edit | `Lock` icon and tooltip |
| Credentialing 3.7 Ready to Bill | RCM scrubber clears; Horizon network membership in Payer 3.5 | Ready-to-Bill chip |
| Any PHI view or change | Security 3.8 Audit Logs | Audit row |
| Out-of-scope patient opened | Restricted-record interstitial (Security 3.7); audit "Access denied" | Critical banner |
| Break-glass | Security 3.10 Break-Glass Events (review required) | Break-Glass critical badge on the chart |
| Any integration failure | Integration 3.10 Error and Retry Queue | Error badge; toast for admins |

---

## 5. Guided scenarios (the 19 source end-to-end examples)

Each scenario is launched from the Scenario Launcher (see [foundation 05](../foundation/05-mock-data-and-frontend-state.md) section 5), seeds its records, switches to the starting persona, and shows the six source steps in the Scenario Guide. The full click path for each step is in section 4 of the linked blueprint. The practical example demo script is in section 5 of the same blueprint.

| # | Scenario (source title) | Subject | Personas (in order) | Starting page | Ends when |
|---|-------------------------|---------|---------------------|---------------|-----------|
| 1 | [Emergency Admission to Discharge](../modules/01-hospital-management.md) | Aaron Adams | Front desk → ER physician → Front desk → Physician → Pharmacist → Biller | HMS 3.1 Dashboard (ER arrivals) | Discharged; bed 204-B vacant; final invoice; follow-up booked |
| 2 | [Clinic Visit Documentation](../modules/02-ehr.md) | Beatrice Bell | Nurse → Physician (Dr. Rao) | EHR 3.1 Clinician Home | Amlodipine e-Rx sent; care plan with BP target and 90-day follow-up saved |
| 3 | [New Patient Clinic Visit](../modules/03-practice-management.md) | Ethan Ford | Front desk → Physician (Dr. Chen) → Front desk → Biller | Practice 3.3 Patient List | Claim sent; copay collected; weekly productivity report |
| 4 | [Patient Self-Service Journey](../modules/04-patient-portal.md) | Carol Chambers | Patient → Nurse → Patient | `/portal/activate` | $45 copay paid; receipt downloaded |
| 5 | [Virtual Follow-up with RPM](../modules/05-telehealth.md) | David Dunn | Care manager → Nurse → Physician (Dr. Grant) → Patient | Telehealth 3.10 RPM Enrollment | 7-day virtual follow-up booked; RPM continues |
| 6 | [Claim from Visit to Payment](../modules/06-revenue-cycle.md) | Frank Garcia | Biller (with payer simulator) | RCM 3.2 Insurance Verification | $180 posted; statement paid; coding denial routed to appeals |
| 7 | [Referral Conversion Campaign](../modules/07-healthcare-crm.md) | Hannah Lee | Physician (Dr. Chen) → Front desk → Patient (demo view) → Coordinator | CRM 3.5 Referrals | Campaign dashboard shows conversion and time-to-schedule |
| 8 | [E-Prescription to Dispense](../modules/08-pharmacy.md) | Nora Quinn | Physician → Pharmacist | Pharmacy 3.2 Rx Queue | Dispensed with counseling; claim billed; reorder triggered if low |
| 9 | [Blood Test Order to Result](../modules/09-laboratory.md) | Julia Martin | Physician → Lab tech → Pathologist | EHR Orders → LIS 3.4 | Verified report released to the EHR |
| 10 | [Point-of-Care Safety Alert](../modules/10-clinical-decision-support.md) | Ivan Petrov | Physician (Dr. Rao) → Care manager | EHR Orders (warfarin) | Therapy adjusted with rationale; colonoscopy ordered; gap addressed |
| 11 | [Diabetes Care Gap Closure](../modules/11-population-health.md) | Sunrise 5,000-patient panel | ACO/quality analyst → Care manager | Population 3.3 Cohort Builder | Monthly dashboard shows gap closure % |
| 12 | [AWV + HCC Opportunity Cycle](../modules/12-value-based-care.md) | Summit Health ACO (12,400 lives) | ACO analyst → Front desk → Physician → ACO analyst | ACO 3.4 Attribution (upload) | Monthly ACO report shows AWV rate and RAF progress |
| 13 | [Post-Discharge Care Transition](../modules/13-care-management.md) | Kevin O'Brien | Hospital admin/Physician → Care manager | HMS discharge → Care 3.11 TCM queue | Patient stepped down after goals met |
| 14 | [Monthly Performance Pack](../modules/14-analytics.md) | Sunrise / City General (Nov 2026) | Executive → Analyst | Analytics 3.10 Data Refresh Status | PDF/Excel pack exported; action items assigned |
| 15 | [Prior Auth to Claim Payment](../modules/15-payer-management.md) | Laura Nguyen (`M123`) | Provider (+ New prior auth) → Payer reviewer → Biller | Payer 3.9 Prior Auth Queue | Claim paid at contracted rate; remittance in RCM; denial branch to appeal |
| 16 | [New Provider Onboarding](../modules/16-credentialing.md) | Dr. Emily Evans | Credentialing specialist | Credentialing 3.3 Onboarding wizard | Ready-to-Bill status; scheduling unlocked when Active |
| 17 | [Ambient Note + Coding Assist](../modules/17-healthcare-ai.md) | Robert Hayes | Physician → Coder → Care manager | AI 3.3 Ambient Scribe Session | Insight card routes the patient to CCM outreach |
| 18 | [Order and Result Exchange](../modules/18-interoperability.md) | Beatrice Bell | Physician → Lab tech → Integration engineer → Front desk | EHR Orders → Integration 3.4 | Monitoring shows success rates and the retried message |
| 19 | [Secure PHI Access](../modules/19-security-compliance.md) | Grace Hall / Sophia Turner | Care coordinator → Privacy officer | `/login` → `/mfa` | Weekly audit reviewed; break-glass event reviewed |

---

## 6. Patient Portal journey map

```mermaid
flowchart LR
  invite["Clinic invite (code)"] --> activate["Activate account"]
  activate --> home["Portal Home"]
  home --> book["Book appointment"] --> appts["My Appointments"]
  appts --> previsit["Pre-visit questionnaire"]
  appts --> vv["Virtual visit: device check → visit room"]
  home --> results["Test Results"] --> resultDetail["Result detail + trend"] --> msg["Message care team"]
  home --> meds["Medications"] --> refill["Refill request"] --> status["Status: Requested → Approved → Sent → Ready"]
  home --> billing["Billing"] --> pay["Pay balance"] --> receipt["Receipt download"]
  home --> record["Health Record"] --> visitSummary["Visit summary / documents"]
  home --> help["Need help? AI assistant"] --> escalate["Escalate to staff → message thread"]
```

---

## 7. Interaction patterns that make the app feel real

| Pattern | Where | Behavior |
|---------|-------|----------|
| Create → confirm → link | Every create action | Toast with the new ID and a "View" link; the list shows the new row highlighted for 3 seconds |
| Live queues | Bed Board, Rx Queue, Lab Worklists, Waiting Room, Message Log, ER arrivals | Simulators add items; a "New items (n) · Refresh" pill appears instead of jumping the list |
| Guarded transitions | Kanban boards, status pipelines | Invalid moves snap back with a tooltip explaining the rule |
| Draft and resume | Wizards and notes | "Resume draft" banner on return; drafts listed in "Incomplete" views |
| Undo | Non-destructive status changes (assign, mark read, dismiss) | "Undo" in the toast for 5 seconds |
| Confirm with reason | Destructive or clinical overrides | `ConfirmDialog` with a required reason; the reason is shown in timelines and audit logs |
| Time-based rules | SLAs, 48-hour TCM calls, 7-day referral follow-up, renewal alerts | Driven by the scenario clock; chips count down and change tone (info → warning → critical) |

---

## 8. Automated test mapping

Each guided scenario becomes a Playwright spec, and each module's acceptance criteria become component and page tests.

| Test type | Location | Source |
|-----------|----------|--------|
| Scenario specs (19) | `e2e/scenarios/NN-<slug>.spec.ts` | Section 4 of each module blueprint |
| Connected-care spec | `e2e/scenarios/00-connected-care.spec.ts` | Section 3 of this document |
| Handoff specs | `e2e/handoffs/*.spec.ts` | Section 4 of this document (one test per row) |
| Page acceptance tests | `src/features/<module>/pages/__tests__/*.test.tsx` | Section 8 of each module blueprint |
| Accessibility checks | `e2e/a11y/*.spec.ts` (axe) | [foundation 03](../foundation/03-component-library.md) section 9 |
