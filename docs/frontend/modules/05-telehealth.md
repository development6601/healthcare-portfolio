# Module 05 — Telehealth Platform

> Source: reference document section 5. Telehealth enables virtual care end to end: secure video consultations, virtual visit scheduling with reminders, provider and patient dashboards with waiting room status, remote patient monitoring of home device readings, consultation documentation, and follow-up tracking.

Foundation documents apply to every page here: [design system](../foundation/02-design-system.md), [components](../foundation/03-component-library.md), [shell and routes](../foundation/04-app-shell-navigation-and-routing.md), [mock data](../foundation/05-mock-data-and-frontend-state.md), [motion](../foundation/07-motion-and-animation.md), [responsive](../foundation/08-responsive-design.md).

---

## 1. Module summary

| Item | Value |
|------|-------|
| Route base | `/app/telehealth` (staff, `StaffLayout`) and `/visit/:visitId` (video room and device check, `VisitLayout`) |
| Sidebar group / icon | Clinical / `Video` |
| Primary roles | Physician (video visits, notes, e-Rx), Nurse (waiting room, scheduling, RPM triage), Care manager (RPM enrollment and monitoring, follow-ups), Front desk (virtual scheduling), Patient (device check, video visit via the portal) |
| Default facility | Sunrise Family Clinic (`FAC-SFC`); the Mr. D scenario runs in the City General Hospital Cardiology virtual clinic (`FAC-CGH`) |
| Sidebar pages | Dashboard · Schedule · Waiting Room · Visit History · Remote Monitoring · Follow-ups |
| Badges | Waiting Room (patients currently waiting), Remote Monitoring (open RPM alerts; a critical alert turns the badge into the critical style), Follow-ups (overdue) |

---

## 2. Page map

| # | Page | Route | Features covered | Roles |
|---|------|-------|------------------|-------|
| 3.1 | Telehealth Dashboard | `/app/telehealth` | Patient and Provider Dashboard | Physician, nurse, care manager, front desk |
| 3.2 | Virtual Appointment Scheduler | `/app/telehealth/schedule` | Virtual Appointment Scheduling | Front desk, nurse, physician |
| 3.3 | Virtual Waiting Room | `/app/telehealth/waiting-room` | Patient and Provider Dashboard, Online Video Consultations | Nurse, physician |
| 3.4 | Pre-visit Device Check | `/visit/:visitId/check` | Online Video Consultations | Patient, physician, nurse |
| 3.5 | Virtual Visit Room | `/visit/:visitId` | Online Video Consultations, Consultation Notes, Remote Patient Monitoring | Physician, nurse, patient, invited guests |
| 3.6 | Visit History | `/app/telehealth/visits` | Patient and Provider Dashboard | Physician, nurse, front desk |
| 3.7 | Consultation Notes and Visit Summary | `/app/telehealth/visits/:visitId` | Consultation Notes, Follow-up Management | Physician (sign), nurse (read, prepare) |
| 3.8 | Remote Patient Monitoring Dashboard | `/app/telehealth/rpm` | Remote Patient Monitoring | Care manager, nurse, physician |
| 3.9 | RPM Patient Detail | `/app/telehealth/rpm/:patientId` | Remote Patient Monitoring | Care manager, nurse, physician |
| 3.10 | RPM Enrollment (wizard) | `/app/telehealth/rpm/enroll` | Remote Patient Monitoring | Care manager, nurse |
| 3.11 | Follow-up Management | `/app/telehealth/follow-ups` | Follow-up Management | Nurse, care manager, physician, front desk |
| 3.12 | Patient entry — My Virtual Visits | `/portal/virtual-visits` (owned by [module 04](04-patient-portal.md), section 3.17) | Patient and Provider Dashboard (patient side), Online Video Consultations | Patient, proxy |

Route note: `/app/telehealth/rpm/enroll` is registered before `/app/telehealth/rpm/:patientId` so "enroll" is never read as a patient ID.

---

## 3. Page specifications

### 3.1 Telehealth Dashboard — `/app/telehealth`

**Purpose:** show upcoming virtual visits, waiting room status, RPM alerts, and recent visit history in one view (source: "Patient and Provider Dashboard").

**Entry points:** sidebar "Telehealth → Dashboard", Home quick-launch tile, the physician Home widget's "Start virtual visit".

**Layout:**

```
PageHeader: Telehealth          Dr. Michael Grant · Cardiology virtual clinic · Live     [Schedule virtual visit ▸primary]
View: (●) My visits  ( ) Clinic (coordinator)
┌ KPI row ──────────────────────────────────────────────────────────────────────────────────────────┐
│ Virtual visits today 14 │ In waiting room now 2 │ Average wait 6 min │ RPM alerts open 5 (1 critical) │ Follow-ups overdue 3 │
├─────────────────────────────────────────────────────┬─────────────────────────────────────────────┤
│ Upcoming virtual visits (today, timeline list)       │ Waiting room now (live)                      │
│ 2:30 PM  David Dunn · BP follow-up · ✓ device  [Start]│ David Dunn · waiting 4 min · ✓ device [Admit]│
│ 3:00 PM  R. Diaz · HF follow-up · ○ device     [Open] │ M. Ito · waiting 1 min · ⚠ mic issue  [Admit]│
├─────────────────────────────────────────────────────┼─────────────────────────────────────────────┤
│ RPM alerts (critical first, 5 rows)                  │ Recent visit history (5 rows, note status)   │
├─────────────────────────────────────────────────────┼─────────────────────────────────────────────┤
│ Visits this week (BarChart: completed / no-show /    │ Connection quality last 30 days (Donut:      │
│ cancelled by day)                                    │ good / fair / poor)                           │
└─────────────────────────────────────────────────────┴─────────────────────────────────────────────┘
```

**Components and behavior:**

