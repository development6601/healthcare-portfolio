# Module 04 — Patient Portal

> Source: reference document section 4. The Patient Portal gives patients secure self-service access to their records, appointments, prescriptions, lab results, secure messaging with the care team, and online bill payment, while a staff administration area manages portal accounts, message pools, refill requests, and release rules.

Foundation documents apply to every page here: [design system](../foundation/02-design-system.md), [components](../foundation/03-component-library.md), [shell and routes](../foundation/04-app-shell-navigation-and-routing.md), [mock data](../foundation/05-mock-data-and-frontend-state.md), [motion](../foundation/07-motion-and-animation.md), [responsive](../foundation/08-responsive-design.md).

---

## 1. Module summary

| Item | Value |
|------|-------|
| Route base | `/portal` (patient app, `PortalLayout`) and `/app/portal-admin` (staff administration, `StaffLayout`) |
| Sidebar group / icon | Clinical / `UserRound` (staff side only; the patient app uses the portal top nav and mobile bottom tab bar) |
| Primary roles | Patient and proxy (all `/portal` pages); Front desk (accounts and invitations); Nurse (message pools, refill queue); Physician (refill approvals and message replies, mostly via the EHR Clinical Inbox); Biller (billing message pool); Super admin and Hospital admin (portal settings) |
| Default facility | Sunrise Family Clinic (`FAC-SFC`) |
| Sidebar pages (staff) | Dashboard · Accounts · Message Pools · Refill Queue · Settings |
| Portal nav (patient) | Home · Health Record · Appointments · Medications · Results · Messages · Billing; avatar menu: Profile, Family access, Settings, Sign out. Mobile bottom tab bar: Home · Appointments · Messages · Results · More |
| Badges | Message Pools (unread threads across pools), Refill Queue (requests in "Requested"), Accounts (proxy access requests pending). Patient side: Messages (unread replies), Results (new released results), Home tasks count |

---

## 2. Page map

| # | Page | Route | Features covered | Roles |
|---|------|-------|------------------|-------|
| 3.1 | Patient Sign-in | `/portal/login` | Patient Registration and Login | Patient, proxy |
| 3.2 | Account Activation (wizard) | `/portal/activate` | Patient Registration and Login | Patient |
| 3.3 | Patient Password Recovery | `/portal/forgot` | Patient Registration and Login | Patient |
| 3.4 | Patient Home | `/portal` | All (overview) | Patient, proxy |
| 3.5 | My Health Record | `/portal/records` | View Medical Records | Patient, proxy |
| 3.6 | Visit Summary | `/portal/records/visits/:visitId` | View Medical Records | Patient, proxy |
| 3.7 | My Appointments | `/portal/appointments` | Appointment Booking | Patient, proxy |
| 3.8 | Book Appointment (wizard) | `/portal/appointments/book` | Appointment Booking | Patient, proxy (if allowed) |
| 3.9 | Medications and Refills | `/portal/prescriptions` | Prescription and Refill Requests | Patient, proxy |
| 3.10 | Test Results | `/portal/results` | Lab Results | Patient, proxy (if allowed) |
| 3.11 | Result Detail | `/portal/results/:resultId` | Lab Results | Patient, proxy (if allowed) |
| 3.12 | Messages Inbox | `/portal/messages` | Secure Communication with Providers | Patient, proxy |
| 3.13 | Message Thread | `/portal/messages/:threadId` | Secure Communication with Providers | Patient, proxy |
| 3.14 | Billing and Statements | `/portal/billing` | Online Bill Payment | Patient, proxy (billing access) |
| 3.15 | Pay Balance (checkout) | `/portal/billing/pay` | Online Bill Payment | Patient, proxy (billing access) |
| 3.16 | Receipt | `/portal/billing/receipts/:receiptId` | Online Bill Payment | Patient, proxy (billing access) |
| 3.17 | My Virtual Visits | `/portal/virtual-visits` | Appointment Booking (entry into module 05 video visits) | Patient, proxy |
| 3.18 | Profile, Insurance, Family Access, Notifications, Security | `/portal/profile` | Patient Registration and Login, View Medical Records (proxy) | Patient |
| 3.19 | Portal Administration Dashboard | `/app/portal-admin` | All (staff overview) | Front desk, nurse, admin |
| 3.20 | Patient Accounts and Invitations | `/app/portal-admin/accounts` | Patient Registration and Login | Front desk, admin |
| 3.21 | Patient Message Pools | `/app/portal-admin/messages` | Secure Communication with Providers | Nurse, physician, biller, front desk |
| 3.22 | Refill Request Queue | `/app/portal-admin/refills` | Prescription and Refill Requests | Nurse, physician |
| 3.23 | Portal Settings | `/app/portal-admin/settings` | Lab Results (release rules), Appointment Booking (booking rules), Online Bill Payment (payment options), Secure Communication with Providers (pools) | Super admin, hospital admin |

---

## 3. Page specifications

**Portal-wide behavior (applies to 3.4–3.18).** `PortalLayout` uses `body-lg` (16px) as the base size, 48px controls, `lg` buttons, and 44×44px minimum touch targets. Cards stack in a single column under 768px and become two columns from `md`. Above 1024px the top nav shows all items; below 768px the **bottom tab bar** (Home, Appointments, Messages, Results, More) is fixed to the bottom with `CountBadge`s, and More opens a bottom sheet with Health Record, Medications, Billing, Virtual Visits, Profile, and Sign out. Page titles use `h1`, and each page has at most one `primary` button.

- **Proxy context bar.** When a proxy is viewing another person's record (avatar menu → Family access → "Margaret Chambers"), a 40px bar under the top nav reads "You are viewing Margaret Chambers's record · Switch back to my record". Pages the proxy's access level does not include show `PermissionState` with the text "Your access to Margaret's record doesn't include results."
- **"Need help?" support bubble.** A 56px round `--primary-700` button with `MessageCircleQuestion` sits bottom-right (above the bottom tab bar on mobile). It opens a 380×560px chat panel (full-screen sheet on mobile) titled "Need help? · Automated assistant" with the subtitle "I can help with appointments, refills, billing, and your account. Not for medical emergencies." The panel has suggestion chips (Reschedule an appointment, Refill status, Explain my bill, Reset my password, Talk to a person), a message list with streaming replies (module 17 pre-written answers, 30ms per token), and a text box. Answers include deep-link buttons (for example "Open refill status" → 3.9 with the request expanded). If the patient types a red-flag phrase (chest pain, trouble breathing, suicidal), the assistant stops and shows a critical banner: "If this is an emergency, call 911 now." with "Call 911" and "Call the clinic (555) 010-2000". "Talk to a person" offers "Send a message to the care team" (opens Compose prefilled with the conversation transcript) or "Request a call back" (creates an escalation in `/app/ai/patient-support`). Conversations are listed in module 17's Automated Patient Support page. The bubble is hidden on sign-in, activation, and recovery pages, and on the checkout step that collects card details.
- **Patient notifications (🔔).** A popover lists portal events: "New test result: Lipid panel", "Dr. Chen's care team replied", "Refill ready for pickup at Community Pharmacy", "New statement available". Clicking deep-links to the record.
- **Audit.** Every portal view of results, notes, documents, and billing writes an audit event (actor = patient or proxy) visible in module 19.
- **Session timeout.** The portal uses the same countdown modal as staff, with portal wording ("For your privacy, we'll sign you out soon."), and returns to `/portal/login?reason=timeout`.

---

### 3.1 Patient Sign-in — `/portal/login`

**Purpose:** authenticated login for patients and proxies (source: "authenticated login").

**Entry points:** `/portal` without a session (guard redirect with `?next=`), "Patient? Go to the Patient Portal →" on the staff login, links in invitation texts and emails, the activation wizard's finish screen.

**Layout:** `AuthLayout` with portal styling. The brand panel reads "CareSuite Patient · Your health, in one place" with three lines ("See results as soon as they're released", "Book and manage visits", "Message your care team securely"). The right panel holds the form.

**Form fields:**

| Field | Validation and behavior |
|-------|--------------------------|
| Email or username* | "Enter your email or username" |
| Password* | Show/Hide toggle; Caps Lock hint |
| Remember this device for 30 days | Checkbox; skips MFA on this device for 30 days |

**Actions and visible results:**

