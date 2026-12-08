# Module 17 — Healthcare AI Solutions

> Source: reference document section 17. Healthcare AI helps with clinical documentation, clinical questions, coding, risk prediction, insight generation, patient support, and data analysis, always under human oversight: AI produces drafts and suggestions, and people review, edit, accept, or reject them before anything reaches the record, a claim, or a patient.

Foundation documents apply to every page here: [design system](../foundation/02-design-system.md), [components](../foundation/03-component-library.md), [shell and routes](../foundation/04-app-shell-navigation-and-routing.md), [mock data](../foundation/05-mock-data-and-frontend-state.md), [motion](../foundation/07-motion-and-animation.md), [responsive](../foundation/08-responsive-design.md).

---

## 1. Module summary

| Item | Value |
|------|-------|
| Route base | `/app/ai` |
| Sidebar group / icon | Platform / `Sparkles` |
| Primary roles | Physician (ambient scribe, assistant, insights), Nurse (assistant, insights, patient support escalations), Biller / Coder (coding assistance), Care manager (risk prediction, insights), ACO analyst and Executive (data analysis), Super admin and Privacy officer (AI governance) |
| Default facility | Sunrise Family Clinic (`FAC-SFC`) for documentation and coding; organization-wide for risk, insights, patient support, analysis, and governance |
| Sidebar pages | AI Hub · Documentation · Assistant · Coding · Risk · Insights · Patient Support · Data Analysis · Governance |
| Badges | Documentation (drafts awaiting my review), Coding (encounters in my queue), Insights (new for me), Patient Support (open escalations) |
| Permissions | `ai:scribe`, `ai:assistant`, `ai:coding`, `ai:risk`, `ai:insights`, `ai:support-admin`, `ai:analysis`, `ai:governance` |
| Simulation | Every AI output is pre-scripted per scenario and streamed by the mock engine (30ms per token) with fixed confidence scores; no real model is called. Governance labels each model "Demo model — simulated output" |

---

## 2. Page map

| # | Page | Route | Features covered | Roles |
|---|------|-------|------------------|-------|
| — | Human oversight conventions | (used by every page) | All seven | All AI users |
| 3.1 | AI Hub | `/app/ai` | All (overview) | All AI users |
| 3.2 | AI Documentation Sessions | `/app/ai/scribe` | AI Medical Documentation | Physician, Nurse |
| 3.3 | Ambient Scribe Session | `/app/ai/scribe/:sessionId` | AI Medical Documentation | Physician |
| 3.4 | AI Clinical Assistant | `/app/ai/assistant` | AI Clinical Assistant | Physician, Nurse, Care manager, Pharmacist |
| 3.5 | Coding Assistance Queue | `/app/ai/coding` | Automated Medical Coding Assistance | Biller / Coder |
| 3.6 | Coding Review | `/app/ai/coding/:encounterId` | Automated Medical Coding Assistance | Biller / Coder |
| 3.7 | Patient Risk Prediction | `/app/ai/risk` | Patient Risk Prediction | Care manager, Physician, ACO analyst |
| 3.8 | AI Clinical Insights Feed | `/app/ai/insights` | AI-Based Clinical Insights | Physician, Nurse, Care manager |
| 3.9 | Automated Patient Support | `/app/ai/patient-support` | Automated Patient Support | Nurse, Front desk, Super admin (knowledge base) |
| 3.10 | Healthcare Data Analysis | `/app/ai/analysis` | Healthcare Data Analysis | ACO analyst, Executive, Hospital admin |
| 3.11 | AI Governance | `/app/ai/governance` | All seven (oversight, models, usage) | Super admin, Privacy officer, clinical AI committee |

---

## 3. Page specifications

### Human oversight conventions — module-specific components (used by every page)

**Rule:** AI output never enters the legal medical record, an order, a claim, a patient-facing message, or a care program without a named person's explicit action. Every accept, edit, reject, override, dismiss, or snooze writes an entry to the Human Review Log (3.11) and an audit event (module 19).

| Component | Look and behavior |
|-----------|-------------------|
| `AiDraftLabel` | Chip with `Sparkles`: "AI draft · Not reviewed" (warning tone, Pending Review). After review it becomes "Reviewed by Dr. Anil Rao · Dec 7, 2026 · 10:52 AM" (success tone). AI-generated text blocks carry a 2px `--primary-200` left rule until accepted |
| `ConfidenceMeter` | Five-segment bar plus number and text: **High** ≥ 0.85, **Medium** 0.60–0.84, **Low** < 0.60. Low uses the warning tone with "Needs attention"; it is never shown in the critical style and never preselected |
| `ReviewActions` | Accept · Edit (or Modify) · Reject. Reject requires a reason (Incorrect, Not supported by documentation, Not clinically relevant, Duplicate, Other + text). Keyboard shortcuts A / E / R on focused items |
| `ProvenanceChip` | `Info` icon and "CareSuite Scribe v2.3 · Dec 7, 10:41 AM". Popover: model and version, prompt template ID, input sources with links (transcript, chart sections, knowledge articles), generation time, reviewer and review time |
| `StreamingText` | Token-by-token rendering with a blinking caret, "Stop generating" button, and a polite live region that announces "Draft section complete" rather than each token |
| `EvidenceHighlight` | Links generated items to the source spans they came from. Hovering an item highlights its spans (`--primary-50` background with a 2px underline); clicking a span highlights every item that used it |
| `AiFeedback` | Thumbs up / down, reason chips (Inaccurate, Incomplete, Not useful, Unsafe), free text, and "Report a problem" (creates an issue in Governance → Monitoring) |
| Safety footer | On every AI surface: "AI-generated content can be incorrect. Review before use. Not a substitute for clinical judgment." |

---

### 3.1 AI Hub — `/app/ai`

**Purpose:** one place to see what AI is doing for this user and what needs their review.

**Entry points:** sidebar "Healthcare AI → AI Hub", Home quick-launch tile.

**Layout:**

```
PageHeader: AI Hub   Human review required for all AI output                       [Open assistant] [Start ambient session ▸primary]
┌ KPI row ────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ Notes drafted (7 days) 214 │ Avg draft time 28 s │ Draft acceptance 91% │ Coder touch-time 2.1 min (was 6.4) │ Routed to CCM 37 │ Self-service 72% │
├───────────────────────────────────────────────┬──────────────────────────────────────────────────────────────────────┤
│ Needs your review (tabbed: Drafts 2 ·          │ Feature tiles (7): Documentation · Assistant · Coding · Risk ·       │
│ Coding 6 · Insights 4 · Escalations 1)         │ Insights · Patient Support · Data Analysis (icon, counter, Open)     │
├───────────────────────────────────────────────┼──────────────────────────────────────────────────────────────────────┤
│ Recent AI activity (ActivityFeed)              │ Oversight summary: accepted / edited / rejected this week (stacked    │
│                                                │ bar) · link "AI Governance"                                          │
└───────────────────────────────────────────────┴──────────────────────────────────────────────────────────────────────┘
```