- **View toggle** (`SegmentedControl`): **My visits** (physicians; filtered to the signed-in provider) and **Clinic** (nurses, coordinators; all telehealth providers, with a provider filter). The choice persists per user.
- `KpiCard` × 5 linking to: today's schedule (3.2, Day view), Waiting Room (3.3), Waiting Room sorted by wait time, RPM Dashboard alerts tab (3.8), Follow-ups Overdue (3.11).
- **Upcoming virtual visits**: time, patient (`PatientCell`), reason, device check status icon (✓ Passed, ⚠ Issues, ○ Not run), reminders status (tooltip "SMS 24h ✓ · Email 24h ✓ · SMS 15 min pending"), interpreter tag, and **Start** (opens `/visit/:visitId` as host; enabled 10 minutes before) or **Open** (appointment drawer from 3.2).
- **Waiting room now**: live list from the waiting room store; **Admit** opens the visit room and admits the patient. New arrivals animate in and play a soft chime (muted when "Notification sounds" is off in My Profile).
- **RPM alerts**: severity badge (critical badge "CRITICAL" or warning "High"), patient, metric and value ("BP 3-day avg 168/98"), raised time, and "Triage" → RPM Patient Detail with the alert drawer open.
- **Recent visit history**: date, patient, duration, note status (Awaiting Signature in warning, Signed in success), and "Open" → 3.7.
- Auto-refresh every 30 seconds with "Last updated 8s ago".

**Patient side:** the patient's dashboard equivalent is Patient Home plus My Virtual Visits in the portal (section 3.12).

---

### 3.2 Virtual Appointment Scheduler — `/app/telehealth/schedule`

**Purpose:** book and manage virtual visit slots and reminders (source: "Virtual Appointment Scheduling").

**Layout:** PageHeader (primary "Schedule virtual visit"), `SegmentedControl` Day / Week / List. Left filter column (240px): mini month, providers with telehealth availability (color dots; providers whose credentialing is not Active show a `Lock`), visit type, and a "Same-day capacity" card ("Dr. Grant: 2 urgent slots left today").

**Calendar view:** `CalendarGrid` with provider columns. Virtual blocks carry the `Video` icon; reserved **same-day urgent** slots (configured per provider) are shown with a dashed `--primary-300` outline and the label "Urgent hold". In-person appointments from Practice/HMS appear grayed so the provider's whole day is visible. Clicking an empty slot opens the booking modal; dragging a block reschedules it (confirm, and the patient gets a "Visit time changed" message).

**List view columns:** time, visit ID (`TV-30117`), patient, provider, type, status (Scheduled, Checked-In, In Progress, Completed, No Show, Cancelled), device check, reminders, and `ActionMenu` (Open, Reschedule, Cancel, Resend link, Convert to in-person).

**Schedule virtual visit modal (`lg`):**

| Field | Validation and behavior |
|-------|--------------------------|
| Patient* | `PatientSearch`; shows portal status ("Portal active ✓" or "No portal account — link will be sent by SMS") and the patient's state of residence |
| Provider* | `ProviderPicker` filtered to telehealth-enabled providers; non-Active credentialing is locked. A licensure check compares the patient's state with the provider's licenses (module 16): "Patient in NJ · Dr. Grant licensed in NJ ✓"; a mismatch blocks booking with a critical `InlineAlert` "Provider is not licensed in the patient's state (PA)" |
| Visit type* | `RadioCards`: Video follow-up (20 min), Video new consult (40 min), Urgent same-day video (20 min, uses an urgent hold), Phone (audio only, 15 min) |
| Date and time* | `SlotPicker` for the provider; "Next available" and "Same day" shortcuts |
| Reason* | Text plus an optional link to an RPM alert or referral (prefilled when launched from an alert) |
| Participants | Interpreter needed (`Toggle` + language `Select`), invite family/caregiver (name, phone/email) |
| Reminders | Checklist with timings: SMS 24 hours before, Email 24 hours before, SMS 1 hour before, SMS 15 minutes before **with join link**; an "Add reminder" row (channel + offset). Same-day visits default to "SMS now with join link" plus 15 minutes before |
| Join link | Read-only `https://visit.caresuite.demo/j/TV-30117` with `CopyToClipboard`, generated when the slot is chosen |

Primary **Schedule visit**. Toast "Virtual visit scheduled · David Dunn · Today 2:30 PM · TV-30117 · Open". The appointment appears on the Practice schedule (module 03) with the `Video` icon, in the patient's portal Appointments and My Virtual Visits, and the immediate reminder shows "Sent" in the reminders log.

**Appointment drawer (block or row click, 560px):** details, `StatusPipeline` Scheduled → Checked-In → In Progress → Completed, the join link, participants, **Reminders log** table (channel, scheduled for, status Scheduled / Sent / Delivered / Failed, with "Resend" on Failed), and actions: Start visit (provider), Send device check link, Reschedule, Cancel (reason required; patient notified), Mark no-show (after 15 minutes past start), Convert to in-person.

---

### 3.3 Virtual Waiting Room — `/app/telehealth/waiting-room`

**Purpose:** see which patients have checked in to the virtual lobby, their device readiness and wait time, and admit them to the call (source: "waiting room status").

**Layout:** PageHeader ("Virtual Waiting Room", live dot, provider filter), summary strip (Waiting 2 · Longest wait 4 min · Device issues 1 · Interpreter requested 0), and a live `DataTable` (comfortable density).

| Column | Content |
|--------|---------|
| Patient | `PatientCell` with an "Arrived 2:26 PM" caption |
| Appointment | 2:30 PM · TV-30117 · Video follow-up |
| Provider | `ProviderCell` (Dr. Michael Grant) |
| Wait time | Live timer; over 10 minutes in warning, over 20 minutes in the critical "OVERDUE" badge |
| Device check | `StatusBadge`: Passed / Issues (tooltip "Microphone not detected") / Not run |
| Connection | Bars with label (Good, Fair, Poor) reported by the patient's lobby |
| Intake | Telehealth consent ✓, location confirmed ("Home · NJ"), callback number confirmed |
| Needs | Interpreter (language), family joining, accessibility notes |
| Actions | **Admit** · Message · `ActionMenu` (Call by phone, Reassign provider, Mark no-show, Remove from lobby) |

**Actions and visible results:**

- **Admit**: opens `/visit/:visitId` as host; the patient's lobby switches to the live call; the status becomes In Progress on every page; a toast confirms "David Dunn admitted".
- **Message**: a small popover with quick texts ("Dr. Grant is finishing with another patient, about 5 minutes", custom text) that appears as a banner in the patient's lobby.
- **Call by phone**: converts the visit to audio only and logs "Converted to phone" in the call details.
- Patients who leave the lobby move to a "Left the lobby" section with the time and "Send link again".

**States:** `EmptyState` "No one is waiting right now" with the next visit time.

---

### 3.4 Pre-visit Device Check — `/visit/:visitId/check`

**Purpose:** confirm camera, microphone, speaker, and bandwidth before joining, for both patients and providers.