- **Sign in** (primary, 48px): "Signing in…" (700ms). Wrong password → critical `InlineAlert` "Email or password is incorrect. 4 attempts remaining." Five failures → locked for 15 minutes with the message "For your security, your account is locked for 15 minutes. You can reset your password or call (555) 010-2000." (the lockout appears in 3.20 as status Blocked, with "Unlock account" for staff).
- **MFA step (same route, second panel):** when the account has MFA, the form is replaced by "Enter the 6-digit code we sent to •••• 4471" with `OtpInput`, "Resend code" (30s countdown), "Use another method" (Email to c•••@mail.demo, Authenticator app), and a muted demo hint "Demo code: 246810". Success → toast "Welcome back, Carol" → `next` or `/portal`.
- Links: "Forgot password?" → 3.3, "First time here? Activate your account" → 3.2, "Need help? Call (555) 010-2000".
- **Demo accounts** `Accordion` (labeled "Demo only"): Carol Chambers (`carol.chambers@mail.demo`), David Dunn (`david.dunn@mail.demo`), Beatrice Bell (`beatrice.bell@mail.demo`), each with "Use". Password `Demo@2026`.

**States:** `?reason=timeout` shows an info `InlineAlert` "You were signed out after 15 minutes of inactivity."; `?reason=activated` shows a success alert "Your account is ready. Sign in to continue." An already-signed-in patient is redirected to `/portal`.

---

### 3.2 Account Activation (wizard) — `/portal/activate`

**Purpose:** secure account creation with identity verification (source: "Secure account creation, identity verification"). This is Step 1 of the source end-to-end example.

**Entry points:** "Activate your account" on 3.1; invitation link `/portal/activate?code=SFC-7Q4K-22` (the code is prefilled); the printed invitation handed out at the front desk.

**Layout:**

```
■ CareSuite Patient                                                    Need help? (555) 010-2000
 (1)────────(2)────────(3)────────(4)
 Invite code  Verify identity  Create login  Secure your account
┌───────────────────────────────────────────────────────────────┐
│ Verify it's you                                                 │
│ We'll match this to your record at Sunrise Family Clinic.       │
│ Date of birth*        [ 03 / 03 / 1965 ]                        │
│ Verify with  (●) Last 4 of SSN   ( ) ZIP code                   │
│ Last 4 of SSN*        [ •••• ]                                  │
│ Send a one-time code to  (●) Mobile •••• 4471  ( ) Email c•••@  │
│                                     [ Send code ]               │
│ Enter code            [ ][ ][ ][ ][ ][ ]   Resend in 0:24        │
├───────────────────────────────────────────────────────────────┤
│ [Back]                                              [Next ▸]    │
└───────────────────────────────────────────────────────────────┘
```

`FormStepper` in a centered 560px card, footer pinned on mobile.

**Steps:**

| Step | Fields (required *) | Validation and behavior |
|------|---------------------|--------------------------|
| 1. Invite code | Invite code* (format `SFC-XXXX-XX`, auto-uppercase, hyphens auto-inserted), "I don't have a code" link | The mock service checks the code: valid → shows "Invitation for C••• C••••••, Sunrise Family Clinic" and continues. Expired → "This code expired on Nov 30, 2026. Ask the clinic for a new one." Already used → "This code has already been used. Sign in instead." Three invalid codes → 10-minute cooldown. "I don't have a code" opens a modal with clinic contact details and a "Request an invitation" form (name, DOB, phone) that creates a pending row in 3.20 |
| 2. Verify identity | Date of birth*, `RadioGroup` "Verify with": Last 4 of SSN / ZIP code, then Last 4 SSN* (masked 4-digit) or ZIP* (5 digits), one-time code delivery (Mobile •••• 4471 / Email c•••@mail.demo), `OtpInput`* | All entered values must match the invited record (demo: DOB Mar 3, 1965, SSN last 4 `6117`, ZIP `07102`). A mismatch shows a single neutral message "We couldn't verify those details" (it never says which field failed); three mismatches lock activation for this code and show the account as Blocked · "Verification failed" in 3.20. "Send code" shows "Code sent to •••• 4471"; demo code `246810` |
| 3. Create login | Email* (prefilled from the record, editable), Username (optional), Password*, Confirm password*, Security notice checkbox* ("I agree to the Portal Terms of Use and Privacy Notice", with links opening a `Modal`) | The live password checklist from the staff reset page (12+ characters, upper, lower, number, symbol) with a strength meter. Email must be unique ("An account already uses this email") |
| 4. Secure your account (MFA) | `RadioCards`: Text message to •••• 4471 (recommended), Authenticator app, Email; then confirm with `OtpInput`*. Backup codes: 8 codes shown with Download/Copy and the checkbox "I saved my backup codes"* | When the portal setting "Require MFA for patients" is off, a "Skip for now" link appears (the Home page then shows a task "Turn on two-step sign-in"). In the demo it is on |

**On finish ("Activate account"):** a success screen with a large `CheckCircle2`, "Your account is ready, Carol", and buttons "Go to my portal" (primary; signs in and opens 3.4 with a 4-step welcome tour of the nav) and "Download the app" (disabled, "Coming soon"). The account in 3.20 changes from Pending to **Active**; the invitation code status becomes Used; audit events "Portal account activated" and "MFA enrolled" are written.

**Drafts:** progress is kept in sessionStorage for 30 minutes so a patient who leaves to find their SSN card returns to the same step.

---

### 3.3 Patient Password Recovery — `/portal/forgot`

**Purpose:** let patients regain access without calling the office.

**Layout:** a single card with three in-page states driven by `?step=`:

1. **Request:** `SegmentedControl` "I forgot my password / I forgot my username"; Email* or Mobile phone*, Date of birth*. "Continue" always shows the neutral message "If we find a matching account, we'll send a code." and moves to step 2.
2. **Verify:** `OtpInput` for the code sent to •••• 4471 (demo `246810`), resend timer. For username recovery this step ends with "Your username is carol.chambers" and "Back to sign in".
3. **Reset:** New password* and Confirm* with the policy checklist (policy from module 19) and "not one of your last 5 passwords". "Reset password" → success screen → "Sign in" → 3.1. All other sessions are signed out, and the patient gets a notification "Your password was changed. If this wasn't you, call (555) 010-2000."

**States:** a locked account shows "Your account is locked. Resetting your password will unlock it."

---

### 3.4 Patient Home — `/portal`

**Purpose:** a single landing view of what matters now: next appointment, new results, unread messages, balance due, and tasks.

**Entry points:** sign-in, logo, Home in the top nav or tab bar.

**Layout:**

```
Good morning, Carol                                              Monday, Dec 7, 2026
┌ Tasks (3) ──────────────────────────────────────────────────────────────────────┐
│ ○ Complete your pre-visit questionnaire · Annual wellness visit Jan 12   [Start] │
│ ○ Review and pay your statement · $45.00 due Dec 28                      [Pay]   │
│ ○ Add your insurance card photos                                       [Upload]  │
└─────────────────────────────────────────────────────────────────────────────────┘
┌ Next appointment ─────────────────────┐ ┌ New results (1) ────────────────────────┐
│ Tue, Jan 12, 2027 · 9:00 AM            │ │ Hemoglobin A1C · Released Nov 21        │
│ Annual wellness visit · Dr. Lisa Chen  │ │ 6.9 %  · Within your goal  ✓            │
│ Sunrise Family Clinic – Main St        │ │ [View result]                           │
│ [Manage] [Add to calendar] [Check in]  │ └─────────────────────────────────────────┘
└───────────────────────────────────────┘ ┌ Messages ───────────────────────────────┐
┌ Balance due ───────────────────────────┐ │ 1 unread · Dr. Chen's care team          │
│ $45.00  · Statement Nov 28 · Due Dec 28│ │ "Re: Question about my A1C" · 2h ago     │
│ [Pay balance ▸primary]  View statement │ │ [Open inbox]                             │
└───────────────────────────────────────┘ └─────────────────────────────────────────┘
┌ Medications ─ 3 active · 1 refill in progress (Approved) ───── [Request a refill] ┐
┌ Quick actions: Book appointment · Send a message · Request refill · View records ┐
```

**Components and behavior:**

- **Tasks** `Card` with check rows generated from data: unanswered pre-visit questionnaires, unpaid statements, missing insurance card images, pending consents or forms to sign (`SignaturePad` modal), MFA not enabled, and proxy invitations awaiting acceptance. Completing a task strikes it through with a toast ("Questionnaire submitted · Thank you") and removes it after 3 seconds.
- **Next appointment** card: date, time, visit type, provider, location with "Get directions", and a `Video` tag for virtual visits with "Join" (enabled 15 minutes before) → 3.17. "Manage" opens the appointment drawer from 3.7. "Check in" (eCheck-in) is enabled from 72 hours before: it confirms demographics, insurance, and the questionnaire, then marks the appointment "Checked-In" on the Practice flow board when the patient arrives.
- **New results**: up to 3 released results the patient has not opened, each with a plain-language status chip ("Within range", "Within your goal", "Outside range" in warning tone). Never shows a critical value without the clinician note; see 3.10.
- **Balance due**: total due, statement date, due date, the only `primary` button on the page ("Pay balance" → 3.15). A zero balance shows "You're all paid up" with a success icon.
- **Messages**: unread count and the latest thread preview → 3.13.
- **Medications** strip with the status of any refill request (`StatusBadge`).
- **Quick actions**: four `lg` secondary buttons.