**Components and behavior:**

- `KpiCard` × 6; the tiles and KPIs shown depend on role (a coder sees coding KPIs first; a care manager sees risk and insights).
- **Needs your review**: compact `DataTable` per tab. Drafts → 3.3, Coding → 3.6, Insights → 3.8 with the card focused, Escalations → 3.9 Escalation queue.
- **Start ambient session** (physician only) opens the New session modal (3.2). Other roles see "Open assistant" as the primary action.

---

### 3.2 AI Documentation Sessions — `/app/ai/scribe`

**Purpose:** list every ambient or prompt-based documentation session and its draft status (source feature "AI Medical Documentation").

**Entry points:** sidebar "Documentation", AI Hub, EHR Clinician Home "Start ambient note" on a scheduled patient row, the EHR Note Editor "AI scribe" toggle (inline capture inside the editor, module 02; the same session is listed here and opens in 3.3), Telehealth Virtual Visit Room "AI scribe" toggle (consent is captured verbally in the room).

**Layout:** PageHeader (primary "New session"), KPI strip (Sessions today 9 · Awaiting review 2 · Signed today 6 · Median time to sign 3m 40s), saved views: Today · Awaiting my review · Signed · Discarded.

**Columns:**

| Column | Content |
|--------|---------|
| Session | `AIS-20461` (monospace) |
| Patient | `PatientCell` |
| Encounter | `ENC-781455` · Follow-up · 10:30 AM |
| Provider | `ProviderCell` |
| Mode | `Tag`: Ambient / Clinician prompt |
| Consent | `StatusBadge`: Signed (verbal or signed consent captured), Pending, or a neutral "Declined" tag |
| Duration | Recording length (12:40) |
| Draft status | `StatusBadge`: In Progress (recording), Pending Review (draft ready), Awaiting Signature, Signed, Discarded (neutral) |
| Edit rate | Share of draft words changed by the clinician (12%) |
| Time to sign | From draft ready to signature |

**New session modal (`md`):** Patient* (`PatientSearch`, defaults to the provider's next appointment), Encounter* (`Select` of today's encounters for that patient), Mode* (`RadioCards`: **Ambient recording** "Listen to the visit and draft a note" / **Clinician prompt** "Draft from my typed or dictated summary"), Note template* (SOAP progress note, History and physical, Procedure note, Telehealth visit), Specialty style (Internal Medicine default). Primary "Start session" → `/app/ai/scribe/:sessionId` at the Consent stage (ambient) or the Prompt stage (prompt mode).

**Row actions (`ActionMenu`):** Open, Open note in EHR (signed only), Discard draft (`ConfirmDialog`, reason required).

---

### 3.3 Ambient Scribe Session — `/app/ai/scribe/:sessionId`

**Purpose:** capture the visit with consent, draft a structured SOAP note, let the clinician review and edit it against the transcript, and sign it to the EHR.

**Layout frame:** `PatientBanner` (Robert Hayes · 69 y · M · `MRN-120412` · PCP Dr. Rao · Medicare), then a `StatusPipeline`: **Consent → Record → Draft → Review → Sign**. The header shows the session ID, encounter, provider, and the stage's single primary action.

**Stage 1 — Consent (`ConsentCapture` card, centered, 640px):**

| Field | Behavior |
|-------|----------|
| Consent script | Read-only text to read aloud: "I use an AI assistant that listens to our conversation to help write my note. The recording is used only to draft the note and is deleted after I sign it. Is that okay with you?" Available in English and Spanish |
| Consent method* | `RadioGroup`: Verbal consent (clinician attests) · Signed on device (`SignaturePad`) · Patient declined |
| Interpreter used | `Toggle`; when on, interpreter name |
| Retention notice | Read-only from Governance policy: "Audio deleted after note is signed" |

Primary "Record consent and continue". Result: consent saved with timestamp, an audit event, and an entry in the patient's consents (visible in `/app/security/privacy` and the EHR Documents tab). "Patient declined" disables recording and offers "Switch to clinician prompt mode".

**Stage 2 — Record:**

```
Header: AIS-20461 · ENC-781455 · Follow-up · Dr. Anil Rao      ● REC 06:42     [Pause] [Mark sensitive] [End and draft ▸primary]
┌ Recording (left 40%) ───────────────────────────┬ Live draft (right 60%) ─────────────────────────────────────┐
│ ▂▅▇▃▆▂▇▅▃▂ waveform (animated, level meter)      │ AI draft · Not reviewed        Template: SOAP progress note │
│ Consent ✓ Verbal · 10:31 AM                      │ S  69-year-old man with COPD and chronic systolic heart     │
│ Mic: Built-in microphone ▾   Demo speed 1x 4x 8x │    failure presents with two weeks of worsening dyspnea…▌   │
│ ── Live transcript (auto-scroll) ──              │ O  (waiting for exam findings)                              │
│ 10:32 Dr. Rao   How has your breathing been?     │ A  —                                                        │
│ 10:32 Patient   Worse. I get winded on the stairs│ P  —                                                        │
│ 10:33 Patient   I've been using my inhaler four… │                                                             │
└──────────────────────────────────────────────────┴─────────────────────────────────────────────────────────────┘
```

- The waveform animates from the real microphone level when the browser grants access (`getUserMedia`, audio is never stored); otherwise it animates from a simulated signal with an `InlineAlert` "Microphone unavailable — using demo audio".
- The timer counts up; a red recording dot and "REC" label stay visible while recording. **Pause** stops the timer and the transcript ("Paused" warning badge); **Resume** continues.
- The **live transcript** is the pre-scripted 12:40 visit conversation, played back with timestamps and speaker labels (Clinician / Patient; labels are editable). "Demo speed" replays it at 1x, 4x, or 8x.
- **Mark sensitive** marks the current transcript segment as excluded (strikethrough, "Excluded by clinician"); excluded text is never used in the draft.
- The **live draft** streams section by section as the conversation progresses, with `AiDraftLabel` on top.

**Stage 3 — Draft:** after **End and draft**, a progress card shows "Finalizing note… 0:22" with section checkmarks (Subjective ✓, Objective ✓, Assessment ✓, Plan ◐, Patient instructions ○), then "Draft ready in 0:28" and the page moves to Review.

**Stage 4 — Review (side-by-side):**

```
Header: Review draft · Edit rate 0%                     [Show changes] [Regenerate ▾] [Save as unsigned draft] [Sign to EHR ▸primary]
┌ Transcript (left 40%, searchable) ───────────────┬ Draft note (right 60%, editable) ─────────────────────────────────┐
│ 10:33 Patient  I've been using my inhaler four   │ SUBJECTIVE                         [Accept ✓] [Edit] [Reject]     │
│ times a day…   ← highlighted (evidence for S-3)  │ …albuterol use increased to 4 times daily.³                       │
│ 10:35 Dr. Rao  Your weight is up three pounds…   │ No fever or chills.  ⚠ Unsupported — verify                        │
│                                                  │ OBJECTIVE  BP 142/86, HR 92, RR 20, SpO2 92% RA…                  │
│ Speaker filter ▾   Search transcript             │ ASSESSMENT / PLAN …                                               │
│                                                  │ Extracted: Problems (3) · Med changes (2) · Suggested orders (2)  │
└──────────────────────────────────────────────────┴───────────────────────────────────────────────────────────────────┘
```

