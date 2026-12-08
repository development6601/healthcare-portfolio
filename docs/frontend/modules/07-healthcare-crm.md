# Module 07 — Healthcare CRM

> Source: reference document section 7. Healthcare CRM manages patient relationships, communications, referrals, follow-ups, engagement campaigns, and satisfaction feedback, so that patients are reached, scheduled, retained, and heard.

Foundation documents apply to every page here: [design system](../foundation/02-design-system.md), [components](../foundation/03-component-library.md), [shell and routes](../foundation/04-app-shell-navigation-and-routing.md), [mock data](../foundation/05-mock-data-and-frontend-state.md), [motion](../foundation/07-motion-and-animation.md), [responsive](../foundation/08-responsive-design.md).

---

## 1. Module summary

| Item | Value |
|------|-------|
| Route base | `/app/crm` |
| Sidebar group / icon | Revenue and Network / `HeartHandshake` |
| Primary roles | Front desk (referral coordinator, outreach, communications), Care manager (follow-ups, relationship profiles), Physician (create referrals, view status), Hospital admin and Executive (dashboard and feedback, read-only for executive), Super admin |
| Default facility | Sunrise Family Clinic (`FAC-SFC`). Switching to Summit Orthopedics (`FAC-ORT`) flips the Referrals page to the **Inbound** view |
| Sidebar pages | Dashboard · Patients · Communications · Referrals · Follow-ups · Campaigns · Feedback |
| Badges | Communications (unread inbound replies), Referrals (referrals needing action: SLA at risk or overdue), Follow-ups (overdue plus due today) |
| Module-specific status additions | Added to `src/config/statuses.ts`: Requested (Warning), Contacted (Info), Visit Completed (Success), Declined (Neutral), Lost (Neutral), Queued (Warning), Opted Out (Neutral), Promoter (Success), Passive (Neutral), Detractor (Critical filled). All other statuses use the shared vocabulary |

---

## 2. Page map

| # | Page | Route | Features covered | Roles |
|---|------|-------|------------------|-------|
| 3.1 | CRM Dashboard | `/app/crm` | All (overview): referral conversion, time-to-schedule, campaign performance, NPS | Front desk, care manager, admin, executive |
| 3.2 | Patient Relationships | `/app/crm/patients` | Patient Relationship Management | Front desk, care manager, admin |
| 3.3 | Relationship Profile (360°) | `/app/crm/patients/:patientId` | Patient Relationship Management, Patient Communication, Referral Management, Patient Engagement Campaigns, Feedback and Satisfaction Tracking, Patient Follow-up | Front desk, care manager, physician (read) |
| 3.4 | Communications Hub | `/app/crm/communications` | Patient Communication | Front desk, care manager |
| 3.5 | Referrals | `/app/crm/referrals` | Referral Management | Front desk, physician, care manager |
| 3.6 | Referral Detail | `/app/crm/referrals/:referralId` | Referral Management, Patient Communication, Patient Follow-up | Front desk, physician, care manager |
| 3.7 | Follow-up Tasks | `/app/crm/follow-ups` | Patient Follow-up | Front desk, care manager |
| 3.8 | Campaigns | `/app/crm/campaigns` | Patient Engagement Campaigns | Front desk, care manager, admin |
| 3.9 | Campaign Builder (wizard) | `/app/crm/campaigns/new` | Patient Engagement Campaigns | Front desk, care manager, admin |
| 3.10 | Campaign Performance | `/app/crm/campaigns/:campaignId` | Patient Engagement Campaigns, Referral Management | Front desk, care manager, admin, executive |
| 3.11 | Feedback and Satisfaction | `/app/crm/feedback` | Feedback and Satisfaction Tracking | Front desk, care manager, admin, executive |

---

## 3. Page specifications

### 3.1 CRM Dashboard — `/app/crm`

**Purpose:** one view of how well the practice converts referrals, how fast patients get scheduled, how campaigns perform, and how patients rate their experience.

**Entry points:** sidebar "Healthcare CRM → Dashboard", Home quick-launch tile, breadcrumb.

**Layout:**

```
PageHeader: Patient Engagement      Sunrise Family Clinic · Last 30 days ▾         [New campaign] [New referral ▸primary]
┌ KPI row ───────────────────────────────────────────────────────────────────────────────────────────┐
│ Referral conversion 70.0% ▲4.1 │ Avg time-to-schedule 2.8 d ▼0.6 │ Flagged for call-back 12 │ Campaign response 38% │ NPS +52 ▲3 │
├───────────────────────────────────────────────┬────────────────────────────────────────────────────┤
│ Referral funnel (FunnelChart):                │ Time-to-schedule (BarChart histogram: same day,    │
│ Referred 40 → Contacted 39 → Responded 33 →   │ 1–2 d, 3–4 d, 5–7 d, > 7 d) with a dashed 3-day     │
│ Scheduled 28 → Visit completed 19             │ target line                                         │
├───────────────────────────────────────────────┼────────────────────────────────────────────────────┤
│ Campaign performance (table, 5 rows: name,    │ NPS trend (LineChart, 12 weeks, dashed target +50) │
│ channel, sent, response %, conversion %,      │ with promoter / passive / detractor split           │
│ status)                                       │                                                     │
├───────────────────────────────────────────────┼────────────────────────────────────────────────────┤
│ Needs attention (ActivityFeed): SLA at risk,  │ Today's follow-ups (compact DataTable, 6 rows):     │
│ unread replies, detractors, failed messages   │ task, patient, due, "Call" / "Open"                  │
└───────────────────────────────────────────────┴────────────────────────────────────────────────────┘
```

**Components and behavior:**

- `KpiCard` × 5, each with a delta chip and `Sparkline`. Click-through: Referral conversion → Referrals (view "Conversion"); Avg time-to-schedule → Referrals sorted by days-to-schedule; Flagged for call-back → Follow-up Tasks filtered "Referral call-back"; Campaign response → Campaigns; NPS → Feedback.
- **Referral funnel** `FunnelChart`: each stage shows count and drop-off percentage. Clicking a stage opens Referrals filtered to referrals that reached it. A "View as table" toggle is available.
- **Time-to-schedule histogram** `BarChart`: bars are clickable and drill into the referrals in that bucket.
- **Campaign performance table:** top five active or recent campaigns; row click opens Campaign Performance; "View all" opens Campaigns.
- **NPS trend** `LineChart` with a "Show split" toggle that switches to a stacked `AreaChart` of promoters, passives, and detractors.
- **Needs attention** `ActivityFeed`: items such as "REF-40226 SLA at risk — not contacted in 20h", "3 unread replies", "Detractor: score 4 from Dec 6 visit", and "2 messages failed". Each item has an inline action.
- **Today's follow-ups:** `Checkbox` completes a task inline (outcome modal opens). 
- Header controls: period `DateRangePicker` (Last 7 days, Last 30 days default, Quarter, Custom), facility scope, "Export" (CSV/PDF snapshot).
- Data refreshes every 60s with a "Last updated" caption.

**States:** KPI cards and charts load as skeletons; each card has its own error state with Retry. Executive role sees the page without "New campaign" and "New referral".

---

### 3.2 Patient Relationships — `/app/crm/patients`

**Purpose:** the relationship directory: every patient with their engagement status, preferences, consent, and last interaction. This is the entry to a 360° profile (source feature: Patient Relationship Management).

**Layout:** PageHeader ("Patient Relationships", primary "Add interaction"), saved-view tabs, `FilterBar`, `DataTable`.

**Saved views:** All · My patients · Needs outreach (no contact in 90+ days) · Recently referred · Opted out · Detractors (last survey ≤ 6) · High engagement.

**Table columns:**