**Entry points:** "Test my device" in the portal (3.12), the SMS/email device-check link, "Send device check link" from the scheduler, and the automatic check when "Join" is pressed and no check has passed today.

**Layout (`VisitLayout`, dark background, centered 640px card):**

```
CareSuite Virtual Visit · Video follow-up with Dr. Michael Grant · Today 2:30 PM
┌──────────────────────────────────────────────────────────────┐
│ [ live camera preview 16:9 ]                                   │
│ Camera      [ FaceTime HD Camera ▾ ]      ✓ Working            │
│ Microphone  [ Default microphone ▾ ]  ▮▮▮▮▮▯▯▯  ✓ We can hear you │
│ Speaker     [ Default speaker ▾ ]  [Play test sound]  Did you hear it? (Yes) (No) │
│ Connection  Download 24.6 Mbps · Upload 8.2 Mbps · Latency 38 ms  ✓ Good │
│ Browser     Chrome 131 · Supported ✓                           │
├──────────────────────────────────────────────────────────────┤
│ You're all set.                        [Join waiting room ▸]   │
└──────────────────────────────────────────────────────────────┘
```

**Checks and behavior:**

| Check | Behavior |
|-------|----------|
| Camera | Requests permission via `getUserMedia`; shows the live preview and a device `Select`. Blocked permission shows step-by-step browser instructions with screenshots and "Try again" |
| Microphone | Live level meter; "Speak to test" prompt; passes when the level crosses the threshold |
| Speaker | "Play test sound" plays a chime; the user confirms Yes/No; No shows tips and a device `Select` |
| Bandwidth | A simulated 4-second test with a `ProgressRing`, producing download/upload/latency values. Thresholds: Good (≥ 3 Mbps up/down), Fair (1–3 Mbps, "Video may be lower quality"), Poor (< 1 Mbps, recommends "Join with audio only"). Demo setting "Simulate network" can force each result |
| Browser | Detects support; unsupported browsers show a warning with recommended browsers |

**Results:** all passed → "You're all set" and the primary **Join waiting room** (patient) or **Join visit** (provider). Issues → a warning summary with "Join anyway", "Join with audio only", or "Call me instead" (patient request shown in the waiting room). The result is stored on the visit ("Passed 2:24 PM") and shown in 3.1 and 3.3. Before the visit window opens, the button reads "Done · You can join 15 minutes before your visit".

---

### 3.5 Virtual Visit Room — `/visit/:visitId`

**Purpose:** the secure video consultation between patient and provider (source: "Online Video Consultations"), with the clinical context, RPM trend, notes, and orders available without leaving the call. Steps 4 and 5 of the source example happen here.

**Access rules:** providers and staff join as host from 3.1, 3.2, or 3.3; patients join from the portal (3.12) or the join link (which requires portal sign-in or, for guests, a name and the one-time code sent with the invitation). Each join writes an audit event. Media is simulated: the self-view uses the local camera; the remote participant is a looping muted demo video (or an avatar tile when the "remote video" demo toggle is off).

**States of the page:**

1. **Lobby (patient):** self-preview, "Waiting for Dr. Grant to let you in", estimated wait, staff messages as banners, "Test my device again", and "Leave". The patient appears in 3.3.
2. **Pre-join (provider):** self-preview, device selectors, patient readiness card ("David Dunn is waiting · 4 min · Device check passed"), and the primary **Admit and start**.
3. **In call** (below).
4. **Ended:** provider → redirect to 3.7; patient → the end screen.

**Provider in-call layout:**

```
┌ Header: Video follow-up · David Dunn (67 y · M) · TV-30117   ● 00:12:41   ▮▮▮▮ Good · 32 ms   Recording off   [Leave] ┐
├──────────────────────────────────────────────────────────────────────┬────────────────────────────────┤
│                                                                      │ Side panel (400px)              │
│                 Remote video: David Dunn (large tile)                 │ [Summary][RPM][Notes][Orders]   │
│                                                                      │                                 │
│                                                        ┌──────────┐  │ RPM · Blood pressure, 14 days   │
│                                                        │ self-view │  │ LineChart with threshold bands  │
│                                                        └──────────┘  │ 3-day avg 168/98 ▲  (High)      │
│  [Interpreter · Spanish] (tile appears when invited)                 │ Latest 176/100 · Dec 7 7:40 AM  │
├──────────────────────────────────────────────────────────────────────┤ Alert RPM-ALT-0912 · Triaged    │
│  🎤 Mute   📷 Camera   🖥 Share   💬 Chat (2)   👥 Invite   ▦ Layout   ⚙   ⋯        [End visit]       │
└──────────────────────────────────────────────────────────────────────┴────────────────────────────────┘
```

**Header:** visit title, patient name and age/sex (click opens a compact `PatientQuickView`), call timer, **connection quality** indicator (4 bars plus label and latency; hovering shows bitrate, packet loss, and resolution), a "Recording off" chip (recording is disabled by policy and the chip says so), and "Leave".

**Control bar (bottom, 56px buttons with labels and keyboard shortcuts):**