- **Evidence highlighting:** each draft sentence ends with a small evidence marker. Hovering a sentence highlights its transcript lines and scrolls the transcript; clicking a transcript line highlights every sentence that used it. Sentences with no supporting transcript or chart evidence show a warning tag "Unsupported — verify" and must be edited, accepted explicitly, or deleted before signing.
- **Per-section `ReviewActions`:** Accept, Edit (rich text, inline), Reject (section cleared; "Regenerate section" or write manually). **Regenerate ▾** offers "More concise", "More detailed", "Patient-friendly instructions", and a free-text instruction; regenerated text streams in and is again unreviewed.
- **Show changes** toggles a `DiffView` of the original AI draft versus the current text; the header shows the live **Edit rate**.
- **Insert from chart** menu (in Edit mode): last vitals, active meds, problem list, recent results (for example "Echo Sep 2026: EF 35%"); inserted items are tagged "From chart".
- **Extracted items panel:** Problems (with suggested ICD-10 for reference only), Medication changes (furosemide 20 → 40 mg daily; prednisone 40 mg daily × 5 days), **Suggested orders** (BMP, BNP) each with "Queue in EHR order entry", which opens EHR order entry with CDSS checks; nothing is ordered automatically. Follow-up (1 week) with "Book" (opens the Practice booking modal).
- **Patient instructions** section (optional) can be sent to the Patient Portal after-visit summary once signed.

**Stage 5 — Sign:** **Sign to EHR** is enabled when every section is Accepted or Edited and no "Unsupported" flag remains. The sign modal (`md`) shows the final note preview, the attestation checkbox* "I reviewed and edited this AI-assisted draft and it accurately reflects the encounter", and the stored signature (`SignaturePad` from My Profile). Primary "Sign note". Results:

- The note is filed in the EHR (`/app/ehr/patients/:patientId/notes/:noteId`) as **Signed** with an "AI-assisted" `Tag` and a provenance footer (model, version, session ID, reviewer).
- The session audio is marked deleted ("Audio deleted Dec 7, 10:53 AM per policy").
- A Coding Assistance Queue item is created for `ENC-781455` (status Open) and the readmission model re-scores the patient. Signing a note in the EHR Note Editor or closing the encounter there has the same effect.
- Toast: "Note signed and filed to EHR · Coding suggestions ready · Open coding".

"Save as unsigned draft" files the note to the EHR note editor as a draft and adds it to the Clinical Inbox "Unsigned notes".

**Clinician prompt mode:** the Record stage is replaced by a prompt panel: a `Textarea` (with a simulated dictation mic button) and quick-insert chips (Vitals, Meds, Problems). Seeded prompt: "69M COPD + CHF f/u. DOE worse 2 wk, 2-pillow orthopnea, wt +3 lb, albuterol 4x/d. Crackles, wheeze, 1+ edema. Neb in clinic. Lasix 20→40 × 5d, pred 40 × 5d, BMP/BNP, daily wts, f/u 1 wk, refer CCM." **Generate draft** streams the SOAP note; Review and Sign are identical, with evidence linked to the prompt text and chart instead of a transcript.

**States:** if the mock engine "fails" (simulate errors), the Draft stage shows `ErrorState` "Draft generation failed" with Retry; the transcript is preserved.

---

### 3.4 AI Clinical Assistant — `/app/ai/assistant`

**Purpose:** answer workflow and clinical questions using approved knowledge and chart context (source feature "AI Clinical Assistant"), with citations for every answer.

**Layout (full page):**

```
PageHeader: AI Clinical Assistant                                                      [New conversation ▸primary]
┌ Conversations (240px) ┬ Chat (center) ────────────────────────────────────────────┬ Context (320px) ─────────────┐
│ Today                 │ ⚠ Answers come only from approved sources and the chart.  │ Patient: Robert Hayes ✕       │
│ • COPD exacerbation…  │   Verify before acting. Not for emergencies.              │ Chart sources: ☑ Problems     │
│ • TCM billing rules   │                                                           │ ☑ Medications ☑ Notes ☑ Results│
│ Yesterday             │ You: What follow-up does our COPD guideline recommend…    │ ☑ Vitals                       │
│ • Prior auth for MRI  │ AI: Per the approved COPD Exacerbation guideline [1],…    │ Knowledge: ☑ CDS guidelines   │
│                       │     Robert Hayes's last SpO2 was 92% on room air [2]…     │ ☑ Formulary ☑ Policies         │
│                       │     Sources (3) ▾   ⧉ Copy  ↳ Insert into note  Helpful? Y/N     │ Chart access is audited        │
│                       │ Suggested: [Summarize last 3 visits] [Med changes today]  │                                │
│                       │ [ Ask a question…                               ] [Send]  │                                │
└───────────────────────┴───────────────────────────────────────────────────────────┴───────────────────────────────┘
```

**Components and behavior:**

- **Suggested prompts** (role-based chips): "Summarize Robert Hayes's last 3 encounters", "What changed in his medications today?", "What follow-up does our COPD exacerbation guideline recommend?", "What are the TCM contact and visit timing requirements?", "How do I request prior authorization for a lumbar MRI with Horizon Health Plan?", "Is atorvastatin on our formulary tier 1?".
- **Answers** stream with `StreamingText` and `AiDraftLabel`. Each claim carries a numbered citation chip; clicking opens the source in a `Popover` with the quoted excerpt and "Open source ↗" (guideline detail `/app/cds/guidelines/:guidelineId`, an EHR note, a result, a formulary entry `/app/pharmacy/drugs/:drugId`, or a policy document). A footer shows "Grounded in 3 approved sources" and the `ProvenanceChip`.
- **No approved source:** the assistant says "I couldn't find this in approved sources" and suggests who to ask (for example "Contact pharmacy for dosing questions"); it does not guess.
- **Guardrails:** emergency language ("chest pain right now") returns the emergency protocol card; requests to place orders, change records, or message patients are declined with a link to the right workflow.
- **Answer actions:** Copy, **Insert into note** (inserts into the open EHR note as an AI-labeled block that must be accepted in the editor), Create task, `AiFeedback`.
- **Context panel:** pin or remove the patient; toggle chart sections and knowledge sources. Adding chart context writes the audit event "AI assistant accessed chart context". Without `patients:read` the patient chip is masked and chart sources are disabled.