| Column | Content |
|--------|---------|
| Patient | `PatientCell` (Lee, Hannah · `MRN-118455` · 44 y · F) |
| Engagement | Tag (High / Medium / Low) with a score 0–100 tooltip explaining the formula (replies, visits kept, portal activity, survey responses) |
| Preferred channel | Icon + label (SMS, Email, Call, Portal) |
| Consent | Three small icons (SMS, Email, Call), each green check, amber "expired", or neutral "opted out" (`Ban`); tooltip shows date and source |
| Last interaction | `DateCell` + type icon (SMS sent, call logged, visit, survey) |
| Open items | `CountBadge` combining open referrals, tasks, and campaigns |
| Last NPS | Score with `StatusBadge` Promoter / Passive / Detractor |
| Tags | `TagList` (for example "Ortho referral", "Diabetes education") |
| PCP | `ProviderCell` |
| Actions | `ActionMenu`: Open profile · Send message · Log call · Create follow-up · New referral · Add to campaign |

**Filters:** Engagement level, Preferred channel, Consent status per channel, Last contact (date range), PCP, Payer, Age range, Tags, Has open referral, Cohort (`MultiSelect` over Population Health cohorts).

**Search:** name, MRN/HID, phone, DOB.

**Row click:** opens a `Drawer` (560px) with a summary (preferences, consent, last 5 interactions, open items) and "Open full page" → Relationship Profile.

**Bulk actions:** Send message (opens the composer with recipients, consent-filtered), Add to campaign, Create follow-up, Add tag, Export.

**Add interaction (modal `md`):** Patient* (`PatientSearch`), Type* (Call, SMS, Email, In-person, Portal message, Note), Direction (Inbound / Outbound), Summary*, Outcome, Follow-up needed (toggle that reveals task fields). Toast: "Interaction logged for Hannah Lee · View".

**States:** `EmptyState` "No patients match" with Clear filters; masked rows (`EyeOff` + "Masked") for users without PHI permission.

---

### 3.3 Relationship Profile (360°) — `/app/crm/patients/:patientId`

**Purpose:** the full relationship picture for one patient: who they are to the practice, how they want to be contacted, what has been said to them, and what is open.

**Entry points:** Patient Relationships row, any patient name's `PatientQuickView` footer ("Open relationship profile"), Referral Detail, Communications Hub.

**Layout:**

```
PatientBanner (name, age/sex, MRN, PCP, payer, allergies, [Care gap: 1])
PageHeader: Relationship Profile      [Log call] [Create task]  [Send message ▸primary]  ⋯
┌ Left rail (320px) ───────────────────┬ Tabs: Timeline · Referrals · Campaigns · Surveys · Tasks · Preferences ───────┐
│ Engagement 78 (High) ProgressRing    │                                                                                │
│ Preferred: SMS · Evenings · English  │  (active tab content; default Timeline)                                        │
│ Consent: SMS ✓ Email ✓ Call ✓        │                                                                                │
│ Open: 1 referral · 1 task · 1 campaign│                                                                                │
│ Last NPS: 9 Promoter (Dec 11)        │                                                                                │
│ Tags: Ortho referral                 │                                                                                │
│ Care team: PCP Dr. Chen              │                                                                                │
└──────────────────────────────────────┴────────────────────────────────────────────────────────────────────────────────┘
```

**Left rail:** `ProgressRing` engagement score, `DescriptionList` of preferred channel, best time to contact, language, interpreter, preferred provider, and caregiver contact; consent summary; open-item counters (each opens the matching tab); editable `TagList` ("+ Add tag").

**Tabs:**

| Tab | Content |
|-----|---------|
| Timeline (default) | `Timeline` of the interaction history, newest first: SMS sent/delivered/replied, calls with outcome and duration, emails, visits (from Practice/HMS), referrals created and status changes, surveys sent and completed, campaign enrollments, tasks created and completed, consent changes. Filters by type, channel, and date; each item expands to show the full message or call notes. "Add note" inline composer at the top |
| Referrals | `DataTable` of the patient's referrals (REF ID, direction, specialty, receiving provider, status, SLA, scheduled date). Row → Referral Detail. "New referral" button |
| Campaigns | Campaign membership: campaign, channel, sent/delivered/replied/converted per campaign, enrollment date. "Remove from campaign" (confirm). "Add to campaign" `Combobox` |
| Surveys | Survey invitations and responses: survey, date, NPS/CSAT score with badge, comment, linked visit. Click opens the response drawer (see 3.11). "Send survey now" |
| Tasks | Open and completed follow-up tasks for this patient with "Complete" and "Reassign" actions; "Create task" |
| Preferences | **Preferences form** and **Communication consent** (below) |

**Preferences and communication consent (editable, `StickyFormFooter`):**

| Field | Notes |
|-------|-------|
| Preferred channel* (`RadioGroup`: SMS / Email / Call / Portal) | Used to pick the default channel in the composer and campaigns |
| Best time to contact (`MultiSelect`: Morning, Afternoon, Evening) and time zone | Campaign scheduler respects it |
| Language*, Interpreter needed | Templates pick the matching translation when available |
| Contact allowed on (days) | Weekday / weekend toggles |
| Do not contact for marketing (toggle) | Blocks promotional campaigns but allows care-related messages |
| Consent: SMS, Email, Phone/Autodialed calls (three `Toggle`s with date, source, and captured-by) | Turning a consent off requires a reason and writes an audit event. An "Opted out via STOP reply" entry is read-only and can only be re-enabled with a recorded patient confirmation |
| Caregiver / authorized contact (name, relationship, phone, "May receive health information") | Messages to a caregiver require the authorization toggle |

**Actions and results:**

- **Send message** (primary) opens the composer from 3.4 with the patient prefilled. **Log call** opens the call-log modal from 3.4. **Create task** opens the follow-up modal from 3.7.
- Saving preferences shows the toast "Preferences updated · Consent changes audited" and adds a Timeline entry.

**States:** opted-out channels show a neutral "Opted out" badge and disable the corresponding send button with the tooltip "Patient opted out of SMS on Dec 2, 2026."

---

### 3.4 Communications Hub — `/app/crm/communications`

**Purpose:** send SMS, email, and call outreach, see what was delivered, read inbound replies, and log calls with outcomes (source feature: Patient Communication: send outreach and log responses).

**Layout:**

```
PageHeader: Communications      [Log call]  [Manage templates]  [New message ▸primary]
Tabs: Outbox 128 · Inbound 14 · Calls 42 · Templates 18
┌ List pane (420px) ─────────────────────────────┬ Detail pane ─────────────────────────────────────────────────────┐
│ Filters: Channel ▾ Status ▾ Sender ▾ Date ▾     │ Thread / message detail                                           │
│ (message rows)                                  │ Hannah Lee · SMS · (555) 014-3318            Delivered ✓          │
│ ● Lee, Hannah  SMS  "Hi Hannah, Dr. Chen…"      │ ┌ Outbound  Dec 7, 9:05 AM  Delivered 9:05 AM ────────────────┐ │
│   Delivered · 9:05 AM                           │ │ Hi Hannah, Dr. Chen referred you to Dr. Paul Ortiz …         │ │
│ ○ Smith…    Email  "Your annual visit…"         │ └──────────────────────────────────────────────────────────────┘ │
│   Sent · 8:40 AM                                │ ┌ Inbound   Dec 7, 9:06 AM ────────────────────────────────────┐ │
│                                                 │ │ YES                                                          │ │
│                                                 │ └──────────────────────────────────────────────────────────────┘ │
│                                                 │ Reply composer  [Template ▾] [Insert merge field ▾]  [Send]      │
└─────────────────────────────────────────────────┴───────────────────────────────────────────────────────────────────┘
```