**States:** first sign-in shows the welcome tour; a new patient with no data shows each card's empty text ("No upcoming appointments · Book an appointment"). Skeleton cards while loading.

---

### 3.5 My Health Record — `/portal/records`

**Purpose:** display visit summaries, medications, allergies, problems, immunizations, and selected chart data (source: "View Medical Records"). All data reads from the EHR (module 02) and only includes items marked "Share with patient".

**Layout:** `h1` "My Health Record", a header row with "Download my record ▾" (Health summary PDF, C-CDA XML for another provider) and "Share with another provider" (opens a modal that creates a Health Data Exchange request in module 18). `Tabs` (horizontal scroll on mobile):

| Tab | Content |
|-----|---------|
| Visits | Cards by date: "Nov 20, 2026 · Office visit · Dr. Lisa Chen · Diabetes follow-up" with diagnoses and "View summary" → 3.6. Filter: year, provider, visit type (Office, Virtual, Hospital, Urgent care). Hospital visits from City General show the facility name |
| Medications | Read-only list (name, dose, directions, prescriber, start date). A link "Manage refills" → 3.9. "Report a medication I take" opens a short form (name, dose, how often) that sends a message to the care team pool for reconciliation |
| Allergies | Allergen, reaction, severity (severe allergies use the critical badge), date recorded. "NKDA" shows as a success badge. "Report a new allergy" posts a message to the care team (it does not edit the chart directly) |
| Problems | Active problems (Type 2 diabetes mellitus E11.9, Hyperlipidemia E78.5, Essential hypertension I10) with "Since" dates and a plain-language description link ("What is hyperlipidemia?" opens a `Drawer` with education text). A "Resolved" toggle shows past problems |
| Immunizations | Vaccine, date, dose number, site, lot (for example "Influenza, quadrivalent · Oct 6, 2026"; "COVID-19 2026–27 · Sep 22, 2026"; "Shingrix dose 2 of 2 · Mar 14, 2025"). "Due" items in the warning tone (for example "Pneumococcal PCV20 · Due"), with "Book a vaccine visit" → 3.8 prefilled. "Download immunization record (PDF)" |
| Vitals | A small table and `LineChart` of BP, weight, and BMI from visits |
| Documents | `DataTable` (stacked cards on mobile): document name, type (Visit summary, Lab report, Discharge summary, Letter, Consent, Imaging report), date, from (provider/facility), and a "Download" button. Clicking a row opens `DocumentPreview` in a full-screen modal with Download PDF and Print. "Upload a document" (`FileDropzone`, PDF/JPG ≤ 10 MB) sends outside records to the clinic for review |

**States:** items still pending release show a gray "Not yet available" row; masked or restricted notes (for example behavioral health) are omitted, with the footer text "Some records may not appear online. Contact the clinic for a complete copy."

---

### 3.6 Visit Summary — `/portal/records/visits/:visitId`

**Purpose:** the patient-facing after-visit summary for one encounter.

**Layout:** breadcrumb "Health Record / Visits / Nov 20, 2026"; a header with visit type, date, provider, location, and actions "Download PDF" (secondary) and "Message about this visit" (opens Compose prefilled with "Regarding: Visit Nov 20, 2026"). Body sections as `Card`s:

- **Why you came in:** reason for visit ("Diabetes follow-up and lab review").
- **Diagnoses addressed:** plain-language name plus code in small text.
- **Vitals:** BP 128/78, pulse 72, weight 164 lb, BMI 27.3.
- **Medication changes:** a table with Started / Changed / Stopped / Continued tags (for example "Continued · Metformin 500 mg twice daily").
- **Tests ordered:** with links to results when released (A1C → 3.11).
- **Instructions:** the provider's patient instructions.
- **Follow-up:** "Return in 3 months" with "Book now" → 3.8 prefilled, or the booked appointment.
- **Care team:** provider and nurse.

**States:** a visit whose summary is not yet signed shows "Your visit summary will be available after your provider signs it." Virtual visits show the `Video` tag and the duration.

---

### 3.7 My Appointments — `/portal/appointments`

**Purpose:** view and manage appointments: reschedule, cancel, complete pre-visit questionnaires, and add to calendar.

**Layout:** `h1` "Appointments" with "Book appointment" (primary) → 3.8. `Tabs`: **Upcoming** · **Past** · **Requests** (submitted requests not yet confirmed). Each appointment is an `EntityCard`: date block (Tue / Jan / 12), time, visit type, provider avatar and name, location or `Video` "Virtual visit", `StatusBadge` (Booked, Pending, Checked-In, Completed, Cancelled, Rescheduled, No Show), and the task chip "Questionnaire due" when applicable.

**Appointment drawer (card click; full-screen sheet on mobile):**

- Details, preparation instructions ("Fasting 10–12 hours before your visit for blood work"), location map placeholder with "Get directions", and the clinic phone.
- **Reschedule**: opens a `Modal` with a `SlotPicker` for the same provider and visit type (and "Any provider" toggle). Confirm → the old slot is released on the Practice schedule, the status shows "Rescheduled" for 24 hours, and the toast reads "Appointment moved to Jan 14, 2027 · 10:30 AM".
- **Cancel**: `ConfirmDialog` "Cancel your annual wellness visit on Jan 12?" with a required reason (`Select`: Feeling better, Schedule conflict, Transportation, Cost, Other) and an optional note. Within the cancellation window (24 hours, from 3.23) the dialog shows a warning `InlineAlert` "Cancelling less than 24 hours before may incur a $25 late-cancellation fee." The slot opens on the Practice schedule and the waitlist is notified (module 03).
- **Pre-visit questionnaire**: opens an `xl` modal `FormStepper` sized to the visit type. For an annual wellness visit: 1) Reason and concerns, 2) Medication review (confirm each current medication: Still taking / Stopped / Taking differently), 3) Allergy review, 4) Health risk assessment (smoking, alcohol, exercise, diet), 5) PHQ-2 depression screening, 6) Fall risk (3 questions), 7) Review and submit. Answers save per step; "Submit" toast "Questionnaire sent to Dr. Chen's office"; the answers appear in the EHR encounter as a patient-reported form.
- **Add to calendar** `ActionMenu`: Download .ics, Google Calendar, Outlook (links open new tabs with prefilled details). The .ics file is generated client-side.
- **Check in online** (72 hours before), **Join video visit** (virtual only, 15 minutes before) → 3.17.

**Past tab:** completed visits link to their Visit Summary (3.6); no-shows show the neutral "No Show" badge with "Book again".

---

### 3.8 Book Appointment (wizard) — `/portal/appointments/book`

**Purpose:** request or book appointments online based on provider availability (source: "Appointment Booking"). This is Step 2 of the source end-to-end example.

**Entry points:** "Book appointment" buttons on 3.4, 3.7, 3.6 follow-up, immunization due rows (prefilled), and the support assistant.

**Layout:** full-page `FormStepper` (on mobile the step indicator collapses to "Step 3 of 5 · Choose a time") with a summary card on the right (desktop) or a collapsible "Your appointment" bar on top (mobile).

**Steps:**

| Step | Content and validation |
|------|------------------------|
| 1. Visit type | `RadioCards` with icon, duration, and booking mode: Annual wellness visit (40 min, in person), Follow-up visit (20 min), Sick visit / new concern (20 min), Virtual visit (video, 20 min), Vaccine visit (15 min), Lab draw only (10 min). Types configured as **Request only** in 3.23 (for example "New problem with a specialist") show a "Request" tag: the flow ends with a request instead of a booked slot. A wellness visit shows an eligibility hint "Your last wellness visit was Jan 10, 2026. You're eligible after Jan 10, 2027." |
| 2. Provider | "My care team" first (Dr. Lisa Chen, PCP, with "Next available: Jan 12"), then "Any available provider" and other Sunrise Family Clinic providers, filtered by location (`Select`: Main St, Westside, North). Providers whose credentialing status is not Active (for example Dr. Emily Evans) do not appear |
| 3. Time | `SlotPicker` for the chosen provider and type over the next 60 days (the booking lead time from 3.23), grouped by date with "Next available" shortcuts and a Morning / Afternoon filter. Availability reads the Practice schedule (module 03). Selecting a slot holds it for 5 minutes with a countdown "We're holding 9:00 AM for 4:59"; expiry returns the slot with an info message |
| 4. Reason | Reason for visit* (`Textarea`, 500 characters), symptom checklist (optional), "Is anything urgent?" `RadioGroup`. If the patient checks a red-flag symptom (chest pain, shortness of breath, stroke symptoms), the critical banner "Don't wait for an appointment. If this is an emergency, call 911." appears and Next is replaced by "I understand, continue" |
| 5. Confirm | Summary (type, provider, date, time, location, arrival instructions), insurance on file (Blue Cross Blue Shield PPO, member ID ••••8820) with "Update", estimated cost ("Preventive visits are usually covered at $0. A copay may apply if other problems are addressed."), reminder preferences (SMS / Email toggles), and the policy checkbox* "I understand the 24-hour cancellation policy". Primary: **Book appointment** (or **Send request**) |