**Side panel version (every staff page):** a `Sparkles` "AI Assistant" icon button opens a 400px right panel (inline at `xl`, overlay below). It sits in the top bar on most pages and at the right end of the chart tab row on EHR chart routes (module 02). On patient-scoped pages (EHR chart, Care Record, HMS admission) it picks up the patient automatically ("Context: Robert Hayes · Chart" chip with ✕). In the EHR Note Editor it shares the right rail with the CDSS guideline panel as tabs "Guidelines | AI Assistant". It shows the same disclaimer, suggested prompts, citations, and "Open full page ↗"; the conversation carries over.

---

### 3.5 Coding Assistance Queue — `/app/ai/coding`

**Purpose:** give coders a worklist of signed encounters with AI-suggested ICD-10 and CPT codes for review (source feature "Automated Medical Coding Assistance").

**Layout:** PageHeader (primary "Review next"), KPI strip (In queue 38 · Fast lane 14 · Needs attention 9 · Avg touch-time 2.1 min vs 6.4 baseline · Accepted as suggested 87%), saved views: My queue · Fast lane (all codes ≥ 0.90, no edit flags) · Needs attention (any Low confidence or edit flag) · Queries pending · Sent to RCM.

**Columns:**

| Column | Content |
|--------|---------|
| Encounter | `ENC-781455` |
| Patient | `PatientCell` |
| Date of service | Dec 7, 2026 |
| Provider | Dr. Anil Rao |
| Visit type | Office follow-up |
| Payer | Medicare Part B |
| Suggested codes | `TagList`: I11.0 · I50.22 · J44.1 · +6 |
| Lowest confidence | `ConfidenceMeter` (0.57 Low) |
| Edit flags | Count with warning icon ("1 NCCI edit") |
| Status | `StatusBadge`: Open (new), In Review, Needs Info (query sent), Accepted, Sent |
| Age | Hours since the note was signed |
| Coder | Assignee (Jordan Blake) |

**Behavior:** row click opens Coding Review (3.6). **Review next** opens the oldest item in the current view and, after "Send to RCM", advances to the next. Bulk actions: Assign coder, Export. There is no bulk accept: every encounter is reviewed individually.

---

### 3.6 Coding Review — `/app/ai/coding/:encounterId`

**Purpose:** let the coder validate each suggested code against the supporting text in the signed note, then send validated codes to RCM.

**Layout:**

```
PatientBanner (Robert Hayes · Medicare Part B)
Header: Coding Review — ENC-781455 · Dec 7, 2026 · Dr. Anil Rao · Office visit       Touch time 01:48    [Send query] [Send to RCM ▸primary]
┌ Signed note (left 55%) ──────────────────────────┬ Suggestions (right 45%) ─────────────────────────────────────────────┐
│ …history of hypertension and chronic systolic     │ DIAGNOSES (ICD-10-CM)        drag to sequence                         │
│ [heart failure, EF 35%]₂ … [COPD exacerbation]₃   │ 1 I11.0  Hypertensive heart disease w/ HF   ▮▮▮▮▮ 0.93  A E R        │
│ …albuterol 2.5 mg nebulizer given in clinic₇₈     │ 2 I50.22 Chronic systolic (congestive) HF   ▮▮▮▮▮ 0.91  A E R        │
│ …former smoker, quit 2015₄                         │ 3 J44.1  COPD with (acute) exacerbation     ▮▮▮▮▯ 0.88  A E R        │
│                                                   │ 4 Z87.891 Personal hx of nicotine dependence ▮▮▮▮▯ 0.84 A E R        │
│ Highlight legend: hover a code to see its spans   │ 5 R06.02 Shortness of breath                ▮▮▯▯▯ 0.57 Low  A E R    │
│                                                   │ PROCEDURES (CPT / HCPCS)                                             │
│                                                   │ 6 99214  Office visit, established, moderate ▮▮▮▮▯ 0.81  A E R       │
│                                                   │ 7 94640  Inhalation treatment, nebulizer     ▮▮▮▮▮ 0.90  A E R       │
│                                                   │ 8 J7613  Albuterol inh. solution, 1 mg × 3   ▮▮▮▮▮ 0.86  A E R       │
│                                                   │ ⚠ Edit check: 94640 billed with an E/M on the same day; modifier 25  │
│                                                   │   required on 99214 when the E/M is significant and separate          │
│                                                   │ Claim preview: line → diagnosis pointers                              │
└───────────────────────────────────────────────────┴──────────────────────────────────────────────────────────────────────┘
```

**Components and behavior:**

- Each suggestion row shows the code, description, `ConfidenceMeter`, evidence count ("3 spans"), and an expandable rationale (for example I11.0: "ICD-10-CM guideline I.C.9.a: presume a causal relationship between hypertension and heart failure; sequence I11.0 first, then I50.22"). Hovering a row applies `EvidenceHighlight` to the note.
- **Accept** marks the row green ("Accepted by Jordan Blake"). **Modify** opens an inline editor: code `Combobox` (ICD-10 or CPT/HCPCS search), modifiers, units, diagnosis pointers, and reason*. **Reject** requires a reason (for R06.02: "Symptom integral to a confirmed diagnosis").
- **+ Add code** lets the coder add a code the AI missed; it is tagged "Coder-added".
- **Edit checks** (mock NCCI and medical necessity rules) re-run on every change; unresolved checks block sending.
- **Claim preview** card: CPT lines with units, modifiers, charge amount from the fee schedule, and diagnosis pointers (A–D), with drag-to-change pointers.
- **Touch time** counts while the page is focused and pauses when it is hidden; the final value is stored for the KPI.
- **Send query** opens a modal with templated documentation queries (for example "Please clarify the acuity of heart failure: acute, chronic, or acute on chronic") that are sent to the provider's EHR Clinical Inbox; the encounter status becomes Needs Info until the provider responds (the simulator answers after 60 seconds in demo mode).

**Send to RCM** is enabled when every suggestion is accepted, modified, or rejected and no edit check is open. Result: a charge appears in RCM Charge Capture (`/app/rcm/charges`) with codes 99214-25, 94640, J7613 × 3 and diagnoses I11.0, I50.22, J44.1, Z87.891, tagged "AI-assisted · Coder validated (Jordan Blake)"; the queue item becomes Sent; the Human Review Log records 6 accepted, 1 modified, 1 rejected; toast "ENC-781455 sent to Charge Capture · Touch time 1:48 · Next encounter".

**In RCM:** suggestions for charges that reach Charge Capture without a full Coding Review (for example a units correction on a J-code) appear there as `InsightCard`s with Accept / Dismiss (module 06); those decisions are written to the same Human Review Log and link back here via "Open in Coding Review".

---

### 3.7 Patient Risk Prediction — `/app/ai/risk`

**Purpose:** predict readmission, deterioration, or high-cost risk so teams can reach out early (source feature "Patient Risk Prediction"), with explanations and human routing decisions.

**Layout:** PageHeader (secondary "Thresholds", primary "Route selected to care management"), `Tabs` per model: **30-day Readmission** · **Deterioration (inpatient)** · **High Cost (12-month)**. Under the tabs: a model chip ("Readmission Risk v4.0 · scored nightly at 3:00 AM and when an encounter is signed"), KPIs (High risk 142 · New this week 18 · Routed 37 · Not reviewed 23), and a score distribution histogram with dashed threshold lines.