#### Outbox tab

`DataTable` in the list pane (switches to full width under 1280px, with the detail in a `Drawer`).

| Column | Content |
|--------|---------|
| Patient | Name, channel icon (`MessageSquare`, `Mail`, `Phone`) |
| Preview | First 60 characters of the message or subject |
| Campaign / source | Link to the campaign, referral, task, or "Manual" |
| Sent by | User or "Automation" |
| Sent at | `DateCell` |
| Delivery status | `StatusBadge`: Queued (Warning), Sent (Info), Delivered (Success), Failed (Critical filled, with the reason tooltip: "Invalid number", "Carrier rejected", "Mailbox full"), Opted Out (Neutral) |
| Engagement | Replied / Opened / Clicked icons |
| Actions | `ActionMenu`: View · Resend (failed only) · Create follow-up · Open profile |

Delivery behavior is simulated: a message goes Queued → Sent immediately and Delivered 3–8 seconds later (seeded per number); numbers ending `0000` fail with "Invalid number" and raise a Needs-attention item. No real message leaves the browser; the UI shows status only.

#### Composer (modal `lg`, opened by "New message" or from any profile)

| Field | Notes |
|-------|-------|
| Channel* (`SegmentedControl`: SMS / Email / Call task) | Defaults to the patient's preferred channel. Disabled with a tooltip when consent is off |
| Recipients* (`MultiSelect` of patients, or "Use a list": cohort, care-gap list, saved view) | A consent summary below the field reads "12 selected · 2 excluded (opted out of SMS)" with "View excluded" |
| Template (`Combobox`) | Filters by channel and category: Referral invite, Appointment reminder, Recall, Post-visit survey, No-show recovery, Preventive care, Education, Custom |
| Subject* (email only) | Merge fields allowed |
| Message* (`Textarea`) | SMS counter "142 / 160 · 1 segment"; warns above 160 ("Will send as 2 segments"). Email uses a simple rich-text editor (bold, link, list) |
| Merge fields | An **Insert merge field** menu: `{{first_name}}`, `{{last_name}}`, `{{provider_name}}`, `{{specialty}}`, `{{clinic_name}}`, `{{clinic_phone}}`, `{{appointment_date}}`, `{{appointment_time}}`, `{{scheduling_link}}`, `{{survey_link}}`, `{{opt_out_text}}`. Unknown or empty fields are highlighted amber in the editor |
| Preview | Right panel: phone-frame preview for SMS, email frame for email; "Preview as" selector uses a real recipient's values; merge fields resolve live |
| Send options | Send now / Schedule (`DatePicker` + `TimePicker`, quiet hours 9:00 PM to 8:00 AM recipient time enforced with a warning and "Send at 8:00 AM instead") |
| Opt-out text | SMS: "Reply STOP to opt out" appended and not removable; email: unsubscribe footer appended |

**Primary:** "Send message" (label becomes "Send to 10 patients" for lists). **Result:** toast "Message queued for 10 patients · View in Outbox", rows appear in Outbox with Queued → Sent → Delivered updates. Every send adds a Timeline entry on each profile.

**Call task channel:** creates a call task (3.7) instead of a message, with fields assignee, due date, and call script (template).

#### Inbound tab

- List of inbound SMS, email, and portal-relayed replies: patient, channel, snippet, received time, matched context (campaign, referral), and status (Unread, Read, Needs reply, Handled).
- Opening a thread shows the conversation with the reply composer. Actions: Mark handled, Create follow-up, Assign to a teammate, Open profile, Open referral.
- **Keyword handling (simulated):** `YES` marks the related referral or campaign invitation as responded and shows a "Send scheduling link" quick reply; `STOP` immediately sets the SMS consent to Opted Out, shows the system line "Patient opted out of SMS. Future SMS blocked.", and adds a Timeline entry; `HELP` shows the auto-reply with the clinic phone; unrecognized text becomes "Needs reply".
- The inbound simulator generates a reply to the demo referral invite about 20 seconds after it is sent, and the badge on the tab and sidebar increments.

#### Calls tab and Log call

`DataTable`: date/time, patient, direction (Inbound / Outbound), staff member, duration, outcome, linked record, notes preview. **Log call (modal `md`):**

| Field | Notes |
|-------|-------|
| Patient* | `PatientSearch`; shows the phone number with a "Click to call" simulated dialer button that starts a call timer |
| Direction* | Outbound / Inbound |
| Call start and duration* | Manual entry or the live timer (Start / Stop) |
| Outcome* (`Select`) | Reached — scheduled, Reached — declined, Reached — needs more time, Left voicemail, No answer, Wrong number, Call back requested |
| Related record | `Combobox`: referral, campaign, task |
| Notes* | `Textarea` (with the note templates "Voicemail left per script", "Patient will call back") |
| Create follow-up | Toggle; reveals due date and assignee. Defaults on for "No answer", "Left voicemail", and "Call back requested" |

**Result:** the call appears in Calls, in the patient's Timeline, and (when linked to a referral) in the referral's timeline; "Reached — scheduled" offers "Schedule now" (SlotPicker). Toast: "Call logged · Follow-up created for Dec 8".

#### Templates tab