| Control | Behavior |
|---------|----------|
| Mute (`M`) | Toggles the microphone; muted state shows a slashed icon and "You're muted" when the user speaks while muted |
| Camera (`V`) | Toggles video; the tile shows initials when off |
| Share screen | Uses the browser screen-share picker; the shared screen becomes the main tile with a "You are sharing · Stop" bar. Typical use: showing the RPM chart to the patient |
| Chat | Opens a chat drawer inside the room: messages, file attachments (education PDFs), and quick texts. The chat transcript is saved to the visit record |
| Invite | Modal with two tabs. **Interpreter:** language `Select` (Spanish, Mandarin, Vietnamese, ASL video, others) → "Request interpreter"; the mock interpreter service shows "Connecting…" and an interpreter tile joins after 10 seconds ("Interpreter · Spanish · ID 4471"). **Family or caregiver:** name, phone or email, relationship → "Send invite"; the guest appears in the lobby and the host admits them. The patient must agree before a guest is admitted (a prompt appears on the patient's screen) |
| Layout | Speaker view / Grid view; pin a participant |
| Settings (⚙) | Camera, microphone, speaker selection; background blur toggle; captions (simulated live captions on the remote tile) |
| More (⋯) | Switch to audio only, Report a problem (category + text, logged), Copy join link, demo "Simulate network: Good / Fair / Poor / Drop" |
| End visit | A brand-red filled button (`--primary-800`, `PhoneOff`). Opens a `sm` modal "End visit for everyone?" with "Leave without ending" (secondary) and **End visit** (primary). Ending sets the visit to Completed, records the duration, and redirects to 3.7 |

**Connection behavior:** Fair shows a small warning chip; Poor shows the toast "Your connection is unstable. Switch to audio only?" with an action; Drop shows a full-tile overlay "Reconnecting… 8s" and then rejoins (or "Couldn't reconnect · Rejoin · Call by phone"). Each event goes into the call details timeline.

**Side panel tabs (provider only; collapsible to a 48px rail; under 1280px it overlays the video):**

| Tab | Content |
|-----|---------|
| Summary | Compact `PatientBanner` (allergies first), active problems (Hypertensive heart disease with heart failure I11.0, Chronic systolic heart failure I50.22), current medications (losartan 50 mg daily, carvedilol 12.5 mg BID, furosemide 40 mg daily), last vitals, recent labs (BMP Nov 30: K 4.3, creatinine 1.1), last visit note excerpt, care team (Grace Hall, RN, care manager). "Open chart" opens the EHR in a new tab |
| RPM | `LineChart` of systolic and diastolic for 14 days (period selector 7 / 14 / 30 days) with shaded threshold bands (high band from 160/95 in warning amber, critical band from 180/110), the 3-day average card, pulse as a secondary series, adherence ("2 readings/day · 14 of 14 days"), the alert card with its triage history, and "Share this chart" (starts screen share of the chart) |
| Notes | The consultation note editor (same template as 3.7) with autosave every 10 seconds ("Saved 2:41 PM"), "Insert RPM summary" (adds "Home BP 3-day average 168/98, rising from 158/94; pulse 74–82"), quick phrases, and an optional "Ambient scribe" toggle (module 17) that streams a draft into the note for review |
| Orders | Medication search that opens the EHR e-prescribe modal, lab order quick picks (BMP, BNP), and a list of orders placed in this visit. CDSS checks run as in the EHR: severe issues raise `CriticalAlertModal`; informational ones show an inline `InsightCard` (for example "ARB dose increase: check potassium and creatinine in 1–2 weeks · Add BMP order") |

**Patient-side variant:** no side panel; larger 64px buttons with labels (Mute, Camera, Chat, End); the provider is the main tile with the provider's name and credentials; a "Your care team" info button; captions toggle; text size follows the portal (`body-lg`). Ending shows: "Your visit has ended", "Your visit summary will appear in your portal after Dr. Grant signs it", next steps (for example "New prescription sent to Community Pharmacy" and "Follow-up visit Dec 14, 2:30 PM"), and a 1–5 star rating with an optional comment (feeds CRM Feedback, module 07). Buttons: "Go to my portal" (primary).

**Guest variant (family, interpreter):** video tile, Mute, Camera, Leave; no chart data is ever shown.

---

### 3.6 Visit History — `/app/telehealth/visits`

**Purpose:** a searchable record of all virtual visits and their documentation status (source: "visit history").

**Layout:** PageHeader (Export), saved views: All · My visits · Awaiting signature · No-shows · Connection issues; `DataTable`.

| Column | Content |
|--------|---------|
| Visit | `TV-30117` (monospace) |
| Date and time | Dec 7, 2026 · 2:30 PM |
| Patient | `PatientCell` |
| Provider | `ProviderCell` |
| Type | Video follow-up / Video new consult / Urgent same-day / Phone |
| Duration | 18 min |
| Status | Completed, No Show, Cancelled, In Progress |
| Note | Draft, Awaiting Signature, Signed |
| Follow-up | "Dec 14 booked" / "None" / "Overdue" (critical badge) |
| Quality | Good / Fair / Poor icon with reconnect count |
| Actions | `ActionMenu`: Open, Open chart, Schedule follow-up, Resend visit summary |

**Filters:** date range, provider, patient, type, status, note status, had interpreter, connection quality.

**Row click:** a 560px `Drawer` with the visit summary, participants, note excerpt, and orders; "Open full page" → 3.7.

---

### 3.7 Consultation Notes and Visit Summary — `/app/telehealth/visits/:visitId`

**Purpose:** document the telehealth encounter and its clinical decisions, sign it, and send it to the EHR (source: "Consultation Notes"). This completes Step 5 of the source example.

**Layout:** `PatientBanner`; header "Virtual visit TV-30117 · Dec 7, 2026 · 2:30 PM · 18 min · Dr. Michael Grant" with `StatusPipeline` Scheduled → Checked-In → In Progress → Completed → Signed. Actions: Save draft (secondary), **Sign and send to EHR** (primary), `ActionMenu` (Print, Add addendum after signing, Open chart).

**Tabs:**

| Tab | Content |
|-----|---------|
| Consultation note | Template "Telehealth follow-up (SOAP)". **Telehealth attestation** `FormSection` (required): modality* (Audio-video / Audio only), patient location* (Home, state NJ), provider location*, consent for telehealth obtained* (Verbal / Written on file), participants (auto-filled: patient, interpreter if any, family), total time* (auto from the call, editable). **Subjective**, **Objective** (with "Insert RPM summary" and patient-reported vitals), **Assessment** (ICD-10 `Combobox`: I11.0, I50.22), **Plan** with a **Clinical decisions** list (each a row: decision, rationale; for example "Increase losartan 50 → 100 mg daily · BP above goal on home monitoring"). Billing hints from the mock coder: CPT 99214 with modifier 95, place of service 10 (patient home) |
| Visit summary | The patient-facing after-visit summary auto-built from the note (plain-language plan, medication changes, follow-up, warning signs: "Call 911 for chest pain or severe shortness of breath"). Editable text, preview in `DocumentPreview`, and "Send to patient portal" `Toggle` (on by default; delivery happens at signing) |
| Orders and prescriptions | Orders placed during the visit with status (e-Rx `RX-4410187` losartan 100 mg · Sent → Pharmacy Incoming; BMP order `ORD-331260` · Ordered), and "Add order" (EHR order and e-prescribe modals) |
| Follow-up | Action items list (text, owner, due date: "Recheck BMP in 1 week · Nina Patel · Dec 14"; "Review RPM readings in 72 hours · Grace Hall · Dec 10"), follow-up visit (interval `Select`: 3 days / 1 week / 2 weeks / 1 month / custom; modality; provider) with **Auto-book** `Toggle` that books the same weekday and time with the same provider (or the next available slot), and "RPM monitoring continues" confirmation with the current thresholds |
| Call details | `Timeline`: scheduled, reminders sent, device check passed, joined lobby, admitted, interpreter joined, quality changes, ended. Stats: duration, average latency, reconnects. Chat transcript |

**Sign and send to EHR:** validation requires the attestation, an assessment, and a plan. A `sm` confirm shows what will happen, then "Signing…":

- The note status becomes Signed with signature and timestamp; an EHR encounter note (`ENC-778455`, type "Telehealth visit") appears in the EHR chart Notes list and the Documents timeline.
- Charges (99214-95, POS 10) post to RCM Charge Capture (`/app/rcm/charges`).
- The visit summary is delivered to the patient portal (Health Record → Visits, and a notification).
- Follow-up action items become rows in 3.11 and tasks in global My Tasks; with Auto-book on, the follow-up visit (`TV-30188`, Dec 14, 2026 · 2:30 PM) is created with standard reminders.
- Toast "Note signed and sent to EHR · Follow-up booked Dec 14 · 2:30 PM".

After signing, the note is read-only; "Add addendum" opens a dated addendum editor. Nurses can prepare drafts but see "Sign" disabled with "Only the rendering provider can sign".

---

### 3.8 Remote Patient Monitoring Dashboard — `/app/telehealth/rpm`

**Purpose:** monitor device readings (BP, glucose, SpO2) for enrolled patients, triage threshold alerts, and track program requirements (source: "Remote Patient Monitoring").

**Layout:**

```
PageHeader: Remote Patient Monitoring     Readings stream: Live ●            [Enroll patient ▸primary]
┌ KPI row ───────────────────────────────────────────────────────────────────────────────────────┐
│ Enrolled 142 │ Readings today 268 │ Open alerts 5 (1 critical) │ No readings 3+ days 9 │ Billing-ready (16+ days) 88 │
├────────────────────────────────────────────────────────────────────────────────────────────────┤
│ Tabs: [Alerts 5] [Patients] [Devices]                                                          │
│ Alerts triage table (critical first) ……………………………………………………………………………………………………………… │
└────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Alerts tab (`DataTable`, default):**

| Column | Content |
|--------|---------|
| Severity | Critical badge "CRITICAL" (for example SpO2 86%, BP 184/112) or warning "High" (for example 3-day average above threshold); info "Adherence" (no readings 3 days) |
| Patient | `PatientCell` with the program tag (Heart failure, Hypertension, Diabetes, COPD) |
| Trigger | "BP 3-day avg 168/98 ≥ 160/95" |
| Latest reading | 176/100 · pulse 82 · Dec 7, 7:40 AM, with a 7-day `Sparkline` |
| Raised | Relative time |
| Assigned to | Care manager (Grace Hall, RN) |
| Status | Open, In Progress (triaged), Closed |
| Actions | **Triage** · `ActionMenu` (Assign, Call patient, Schedule visit, Escalate to provider, Close) |

**Alert triage drawer (560px):** the trigger, the reading chart for 7 days with threshold bands, recent medications, and a triage form: outcome* (`RadioGroup`: Contacted patient, Left message, Escalated to provider, Scheduled virtual visit, Advised ED, Device error / false reading), notes*, time spent (minutes, counts toward RPM management time). Buttons: "Schedule virtual visit" (opens the 3.2 booking modal prefilled with the patient, the patient's cardiologist, "Urgent same-day video", and the reason linked to the alert), "Escalate to provider" (adds the alert to the provider's EHR Clinical Inbox), and **Save triage** (primary). Critical alerts also raise a pinned notification until acknowledged.

**Cross-module effects of a threshold breach:** an alert row here, a notification to the assigned care manager and the monitoring provider, a CDSS patient risk alert in `/app/cds/risk`, and a Care Management task in `/app/care/coordination` ("Review RPM alert · David Dunn").

**Patients tab (`DataTable`):** patient, program, devices (icons), latest BP / glucose / SpO2 with time (out-of-range values flagged with an icon and text), 14-day `Sparkline`, readings this period ("14 of 16 days"), management minutes this month (`ProgressCell` 14/20 min), open alerts, care manager, monitoring provider, and status (Active, On Hold, Withdrawn). Row click → 3.9. Filters: program, device type, care manager, provider, has open alert, adherence below 16 days, billing-ready.

**Devices tab:** device ID, type (BP cuff, glucometer, pulse oximeter, weight scale), model, serial, assigned patient, connectivity (cellular / Bluetooth hub), battery, last sync, status (Active, Inactive, Pending shipment); "Register device" modal and "Unassign".

**Real-time behavior:** the simulator posts new readings for enrolled patients every 20 seconds; table cells update in place with a brief `--primary-50` highlight, and threshold evaluation runs on each reading.

---

### 3.9 RPM Patient Detail — `/app/telehealth/rpm/:patientId`

**Purpose:** review one patient's readings against thresholds, device status, alert history, and monitoring notes. This is Step 2 of the source example.

**Layout:** `PatientBanner`; header "Remote monitoring · Heart failure program · Enrolled Nov 23, 2026" with **Schedule virtual visit** (primary), and `ActionMenu` (Call patient, Send message (portal), Adjust thresholds, Pause monitoring, Withdraw from program).

**Main area:**

- **Readings chart** `ChartCard`: `SegmentedControl` metric (Blood pressure / Pulse / Weight / Glucose / SpO2, only enrolled metrics enabled), period 7 / 30 / 90 days, systolic and diastolic lines with shaded **threshold bands** (normal, high in amber, critical in `--primary-900` hatch with a text label), a dashed goal line (130/80), and markers for alerts and medication changes ("Losartan ↑ 100 mg, Dec 7"). "View as table".
- **Averages strip:** 3-day average 168/98, 7-day 158/94, 30-day 141/87, morning vs evening.
- **Readings table:** date and time, values, pulse, source device, flag (High / Critical / Normal), and "Mark as invalid" (reason; for example "Cuff placement error").

**Right column cards:**

| Card | Content |
|------|---------|
| Device | BP cuff · model BP-5250 · serial `BPC-88213` · cellular · battery 78% · last sync Dec 7, 7:41 AM · "Troubleshoot" (checklist modal) · "Replace device" |
| Thresholds | Systolic high ≥ 160, critical ≥ 180, low ≤ 90; diastolic high ≥ 95, critical ≥ 110; pulse < 50 or > 110; rule "3-day average above high" on; "Edit" (modal with `Slider`s and a reason; changes are audited and shown on the chart) |
| Alert history | `Timeline` of alerts with severity, outcome, and who triaged |
| Program | Enrollment date, ordering provider (Dr. Grant), care manager (Grace Hall), reading schedule (twice daily), consent date, billing readiness (99453 setup billed, 99454 days 14/16, 99457 minutes 14/20) |
| Notes | Monitoring notes with author and time; "Add note" |
| Upcoming | Next virtual visit and follow-up items from 3.11 |

---

### 3.10 RPM Enrollment (wizard) — `/app/telehealth/rpm/enroll`

**Purpose:** enroll a patient in remote monitoring with a condition, device, thresholds, and consent. This is Step 1 of the source example.

**Entry points:** "Enroll patient" on 3.8, Care Management care plan ("Enroll in RPM"), EHR chart `ActionMenu`, a discharge from HMS for eligible diagnoses (prefilled suggestion).

**Steps (`FormStepper`, full page, `StickyFormFooter`):**

| Step | Fields (required *) | Validation and behavior |
|------|---------------------|--------------------------|
| 1. Patient | `PatientSearch`*; summary card with insurance and RPM coverage check (mock: "Medicare Part B · RPM covered · 20% coinsurance") | Blocks if the patient is already enrolled in the same program ("Open existing enrollment") |
| 2. Condition and program | Program* (`RadioCards`: Heart failure, Hypertension, Diabetes, COPD), qualifying diagnoses* (ICD-10 `Combobox`, prefilled from the problem list: I11.0, I50.22), ordering provider* (`ProviderPicker`, Dr. Michael Grant), care manager* (Grace Hall, RN), goals (target BP < 130/80) | At least one qualifying diagnosis |
| 3. Device | Device type* (`RadioCards` with icons: BP cuff, Glucometer, Pulse oximeter, Weight scale; multi-select), fulfillment* (Ship to home / Hand out in clinic), device serial (required for in-clinic, `TextInput` with scan icon), connectivity (cellular / Bluetooth), shipping address (prefilled) | Shipping creates a "Pending shipment" device; in clinic, "Pair device" runs a simulated 3-second pairing with a test reading |
| 4. Thresholds | Defaults loaded per program and device, shown as editable rows (metric, low, high, critical) with `Slider`s; alert rules (single critical reading, 3-day average above high, no readings for 3 days); reading schedule (once daily / twice daily, reminder times) | Critical must be beyond high; changes from defaults require a reason |
| 5. Consent | Consent text (data collection, monitoring hours "readings are reviewed on business days; this is not an emergency service", cost sharing), consent method* (Verbal with witness / Signed), `SignaturePad` for signed consent, patient education checklist (how to measure, when to call 911) | Consent required to finish |
| 6. Review | Summary with "Edit" links. Primary **Enroll patient** | — |

**On success:** toast "David Dunn enrolled in RPM · Heart failure · BP cuff"; the patient appears in 3.8 Patients (status Active), the device in Devices, a CCM/RPM activity in Care Management, a task "Confirm first reading" for the care manager, and a portal notification and card "Your home monitoring program" with how-to instructions. The first simulated reading arrives within 20 seconds when the device is paired.

---

### 3.11 Follow-up Management — `/app/telehealth/follow-ups`

**Purpose:** schedule and track post-visit follow-ups and action items (source: "Follow-up Management"). This holds Step 6 of the source example.

**Layout:** PageHeader (primary "Add follow-up"), `Tabs`: **Action items** · **Scheduled follow-ups** · **Overdue** (`CountBadge`), KPI strip (Due this week 12 · Completed this week 31 · Overdue 3 · Auto-booked 18).

**Action items columns:** item, patient, source visit (link to 3.7), owner, due date, type (Lab recheck, Medication check, RPM review, Education, Referral), status (Open, In Progress, Completed, Overdue), and actions (Mark done with a note, Reassign, Snooze with reason, Message patient).

**Scheduled follow-ups columns:** patient, follow-up visit (`TV-30188` · Dec 14, 2026 · 2:30 PM), provider, interval from source visit ("7 days after TV-30117"), how it was booked (Auto-booked / Manual / Patient booked in portal), reminders status, and status (Scheduled, Completed, No Show, Cancelled).

**Overdue tab:** action items past due and follow-ups not booked within the required interval, with the critical "OVERDUE" badge and days overdue. "Book now" opens the 3.2 booking modal; "Notify care manager" creates a Care Management task.

**Add follow-up modal (`md`):** patient*, related visit, type* (Visit / Action item), due date or interval*, owner*, modality, notes, auto-book toggle (visits).

**Behavior:** items created by signing a note (3.7) appear here automatically; completing a follow-up visit marks the linked item Completed; a missed follow-up (No Show) reopens it as Overdue after 24 hours.

---

### 3.12 Patient entry — My Virtual Visits — `/portal/virtual-visits`

The page layout is specified in [module 04, section 3.17](04-patient-portal.md). Telehealth-specific behavior:

- Upcoming cards read from the Telehealth schedule (3.2) and show "Starts in 2 h 10 min"; staff-booked same-day visits appear immediately with a portal notification "Dr. Grant scheduled a video visit today at 2:30 PM".
- "Test my device" opens 3.4; "Join visit" is enabled 15 minutes before the start and opens 3.5 in the patient lobby state (running the device check first if none passed today).
- Reminder SMS/email join links (`https://visit.caresuite.demo/j/TV-30117`) route here after portal sign-in, then into the lobby.
- Past cards link to the signed visit summary in the portal Health Record.

---

## 4. End-to-end workflow in the UI — "Virtual Follow-up with RPM"

Persona switches are noted per step. The Scenario Launcher seeds David Dunn (67 M, heart failure) as not yet enrolled; "Fast-forward 3 days" posts the scripted readings.

| Source step | Screen and exact interaction | Visible result |
|-------------|------------------------------|----------------|
| 1. Care manager enrolls a heart-failure patient in RPM (home BP cuff) | As **Care manager (Grace Hall, RN)**: Remote Monitoring → **Enroll patient** → David Dunn → Heart failure, I11.0 + I50.22, Dr. Michael Grant → BP cuff, in clinic, serial `BPC-88213`, **Pair device** → default thresholds (160/95 high, 180/110 critical, 3-day average rule) → verbal consent → **Enroll patient** | David appears in RPM Patients (Active); first test reading 134/82 arrives; device Active; Care Management activity logged |
| 2. Patient's dashboard shows rising BP readings over 3 days; alert is raised | Scenario Guide **"Fast-forward 3 days"** posts daily averages 158/94 (Dec 5), 168/98 (Dec 6), 178/102 (Dec 7, latest reading 176/100 at 7:40 AM). Open RPM Patient Detail for David | The chart line climbs into the amber high band; the averages strip shows 3-day **168/98**; alert `RPM-ALT-0912` "High · BP 3-day avg 168/98 ≥ 160/95" appears in the Alerts tab, the bell, `/app/cds/risk`, and a Care Management task |
| 3. Nurse schedules a same-day virtual visit with the cardiologist | As **Nurse (Nina Patel, RN)**: Alerts tab → **Triage** → outcome "Scheduled virtual visit", notes "Patient asymptomatic, no chest pain; reports missed 2 doses last week" → **Schedule virtual visit** → prefilled Dr. Grant, Urgent same-day video, **Today 2:30 PM** → reminders "SMS now with join link" + "SMS 15 minutes before" → **Schedule visit** → **Save triage** | `TV-30117` on the scheduler with the `Video` icon and "Urgent hold" used; the reminder log shows "Sent"; David's portal shows the visit; the alert status becomes In Progress |
| 4. Patient joins video consult from home; clinician reviews RPM trend | Switch to **Patient (David Dunn)**: portal → Virtual Visits → **Test my device** (all checks pass) → **Join waiting room**. Switch to **Physician (Dr. Grant)**: Waiting Room → David (waiting 4 min, device Passed) → **Admit** → side panel **RPM** tab → **Share this chart** | Live call with timer and "Good" connection; the RPM chart is shown to the patient via screen share; the visit status is In Progress everywhere |
| 5. Medication adjustment is documented; e-prescription is sent | In the room: **Notes** tab → Insert RPM summary → plan "Increase losartan 50 → 100 mg daily" → **Orders** tab → e-prescribe losartan 100 mg daily, #90, Community Pharmacy → CDSS `InsightCard` → **Add BMP order** → send → **End visit** → 3.7 → **Sign and send to EHR** | `RX-4410187` appears in `/app/pharmacy/queue` (Incoming) and in David's portal Medications; an `NCPDP NewRx` row in the Integration log; BMP `ORD-331260` in LIS Test Orders with an HL7 `ORM^O01` row; note `ENC-778455` in the EHR chart; charges in RCM Charge Capture |
| 6. Follow-up virtual visit is scheduled in 7 days; RPM monitoring continues | In 3.7 **Follow-up** tab (completed before signing): interval 1 week, video, Dr. Grant, **Auto-book** on; action items "Recheck BMP in 1 week" and "Review RPM readings in 72 hours". After signing, open Follow-up Management | `TV-30188` (Dec 14, 2026 · 2:30 PM) in Scheduled follow-ups (Auto-booked) and in the portal; action items listed; RPM Patient Detail shows the "Losartan ↑" marker and new readings keep arriving; the alert is Closed with outcome "Treated in virtual visit" |

## 5. Practical example demo script — Mr. D (home BP 168/98, video visit, therapy adjusted, 1-week follow-up)

1. As Care manager, open Remote Monitoring → Alerts: David Dunn's "High · BP 3-day avg 168/98" is at the top under any critical alerts.
2. Open his RPM Patient Detail: the 7-day chart rises through the amber band; the averages strip reads 168/98; the device card shows the last sync this morning.
3. Click **Schedule virtual visit** → same-day 2:30 PM with Dr. Grant → the patient receives the SMS join link (reminder log "Sent").
4. As Dr. Grant, admit David from the Waiting Room, review the RPM tab, and increase losartan to 100 mg via e-Rx inside the call.
5. End the visit, confirm the Follow-up tab shows "1 week · Auto-book on", and **Sign and send to EHR**. The toast confirms "Follow-up booked Dec 14 · 2:30 PM", and the follow-up appears in Follow-up Management and the patient portal without anyone opening the scheduler.

## 6. Mock data

| Entity | Seed |
|--------|------|
| Telehealth providers | 12 telehealth-enabled providers (Dr. Michael Grant, Dr. Lisa Chen, Dr. Anil Rao, and others) with virtual session templates and 2 urgent same-day holds per day; licenses by state from module 16; Dr. Emily Evans locked (credentialing not Active) |
| Virtual visits | 1,400 historical visits (12 months) with durations, quality, and note status; 14 today; scenario `TV-30117` (Dec 7, 2026 · 2:30 PM) and `TV-30188` (Dec 14, 2026 · 2:30 PM) |
| David Dunn | 67 M, `HID-2026-003318`, heart failure (I11.0, I50.22), meds losartan 50 mg daily, carvedilol 12.5 mg BID, furosemide 40 mg daily; BMP Nov 30 (K 4.3, Cr 1.1); portal Active; state NJ; cardiologist Dr. Grant; care manager Grace Hall |
| RPM readings | 30 days of twice-daily readings for 142 enrolled patients; David's scripted series: baseline ~132/82, then daily averages 158/94, 168/98, 178/102 (3-day average 168/98), latest 176/100, pulse 74–82 |
| RPM alerts | 5 open (1 critical SpO2 86% for a COPD patient), 60 closed with outcomes; scenario alert `RPM-ALT-0912` |
| Devices | 186 devices (BP cuffs 96, glucometers 38, pulse oximeters 22, weight scales 30), including `BPC-88213` |
| Reminders | Reminder schedules and delivery statuses for all upcoming visits (about 2% Failed to demonstrate "Resend") |
| Follow-ups | 80 action items and 45 scheduled follow-ups; 3 overdue |
| Interpreter service | 8 languages with mock interpreter IDs; 10-second connect delay |
| Media | One looping muted demo video per remote role (patient, provider, interpreter, family) and avatar fallbacks |

## 7. Feature coverage checklist

| Source feature | Where it lives in the UI |
|----------------|--------------------------|
| Online Video Consultations — secure video visits between patients and providers | 3.4 Pre-visit Device Check, 3.5 Virtual Visit Room (lobby, admit, video tiles, mute/camera/share/chat, interpreter and family invites, connection quality, end visit, patient and guest variants), 3.3 Waiting Room admit, 3.12 patient entry |
| Virtual Appointment Scheduling — book and manage virtual visit slots and reminders | 3.2 Scheduler (calendar with urgent holds, booking modal with licensure check, reminder timings and join link, reminders log, reschedule/cancel/no-show), 3.12 portal entry |
| Patient and Provider Dashboard — show upcoming visits, waiting room status, and visit history | 3.1 Telehealth Dashboard (My visits / Clinic views), 3.3 Virtual Waiting Room, 3.6 Visit History; patient side in portal Home and My Virtual Visits (3.12, module 04) |
| Remote Patient Monitoring — ingest device readings (BP, glucose, SpO2) for enrolled patients | 3.8 RPM Dashboard (alerts triage, patients with latest BP/glucose/SpO2, devices, live simulator), 3.9 RPM Patient Detail (chart with threshold bands, device, alert history, notes), 3.10 Enrollment wizard, RPM tab in 3.5 |
| Consultation Notes — document telehealth encounter notes and clinical decisions | Notes and Orders tabs in 3.5, 3.7 Consultation Notes (telehealth attestation, SOAP, clinical decisions, visit summary, sign and send to EHR, addendum) |
| Follow-up Management — schedule and track post-visit follow-ups and action items | Follow-up tab in 3.7 (auto-book), 3.11 Follow-up Management (action items, scheduled follow-ups, overdue) |

## 8. Acceptance criteria

- [ ] A virtual visit can be scheduled only with an Active-credentialed provider licensed in the patient's state; reminders are listed with timings and statuses, and the join link copies correctly.
- [ ] The device check tests camera, microphone, speaker, bandwidth, and browser; failures offer audio-only or call-back paths; the result appears in the waiting room and dashboard.
- [ ] Patients in the lobby appear in the Waiting Room with live wait timers, device status, and needs; Admit moves the patient into the call and updates the status everywhere.
- [ ] In the Visit Room, mute, camera, screen share, chat, interpreter and family invites, layout, settings, audio-only switch, and end visit all work; simulated connection changes show the specified warnings and reconnect overlay.
- [ ] The provider side panel shows the patient summary, RPM chart with threshold bands, the note editor with autosave, and orders/e-Rx with CDSS checks; the patient and guest variants never show chart data.
- [ ] Signing a consultation note requires the telehealth attestation, creates the EHR encounter note, posts charges to RCM, sends the visit summary to the portal, and creates follow-up items.
- [ ] e-Prescriptions from a visit appear in the Pharmacy queue (Incoming), the patient's portal Medications, and the Integration log as `NCPDP NewRx`.
- [ ] RPM enrollment captures patient, condition, device, thresholds, and consent; simulated readings arrive every 20 seconds and are evaluated against thresholds.
- [ ] A threshold breach creates an RPM alert, a notification, a CDSS patient risk alert, and a Care Management task; critical alerts use the critical badge and stay pinned until acknowledged.
- [ ] Follow-ups auto-book 7 days out when requested, appear in Follow-up Management and the portal, and become Overdue when missed.
- [ ] The Scenario Launcher runs the "Virtual Follow-up with RPM" scenario end to end without dead ends.

## 9. Advanced capabilities

Every page in this module meets the [Advanced Experience Standard](../foundation/09-advanced-experience-standard.md): universal capabilities U1–U15 and the requirements of its archetype. The table adds the module-specific advanced features on top of section 3.

**Module-wide:** simulated connection-quality engine (bandwidth, packet loss, reconnects) feeding every video surface; RPM readings stream through the mock engine and trigger alert rules in real time; visit time is tracked automatically for billing.

| Page | Advanced functionality | Advanced UI |
|------|------------------------|-------------|
| 3.1 Telehealth Dashboard | Live visits in progress with connection health; provider utilization; RPM alerts needing review; virtual no-show tracking | Live tiles with quality bars; insight strip; TV mode |
| 3.2 Virtual Appointment Scheduler | Interpreter and caregiver booking with the visit; state licensure check (provider licensed in the patient's state); device-check status per patient | Conflict explanations; licensure lock badges; availability shading |
| 3.3 Virtual Waiting Room | Live arrivals with device-check results and wait time; pre-visit intake completeness; "Running late" message to all waiting patients; reorder queue | Arrival animation; wait-time rings; readiness chips |
| 3.4 Pre-visit Device Check | Network speed test (simulated); background blur and lighting check; troubleshooting guidance per failure; fallback to phone audio | Animated meters; step results with retry; friendly failure states |
| 3.5 Virtual Visit Room | Live captions and transcript (simulated); ambient scribe hand-off; in-visit orders and e-prescribe; screen share with annotation; interpreter three-way; reconnect with state recovery; visit timer for billing | Glass controls that auto-hide; speaking ring; draggable PiP; panels as sheets on phones; reconnect overlay |
| 3.6 Visit History | Filters by provider, outcome, and duration; quality metrics per visit (drops, average bitrate); recording consent log | Row expansion with summary; quality chips; saved views |
| 3.7 Consultation Notes and Visit Summary | Transcript-to-note draft (labeled AI); time attestation; patient summary auto-sent to portal | Split transcript and note; diff of AI draft vs signed note |
| 3.8 RPM Dashboard | Rule-based alert triage (thresholds, trends, missed readings); patient adherence (days with readings this month for billing); bulk acknowledge | Streaming readings with live dots; sparkline per patient; group by alert severity |
| 3.9 RPM Patient Detail | Threshold personalization per patient; trend analysis with annotations (medication changes); billing readiness (16-day rule, time minutes) | Multi-metric chart with target bands; annotations; progress rings for billing criteria |
| 3.10 RPM Enrollment | Eligibility check from problems and payer; device assignment and shipping tracking (simulated); consent capture | Conditional steps; live summary rail; success with next actions |
| 3.11 Follow-up Management | Auto-created follow-ups from visit plans; overdue escalation; bulk scheduling | SLA chips; board / table toggle |
| 3.12 Patient entry — My Virtual Visits | One-tap join with device pre-check; reschedule; visit summaries | Join countdown; device status |

**Additional acceptance criteria**

- [ ] A simulated network drop in the visit room shows the reconnect overlay and restores chat, notes, and panels without data loss.
- [ ] RPM billing readiness (days with readings and minutes) matches across the RPM dashboard, patient detail, and Care Management.