**On success:** a confirmation screen with `CheckCircle2`, "You're booked: Tue, Jan 12, 2027 · 9:00 AM with Dr. Lisa Chen", appointment ID `APT-552377`, and actions "Add to calendar", "Start pre-visit questionnaire" (primary), and "Back to Home". The appointment appears on the Practice scheduler (module 03) as Booked with source "Portal", the questionnaire task appears on Home, and the confirmation SMS/email shows as Sent in the reminders log. A request instead shows "Request sent. The clinic will contact you within 1 business day." and appears in the Requests tab and in the Practice request queue.

---

### 3.9 Medications and Refills — `/portal/prescriptions`

**Purpose:** view active prescriptions and submit refill requests (source: "Prescription and Refill Requests"). This is Step 5 of the source end-to-end example.

**Layout:** `h1` "Medications" with "Request a refill" (primary). Sections:

- **Refill requests in progress** (shown when any exist): one card per request with a `StatusPipeline` **Requested → Approved → Sent to pharmacy → Ready**, a timestamp tooltip on each stage, the pharmacy name, and "Cancel request" (only while Requested). A denied request shows the critical "DENIED" badge with the reason ("Appointment needed before more refills") and "Book appointment".
- **Active medications** (cards): name and strength, directions, prescriber, last filled date, refills remaining, days supply, pharmacy, and a `StatusBadge` (Active; "Refill due soon" in warning when fewer than 7 days remain). Each card has "Request refill" and an `ActionMenu` (View details, Report side effect → Compose, I stopped taking this → message to care team). Medications not eligible for portal refill (controlled substances, or anything flagged in 3.23) show "Call the clinic to refill" instead.
- **Past medications** (collapsed `Accordion`).
- **Preferred pharmacy** card: Community Pharmacy, 410 Market St, (555) 010-3300, hours, with "Change".

**Refill request modal (`md`, full-screen on mobile):**

| Field | Validation and behavior |
|-------|--------------------------|
| Medications* | Checkbox list of eligible active medications (preselected when opened from a card) |
| Pharmacy* | `RadioGroup` with the preferred pharmacy plus "Choose another pharmacy" (`Combobox` search by name or ZIP over the mock pharmacy directory, including a mail-order option) |
| Quantity / supply* | `SegmentedControl` 30-day / 90-day (default from the last fill) |
| Pickup or delivery | Pickup / Mail delivery (mail-order pharmacies only) |
| Notes for your care team | `Textarea`, 300 characters ("Running low, 3 tablets left") |

Primary: **Submit request**. Toast "Refill request sent · Atorvastatin 20 mg". The request appears in the Refill Request Queue (3.22) and is forwarded to the EHR Clinical Inbox. Each stage change by staff or the pharmacy updates the pipeline and sends a portal notification; "Ready" reads "Ready for pickup at Community Pharmacy". When the demo toggle "Auto-progress portal refills" (3.23) is on, the request advances one stage every 20 seconds without staff action.

---

### 3.10 Test Results — `/portal/results`

**Purpose:** view released lab results with dates and result values (source: "Lab Results"). Results reach the portal only after the LIS releases them and the release rules in 3.23 allow it.

**Layout:** `h1` "Test results"; `SearchInput` ("Search tests"), `FilterBar` (Date: Last 12 months ▾, Type: Lab / Imaging ▾, Ordered by ▾), and a list (stacked cards on mobile, `DataTable` from `md`):

| Column | Content |
|--------|---------|
| Test | "Lipid panel" with a "New" dot until opened |
| Collected | Jan 12, 2027 |
| Released | Jan 13, 2027 · 8:15 AM |
| Ordered by | Dr. Lisa Chen |
| Summary | Plain-language chip: "1 result above range" (warning), "All within range" (success), "Within your goal" (success) |
| Provider note | `MessageSquareText` icon when the clinician added a comment |

**Pending results** appear in a separate "Waiting for results" section: test, collected date, and "Results usually take 1–2 days." Results held under a release rule show "Your provider will review this result with you" without values.

**States:** none released → `EmptyState` "No test results yet. When your results are released, they'll appear here." Critical values are never shown before release by the clinician (rule in 3.23); once released they show the provider note first.

---

### 3.11 Result Detail — `/portal/results/:resultId`

**Purpose:** explain one result in plain language with values, reference ranges, trend, and release date. This is Step 3 of the source example (lipid panel) and the first step of the practical example (A1C).

**Layout:**

```
Results / Lipid panel
Lipid panel                                          [Download PDF]  [Ask about this result ▸primary]
Collected Jan 12, 2027 · 8:05 AM   Released Jan 13, 2027 · 8:15 AM   Ordered by Dr. Lisa Chen   Regional Lab
┌ Note from Dr. Chen ────────────────────────────────────────────────────────────────────────┐
│ "Your LDL is higher than we'd like. Let's focus on diet and continue your statin."          │
└────────────────────────────────────────────────────────────────────────────────────────────┘
┌ LDL cholesterol ─────────────── 162 mg/dL   ▲ Above range ──────────────────────────────────┐
│ Range bar:  [ ok <100 ][ 100–129 ][ 130–159 ][ 160–189 ●][ ≥190 ]                           │
│ What this means: LDL is the "bad" cholesterol that can build up in arteries. Your result is │
│ in the high range. Diet, activity, and medication can lower it.          Learn more ▸        │
│ Trend (LineChart, reference band shaded): Jan 2026 148 · Jul 2026 155 · Jan 2027 162         │
└────────────────────────────────────────────────────────────────────────────────────────────┘
│ Total cholesterol 248 mg/dL ▲ · HDL 46 mg/dL ▼ · Triglycerides 198 mg/dL ▲ (collapsed cards) │
```

**Components and behavior:**

- One card per component (analyte) with the value in `kpi` size, unit, flag text ("Above range", "Below range", "Within range") with an icon and the warning or success tone, and a horizontal **range bar** with the patient's marker.
- **What this means**: pre-written plain-language text per LOINC code from the education library (module 17 content), labeled "General information, not a diagnosis". "Learn more" opens a `Drawer` with a longer explanation.
- **Reference range** text ("Desirable: less than 100 mg/dL") and the lab's reference range under it.
- **Trend** `LineChart` for analytes with history (A1C example: 7.8% May 2025, 7.4% Nov 2025, 7.1% May 2026, 6.9% Nov 20, 2026, with a dashed goal line at 7.0% and the shaded normal band below 5.7%). "View as table" toggle.
- **Release information**: collected, released date and time, performing lab, and the release rule that applied ("Released automatically").
- **Provider note** `Card` at the top when present.
- **Ask about this result** (primary): opens Compose (3.12) with the recipient pool "Dr. Chen's care team", subject "Question about my Lipid panel (Jan 13, 2027)", and the result attached as a link.

**Audit:** opening the page writes "Patient viewed result" and marks the result as read; the EHR Results tab shows "Viewed by patient Jan 13, 9:02 AM".

---

### 3.12 Messages Inbox — `/portal/messages`

**Purpose:** send and receive secure messages with the care team (source: "Secure Communication with Providers").

**Layout:** two panes on desktop (thread list 360px, reading pane), one pane on mobile. Header: `h1` "Messages", "New message" (primary). Folder `Tabs`: Inbox · Sent · Archived. A permanent info `InlineAlert`: "Messages are answered within 2 business days. For emergencies, call 911. For urgent issues, call (555) 010-2000."

**Thread list rows:** recipient pool avatar, subject, last message preview, date, unread dot, attachment icon, and status ("Awaiting reply", "Replied", "Closed"). `SearchInput` filters subjects and text.

**Compose modal (`lg`, full-screen on mobile):**