**Readmission columns:**

| Column | Content |
|--------|---------|
| Patient | `PatientCell` |
| Score | `RiskBadge` "High · 0.38" (tiers: Low < 0.20, Moderate 0.20–0.29, High ≥ 0.30) |
| Change | ▲ 0.05 since last score |
| Top factors | `TagList` of the top 3 factors |
| Last discharge | Date and facility |
| PCP / Care manager | Names, or "None" |
| Program | CCM / TCM / None |
| Review status | `StatusBadge`: Pending Review, Open (routed), Closed (already managed), Cancelled (dismissed) |

**Row click → Risk explanation drawer (720px):**

- A `Gauge` with the score and threshold bands, plus a 30-day `Sparkline` (0.33 on Nov 30 → 0.38 on Dec 7).
- **Explanation factors** (horizontal contribution bars from a 0.12 baseline): Admission for CHF exacerbation within 90 days (Sep 22, 2026) +0.08 · 2 ED visits in the last 6 months +0.06 · COPD exacerbation documented Dec 7 +0.05 · 11 active medications +0.04 · Lives alone, no caregiver on file +0.03 = **0.38**. Each factor links to its source record.
- Data used and freshness, a model card link (3.11), and the disclaimer "Risk scores support, not replace, clinical judgment."
- Actions: **Route to care management** (primary), Mark already managed, Dismiss (reason required: Not clinically at risk, Data error, Patient declined, Other). Dismissals are logged as overrides.

**Route to care management modal (`md`):** program* (`RadioCards`: CCM · TCM · Complex case management), care manager* (Grace Hall, RN), priority*, outreach due date*, note. Results: an `InsightCard` in the care manager's feed (3.8) and on My Caseload (`/app/care`), a patient risk alert in CDSS (`/app/cds/risk`), and a "Risk Tier" flag in the `PatientBanner`; toast "Robert Hayes routed to Grace Hall for CCM outreach".

**Thresholds drawer** (`ai:governance` or care management lead): a `Slider` per tier boundary with a live impact preview ("At ≥ 0.30: 142 patients flagged · care team capacity 120"), and the toggle "Automatically create an insight card for High risk" (on). Saving requires a reason and is logged in Governance.

**Other tabs:** Deterioration lists City General inpatients with a 0–100 index, 12-hour trend, and vital-sign factors (respiratory rate, SpO2, heart rate); its action is "Notify charge nurse" (creates a notification for the ward nurse). High Cost shows projected 12-month cost, cost drivers, and "Route to complex case management".

---

### 3.8 AI Clinical Insights Feed — `/app/ai/insights`

**Purpose:** summarize trends and highlight actionable findings from patient data (source feature "AI-Based Clinical Insights"), delivered as reviewable `InsightCard`s.

**Layout:** left filter column (240px): For (Me · My patients · Care management team · Population), Type (Risk, Lab trend, Vitals/RPM, Medication, Care gap, Utilization), Priority, Status (New, Accepted, Snoozed, Dismissed), patient search. Center: the feed sorted by priority then time. Top strip: New 12 · Accepted this week 31 · Acceptance rate 64% · Snoozed 5.

**InsightCard anatomy (module use):** title, patient chip (opens `PatientQuickView`), an AI summary sentence with `AiDraftLabel`, an evidence list of 2–4 bullets each linked to its source record, a suggested action, `ConfidenceMeter`, `ProvenanceChip`, "Why am I seeing this?" popover (model or rule, threshold, routing reason), and **Accept / Dismiss / Snooze** plus `AiFeedback`.

**Seeded cards:**

| Card | For | Suggested action |
|------|-----|------------------|
| "Robert Hayes — elevated 30-day readmission risk (0.38)" | Grace Hall (care management) | Enroll in CCM and complete outreach within 7 days |
| "Beatrice Bell — A1C rising 7.4% → 8.1% over 6 months; metformin increased to 1000 mg BID" | Dr. Rao | Recheck A1C in 3 months; consider diabetes education referral |
| "David Dunn — home BP averaging 168/98 over 3 days" | Dr. Grant | Review RPM readings and schedule a telehealth visit |
| "Sunrise Northside — 14 ED high utilizers without a care manager" | Care management team | Open the Analytics drill-down and assign outreach |

**Actions:**

- **Accept** opens the suggested action prefilled, never executing it silently: for Robert Hayes, a "Schedule outreach" modal (outreach type Call, date Dec 9, program CCM, assignee Grace Hall) that creates a Care Coordination task (`/app/care/coordination`) and a "Start CCM enrollment" link to `/app/care/enroll` with the patient prefilled. For clinicians, Accept opens a task or EHR order entry. The card then shows "Accepted by Grace Hall · task created".
- **Dismiss** requires a reason (Already addressed, Not clinically relevant, Incorrect data, Other). **Snooze** offers 1 day, 1 week, Until next visit, or a custom date; snoozed cards return as New.
- Feedback (thumbs and reasons) is stored per card and summarized in Governance.

---

### 3.9 Automated Patient Support — `/app/ai/patient-support`

**Purpose:** manage the patient-facing assistant (the Patient Portal "Need help?" chat) that answers FAQs and self-service requests, and route complex issues to staff (source feature "Automated Patient Support").

**Layout:** PageHeader (primary "New article"), KPI strip (Conversations today 146 · Self-service resolution 72% · Escalated 18% · Median staff response 22 min · Satisfaction 4.5/5), `Tabs`: **Conversations** · **Escalation Queue** · **Knowledge Base** · **Performance**.

**Conversations tab:** `DataTable`: conversation ID (`CHAT-204815`), patient, started, channel (Portal web / Portal mobile), detected intent (Billing, Appointments, Refills, Results, Technical, Clinical symptom), messages, outcome (`StatusBadge`: Completed for self-served, Open for escalated, Cancelled for abandoned), satisfaction, articles used. Row click → transcript drawer (560px) with chat bubbles, "Answered from KB-014 · Paying your bill" chips under bot replies, handoff markers, and staff replies; actions "Escalate to staff" and "Flag answer as wrong" (creates a review task on the article). Seeded: Carol Chambers asks "How do I pay my $45 copay?"; the assistant answers from KB-014 with a button to Pay Balance (`/portal/billing/pay`); outcome self-served, rating 5.

**Escalation Queue tab:**

| Column | Content |
|--------|---------|
| Escalation | `ESC-03318` |
| Patient | `PatientCell` |
| Reason | Red-flag symptom, Human requested, Billing dispute, Low-confidence answer, Refill exception, Appointment change outside rules |
| Priority | Urgent (critical badge "URGENT"), High, Normal |
| Routed to | Nurse triage, Front desk, Billing office, Pharmacy |
| SLA | Countdown ("Due in 12 min"); breached shows the critical badge "OVERDUE" |
| Status / Assignee | Open, In Progress, Closed; staff name |