`DataTable` of templates (name, channel, category, language, last edited, usage count, status Active / Draft). "New template" modal `lg`: name*, channel*, category*, language, subject (email), body with merge field menu, live preview, "Requires approval" flag. Compliance check on save: SMS must contain the opt-out text; email must contain the unsubscribe merge; marketing content (campaign category) is flagged "Promotional". Actions: Duplicate, Archive, Send test (to the user's own number: toast only).

**States:** empty Outbox "No messages sent yet · New message"; `PermissionState` for users without messaging permission; Failed rows highlighted with the critical badge, not red text.

---

### 3.5 Referrals — `/app/crm/referrals`

**Purpose:** track inbound and outbound referrals from request through completion (source feature: Referral Management).

**Layout:** PageHeader ("Referrals", primary "New referral"), a `SegmentedControl` **Board / List**, `SegmentedControl` direction **All / Outbound / Inbound**, saved views, `FilterBar`, KPI strip.

```
(Wireframe shows the board filtered to the Orthopedics batch `CMP-0042`; the unfiltered board holds all 63 seeded referrals.)
KPI strip: Open 31 · Scheduled 9 · SLA at risk 5 · Overdue 3 · Conversion 70.0% · Avg time-to-schedule 2.8 d
┌ Requested (5) ─┬ Contacted (7) ─┬ Accepted / Scheduled (9) ─┬ Visit completed (8) ─┬ Closed (11) ─┐  Declined / Lost (0) ▸ (collapsed lane)
│ ┌────────────┐ │ ┌────────────┐ │ ┌────────────────────────┐ │ ┌──────────────────┐ │ ┌──────────┐ │
│ │ REF-40226  │ │ │ REF-40219  │ │ │ REF-40208  Thu 10:30 AM│ │ │ REF-40203        │ │ │ REF-40201│ │
│ │ Reyes, T   │ │ │ …          │ │ │ Ortho · Dr. Ortiz       │ │ │ Report received  │ │ │ Completed│ │
│ │ Ortho 22h ⏱│ │ │ SMS no reply│ │ │ [Scheduled]             │ │ │ [Visit Completed]│ │ │          │ │
│ └────────────┘ │ └────────────┘ │ └────────────────────────┘ │ └──────────────────┘ │ └──────────┘ │
└────────────────┴────────────────┴────────────────────────────┴──────────────────────┴──────────────┘
```

**Board (`KanbanBoard`)** columns in order: **Requested → Contacted → Accepted/Scheduled → Visit completed → Closed**, plus a collapsible **Declined / Lost** lane at the right. Cards show REF ID (monospace), patient name, specialty, receiving provider or practice, direction icon (`ArrowUpRight` outbound, `ArrowDownLeft` inbound), urgency badge (Routine, Urgent in warning, STAT in the critical style), the **SLA timer chip**, and owner initials.

**Drag rules** (disallowed moves snap back with an explanatory tooltip):

| Move | What opens |
|------|------------|
| Requested → Contacted | "Log contact attempt" modal (channel, outcome, note) or "Send invite" shortcut |
| Contacted → Accepted/Scheduled | `SlotPicker` modal for the receiving provider; confirming creates the appointment |
| Accepted/Scheduled → Visit completed | Confirm (normally set automatically when the Practice schedule marks the visit Completed) |
| Visit completed → Closed | Close referral modal (outcome required) |
| Any open stage → Declined / Lost | Reason modal (Patient declined, Unable to reach after 3 attempts, Insurance not accepted, Went elsewhere, Clinical change, Other) |
| Backward moves | Not allowed except Closed → Visit completed by a supervisor with a reason |

**SLA timers (per stage, configurable):**

| Stage | Target | Display |
|-------|--------|---------|
| Requested → first contact | 24 hours | Chip "22h left" (info), turns warning below 6h ("At risk"), then the critical badge "OVERDUE 3h" |
| Contacted → scheduled | 7 days from referral | "5d left", warning at 2 days, critical when exceeded (this is what triggers the follow-up rule in 3.7) |
| Visit completed → report back to the referring PCP | 3 business days | "Report due Dec 15" |

**List view columns:** REF ID, patient (`PatientCell`), direction, referring provider, receiving provider/practice, specialty, reason/diagnosis (ICD-10), urgency, status, SLA chip, referred on, scheduled date, days-to-schedule, owner, and actions (`ActionMenu`: Open · Contact patient · Schedule · Log call · Close · Decline).

**Saved views:** All open · Needs action (SLA at risk or overdue) · Flagged for call-back · Scheduled this week · Awaiting report · Closed (30 days) · Declined / Lost.

**Filters:** Specialty, Direction, Referring provider, Receiving provider, Urgency, Status, SLA state, Referred date, Payer, Source (EHR order, CRM manual, Care Management, External fax).

**Bulk actions:** Send reminder SMS, Assign owner, Create call-back tasks, Export.

**New referral (modal `lg`):**

| Field | Notes |
|-------|-------|
| Patient* | `PatientSearch`; shows consent chips |
| Direction* | Outbound (we refer out) / Inbound (we received). Default follows the facility |
| Referring provider* | `ProviderPicker` (internal) or external practice `Combobox` |
| Receiving provider or practice* | `ProviderPicker` (Credentialing status shown; a provider not Active shows `Lock` and cannot be chosen) or external directory |
| Specialty* | `Select` (Orthopedics, Cardiology, GI, Dermatology, Physical Therapy, …) |
| Reason and diagnosis* | Textarea and ICD-10 `Combobox` (for example M25.561 Pain in right knee) |
| Urgency* | Routine / Urgent / STAT |
| Insurance and authorization | Payer, "Authorization required" toggle that shows an auth number field (links to Payer prior auth when present) |
| Attachments | `FileDropzone` (referral letter, notes, imaging) |
| Automation | "Send SMS invite now" toggle (default on when the patient consented), "Enroll in referral conversion campaign" toggle, "Create follow-up if not scheduled in 7 days" toggle (default on) |

**Primary:** "Create referral". **Result:** the card appears in **Requested**; if the invite toggle is on it moves to **Contacted** after the SMS is sent; toast "Referral REF-40217 created · Invite sent · View". The referring physician's task and the referral SLA timers start.

**States:** empty board lanes show "No referrals" with a dashed outline; filtered-empty shows Clear filters. Outside-scope inbound referrals show masked patient names.

---

### 3.6 Referral Detail — `/app/crm/referrals/:referralId`

**Purpose:** manage one referral end to end: its documents, communications, SLA, and outcome.

**Layout:** `PatientBanner`; header with REF ID, status badge, direction, urgency, and `StatusPipeline` (**Requested → Contacted → Scheduled → Visit completed → Closed**, with a separate off-ramp "Declined / Lost"). Actions: **Contact patient** (primary while status is Requested or Contacted; **Schedule** replaces it as the primary once the patient has responded), Log call, `ActionMenu` (Reassign, Edit referral, Decline / Mark lost, Print referral letter, Close referral).

A three-card strip under the header shows SLA timers (first contact, schedule by, report back), each as a `ProgressBar` with the remaining time and tone.

**Tabs:**

| Tab | Content |
|-----|---------|
| Overview | `DescriptionList` cards: Patient and contact preferences, Referral details (reason, ICD-10, urgency, source order), Referring provider, Receiving provider and practice (with next available slot from the schedule), Insurance and authorization, Appointment (date, location, status link to the Practice schedule), Outcome (after closing) |
| Documents | `DataTable` of documents (name, type, uploaded by, date, size) with "Upload" `FileDropzone`, preview in `DocumentPreview`, and a "Consult note and report back" row shown after the visit |
| Timeline | `Timeline` of the referral history: created, SMS sent/delivered/replied, calls, scheduled, reminders, visit completed, report received, survey sent, tasks, SLA breaches |
| Communications | Message thread filtered to this referral with the composer; shortcut buttons "Send invite", "Send reminder", "Send scheduling link" |
| Tasks | Follow-up tasks linked to this referral (for example the 7-day call-back) |

**Schedule (modal `lg`):** receiving provider and location, `SlotPicker` with "Next available" shortcuts, visit type (New patient — specialist), reminder toggle (SMS 48h before). Confirm creates an appointment on the Practice schedule (for example `APT-552340`, Dec 10, 2026 · 10:30 AM, Dr. Paul Ortiz, Summit Orthopedics), moves the referral to **Scheduled**, stops the 7-day timer, sends the confirmation SMS, and shows the toast "Scheduled · Dec 10, 10:30 AM with Dr. Ortiz · View appointment".

**Patient scheduling link preview:** the `{{scheduling_link}}` in the invite opens a patient-facing mini page, rendered inside a `Modal xl` titled "Patient view (demo)": provider card, `SlotPicker`, and a "Confirm appointment" button. Confirming has the same result as staff scheduling and adds the Timeline entry "Patient self-scheduled".

**Close referral (modal `md`):** Outcome* (Visit completed — report received, Visit completed — report pending, Patient declined, Unable to reach, Went elsewhere), Report received toggle with upload, Notes. The primary button "Close referral" is disabled until required fields are set. Closing a completed referral moves the card to **Closed** and, if not already sent, triggers the survey (see below).

**Automatic effects:**

- When the Practice schedule marks the linked appointment **Completed**, the referral moves to **Visit completed**, the post-visit survey is queued for 24 hours later, and a "Report back due in 3 business days" timer starts.
- When the appointment is cancelled or marked No Show, the referral returns to **Contacted** and a follow-up task "Rebook after no-show" is created.

**States:** Declined / Lost referrals show a neutral banner with the reason and a "Reopen" button; external-document uploads show simulated progress.

---

### 3.7 Follow-up Tasks — `/app/crm/follow-ups`

**Purpose:** create and monitor follow-up tasks after visits or outreach, including automatic tasks produced by rules (source feature: Patient Follow-up).

**Layout:** PageHeader ("Follow-up Tasks", primary "New task"), `SegmentedControl` **List / Board** (Open, In progress, Done), a collapsible right panel **Automation rules**, saved views, `FilterBar`.

**Saved views:** My tasks · Due today · Overdue · Referral call-backs · Post-visit · Recalls · Unassigned · Completed (30 days).

**List columns:**

| Column | Content |
|--------|---------|
| Priority | Flag icon (Normal / High / Urgent) |
| Task | Title and type tag (Call back, Schedule visit, Survey follow-up, Recall, No-show recovery, Detractor recovery, Other) |
| Patient | `PatientCell` link to the profile |
| Related record | Referral, campaign, appointment, or survey link |
| Source | "Rule: No appointment in 7 days", "Campaign", "Manual", "Survey", "Care Management" |
| Due | `DateCell`; Overdue uses the critical badge |
| Assignee | Avatar and name, or "Coordinator pool" |
| Status | Open (Info), In Progress (Info), Completed (Success), Overdue (Critical filled) |
| Actions | `ActionMenu`: Open · Call · Complete · Reassign · Snooze · Cancel |

**Task drawer (560px):** details, related-record card, interaction history for the patient (last five), comment thread with @mentions, activity history, and the footer buttons "Log call" and **Complete task**.

**New task (modal `md`):**

| Field | Notes |
|-------|-------|
| Title* | Prefilled from the type |
| Type* | See the list above |
| Patient* and related record | `PatientSearch`, then `Combobox` over the patient's referrals and appointments |
| Assignee* | User or "Coordinator pool" (first to claim) |
| Due date and time* | Cannot be in the past; quick chips (Tomorrow, In 3 days, In 7 days) |
| Priority | Normal / High / Urgent |
| Reminder | None / 1h / 1 day before |
| Instructions | `Textarea`, with call script templates |

**Complete task (modal `md`):** Outcome* (Reached — scheduled, Reached — declined, Left voicemail, No answer, Resolved, Not needed), Notes*, "Log as call" toggle (adds a call entry), "Create next task" toggle. Result: status Completed, Timeline entry, and the referral or campaign updated (for example "Reached — scheduled" opens the Schedule modal).

**Automation rules panel (the rule engine, mock-evaluated):**

| Rule | Trigger | Action | Default |
|------|---------|--------|---------|
| No appointment in 7 days | Referral still Requested or Contacted 7 days after creation | Create a **coordinator call-back task** (High priority, due next business day, assigned to the Coordinator pool, instructions "Call patient, offer slots, record outcome") and mark the referral "Flagged for call-back" | On |
| Post-visit survey | Appointment Completed | Send the survey SMS/email after 24 hours | On |
| No-show recovery | Appointment marked No Show | Call task within 1 business day plus an SMS with a rebooking link | On |
| Unanswered outreach | SMS delivered with no reply after 3 days | Call task | On |
| Detractor recovery | Survey score ≤ 6 | Task for the care manager within 1 business day | On |
| Recall overdue | Preventive recall campaign message with no booking after 14 days | Call task | Off |

Each rule row has an on/off `Toggle`, a "Last fired" caption, a count of tasks created, and **Edit** (modal `lg` rule builder: trigger select, condition rows with operators, wait duration, action select, assignee, priority, due offset, "Test rule" showing which current records match). "New rule" opens the same builder. **Run rules now (secondary button)** evaluates all rules against the mock clock; the result toast reads "Rules evaluated · 12 call-back tasks created".

**States:** empty "No tasks due. Nice work." for My tasks; Overdue tasks pinned to the top in the list. Tasks also appear in the global My Tasks page (`/app/tasks`) with module tag "CRM".

---

### 3.8 Campaigns — `/app/crm/campaigns`

**Purpose:** list and manage targeted campaigns for recalls, education, and preventive care (source feature: Patient Engagement Campaigns).

**Layout:** PageHeader ("Campaigns", primary "New campaign"), `SegmentedControl` **Cards / Table**, saved views (Active · Scheduled · Drafts · Completed · Paused), `FilterBar` (type, channel, owner, date).

**Card (`EntityCard`):** campaign name, type tag (Recall, Education, Preventive care, Referral conversion, Reactivation), channel icons, audience size, status badge (Draft, Scheduled (Info), Running (Info "In Progress"), Paused (Warning "On Hold"), Completed (Success)), a mini funnel (Delivered → Responded → Converted with percentages), dates, and `ActionMenu` (Open performance, Edit (draft only), Pause / Resume, Duplicate, Archive).

**Table columns:** name, type, audience, channels, start, end, delivered, response rate, conversion rate, opt-outs, owner, status, actions.

**Seeded campaigns (see mock data):** Ortho Referral Conversion — Dec 2026 (`CMP-0042`), AWV Recall — Summit ACO (`CMP-0039`, audience from the ACO care-gap list), Colorectal Screening Reminder (`CMP-0037`, Population Health care-gap list), Diabetes Education Series (`CMP-0035`, cohort A1C > 9%), Flu Shot Recall (`CMP-0031`, Completed), and two drafts.

**Row/card click:** opens Campaign Performance. Pausing requires a `ConfirmDialog` ("Pause campaign? Scheduled sends will stop. Messages already sent are not recalled.").

---

### 3.9 Campaign Builder (wizard) — `/app/crm/campaigns/new`

**Purpose:** build a campaign: audience from cohorts or care-gap lists, channel, message, schedule, A/B test, and compliance/opt-out controls.

**Entry points:** "New campaign", Population Health cohort or care-gap list ("Push to CRM campaign"), ACO opportunity worklist, Care Management worklist, Patient Relationships bulk action ("Add to campaign" → "Create new"). When opened from a list, step 2 is prefilled and a banner reads "Audience imported from Care Gap Worklist: Colorectal screening (312 patients)".

**Layout:** `FormStepper` (6 steps), a right **Summary rail** (300px: audience size after exclusions, channels, schedule, estimated messages, compliance status), `StickyFormFooter` (Back · Save draft · Next / **Launch campaign** on the last step). Progress is saved ("Resume draft" banner).

```
┌ Step 2 of 6 — Audience ────────────────────────────────────────────────────┬ Summary ────────────────┐
│ Source ( ) Cohort  (•) Care-gap list  ( ) Referral batch  ( ) Saved view   │ Audience   312 → 276    │
│ Care-gap list: [Colorectal cancer screening — overdue          ▾]          │ Excluded    36          │
│ Filters: Age 45–75 · PCP ▾ · Last visit ▾ · Preferred channel ▾            │  · Opted out      9     │
│ Exclusions: [✓] Opted out / no consent  [✓] Contacted in last 14 days      │  · Contacted <14d 21    │
│             [✓] Deceased or inactive   [ ] Already scheduled               │  · No contact info 6    │
│ Preview (first 8 rows)  Name · Age · Last visit · Gap · Consent            │ Channels  SMS, Email    │
│ [View all 276]                                                             │ Starts    Dec 9, 9:00 AM│
└────────────────────────────────────────────────────────────────────────────┴─────────────────────────┘
```

**Steps:**

| Step | Content and validation |
|------|------------------------|
| 1. Goal and type | Name*, Type* (`RadioCards`: Recall, Education, Preventive care, Referral conversion, Reactivation), Goal metric* (Appointments booked, Care gap closed, Survey completed, Education viewed), Target value (for example 25% conversion), Owner*, Description |
| 2. Audience | Source `RadioGroup`: **Cohort** (Population Health cohorts with live counts), **Care-gap list** (Population Health and ACO lists), **Referral batch** (referrals by status and specialty), **Saved view** (from Patient Relationships). Filters and exclusions as in the wireframe; opted-out and no-consent patients are always excluded and cannot be re-added. Audience size updates live; a minimum of 1 patient is required. "Refresh audience daily" toggle makes the list dynamic |
| 3. Channel | Multi-select cards: SMS, Email, Call task (human follow-up), and a **sequence builder**: ordered steps with wait times (for example Step 1 SMS now → Step 2 Email after 3 days if no reply → Step 3 Call task after 7 days if not scheduled). Channel is chosen per patient by preferred channel and consent, with a fallback order. Estimated message counts appear per step |
| 4. Message and A/B | Template `Combobox` or write new; message editor and merge fields as in 3.4 (subject for email); live preview with "Preview as" patient. **A/B test toggle**: variants A and B (subject and/or body), split slider (50/50 default), winner metric (Reply rate, Click rate, Booking rate), test duration (24h, 48h, 7 days), "Auto-send winner to the remainder" toggle. Each variant must have valid merge fields and the opt-out text |
| 5. Schedule | Start now / Schedule (`DatePicker` + `TimePicker`), send window (for example 9:00 AM to 7:00 PM recipient local time), days of week, frequency cap (max 1 message per patient per 7 days across campaigns), end date, reminder cadence, and the patient's best-time preference toggle. A calendar strip shows other campaigns on the same dates with a warning if the audience overlaps |
| 6. Compliance and review | **Compliance checklist** (auto-evaluated with check or warning): Opt-out language present; Only consented patients included; Quiet hours respected; Promotional vs care-related classification chosen*; Minimum necessary PHI in message (no diagnosis words in SMS; flagged phrases listed); Sender identity included. Warnings do not block, but errors (for example no opt-out text) block Launch. Then a read-only summary of every step with Edit links, approver `Select` (required for audiences over 500), and the confirmation checkbox "I confirm this campaign follows our communication policy". Primary: **Launch campaign** (or "Schedule campaign" if the start is in the future) |

**On success:** toast "Campaign launched · 276 patients · View performance"; the campaign appears in Campaigns; messages enter the Outbox at the send window, and deliveries, replies, and bookings begin to flow into Campaign Performance via the simulator.

**Save draft:** the draft appears in Campaigns under Drafts with "Resume".

---

### 3.10 Campaign Performance — `/app/crm/campaigns/:campaignId`

**Purpose:** show how a campaign performs and which patients still need action. For the referral conversion campaign this is the "campaign dashboard" of the source end-to-end example.

**Layout:**

```
PageHeader: Ortho Referral Conversion — Dec 2026  [Running]  CMP-0042   [Pause campaign]  [Export]  [Open follow-ups ▸primary]
┌ KPI row ────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ Audience 40 │ Delivered 39 (97.5%) │ Responded 33 (82.5%) │ Scheduled 28 → Conversion 70.0% │ Avg time-to-schedule 2.8 d │ Opt-outs 1 │
├──────────────────────────────────────────────────┬─────────────────────────────────────────────────────────┤
│ Funnel: Referred 40 → Delivered 39 → Responded 33 │ Conversions over time (LineChart, cumulative scheduled, │
│ → Scheduled 28 → Visit completed 19               │ with a dashed target of 75%)                             │
├──────────────────────────────────────────────────┼─────────────────────────────────────────────────────────┤
│ Channel breakdown (BarChart: SMS, Email, Call)    │ A/B comparison (table: variant, sent, reply %, book %,  │
│                                                   │ winner badge)                                            │
├──────────────────────────────────────────────────┴─────────────────────────────────────────────────────────┤
│ Recipients (DataTable): patient, status, last message, response, scheduled date, days-to-schedule, flag     │
└─────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Components and behavior:**

- `KpiCard`s as above; deltas compare to the previous campaign of the same type. **Conversion rate** = scheduled referrals ÷ referrals in the audience; **average time-to-schedule** = mean days from referral created to scheduled. Hovering a KPI shows the formula.
- `FunnelChart` stages are clickable and filter the Recipients table. **Time-to-schedule histogram** under a "Time to schedule" tab.
- **Recipients table** columns: Patient, Referral (link), Status (`StatusBadge`), Variant (A/B), Messages sent, Last response, Scheduled date, Days to schedule, **Flag** (Tag "Call-back needed" for the 12 unscheduled referrals, with the reason: No response to SMS, Unable to reach, Insurance question). Bulk action: **Create call-back tasks** (for the selected or all flagged), Send reminder, Export.
- **Primary** "Open follow-ups" links to Follow-up Tasks filtered to this campaign; "Pause campaign" (secondary) opens the `ConfirmDialog`.
- A "Message sequence" tab shows each step's sent/delivered/replied counts and next run times.
- Drill-down: any bar or table row opens the patient's profile or referral detail.

**States:** a Draft campaign opened here redirects to the builder; a Completed campaign hides Pause and shows a final summary `InsightCard` ("Conversion 70.0% beat the 60% target").

---

### 3.11 Feedback and Satisfaction — `/app/crm/feedback`

**Purpose:** collect surveys and NPS, and report satisfaction trends, with detractor follow-up (source feature: Feedback and Satisfaction Tracking).

**Layout:** PageHeader ("Feedback and Satisfaction", primary "New survey"), `Tabs`: **Dashboard · Responses · Surveys · Detractor follow-up** (with a `CountBadge`).

**Dashboard tab:**

```
KPI row: NPS +52 ▲3 │ Responses 214 (31% rate) │ Avg satisfaction 4.6 / 5 │ Promoters 66% · Passives 20% · Detractors 14%
┌ NPS trend (LineChart, 12 weeks, target +50) ─────────┬ Score distribution (DonutChart: promoters/passives/detractors) ┐
├ NPS by dimension (BarChart: provider, location, visit type, channel; tabs) ─┬ Top themes from comments (tag cloud + counts: Wait time, Staff friendliness, Scheduling ease, Billing) ┤
└────────────────────────────────────────────────────────────────────────────┴───────────────────────────────────────────────────────────┘
```

Filters: date range, survey, provider, location, visit type, specialty. "Compare to previous period" toggle. Every chart has a "View as table" toggle and click-to-drill into Responses.

**Responses tab:** `DataTable` with columns Patient (masked when not permitted), Survey, Visit / referral, Provider, Date, NPS score with `StatusBadge` (Promoter, Passive, Detractor), Satisfaction (stars), Comment preview, Sentiment tag (Positive / Neutral / Negative, derived by simple keyword rules), Follow-up status, and `ActionMenu`. Row click opens a `Drawer` (560px): all answers, full comment, visit context, patient contact preferences, and actions **Create follow-up**, **Reply** (opens the composer), **Mark reviewed**. Export CSV/PDF.

**Surveys tab:** `DataTable` of survey definitions (name, type, trigger, channel, responses, response rate, status Active / Draft). Row → **Survey builder** (`Modal xl`, three panes):

| Pane | Content |
|------|---------|
| Question list (left) | Ordered, drag to reorder; "+ Add question" menu: NPS (0 to 10), Star rating (1 to 5), CSAT (5-point emoji scale), Multiple choice, Checkboxes, Yes/No, Short text, Long text |
| Question editor (center) | Question text*, helper text, required toggle, options (for choice types), conditional logic ("Show if NPS ≤ 6 → ask 'What went wrong?'") |
| Settings and preview (right) | Name*, Trigger* (After visit +24h, After referral visit, After discharge, After call, Manual), Channel (SMS link / Email / Portal), Reminder (after 3 days), Anonymous toggle, thank-you message, detractor threshold (default ≤ 6), phone-frame preview with a score-selection simulation |

Primary: "Publish survey" (drafts can be saved). Seeded: "Post-visit satisfaction" (`SRV-001`, NPS + CSAT + comment), "Referral experience" (`SRV-002`), and "Discharge follow-up" (`SRV-003`).

**Detractor follow-up tab:** a work queue of responses with score ≤ 6: Patient, Score, Comment, Provider, Received, Due (1 business day), Owner, Status (Open, Contacted, Resolved, No action). **Recover (drawer)** records Contact outcome, Root-cause tag (Wait time, Staff, Billing, Clinical, Scheduling), Resolution notes, "Patient satisfied after contact" toggle, and "Create improvement note" (for the admin). Resolving updates the row to Resolved and the dashboard "Recovered detractors" counter.

**Result of submitting a survey (simulated patient):** the demo survey link opens "Patient view (demo)" in a `Modal xl` so a reviewer can answer as the patient; the submitted response appears in Responses within seconds and updates the NPS and trend charts.

**States:** surveys with zero responses show an `EmptyState` with a "Send survey" action; small-sample warning "Fewer than 30 responses — trend may be unstable" appears as an `InlineAlert`.

---

## 4. End-to-end workflow in the UI — "Referral Conversion Campaign"

The Scenario Launcher seeds the 39 other referrals of batch `CMP-0042` and Hannah Lee at Step 1. The mock clock starts Mon, Dec 7, 2026 · 9:00 AM and is advanced by the Scenario Guide's "Advance time" button when a step needs it.

| Source step | Screen and exact interaction | Visible result |
|-------------|------------------------------|----------------|
| 1. PCP refers a patient to Orthopedics; CRM creates an open referral record | As **Physician (Dr. Lisa Chen)**: **+ New → New referral** (or Referrals → **New referral**). Patient **Hannah Lee**, direction Outbound, receiving **Dr. Paul Ortiz, Summit Orthopedics**, specialty Orthopedics, reason "Right knee pain, suspected meniscal tear", ICD-10 M25.561, urgency Routine, "Create follow-up if not scheduled in 7 days" on → **Create referral** | Toast "Referral REF-40217 created"; card appears in **Requested** on the Referrals board with SLA chip "24h left"; Hannah's profile Timeline shows "Referral created"; Hannah is added to campaign `CMP-0042` |
| 2. Automated SMS invites the patient to schedule with Orthopedics | Same modal had "Send SMS invite now" on. As **Front desk (Maria Lopez)**: Communications → **Outbox** → open the Hannah Lee message | SMS "Hi Hannah, Dr. Chen referred you to Dr. Paul Ortiz at Summit Orthopedics for your knee. Pick a time: {{scheduling_link}} Reply STOP to opt out." goes Queued → Sent → **Delivered**; the referral moves to **Contacted**; about 20s later an inbound reply "YES" appears in Inbound and the sidebar badge increments |
| 3. Patient schedules; CRM marks referral as Accepted/Scheduled | Open **Referral Detail** for REF-40217 → **Schedule** → choose **Thu Dec 10 · 10:30 AM** in the `SlotPicker` (or open "Patient view (demo)" from the scheduling link and confirm there) → **Confirm appointment** | Referral moves to **Scheduled** on the board; appointment `APT-552340` appears on the Practice schedule for Dr. Ortiz; the 7-day timer stops; confirmation SMS is logged; time-to-schedule on this referral shows 0.3 days |
| 4. After visit, CRM sends a satisfaction survey | Open the Practice schedule (`/app/practice/schedule`, as Front desk at Summit Orthopedics) and mark the appointment **Completed**; in the Scenario Guide click **Advance time → Dec 11, 9:00 AM** | Referral moves to **Visit completed**; the "Post-visit survey" rule sends survey `SRV-002` by SMS (visible in Outbox); open **Patient view (demo)** and submit NPS **9** with the comment "Quick and easy." The response appears in Feedback → Responses as a **Promoter**, and the referral Timeline shows "Survey completed" |
| 5. If no appointment in 7 days, follow-up task is assigned to a coordinator | Switch the Scenario Guide clock to **Dec 14**, then open **Follow-ups** → **Run rules now** | For the 12 batch referrals still Requested or Contacted after 7 days, the "No appointment in 7 days" rule creates 12 coordinator call-back tasks (High priority, assigned to the Coordinator pool); toast "Rules evaluated · 12 call-back tasks created"; Hannah's referral, already scheduled, creates no task; the tasks also appear in global My Tasks |
| 6. Campaign dashboard shows conversion rate and average time-to-schedule | Open **Campaigns → Ortho Referral Conversion — Dec 2026** (Campaign Performance), or the CRM Dashboard KPIs | KPIs show **Audience 40, Scheduled 28, Conversion 70.0%, Avg time-to-schedule 2.8 d**, and 12 recipients flagged "Call-back needed"; funnel Referred 40 → Scheduled 28 → Visit completed 19 |

## 5. Practical example demo script — 40 specialist referrals, 28 scheduled, 12 flagged for call-back

1. Open **CRM Dashboard** at Sunrise Family Clinic: referral conversion 70.0%, time-to-schedule 2.8 days, 12 flagged for call-back.
2. Open **Referrals → Board**: the 40 referrals of the Orthopedics batch are spread over Requested 5, Contacted 7, Scheduled 9, Visit completed 8, and Closed 11 (the 28 scheduled-or-later plus the 12 still open). Switch to **List** and apply the saved view **Flagged for call-back**: 12 rows, each with the SLA chip "Overdue".
3. Open **Campaigns → Ortho Referral Conversion — Dec 2026**: the funnel shows 40 referred, 28 scheduled; the Recipients table filtered by the Flag column lists the 12 with reasons (7 No response to SMS, 3 Unable to reach, 2 Insurance question).
4. Select all 12 → **Create call-back tasks** (or open **Follow-ups → Referral call-backs**, where the rule already created them) → open the first task in the drawer → **Log call** with outcome "Reached — scheduled" → **Schedule** an appointment; the referral moves to Scheduled and the Dashboard conversion rises (70.0% → 72.5%, 29 of 40).
5. Open **Feedback → Dashboard** to see NPS +52 and the Detractor follow-up tab (two open items from the batch's completed visits).

## 6. Mock data

| Entity | Seed |
|--------|------|
| Patients in CRM | The 500 detailed patients plus aggregates; each has preferences, consent per channel, engagement score, and tags. Scenario patient **Hannah Lee** (44 F, `MRN-118455`, mobile (555) 014-3318, PCP Dr. Lisa Chen, Sunrise Family Clinic, prefers SMS, evenings, consent SMS/Email/Call all granted) |
| Referrals | 63 total: the 40-referral Orthopedics batch `REF-40201` to `REF-40240` (to Dr. Paul Ortiz, Summit Orthopedics; created Nov 24 to Dec 7; 28 scheduled or later, 12 open and flagged, `REF-40217` = Hannah Lee), plus 23 others (Cardiology, GI, Dermatology, Physical Therapy; 3 Declined / Lost) and a handful inbound for Summit Orthopedics |
| Messages | About 1,200 historical (SMS 70%, email 25%, call tasks 5%); delivery receipts and a few seeded failures (numbers ending `0000`); 14 unread inbound replies |
| Message templates | 18 (Referral invite, Appointment reminder, Recall, Post-visit survey, No-show recovery, Preventive care, Education, and so on) with English and Spanish variants for 6 |
| Calls | 42 logged calls in the last 30 days with outcomes |
| Follow-up tasks | 96 (12 open from the call-back rule, 9 due today, 3 overdue); rules per section 3.7; Coordinator pool = Maria Lopez and two seeded coordinators. The baseline seed already contains the 12 call-back tasks (used by the practical example); the Scenario Launcher removes them at Step 1 so the "Run rules now" step in section 4 creates them live |
| Campaigns | `CMP-0042` Ortho Referral Conversion (Running), `CMP-0039` AWV Recall — Summit ACO (audience 850 from the ACO care-gap list; progress mirrors module 12), `CMP-0037` Colorectal Screening Reminder, `CMP-0035` Diabetes Education Series, `CMP-0031` Flu Shot Recall (Completed), 2 drafts. A/B variants seeded on `CMP-0037` |
| Surveys | `SRV-001` Post-visit satisfaction, `SRV-002` Referral experience, `SRV-003` Discharge follow-up; 214 responses over 12 weeks (66% promoters, 20% passives, 14% detractors, NPS +52) with comments and sentiment |
| ID formats (new) | Campaign `CMP-NNNN`, Survey `SRV-NNN`, Communication `COM-NNNNN`, Task `TSK-NNNNN`; referral `REF-NNNNN` per the registry |
| Simulators | Delivery receipts 3–8s after send; an inbound reply (`YES`) about 20s after the demo referral invite; a campaign simulator adds replies and bookings over time; the Scenario Guide's "Advance time" moves the mock clock and runs the rules and survey triggers |

## 7. Feature coverage checklist

| Source feature | Where it lives in the UI |
|----------------|--------------------------|
| Patient Relationship Management — Maintain relationship profiles, preferences, and interaction history. | 3.2 Patient Relationships (engagement, consent, last interaction, saved views), 3.3 Relationship Profile (360°): left rail, Preferences and communication consent tab, interaction history Timeline, Referrals, Campaigns, Surveys, and Tasks tabs |
| Patient Communication — Send SMS/email/call outreach and log responses. | 3.4 Communications Hub: composer with templates and merge fields, Outbox with delivery status, Inbound replies with keyword handling, Calls tab and Log call modal with outcomes, Templates tab |
| Referral Management — Track inbound/outbound referrals from request through completion. | 3.5 Referrals (Kanban Requested → Contacted → Accepted/Scheduled → Visit completed → Closed, Declined/Lost lane, direction toggle, SLA timers, New referral modal), 3.6 Referral Detail (documents, timeline, schedule, close) |
| Patient Follow-up — Create and monitor follow-up tasks after visits or outreach. | 3.7 Follow-up Tasks (list/board, rule "No appointment in 7 days" → coordinator task, rules panel, completion outcomes), task creation from profiles, referrals, and surveys; global My Tasks |
| Patient Engagement Campaigns — Run targeted campaigns for recalls, education, and preventive care. | 3.8 Campaigns, 3.9 Campaign Builder (audience from cohorts and care-gap lists, channel and sequence, message, A/B, schedule, compliance and opt-out), 3.10 Campaign Performance (funnel, conversion, time-to-schedule) |
| Feedback and Satisfaction Tracking — Collect surveys/NPS and report satisfaction trends. | 3.11 Feedback and Satisfaction (survey builder, NPS dashboard, responses, trends, detractor follow-up), post-visit survey rule in 3.7, Surveys tab in 3.3, dashboard NPS in 3.1 |

## 8. Acceptance criteria

- [ ] The CRM Dashboard shows referral conversion, time-to-schedule, campaign performance, and NPS; every KPI and chart drills into the matching filtered page.
- [ ] Patient Relationships lists engagement, channel preference, and per-channel consent; the 360° profile shows the interaction Timeline, referrals, campaigns, surveys, tasks, and editable preferences with audited consent changes.
- [ ] The composer enforces consent, quiet hours, opt-out text, and SMS segment counting; merge fields resolve in the live preview; unknown fields are flagged.
- [ ] Sent messages move Queued → Sent → Delivered; failed messages show the critical badge with a reason and can be resent; inbound `YES` and `STOP` replies behave as specified.
- [ ] Calls can be logged with each listed outcome and optionally create a follow-up task; the call appears in the profile Timeline.
- [ ] The Referral board has the columns Requested, Contacted, Accepted/Scheduled, Visit completed, Closed, plus a Declined/Lost lane; guarded drag rules, SLA timers, and inbound/outbound toggles work.
- [ ] Scheduling a referral creates an appointment on the Practice schedule, stops the SLA timer, and updates the board; completing the visit in Practice moves the referral to Visit completed and queues the survey.
- [ ] Referral Detail supports document upload and preview, timeline, communications, and closing with an outcome.
- [ ] "Run rules now" creates coordinator call-back tasks for referrals with no appointment after 7 days; those tasks appear in Follow-up Tasks and in global My Tasks.
- [ ] The Campaign Builder completes six steps with audience from a cohort or care-gap list, channel sequence, A/B test, schedule, and a compliance checklist that blocks launch on errors.
- [ ] Campaign Performance shows the funnel, conversion rate, average time-to-schedule, A/B comparison, and a recipients table with call-back flags.
- [ ] The survey builder creates and publishes surveys; the NPS dashboard, responses, and trends update after a demo survey is submitted; detractors (score ≤ 6) create tasks and appear in the Detractor follow-up queue.
- [ ] The Scenario Launcher runs "Referral Conversion Campaign" end to end, ending with 40 referrals, 28 scheduled, 70.0% conversion, and 12 flagged for call-back.

## 9. Advanced capabilities

Every page in this module meets the [Advanced Experience Standard](../foundation/09-advanced-experience-standard.md): universal capabilities U1–U15 and the requirements of its archetype. The table adds the module-specific advanced features on top of section 3.

**Module-wide:** engagement score and next-best-action on every relationship (labeled "Predicted"); consent and channel preferences enforced on every outreach (blocked sends explain why); unified communication history across SMS, email, call, portal, and letters.

| Page | Advanced functionality | Advanced UI |
|------|------------------------|-------------|
| 3.1 CRM Dashboard | Referral leakage and conversion with targets; campaign ROI; NPS trend with comparison; at-risk relationships | Funnel with drill; KPI targets; insight strip with actions |
| 3.2 Patient Relationships | Segments with live counts; engagement score; churn risk; bulk add to campaign | Saved views; score chips; row expansion with last touch and next action |
| 3.3 Relationship Profile (360°) | Journey timeline across all modules; preferences and consents; household and caregiver links; next-best-action | 360° header with score ring; related-records rail; activity with filters |
| 3.4 Communications Hub | Omnichannel inbox with routing and SLAs; templates with merge fields; AI-drafted replies (labeled); call logging with outcomes | Two-pane conversation workspace; SLA chips; channel icons |
| 3.5 Referrals | Leakage detection (referred out of network); auto-assignment; SLA from referral to scheduled; bulk call-back list | Kanban with WIP limits and aging; board / table toggle; group by specialty |
| 3.6 Referral Detail | Closed-loop tracking (scheduled, seen, report received); document exchange with the specialist; reminder cadence | Status pipeline with next step; document preview; activity |
| 3.7 Follow-up Tasks | Task cadences and templates; workload balancing; overdue escalation; bulk reassign | Group by owner; SLA chips; inline edit |
| 3.8 Campaigns | Campaign calendar; status and performance at a glance; clone campaign | Card / table toggle; sparklines; calendar view |
| 3.9 Campaign Builder | Audience builder with live count; A/B variants; send-time optimization (simulated); consent and frequency-cap checks; draft autosave | Preview panel per channel and device; live audience counter; conditional steps |
| 3.10 Campaign Performance | Attribution to appointments and revenue; A/B results with significance; cohort follow-through | Animated funnel; variant comparison; drill to recipients |
| 3.11 Feedback and Satisfaction | Sentiment and topic analysis of comments (labeled AI); detractor recovery workflow; NPS by location and provider | NPS gauge; topic chips; service recovery board |

**Additional acceptance criteria**

- [ ] No outreach is sent to a patient whose consent or channel preference forbids it, and the builder shows how many were excluded and why.
- [ ] Campaign results attribute scheduled appointments back to the campaign and variant.