| Field | Validation and behavior |
|-------|--------------------------|
| To* | `RadioCards` of **recipient pools** configured in 3.23: Dr. Chen's care team (medical questions), Prescription questions, Scheduling, Billing office, Medical records, Referrals. Each shows its expected reply time |
| Regarding | Optional link: an appointment, result, medication, or statement (`Select` of the patient's items) |
| Subject* | 100 characters |
| Message* | `Textarea`, 2,000 characters with counter |
| Attachments | `FileDropzone`: up to 3 files, JPG/PNG/PDF, 10 MB each, with previews and remove |

Primary: **Send message**. Toast "Message sent to Dr. Chen's care team". The thread appears in Sent with "Awaiting reply" and in the staff pool (3.21) and the EHR Clinical Inbox (messages type). When the demo setting "Simulated staff replies" is on, a scripted reply from the pool arrives 45 seconds later.

---

### 3.13 Message Thread — `/portal/messages/:threadId`

**Layout:** header with subject, pool name, participants ("Nina Patel, RN · Dr. Lisa Chen"), the "Regarding" chip (link to the result or appointment), and `ActionMenu` (Archive, Print, Download as PDF). Messages appear as cards in chronological order (patient right-aligned in `--primary-50`, staff left-aligned in white with name and credentials), each with time and attachments (image thumbnails open a lightbox; PDFs open `DocumentPreview`). Staff replies can include action buttons sent by the clinician (for example "Book a follow-up" → 3.8 prefilled, or "View education: Heart-healthy eating").

**Reply composer** pinned at the bottom: `Textarea`, attach button, and "Send reply" (primary). Closed threads show "This conversation was closed by the care team. Start a new message if you need more help." with "New message".

---

### 3.14 Billing and Statements — `/portal/billing`

**Purpose:** view statements and pay balances via online payment methods (source: "Online Bill Payment").

**Layout:**

- **Balance summary** card: "Amount due $45.00", due Dec 28, 2026, guarantor Carol Chambers, account `MRN-118377`, and "Pay balance" (primary) → 3.15. An active payment plan shows "Payment plan · $50.00 on the 15th · 3 of 6 paid" with a `ProgressBar`.
- `Tabs`: **Statements** · **Visits and charges** · **Payments and receipts** · **Payment plans**.

| Tab | Content |
|-----|---------|
| Statements | Rows: statement date, statement ID (`STM-301942`), amount, due date, status (Open, Paid, Partially Paid). Clicking opens `DocumentPreview` of the statement (clinic header, service lines "Nov 20, 2026 · Office visit 99214 · Dr. Chen · Charges $168.00 · Insurance paid $123.00 · Your copay $45.00") with Download PDF |
| Visits and charges | Per visit: date, provider, charges, insurance paid, adjustments, patient responsibility, claim status ("Insurance processed Nov 26") |
| Payments and receipts | Date, amount, method (Visa ••4242), receipt ID, "View receipt" → 3.16, "Download" |
| Payment plans | Current plans with schedule; "Set up a payment plan" (opens 3.15 with the plan option preselected) |

**Other actions:** "Saved payment methods" (`Drawer`: list, add, remove, set default), "Paperless statements" `Toggle` (on by default after activation), and "Questions about your bill?" → Compose to the Billing office pool.

---

### 3.15 Pay Balance (checkout) — `/portal/billing/pay`

**Purpose:** pay an outstanding balance online. This is Step 6 of the source example.

**Layout:** a three-step `FormStepper` in a centered card; an order summary on the right ("Statement STM-301942 · $45.00").

| Step | Fields and behavior |
|------|---------------------|
| 1. Amount | `RadioCards`: **Pay full balance $45.00** · **Pay another amount** (`TextInput` `$`, minimum $5.00, maximum = balance) · **Set up a payment plan**. The plan option is enabled only for balances at or above the minimum in 3.23 ($100 by default); for Carol's $45 it shows "Payment plans are available for balances of $100 or more." For eligible balances it shows the number of months (`Select` 3/6/12 up to the configured maximum), monthly amount, first payment date, and auto-pay with a saved card |
| 2. Payment method | Saved card (`RadioGroup`) or new card: Name on card*, Card number* (formatted 4-4-4-4, brand icon detected), Expiry* (MM/YY, not past), CVC*, Billing ZIP*, "Save this card for future payments", "This is an HSA/FSA card". A muted demo hint shows the test numbers: `4242 4242 4242 4242` succeeds; `4000 0000 0000 0002` is declined |
| 3. Review and pay | Amount, method, email for the receipt, and the authorization checkbox*. Primary: **Pay $45.00** |

**Results:**

- Success (after "Processing payment…", 1.2s) → redirect to 3.16 with the toast "Payment received · $45.00". The statement becomes Paid, Home shows "You're all paid up", the payment posts to RCM Payment Posting as a patient payment (module 06) and zeroes the balance in Practice Patient Balances (module 03).
- Decline → critical `InlineAlert` on step 2: "Your card was declined. Try another card or contact your bank." The card fields stay filled except CVC.
- Leaving with entered card data → "Discard payment?" confirm. The support bubble is hidden on step 2.

---

### 3.16 Receipt — `/portal/billing/receipts/:receiptId`

**Layout:** a success header ("Thank you, Carol. Your payment is complete."), then a `DocumentPreview` of the receipt: receipt ID `RCP-205318`, date and time, Sunrise Family Clinic header and tax ID, patient and account, statement paid, amount $45.00, method Visa ••4242, authorization code `AUTH-58Q21K`, and remaining balance $0.00. Toolbar: **Download PDF** (primary), Print, Email receipt (sends to the address on file; toast "Receipt emailed to c•••@mail.demo"). Links: "Back to Billing", "Go to Home".

---

### 3.17 My Virtual Visits — `/portal/virtual-visits`

**Purpose:** the patient's entry point into telehealth video visits (module 05).

**Layout:** `h1` "Virtual visits". **Upcoming** cards show the date, time, provider, reason, a countdown ("Starts in 2 h 10 min"), and the status. Each card has "Test my device" (→ `/visit/:visitId/check`), "Join visit" (the page's single primary button, shown only on the soonest visit card; other cards use secondary; enabled 15 minutes before the start, otherwise disabled with "You can join 15 minutes before your visit"), "Invite a family member" (modal: name, phone or email, relationship; sends a guest link, shown as Sent), and "Need an interpreter?" (`Select` language; flags the visit in the waiting room). **Past** cards show the duration and "View visit summary" → 3.6.

**Behavior:** "Join visit" runs the device check first if it has not passed today, then opens `/visit/:visitId` in the patient lobby state ("Dr. Grant will admit you shortly"). Virtual visits booked by staff (for example David Dunn's same-day visit) appear here immediately. "Book a virtual visit" (secondary) → 3.8 with the Virtual visit type preselected.

---

### 3.18 Profile, Insurance, Family Access, Notifications, Security — `/portal/profile`

**Layout:** `Tabs` (`?tab=` deep links):

| Tab | Content and behavior |
|-----|----------------------|
| Personal information | `DescriptionList` with "Edit": preferred name, address, phone, email, preferred language, preferred pharmacy, emergency contact. Address, phone, and email save directly (toast "Profile updated"). Legal name, DOB, and sex are read-only with "Request a change" (modal with reason and document upload, which creates a request for the front desk in 3.20) |
| Insurance | Cards for primary and secondary coverage (payer, plan, member ID, group, subscriber). "Update insurance" opens a form with **card front and back upload** (`FileDropzone`, camera capture on mobile, image preview with crop), payer `Combobox`, member ID, and group. Submit → status "Pending verification"; the front desk sees it in Practice and the mock eligibility check runs (module 06), after which the card shows "Verified Dec 7, 2026" |
| Family access | **People who can see my record** (Thomas Chambers, spouse, "Appointments and billing", expires Dec 31, 2027; actions Edit, Revoke with confirm) and **Records I can access** (Margaret Chambers, mother, 88 F, Full access, granted with a signed proxy form). "Invite someone" modal: name*, email*, relationship*, access level* (`RadioCards`: Full access / Appointments and billing / View only), expiry date, and an acknowledgement checkbox. "Request access to a family member's record" modal uploads a proxy authorization form and creates a proxy request in 3.20. Minors 12–17 follow the adolescent rule in 3.23 (confidential items hidden from parents) |
| Notifications | A matrix of categories (Appointment reminders, New results, Messages, Billing, Refill status, Health reminders) × channels (Email, SMS, Push placeholder) with `Toggle`s; quiet hours; reminder timing (`Select`: 1 day, 2 days, 1 week before) |
| Security | Change password (checklist), two-step sign-in methods (list with "Remove" and "Add method", backup codes "Regenerate"), recent sign-in activity (date, device, location, result), active sessions with "Sign out of all other devices", and "Download my account activity" (CSV) |

---

### 3.19 Portal Administration Dashboard — `/app/portal-admin`

**Purpose:** a staff overview of portal adoption and patient-generated work.

**Layout:**

```
PageHeader: Patient Portal Administration   Sunrise Family Clinic          [Invite patient ▸primary]
┌ KPI row ─────────────────────────────────────────────────────────────────────────────────────────┐
│ Active accounts 3,412 (68% of patients) │ Pending invitations 214 │ Unread messages 23 │ Refills waiting 9 │ Portal payments today $1,240.00 │
├───────────────────────────────────────────────┬──────────────────────────────────────────────────┤
│ Activation funnel (FunnelChart: Invited →      │ Message volume and response time (BarChart by     │
│ Code entered → Verified → Active)              │ pool + dashed SLA line at 48h)                     │
├───────────────────────────────────────────────┼──────────────────────────────────────────────────┤
│ Messages nearing SLA (table, 5 rows)           │ Refill requests waiting (table, 5 rows)           │
├───────────────────────────────────────────────┼──────────────────────────────────────────────────┤
│ Self-service activity today (StatTiles:        │ Support assistant escalations (ActivityFeed,      │
│ bookings 18, cancellations 4, payments 27)     │ links to module 17)                                │
└───────────────────────────────────────────────┴──────────────────────────────────────────────────┘
```

**Behavior:** KPI cards link to 3.20 (status Active or Pending), 3.21 (Unread), 3.22 (Requested), and RCM Payment Posting filtered to "Portal". Funnel stages drill into 3.20 filtered by stage. Rows in "Messages nearing SLA" open the thread drawer in 3.21; overdue threads (past 48 hours) use the critical "OVERDUE" badge.

---

### 3.20 Patient Accounts and Invitations — `/app/portal-admin/accounts`

**Purpose:** manage portal account creation, invitations, identity verification issues, and proxy access (staff side of "Patient Registration and Login").

**Layout:** PageHeader (primary "Invite patient"), saved-view tabs: All · Active · Pending (invited) · Not invited · Blocked · Expired codes · Proxy requests (`CountBadge`) · Change requests.

**Columns:**

| Column | Content |
|--------|---------|
| Patient | `PatientCell` ("Chambers, Carol", `MRN-118377`, 61 y · F) |
| Account status | `StatusBadge`: Active, Pending (invited, not yet activated), Blocked (locked after failed sign-ins, or "Verification failed" after 3 identity mismatches, shown as a sub-label), Expired (invite code expired), Inactive (deactivated) |
| Invite code | Monospace `SFC-7Q4K-22` with `CopyToClipboard`; status Used / Unused / Expired |
| Invited | Date and channel (SMS, Email, Printed) |
| Last sign-in | Relative date |
| MFA | Method or "Not enrolled" |
| Proxies | Count with a tooltip of names |
| Actions | `ActionMenu`: View account · Resend invitation · Generate new code · Unlock account · Reset MFA · Deactivate account (danger) |

**Filters:** Status, Invited date range, Provider (PCP), Age range, Has proxy, MFA enrolled.

**Invite patient modal (`md`):** Patient* (`PatientSearch`), delivery channel* (`RadioGroup` SMS to the mobile on file / Email / Print), code expiry (default 30 days from 3.23), and a message preview ("Sunrise Family Clinic invites you to the CareSuite patient portal. Your code: SFC-7Q4K-22. Activate at …"). Primary "Send invitation". Toast "Invitation sent to Carol Chambers · SFC-7Q4K-22". Print opens a `DocumentPreview` letter with the code and QR. Bulk action "Invite selected" works on the "Not invited" view.

**Account drawer (row click, 560px):** account details, a sign-in and security `Timeline` (activation steps, failed verifications with the failed step but no entered values, lockouts, password resets), proxy relationships, and notification settings (read-only).

**Proxy requests tab:** requester, patient, relationship, requested access level, uploaded authorization (opens `DocumentPreview`), and actions **Approve** (choose the access level and expiry) / **Deny** (reason required, `ConfirmDialog`). Approval adds the patient to the requester's Family access list.

**Change requests tab:** legal name or DOB change requests from 3.18 with the uploaded document and "Apply change" (opens the HMS/Practice patient edit with the audit reason prefilled) or "Reject".

---

### 3.21 Patient Message Pools — `/app/portal-admin/messages`

**Purpose:** the staff side of secure messaging: shared inboxes (pools) that route patient messages to the right team. This is the nurse side of Step 4 of the source example.

**Layout:**

```
PageHeader: Patient Message Pools                                [Pool settings] [New message ▸primary]
┌ Pools (240px) ─────────┬ Thread list (DataTable compact) ─────────┬ Thread (reading pane) ─────────────┐
│ Dr. Chen's care team 6 │ ● Chambers, Carol · Question about my    │ PatientBanner (compact)              │
│ Prescription questions 3│   Lipid panel · 12 min · Nina Patel      │ Regarding: Lipid panel Jan 13 (link) │
│ Scheduling 4           │ ○ Diaz, Ramon · Rx side effects · 3h     │ Messages…                            │
│ Billing office 7       │ ○ …                                      │ [Template ▾] [Attach] [Reply ▸]      │
│ Medical records 2      │                                          │ Assign ▾ · Forward to provider · Close│
│ Referrals 1            │                                          │                                      │
└────────────────────────┴──────────────────────────────────────────┴──────────────────────────────────────┘
```

**Thread list columns:** patient (`PatientCell`), subject, regarding, received, SLA timer (time left to the 48-hour target; under 4 hours in warning, overdue in the critical "OVERDUE" badge), assigned to, and status (Open, In Progress, Closed).

**Filters / saved views:** Unassigned · Assigned to me · Overdue · Closed today; filter by pool, provider, and has attachment.

**Reading pane actions:**

- **Reply** (primary): `Textarea` with **Templates ▾** (for example "Diet guidance for elevated LDL", "Refill received", "Appointment needed"), attach files, insert action buttons for the patient ("Book a follow-up", "Education link"). Sending shows the toast "Reply sent to Carol Chambers" and the patient sees it in 3.13 with a notification.
- **Assign** to a pool member; **Forward to provider** (adds the thread to the EHR Clinical Inbox of Dr. Chen with a note); **Move to another pool**; **Close** (optional closing note; the patient sees "Closed").
- **Create task** (global My Tasks) and **Open chart** (EHR). Saving a reply also files the message in the EHR chart Documents as patient correspondence.

**Pool settings drawer:** members (staff multi-select), working hours, auto-reply text, SLA hours, and whether the pool is visible to patients.

**States:** users without PHI permission see masked patient names (`EyeOff` "Masked" badge) and cannot open threads.

---

### 3.22 Refill Request Queue — `/app/portal-admin/refills`

**Purpose:** process portal refill requests by protocol or provider review, and send approved refills to the pharmacy (staff side of Step 5).

**Layout:** PageHeader, saved views: Requested · Protocol eligible · Needs provider · Approved today · Denied; `DataTable`.

| Column | Content |
|--------|---------|
| Patient | `PatientCell` |
| Medication | "Atorvastatin 20 mg tablet · 1 daily" |
| Supply | 90-day |
| Last fill / refills left | Oct 2, 2026 · 0 |
| Pharmacy | Community Pharmacy |
| Protocol check | Icons with tooltips: last visit within 12 months ✓, required labs current ✓ (lipid panel Jan 13), no active interaction alert ✓; failing checks show a warning icon |
| Requested | Relative time; patient note on hover |
| Status | Requested, Approved, Sent, Ready, Denied (`StatusPipeline` mini in the drawer) |
| Actions | Approve · Forward to provider · Deny |

**Actions and results:**

- **Approve** (nurse under protocol, or physician): a modal confirms the medication, quantity, refills, and pharmacy; it runs the CDSS interaction check (inline `InsightCard` if any). Confirm → status Approved, then **Sent to pharmacy**: the prescription appears in the Pharmacy Prescription Queue (`/app/pharmacy/queue`, "Incoming") and Pharmacy Refill Management, an `NCPDP NewRx` row (refill authorization) is written to the Integration Message Log, and the patient's pipeline advances. When the pharmacy marks the fill complete, the stage becomes **Ready** and the patient is notified.
- **Forward to provider**: adds a refill task to the provider's EHR Clinical Inbox; approving there produces the same effects.
- **Deny**: `ConfirmDialog` with a required reason (Appointment needed, Medication discontinued, Sent to a different pharmacy, Other) and a patient-facing message.

**Bulk actions:** Approve selected (protocol-eligible rows only), Assign.

---

### 3.23 Portal Settings — `/app/portal-admin/settings`

**Purpose:** configure result release rules, booking rules, payment options, messaging, and account policies.

**Layout:** `Tabs`, each a `FormSection` page with a `StickyFormFooter`. Changes write an audit event.

| Tab | Settings |
|-----|----------|
| Result release rules | `DataTable` of rules: category (Chemistry, Hematology, Lipids, Hemoglobin A1C, Microbiology, Pathology, Imaging reports, HIV and STI, Genetic tests, Critical values), release timing (`Select`: Immediately on verification / After N days / After clinician review / Do not release online), "Release early when the clinician signs" toggle, and "Include plain-language explanation" toggle. Defaults: chemistry, lipids, A1C, and hematology release immediately; pathology and imaging after 3 days or on review; HIV, STI, and genetic tests after clinician review; critical values only after the clinician documents patient contact. A banner notes the information-blocking rule: "Delays require a documented exception." |
| Booking rules | Per visit type: bookable online / request only / hidden, duration, providers, lead time (min 24 hours, max 60 days), new-patient booking allowed, cancellation window (24 hours), late-cancel fee text, slot hold duration (5 minutes), wellness-visit eligibility interval (12 months) |
| Payment options | Accepted methods (cards, HSA/FSA), minimum partial payment ($5), payment plan minimum balance ($100), maximum months (12), auto-pay allowed, paperless default, test mode (on, showing the test card numbers) |
| Messaging | Recipient pools (name, description shown to patients, members, SLA hours, visible to patients), attachment types and size limit, emergency disclaimer text |
| Accounts and security | Invite code format and expiry (30 days), identity verification factors (DOB + SSN last 4 or ZIP + one-time code), require MFA for patients, session timeout, proxy rules (adolescent confidentiality 12–17, proxy expiry default) |
| Demo | "Simulated staff replies" (45s), "Auto-progress portal refills" (20s per stage), "Release scenario results instantly" |

---

## 4. End-to-end workflow in the UI — "Patient Self-Service Journey"

Persona switches are noted per step. The Scenario Launcher seeds Carol Chambers with an unused invitation `SFC-7Q4K-22`, an open $45.00 statement, an atorvastatin prescription with 0 refills left, and a released A1C of 6.9%.

| Source step | Screen and exact interaction | Visible result |
|-------------|------------------------------|----------------|
| 1. Patient activates portal account using invite code from the clinic | As **Front desk (Maria Lopez)**: Portal Admin → Accounts → "Pending (invited)" view shows Carol Chambers with `SFC-7Q4K-22` (or **Invite patient** to send it). Switch to **Patient**: open `/portal/activate?code=SFC-7Q4K-22` → code accepted → DOB Mar 3, 1965 + SSN last 4 `6117` → **Send code** → `246810` → create login `carol.chambers@mail.demo` → MFA by text → save backup codes → **Activate account** → **Go to my portal** | Success screen; Patient Home with the welcome tour; Accounts row shows **Active**, code **Used**, MFA "SMS"; audit events written |
| 2. Patient books an annual wellness visit with their PCP for next month | Patient Home → **Book appointment** → Annual wellness visit → Dr. Lisa Chen → `SlotPicker` **Tue, Jan 12, 2027 · 9:00 AM** → reason "Annual checkup" → accept policy → **Book appointment** | Confirmation `APT-552377`; Appointments Upcoming card; Home task "Complete your pre-visit questionnaire"; the appointment shows on the Practice scheduler (source Portal) |
| 3. After the visit, lab results (lipid panel) appear in the portal when released | Scenario Guide **"Fast-forward: complete the Jan 12 visit"** (marks the visit Completed, signs the visit summary, and runs the lipid panel through LIS to Verified). As **Lab tech** (optional) the result can be released manually from `/app/lab/results`. Back as **Patient**: notification "New test result: Lipid panel" → Results → **Lipid panel** | Result Detail shows LDL **162 mg/dL** "Above range" (warning tone), range bar, trend, release date Jan 13, 2027, Dr. Chen's note; the EHR shows "Viewed by patient" |
| 4. Patient messages the nurse asking about elevated LDL; nurse replies with diet guidance | On the result → **Ask about this result** → pool "Dr. Chen's care team" → message "My LDL went up to 162. What can I change in my diet?" → **Send message**. Switch to **Nurse (Nina Patel)**: Portal Admin → Message Pools → Dr. Chen's care team → open Carol's thread → Template "Diet guidance for elevated LDL" → **Reply** | The thread moves to "Replied"; the patient gets the notification "Dr. Chen's care team replied" and sees Nina Patel's reply with the "Heart-healthy eating" education button |
| 5. Patient requests a statin refill through the portal; pharmacy receives the request | As **Patient**: Medications → Atorvastatin 20 mg → **Request refill** → Community Pharmacy, 90-day, note "Down to 5 tablets" → **Submit request**. As **Nurse**: Refill Queue → protocol checks ✓ → **Approve** | The pipeline moves Requested → Approved → **Sent to pharmacy**; the Rx appears in `/app/pharmacy/queue` (Incoming) and Pharmacy Refills; an `NCPDP NewRx` row appears in the Integration log. When the pharmacist completes the fill (or auto-progress runs), the patient sees **Ready** |
| 6. Patient pays the outstanding $45 copay online and downloads the receipt | As **Patient**: Home → **Pay balance** → Pay full balance $45.00 → new card `4242 4242 4242 4242`, 12/28, CVC 123, ZIP 07102 → **Pay $45.00** → Receipt → **Download PDF** | Receipt `RCP-205318` downloaded; the statement is Paid; Home shows "You're all paid up"; RCM Payment Posting lists a portal patient payment of $45.00; the Practice balance is $0.00 |

## 5. Practical example demo script — Mrs. C (A1C, message, refill, payment without calling)

1. Sign in at `/portal/login` with the Carol Chambers demo account and enter `246810`. Patient Home shows the "New results (1)" card with **Hemoglobin A1C 6.9% · Within your goal**, a $45.00 balance due, and 3 active medications.
2. Open the A1C result → read the plain-language explanation, the range bar (goal under 7.0%), and the trend line 7.8% → 7.4% → 7.1% → 6.9% with the release date Nov 21, 2026.
3. Click **Ask about this result** → send "Great news on my A1C. Should I keep the same metformin dose?" to Dr. Chen's care team. With "Simulated staff replies" on, Nina Patel's reply arrives within a minute.
4. Go to Medications → Metformin 500 mg → **Request refill** → Community Pharmacy, 90-day → **Submit request**; watch the pipeline progress (auto-progress) to **Ready**.
5. Go to Billing → **Pay balance** → pay $45.00 with `4242 4242 4242 4242` → open and download the receipt. At no point is a phone call needed; the support bubble is available if Mrs. C gets stuck.

## 6. Mock data

| Entity | Seed |
|--------|------|
| Portal accounts | 5,000 Sunrise Family Clinic patients: 3,412 Active, 214 Pending (invited), 1,320 not invited, 31 Blocked, 23 Expired codes; Carol Chambers (61 F, DOB Mar 3, 1965, `MRN-118377`, invite `SFC-7Q4K-22`), David Dunn and Beatrice Bell already Active |
| Carol's chart (shared from EHR) | Problems E11.9, E78.5, I10; meds atorvastatin 20 mg daily (0 refills), metformin 500 mg BID (2 refills), lisinopril 10 mg daily; allergy sulfa (moderate, rash); immunizations (flu Oct 6, 2026; COVID-19 Sep 22, 2026; Shingrix 2/2; PCV20 due); visit Nov 20, 2026 with Dr. Chen |
| Results | A1C history 7.8 / 7.4 / 7.1 / 6.9% (released Nov 21, 2026); lipid panel scenario Jan 13, 2027: TC 248, LDL 162, HDL 46, TG 198 mg/dL; prior LDL 148 and 155; 40 result types with plain-language texts by LOINC |
| Appointments | Practice availability for Dr. Chen and 7 other Sunrise providers for 60 days; scenario `APT-552377` (Jan 12, 2027, 9:00 AM) |
| Message pools | 6 pools; 120 seeded threads (23 unread, 4 overdue); 12 reply templates |
| Refill requests | 40 seeded across statuses (9 Requested); pharmacy directory of 25 pharmacies including Community Pharmacy and one mail-order |
| Billing | Statement `STM-301942` ($45.00 copay for the Nov 20 visit, due Dec 28, 2026); 6 months of statement history; receipt numbering from `RCP-205318`; test cards per foundation doc 05 |
| Proxy | Thomas Chambers (spouse, Appointments and billing); Margaret Chambers (mother, 88 F, Carol has Full access); 6 pending proxy requests |
| Support assistant | 30 intents with scripted answers and deep links; red-flag phrase list |

## 7. Feature coverage checklist

| Source feature | Where it lives in the UI |
|----------------|--------------------------|
| Patient Registration and Login — secure account creation, identity verification, and authenticated login | 3.2 Activation wizard (invite code, DOB + SSN last 4 or ZIP, one-time code, credentials, MFA), 3.1 Sign-in with MFA step and lockout, 3.3 Recovery, 3.18 Security tab, 3.20 Accounts and Invitations, 3.23 Accounts and security settings |
| View Medical Records — visit summaries, medications, allergies, and selected chart data | 3.5 My Health Record (Visits, Medications, Allergies, Problems, Immunizations, Vitals, Documents with download), 3.6 Visit Summary, 3.18 Family access (proxy viewing) |
| Appointment Booking — request or book appointments online based on provider availability | 3.8 Booking wizard (visit type, provider, `SlotPicker` from Practice availability, reason, confirm, request-only types), 3.7 My Appointments (reschedule, cancel, questionnaire, add to calendar, check-in), 3.17 My Virtual Visits, 3.23 Booking rules |
| Prescription and Refill Requests — submit refill requests and view active prescriptions | 3.9 Medications and Refills (active list, refill modal with pharmacy, quantity, notes; status Requested → Approved → Sent to pharmacy → Ready), 3.22 Refill Request Queue (protocol checks, approve, forward, deny) |
| Lab Results — view released lab results with dates and result values | 3.10 Test Results (released only, pending section), 3.11 Result Detail (values, plain-language text, reference ranges, trend chart, release date, provider note), 3.23 Result release rules |
| Secure Communication with Providers — send/receive secure messages with the care team | 3.12 Inbox and Compose (recipient pools, attachments), 3.13 Thread and replies, 3.21 Message Pools (assign, templates, forward to EHR, SLA), "Need help?" assistant escalation |
| Online Bill Payment — view statements and pay balances via online payment methods | 3.14 Billing and Statements, 3.15 Pay Balance (test cards, decline path, payment plan option), 3.16 Receipt with PDF download, 3.23 Payment options |

## 8. Acceptance criteria

- [ ] An invited patient can activate with code `SFC-7Q4K-22`, pass DOB + SSN last 4 (or ZIP) + one-time code verification, create credentials meeting the password policy, and enroll MFA; invalid, expired, and used codes and identity mismatches show the specified neutral messages and lockouts.
- [ ] Sign-in enforces MFA, lockout after 5 failures, and redirects to `next`; password and username recovery work end to end.
- [ ] Patient Home shows the next appointment, new results, unread messages, balance due, and tasks, and each card deep-links to its page.
- [ ] Health Record tabs show only shared chart data; documents preview and download as PDF; the record downloads as PDF and C-CDA.
- [ ] Booking only offers Active-credentialed providers and slots from the Practice schedule; held slots expire after 5 minutes; booked appointments appear on the Practice scheduler; request-only types create requests.
- [ ] Appointments can be rescheduled and cancelled (with the late-cancel warning), questionnaires submitted, and `.ics` files downloaded.
- [ ] Refill requests progress through Requested → Approved → Sent to pharmacy → Ready, appear in the staff queue, the EHR inbox, and the Pharmacy queue, and can be denied with a reason.
- [ ] Results appear only after LIS release and the release rule; result detail shows values, flags with text and icon, reference range, plain-language explanation, trend chart, and release date.
- [ ] Messages can be composed to recipient pools with attachments, answered by staff from the pools page, and replies notify the patient; overdue threads show the critical badge.
- [ ] Card `4242 4242 4242 4242` pays the $45.00 balance and produces a downloadable receipt; `4000 0000 0000 0002` shows the decline message; payment plans are offered only above the configured minimum; the payment appears in RCM and Practice balances.
- [ ] Proxy access, insurance card upload, notification preferences, and security settings all work; proxy views show the context bar and respect access levels.
- [ ] The "Need help?" assistant answers seeded intents with deep links, shows the emergency banner on red-flag phrases, and escalates to a person.
- [ ] The layout is mobile-first with the bottom tab bar under 768px, 44px touch targets, and text never below 14px.
- [ ] The Scenario Launcher runs the "Patient Self-Service Journey" end to end without dead ends.

## 9. Advanced capabilities

Every page in this module meets the [Advanced Experience Standard](../foundation/09-advanced-experience-standard.md): universal capabilities U1–U15, the requirements of its archetype, and the patient-facing rules in section 3.12 of that standard. The table adds the module-specific advanced features on top of section 3.

**Module-wide:** proxy access switcher (self, child, parent in care) on every patient page; English / Spanish UI label toggle (simulated); plain-language "What this means" disclosures on every clinical item; the "Need help?" assistant (module 17) knows the current page; installable-app feel (add-to-home-screen prompt and offline-friendly read of the last loaded data, simulated).

| Page | Advanced functionality | Advanced UI |
|------|------------------------|-------------|
| 3.1 Patient Sign-in | Passwordless magic link and passkey options (simulated); remember device; proxy account picker after sign-in | Friendly illustration; inline error recovery; biometric-style success animation |
| 3.2 Account Activation | Identity verification with selfie and ID capture (simulated); progress saved between steps; proxy access request during activation | Full-screen steps on phones; live progress; success celebration |
| 3.3 Password Recovery | Choice of SMS or email code; strength meter with tips; breached-password check (simulated) | Animated strength meter; clear next steps |
| 3.4 Patient Home | Personalized next steps ranked by urgency (check in for tomorrow's visit, pay balance, due screening, refill ready); health snapshot with goal progress; reminders | Warm greeting with time of day; staggered cards; goal rings; "All caught up" state |
| 3.5 My Health Record | Download and share records (PDF, simulated FHIR export, share link with expiry); health summary for travel or a new doctor; correction request on any item | Category tabs with counts; plain-language explanations; timeline view |
| 3.6 Visit Summary | After-visit instructions checklist the patient can tick; questions for the care team linked to the visit; add follow-up to calendar | Printable summary; collapsible sections; progress on instructions |
| 3.7 My Appointments | Online check-in with forms and copay; reschedule and cancel within policy; travel directions and parking info; add to calendar | Countdown to next visit; check-in progress; virtual-visit "Join" state |
| 3.8 Book Appointment | Symptom-based visit type suggestion (labeled); provider matching by language, gender, and rating; price estimate; waitlist for earlier slots | Provider cards with ratings; SlotPicker with "Soonest" badge; success check and calendar add |
| 3.9 Medications and Refills | Refill eligibility check with reason when not eligible; pharmacy selection with price comparison (simulated); medication reminders schedule | Pill identification images; adherence streaks; refill status pipeline |
| 3.10 Test Results | Trend view for repeated tests; "New" badges; questions about a result go straight to a message | Plain-language range bars; sparkline per test; release-delay explanation |
| 3.11 Result Detail | Personalized explanation of the value vs range and vs last result; related education; "Ask my doctor" prefilled message | Count-up value; range visualization; trend chart; feedback "Was this helpful?" |
| 3.12 Messages Inbox | Topic routing (billing, prescription, clinical) with expected response time; search; attachments | Unread state; response-time chips; filters |
| 3.13 Message Thread | Attachments with preview; typing indicator and read receipts (simulated); suggested replies; convert to visit request | Composer pinned above the keyboard; message status ticks |
| 3.14 Billing and Statements | Explanation of benefits in plain language; payment plans; insurance claim status per visit; HSA/FSA receipts | Balance breakdown donut; statement timeline; plan progress ring |
| 3.15 Pay Balance | Partial payments; saved cards (simulated); payment plan enrollment; financial assistance application link | Wallet-style buttons; amount slider; success animation with receipt |
| 3.16 Receipt | Download, email, and share receipt; itemized allocation to visits | Print-ready receipt layout |
| 3.17 My Virtual Visits | Pre-visit device check reminder; join window countdown; visit history with summaries | Join button that activates 15 min before; device check status |
| 3.18 Profile | Insurance card capture with auto-fill (simulated OCR); family and proxy management with granular permissions; notification preferences per channel and topic; security log of sign-ins and devices | Section list → section pages on phones; diff before save; device list with revoke |
| 3.19 Portal Administration Dashboard | Adoption funnel (invited → activated → active); message response-time SLA; feature usage analytics | Funnel chart; KPI targets; insight strip |
| 3.20 Patient Accounts and Invitations | Bulk invitations with personalized templates; resend cadence; proxy access approvals; account lock and unlock | Saved views; bulk progress toast; activation status pipeline |
| 3.21 Patient Message Pools | Routing rules by topic and location; workload balancing; SLA breach escalation; AI-drafted replies (labeled) | Two-pane conversation workspace; SLA chips; assignment inline edit |
| 3.22 Refill Request Queue | Protocol-based auto-approval suggestions (labeled CDS rule) for eligible refills; bulk approve; last visit and labs context | Row expansion with med history; SLA chips; keyboard triage |
| 3.23 Portal Settings | Feature toggles per location; result release delay rules by test type; branding preview | Live preview; impact summary; change history |

**Additional acceptance criteria**

- [ ] Switching proxy context changes every portal page to the selected person's data and clearly shows whose record is open.
- [ ] Every clinical value the patient sees has a plain-language explanation and a way to ask the care team about it.