- **Red-flag handling:** when a patient types symptoms on the red-flag list (for example "chest pain and my ankles are swollen"), the assistant immediately shows emergency guidance ("If you have chest pain or trouble breathing, call 911 now") and creates an Urgent escalation to Nurse triage, which also raises a notification.
- Row actions: **Claim**, **Reply** (composer with an optional "Suggest reply" AI draft that must be edited or approved before sending; the reply is delivered as a portal message thread visible in `/portal/messages` and `/app/portal-admin/messages`), Transfer to another pool, **Resolve** (outcome required).

**Knowledge Base tab:** `DataTable`: article ID (`KB-014`), title, category, status (Draft, Pending Review, Approved, Archived), owner, last reviewed, next review due (overdue reviews show a warning badge), uses (30 days), helpful %. Only **Approved** articles are used to answer patients. The article editor drawer (720px) has: Title*, patient question variants (chips), Answer* (rich text with a reading-level indicator, "Grade 6"), linked portal pages (`Combobox` of portal routes, for example `/portal/appointments/book`), Category*, Audience (all patients or specific facilities), Languages (English, Spanish), "Escalate if" conditions, and Review date*. A **Test in sandbox** chat on the right shows how the assistant answers with the draft. Workflow: Save draft → Submit for review → reviewer Approve or Request changes (clinical articles require a clinician reviewer). Settings card: greeting, after-hours message, the red-flag symptom list (read-only, owned by clinical policy), and routing rules (intent → staff pool).

**Performance tab:** intent `DonutChart`, self-service rate trend `LineChart`, escalation reasons `BarChart`, and "Top questions with no matching article" with **Create article** per row.

---

### 3.10 Healthcare Data Analysis — `/app/ai/analysis`

**Purpose:** speed up exploratory analysis and produce narrative summaries for operators (source feature "Healthcare Data Analysis"), with the underlying query always visible.

**Layout:**

```
PageHeader: Healthcare Data Analysis     Dataset: Population & Quality mart · as of Dec 7, 2:14 AM ▾        [Save to notebook ▸primary]
┌ Notebook (260px) ────────┬ Workspace ───────────────────────────────────────────────────────────────────────────────┐
│ Recent questions          │ [ Which practices had the largest month-over-month increase in ED visits in Nov 2026? ] [Ask] │
│ • ED increase by practice │ Suggested: [CHF readmissions by disposition] [Denial rate by payer, Q4] [AWV after campaign] │
│ • CHF readmits by dispo.  │ ┌ Narrative summary · AI draft ───────────────────────────────────────────────────────┐ │
│ Saved analyses            │ │ Sunrise Northside had the largest increase: 150 → 177 ED visits     │ │
│ • Q4 denial drivers       │ │ (▲18.0%). 58% of its visits occurred between 6 PM and 8 AM…                          │ │
│                           │ ├ Chart (auto: horizontal bar)  [Bar | Line | Table] ─────────────────────────────────┤ │
│                           │ ├ Tabs: Result table · Query · Assumptions · Lineage ─────────────────────────────────┤ │
│                           │ └ Actions: Add to report library · Add to pack · Create action item · Export · Helpful? Y/N ┘ │
└───────────────────────────┴──────────────────────────────────────────────────────────────────────────────────────┘
```

**Components and behavior:**

- **Dataset** `Select` lists the Analytics data marts (Clinical, Claims and Financial, Operational, Population and Quality, Patient Experience) with their freshness from `/app/analytics/data-status`.
- **Ask** streams the narrative summary (`StreamingText`, `AiDraftLabel`), then renders the chart (type chosen automatically, switchable) and the result table.
- **Query tab:** the generated SQL in a `CodeBlock` with copy, row count, and run time. "Edit parameters" exposes the query's parameters (period, facilities, metric) as form fields and re-runs; free-form SQL editing is shown read-only in the demo with a note "Custom SQL runs in the backend phase".
- **Assumptions tab:** definitions the analysis used (for example "ED visit = facility claim with revenue code 045x", "Patients attributed to the practice of their PCP of record"), each with an "Incorrect?" link that re-asks with a correction.
- **Lineage tab:** source tables and mart refresh times.
- **Guardrails:** results are aggregate only, cells under 11 patients show "<11", and requests for patient lists answer "Patient-level lists open in Analytics drill-down, where access is audited" with a link.
- **Actions:** Add to report library (saves a report in `/app/analytics/reports`), Add to pack, **Create action item** (same modal as Analytics, creates an item in `/app/analytics/actions`), Export (CSV, PNG), and feedback.

**Seeded questions:** ED increase by practice (matches Analytics: Northside 150 → 177, ▲18.0%), 30-day CHF readmission rate by discharge disposition, denial rate by payer for Q4 to date, and AWV completion before and after the October campaign.

---

### 3.11 AI Governance — `/app/ai/governance`

**Purpose:** provide oversight of every AI model: what it is for, how it is used, how it performs, and every human review and override.

**Layout:** PageHeader (secondary "Export review log", primary "Report an AI issue"), `Tabs`: **Model Registry** · **Usage** · **Human Review Log** · **Monitoring** · **Policies**.

**Model Registry tab:** `DataTable` of 9 models: name, version, feature, model type (Generative, Classification, Regression), intended use, status (`StatusBadge` Active / Inactive / Archived, plus a "Shadow mode" `Tag`), clinical owner, last validated, next review. Seeded: CareSuite Scribe v2.3, CareSuite Assist v1.8, CodeAssist v3.1, Readmission Risk v4.0, Deterioration Index v2.2, High-Cost Risk v1.5, Insights Engine v1.2, Patient Support Bot v2.0, Data Analyst v1.0. Row click → **Model card drawer** (720px): intended use and out-of-scope uses, intended users, inputs and outputs, training data summary, validation results (Readmission Risk v4.0: AUC 0.78, calibration slope 0.97, sensitivity 71% and PPV 34% at 0.30), subgroup performance table (age band, sex, race and ethnicity, payer), required human oversight ("Scores route to people; no automated care decisions"), version history, and the label "Demo model — simulated output". Actions (governance role): Approve new version, Move to shadow mode, Retire (`ConfirmDialog` requiring the word "RETIRE").

**Usage tab:** KPIs (AI requests this month 18,420 · Active users 212 · Draft acceptance 91% · Average edit rate 14% · Override/reject rate 6% · Estimated documentation time saved 7.3 min per visit) and charts: requests by feature and department (`BarChart`), acceptance vs edit vs reject by feature (stacked bar), coder touch-time trend (6.4 → 2.1 min), and top users.

**Human Review Log tab:** `DataTable`, virtualized:

| Column | Content |
|--------|---------|
| Time | Dec 7, 2026 · 10:52 AM |
| Feature / model | Documentation · Scribe v2.3 |
| Output ID | `AIS-20461-S` (section) or `ENC-781455-L6` (code line) |
| User | Dr. Anil Rao |
| Patient | Name, or masked with `EyeOff` "Masked" for users without PHI permission |
| Action | `StatusBadge`: Accepted, Edited, Rejected, Overridden, Dismissed, Snoozed |
| Reason | Required for Rejected, Overridden, Dismissed |
| Edit size | Percent of words changed |
| Diff | "View diff" opens a `DiffView` modal (AI output vs final) |

Filters: feature, model, user, action, date range, patient. Export CSV. Each row links to the matching audit event in `/app/security/audit`.

**Monitoring tab:** input drift (population stability index per model, `LineChart` with a warning band), performance over time (AUC, acceptance rate), fairness checks (calibration by subgroup with a warning badge when the gap exceeds the configured limit), and an issues list from "Report a problem" and "Report an AI issue" (status Open, In Progress, Closed; owner; resolution).

**Policies tab:** per-feature and per-facility `Toggle`s (Ambient scribe: Sunrise Family Clinic On, City General ED Off), Require patient consent for ambient recording (locked On), Audio retention (Delete after note is signed), Minimum confidence to display coding suggestions (`Slider`, 0.50), risk thresholds (link to 3.7), approved knowledge sources for the assistant (CDS guidelines library, formulary, organization policies; "Public internet: Not approved"), and roles allowed per feature. Every change requires a reason, is versioned, and writes an audit event.

---

## 4. End-to-end workflow in the UI — "Ambient Note + Coding Assist"

The Scenario Launcher seeds Robert Hayes's 10:30 AM follow-up with Dr. Rao (`ENC-781455`, prior readmission score 0.33). Persona switches are noted per step.

| Source step | Screen and exact interaction | Visible result |
|-------------|------------------------------|----------------|
| 1. During a visit, ambient AI captures the clinician-patient conversation (with consent) | As **Physician (Dr. Rao)**: AI Hub → **Start ambient session** → patient Robert Hayes, encounter `ENC-781455`, mode Ambient → Consent stage: read the script, choose **Verbal consent** → **Record consent and continue** → recording starts (Demo speed 8x) | Consent chip "✓ Verbal · 10:31 AM"; waveform and timer run; transcript lines appear with speaker labels; the live SOAP draft streams on the right |
| 2. The system drafts a structured SOAP note for clinician review and edit | **End and draft** → "Draft ready in 0:28" → Review: hover "albuterol use increased to 4 times daily" to see its transcript evidence; delete the flagged "No fever or chills" sentence; Insert from chart "EF 35%"; Accept each section → **Sign to EHR** → tick the attestation → **Sign note** | Edit rate 12%; the note appears Signed in the EHR Notes list with the "AI-assisted" tag; toast "Coding suggestions ready" |
| 3. The coding assistant suggests ICD-10 and CPT codes from the signed note | As **Biller / Coder (Jordan Blake)**: Coding → My queue → `ENC-781455` (Open, 8 suggestions, lowest confidence 0.57) → open | Suggestions list I11.0, I50.22, J44.1, Z87.891, R06.02, 99214, 94640, J7613 with confidence and evidence spans; the NCCI edit check warning is shown |
| 4. The coder validates codes; the claim proceeds through RCM | Accept six rows; **Modify** 99214 → add modifier 25 (reason "Significant, separately identifiable E/M"); **Reject** R06.02 ("Symptom integral to confirmed diagnosis") → **Send to RCM**. In RCM Charge Capture the biller opens the charge and creates the claim | Touch time 1:48; charge with "AI-assisted · Coder validated" tag in `/app/rcm/charges`; claim `CLM-26004531` appears in the Claims Worklist as Clean, ready to submit |
| 5. Separately, the risk model flags the patient as elevated 30-day readmission risk | The signed note triggers re-scoring. As **Care manager (Grace Hall)**: Risk → 30-day Readmission tab → Robert Hayes "High · 0.38 ▲0.05" → open the explanation drawer | Factor bars sum from the 0.12 baseline to 0.38; a CDSS patient risk alert appears in `/app/cds/risk` |
| 6. Care management receives an insight card and schedules follow-up outreach | Insights → card "Robert Hayes — elevated 30-day readmission risk (0.38)" → **Accept** → Schedule outreach: Call on Dec 9, program CCM, assignee Grace Hall → **Create task** → "Start CCM enrollment" | Care Coordination task in `/app/care/coordination`; CCM enrollment wizard opens with Robert Hayes prefilled; Human Review Log shows the accepted insight |

## 5. Practical example demo script — AI note in 30 seconds, coding touch-time, routing to CCM

1. As Dr. Rao, open AI Documentation → `AIS-20461` (or start it from the Scenario Launcher) and play the recording at 8x. After **End and draft**, point out "Draft ready in 0:28".
2. In Review, show the side-by-side transcript with evidence highlighting, remove the unsupported sentence, add EF 35% from the chart, and sign. Open the EHR note to show the "AI-assisted" tag and provenance footer.
3. Switch to Jordan Blake. Open Coding Review for `ENC-781455`, accept, modify 99214 to 99214-25, reject R06.02, and send to RCM. The touch-time shows 1:48; the queue KPI shows "2.1 min vs 6.4 baseline".
4. Switch to Grace Hall. Open Risk → Robert Hayes 0.38 with explanation factors, then Insights → Accept → outreach task and CCM enrollment.
5. Open AI Governance → Human Review Log, filter to Robert Hayes, and show every human decision with "View diff".

## 6. Mock data

| Entity | Seed |
|--------|------|
| Robert Hayes scenario | `MRN-120412`, 69 M, COPD + chronic systolic CHF (EF 35%), hypertension, former smoker; CHF admission at City General Sep 22, 2026; Medicare Part B; appointment Dec 7, 2026 10:30 AM with Dr. Anil Rao; encounter `ENC-781455`; session `AIS-20461`; 12:40 transcript (64 lines); SOAP draft with one unsupported sentence; claim `CLM-26004531` created in RCM |
| Note content | S: 2 weeks of worsening dyspnea on exertion, two-pillow orthopnea, weight +3 lb, albuterol 4×/day. O: BP 142/86, HR 92, RR 20, SpO2 92% RA → 94% after nebulizer, weight 214 lb, bibasilar crackles, wheeze, 1+ ankle edema. A: hypertensive heart disease with chronic systolic HF, mild volume overload; COPD with acute exacerbation. P: furosemide 20 → 40 mg daily × 5 days, prednisone 40 mg daily × 5 days, continue tiotropium, albuterol 2.5 mg nebulizer given, BMP and BNP, daily weights, follow-up 1 week, refer to care management |
| Coding suggestions | 8 suggestions with confidence (I11.0 0.93, I50.22 0.91, J44.1 0.88, Z87.891 0.84, R06.02 0.57, 99214 0.81, 94640 0.90, J7613 0.86), evidence spans, rationales; 37 other queue items with mixed confidence |
| Risk scores | Readmission scores for 5,000 panel patients and current inpatients (142 High); Robert Hayes 0.33 → 0.38 with 5 factors; deterioration index for 248 inpatients; high-cost projections |
| Insights | 40 cards across types, including the four seeded cards in 3.8 |
| Assistant | 12 approved knowledge sources (CDS guidelines, formulary, policies); 6 scripted Q&A pairs with citations; refusal and no-source responses |
| Patient support | 30 days of conversations (≈4,400), 60 escalations, 85 knowledge articles (`KB-001` – `KB-085`), Carol Chambers billing conversation, one red-flag Urgent escalation |
| Data analysis | 4 scripted questions with narrative, chart, result table, SQL, assumptions |
| Governance | 9 model cards, 90 days of usage metrics, ≈2,600 human review log entries, 3 monitoring issues, policy settings with version history |

## 7. Feature coverage checklist

| Source feature | Where it lives in the UI |
|----------------|--------------------------|
| AI Medical Documentation — draft visit notes from ambient audio or clinician prompts | 3.2 sessions list and New session modal (Ambient / Clinician prompt), 3.3 Ambient Scribe Session (consent, recording with waveform and timer, live transcript, streaming SOAP draft, side-by-side review with evidence, edit, sign to EHR; prompt mode) |
| AI Clinical Assistant — answer workflow/clinical questions using approved knowledge and chart context | 3.4 full-page chat with citations, suggested prompts, context panel, guardrails, disclaimers; side panel on every staff page and inside the EHR note editor |
| Automated Medical Coding Assistance — suggest ICD/CPT codes from documentation for coder review | 3.5 Coding Assistance Queue, 3.6 Coding Review (confidence, supporting text spans, accept/modify/reject, edit checks, provider query, send to RCM) |
| Patient Risk Prediction — predict readmission, deterioration, or high-cost risk for outreach | 3.7 model tabs, explanation drawer, thresholds, route to care management; CDSS risk alerts and Care Management insight cards |
| AI-Based Clinical Insights — summarize trends and highlight actionable findings from patient data | 3.8 Insights feed with `InsightCard`s, evidence, accept/dismiss/snooze, feedback |
| Automated Patient Support — provide FAQ/self-service responses and route complex issues to staff | 3.9 Conversations, Escalation Queue (red-flag routing, staff replies via portal messages), Knowledge Base management, Performance; Portal "Need help?" chat |
| Healthcare Data Analysis — accelerate exploratory analysis and narrative summaries for operators | 3.10 ask-a-question workspace with narrative, chart, visible query, assumptions, and links to Analytics |

Human oversight across all seven features: conventions section, 3.11 AI Governance (model registry, usage, human review log, monitoring, policies).

## 8. Acceptance criteria

- [ ] Every AI output shows `AiDraftLabel`, `ProvenanceChip`, and, where applicable, `ConfidenceMeter`; nothing reaches the EHR, RCM, a patient, or a care program without an explicit human action.
- [ ] An ambient session cannot record until consent is captured; a declined consent offers prompt mode; consent appears in the patient's consents and the audit log.
- [ ] The Record stage shows a waveform, a running timer, pause/resume, sensitive-segment exclusion, a live transcript, and a streaming draft.
- [ ] Review shows the transcript and draft side by side with two-way evidence highlighting; unsupported sentences block signing until resolved; Show changes displays a diff and edit rate.
- [ ] Signing files an "AI-assisted" signed note in the EHR, deletes audio per policy, creates a coding queue item, and triggers risk re-scoring.
- [ ] The assistant cites approved sources for every answer, declines when no source exists, and works as a full page and as a side panel that picks up patient context.
- [ ] Coding Review supports accept, modify (codes, modifiers, units, pointers), reject with reason, add code, provider query, and edit checks; Send to RCM creates a charge in Charge Capture and records touch time.
- [ ] Risk Prediction shows scores with explanation factors that sum to the score, configurable thresholds with impact preview, and routing that creates an insight card, a CDSS risk alert, and a care task.
- [ ] Insight cards support Accept (opening a prefilled action), Dismiss with reason, Snooze, and feedback.
- [ ] Patient support escalations route by rule, red-flag messages create Urgent escalations, staff replies arrive as portal messages, and only Approved knowledge articles are used.
- [ ] Data Analysis shows narrative, chart, table, the underlying query, and assumptions, suppresses small cells, and can save to Analytics or create an action item.
- [ ] Governance lists model cards, usage, and a filterable Human Review Log with diffs; policy changes require a reason and are audited.
- [ ] The Scenario Launcher runs "Ambient Note + Coding Assist" end to end without dead ends.

## 9. Advanced capabilities

Every page in this module meets the [Advanced Experience Standard](../foundation/09-advanced-experience-standard.md): universal capabilities U1–U15 and the requirements of its archetype. The table adds the module-specific advanced features on top of section 3.

**Module-wide:** every AI output carries a label, a confidence indicator, its source evidence (linked to the exact transcript line, note, or lab), and feedback controls; human-in-the-loop is mandatory (nothing AI-generated is filed, sent, or billed without acceptance); model cards and usage metrics feed AI Governance; all AI is simulated with streamed responses.

| Page | Advanced functionality | Advanced UI |
|------|------------------------|-------------|
| 3.1 AI Hub | Usage, time saved, acceptance rate, and override rate per capability; recent AI activity | KPI targets; capability cards with sparklines |
| 3.2 AI Documentation Sessions | Session quality (edit distance between draft and signed note); filters by provider and specialty | Saved views; quality chips |
| 3.3 Ambient Scribe Session | Speaker diarization; real-time draft with per-section accept; source highlighting (click a sentence to see the transcript line); specialty templates | Reactive waveform; streaming text with caret; split transcript and note |
| 3.4 AI Clinical Assistant | Patient-context grounding; cited answers; follow-up suggestions; save answer to note | Streaming answers; thinking shimmer; citation chips |
| 3.5 Coding Assistance Queue | Prioritized by revenue impact and confidence; bulk accept high-confidence suggestions with review sample | Confidence chips; group by encounter type |
| 3.6 Coding Review | Code suggestions with evidence; HCC and E/M level reasoning; compliance checks | Accept fly-in; evidence highlights; pre-finalize checklist |
| 3.7 Patient Risk Prediction | Model explanations (top factors); calibration and performance metrics; what-if factor changes | Factor contribution bars; risk trend |
| 3.8 AI Clinical Insights Feed | Prioritized insights with actions; snooze and dismiss feedback that tunes the feed | Feed with live insert; InsightCards |
| 3.9 Automated Patient Support | Intent analytics; handoff-to-human rate; conversation review with corrections | Conversation workspace; intent chips |
| 3.10 Healthcare Data Analysis | Natural-language query to chart (simulated); generated SQL/explanation preview; save to report library | Query bar with suggestions; chart preview; save action |
| 3.11 AI Governance | Model registry with versions; bias and drift monitoring; approval workflow; audit of AI decisions | Model cards; drift charts with thresholds; activity |

**Additional acceptance criteria**

- [ ] Every AI suggestion links to its evidence and cannot be filed or billed without explicit acceptance.
- [ ] Acceptance and override rates shown in AI Governance match the actions taken on the other AI pages.
