# Module 18 — Healthcare Interoperability and Integration

> Source: reference document section 18. Interoperability connects the EHR, labs, pharmacies, payers, and partner organizations through HL7 v2, FHIR, APIs, and secure health data exchange, so that every CareSuite module and every outside system behaves as one ecosystem.

Foundation documents apply to every page here: [design system](../foundation/02-design-system.md), [components](../foundation/03-component-library.md), [shell and routes](../foundation/04-app-shell-navigation-and-routing.md), [mock data](../foundation/05-mock-data-and-frontend-state.md), [motion](../foundation/07-motion-and-animation.md), [responsive](../foundation/08-responsive-design.md).

---

## 1. Module summary

| Item | Value |
|------|-------|
| Route base | `/app/integration` |
| Sidebar group / icon | Platform / `Cable` |
| Primary roles | Integration engineer (all pages, full control), Super admin (all pages), Privacy officer (read-only: message log, data exchange consents, API clients), Lab technologist / Biller / Pharmacist (read-only message status reached from their own modules) |
| Default facility | All facilities (the integration engine is organization-wide; the facility switcher filters connections and messages by owning facility) |
| Sidebar pages | Dashboard · Connections · Message Log · Standards Workbench · Data Exchange · API Management · API Monitoring · Error Queue |
| Badges | Connections (connections in Failed state), Data Exchange (inbound documents awaiting reconciliation), Error Queue (open failed messages) |

**Permissions used by this module** (defined in [module 19](19-security-compliance.md)): `integration:view` (all read pages), `integration:manage` (create/edit/enable/disable connections, mappings, partners), `integration:reprocess` (resend, edit and resend, bulk retry), `integration:api_keys` (create, reveal, rotate, revoke keys). Message payloads contain PHI: users without `patients:read_phi` see PHI fields masked inside raw messages, parsed views, and FHIR trees (section 3.5).

---

## 2. Page map

| # | Page | Route | Features covered | Roles |
|---|------|-------|------------------|-------|
| 3.1 | Integration Health Dashboard | `/app/integration` | All (overview), API Integration and Management | Integration engineer, super admin |
| 3.2 | Connections | `/app/integration/connections` | EHR/EMR Integration, Laboratory and Pharmacy Integration, Insurance and Payer Integration, Healthcare Data Exchange | Integration engineer, super admin, privacy officer (read) |
| 3.3 | Connection Detail | `/app/integration/connections/:connectionId` | Same as 3.2 | Integration engineer, super admin |
| 3.4 | Message Log | `/app/integration/messages` | HL7 and FHIR Integration, all exchange features | Integration engineer, super admin, privacy officer (read), module users (read, filtered) |
| 3.5 | Message Viewer | `/app/integration/messages/:messageId` | HL7 and FHIR Integration | Integration engineer, super admin, privacy officer (read) |
| 3.6 | HL7 and FHIR Workbench | `/app/integration/standards` | HL7 and FHIR Integration, EHR/EMR Integration | Integration engineer |
| 3.7 | Health Data Exchange | `/app/integration/exchange` | Healthcare Data Exchange | Integration engineer, privacy officer, physician (send/receive documents from chart) |
| 3.8 | API Management | `/app/integration/apis` | API Integration and Management | Integration engineer, super admin |
| 3.9 | API Monitoring | `/app/integration/apis/monitoring` | API Integration and Management | Integration engineer, super admin |
| 3.10 | Error and Retry Queue | `/app/integration/errors` | All exchange features (failure handling) | Integration engineer |

---

## 3. Page specifications

### 3.1 Integration Health Dashboard — `/app/integration`

**Purpose:** one screen that answers "are all interfaces up, how much is flowing, and what is failing right now", covering HL7, FHIR, NCPDP, X12, and API traffic.

**Entry points:** sidebar "Interoperability → Dashboard", Home quick-launch tile and the "Interface status grid" widget on the integration admin Home, breadcrumb.

**Layout:**

```
PageHeader: Integration Health      All facilities · Live · Last updated 8s ago ⟳      [Message log] [Add connection ▸primary]
┌ KPI row ─────────────────────────────────────────────────────────────────────────────────────────────────┐
│ Messages today 18,426 ▲3% │ Success rate 99.2% │ Failed (open) 14 │ Avg ACK latency 1.8 s │ API calls/min 312 │
├──────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ Interface status grid                                                                 [Grid | List]      │
│ ┌ EHR ─────────────┐ ┌ Lab ─────────────────┐ ┌ Pharmacy ─────────┐ ┌ Payer ───────────────┐ ┌ HIE ────┐ │
│ │● Sunrise EHR     │ │● Regional Lab LIS    │ │● Community Pharm. │ │● Horizon X12 gateway │ │● Metro  │ │
│ │  HL7 · 2,904/day │ │  HL7 · 1,211/day     │ │  NCPDP · 486/day  │ │  X12 · 3,840/day     │ │  HIE    │ │
│ │● CGH ADT feed    │ │                      │ │                   │ │◐ Clearinghouse 837   │ │✖ State  │ │
│ │  HL7 · 6,120/day │ │                      │ │                   │ │  Retrying            │ │  IIS    │ │
│ └──────────────────┘ └──────────────────────┘ └───────────────────┘ └──────────────────────┘ └─────────┘ │
├───────────────────────────────────────────────────┬──────────────────────────────────────────────────────┤
│ Message volume (stacked area by standard, 24 h:  │ Success rate by connection (horizontal bars, target   │
│ HL7 v2 / FHIR / NCPDP / X12)                      │ line 99.5%)                                           │
├───────────────────────────────────────────────────┼──────────────────────────────────────────────────────┤
│ Recent failures (table, 6 rows) → Error Queue     │ Live message feed (ActivityFeed, new row every 15s)   │
├───────────────────────────────────────────────────┴──────────────────────────────────────────────────────┤
│ Result turnaround: verified in LIS → filed in EHR chart   median 48 s · p95 2 min 10 s   (Sparkline 7 d)  │
└──────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Components and behavior:**

- `KpiCard` × 5. Click-through: Messages today → Message Log (today); Success rate → Message Log filtered to Rejected/Failed; Failed (open) → Error and Retry Queue; Avg ACK latency → Message Log sorted by latency; API calls/min → API Monitoring. The success-rate delta is green when it rises; the failed count delta is green when it falls.
- **Interface status grid:** one `EntityCard` per connection, grouped in columns by partner type (EHR, Lab, Pharmacy, Payer, HIE, API). Each card shows a status dot and `StatusBadge` (Connected, Retrying, Failed, Inactive), the protocol tag (HL7 v2.5.1 MLLP, FHIR R4 REST, NCPDP SCRIPT 2017071, X12 5010), today's volume, the last message time ("12s ago"), and a `Sparkline` of hourly volume. A Failed card uses the critical badge and shows the last error in one line ("TLS certificate expired Dec 5, 2026"). Clicking a card opens Connection Detail. `SegmentedControl` Grid / List switches to a compact `DataTable` with the same data.
- **Message volume** `AreaChart` (stacked by standard, palette order HL7, FHIR, NCPDP, X12) with a `SegmentedControl` 24 h / 7 d / 30 d. Clicking a time bucket opens the Message Log filtered to that hour and standard.
- **Success rate by connection** `BarChart` (horizontal) with a dashed 99.5% target line; bars below target are labeled with the percentage and a warning icon.
- **Recent failures** compact `DataTable`: time, message ID (monospace link), type (`ORU^R01`, `837P`), connection, error reason (short), and a "Retry" button (`integration:reprocess`). "View all" → Error Queue.
- **Live message feed** `ActivityFeed` fed by the HL7 simulator every 15 seconds: direction arrow (→ outbound, ← inbound), message type, source module tag (EHR, LIS, Pharmacy, RCM, Payer), patient reference (masked when the user lacks `patients:read_phi`), and status. A "Pause feed" toggle stops the animation without stopping the simulator.
- **Result turnaround strip:** median and p95 time from LIS verification to the ORU being filed in the EHR chart, which supports the source practical example ("results return within minutes of verification").

**States:** skeletons per card; each widget has its own `ErrorState` with Retry. When a connection flips to Failed (simulated), a critical `Toast` appears: "Connection failed · State Immunization Registry · View".

---

### 3.2 Connections — `/app/integration/connections`

**Purpose:** the catalog of every system CareSuite exchanges data with: EHRs, the lab, pharmacies, payers and clearinghouses, health information exchanges (HIE), and API consumers.

**Layout:** PageHeader ("Connections", primary "Add connection", secondary "Import configuration"), saved-view tabs, `SegmentedControl` Cards / Table.

**Saved views (tabs):** All · EHR · Lab · Pharmacy · Payer · HIE · Failed or retrying · Inactive.

**Card view:** `EntityCard` per connection: partner logo placeholder (initials tile), connection name, partner organization, protocol and version tags, direction (Inbound / Outbound / Bidirectional), status badge, messages today, success rate, and an `ActionMenu` (Open, Test connection, Enable/Disable, Duplicate, Export configuration, Delete).

**Table columns:**

| Column | Content |
|--------|---------|
| Connection | Name + ID in monospace (`CON-LAB-RL`) |
| Partner | Organization (Regional Lab) and partner type `Tag` (Lab) |
| Protocol | HL7 v2.5.1 over MLLP / FHIR R4 REST / NCPDP SCRIPT 2017071 / X12 5010 over SFTP or AS2 / C-CDA over Direct |
| Message types | `TagList` (ORM^O01, ORU^R01, ACK) |
| Direction | Outbound / Inbound / Bidirectional icon + text |
| Environment | Production / Test `Tag` |
| Status | `StatusBadge` Connected / Retrying / Failed / Inactive |
| Last message | `DateCell` relative ("12s ago") |
| Today | Volume + success rate (`ProgressCell` 99.6%) |
| Owner | Ken Watanabe (`ProviderCell` style without credential dot) |
| Actions | `ActionMenu` as in the card view |

**Filters (`FilterBar`):** Partner type, Protocol, Status, Environment, Owning facility, Direction.

**Row click:** opens Connection Detail (full page; connections have many tabs).

**Add connection (wizard modal, `xl`, `FormStepper`):**

| Step | Fields (required *) | Validation and behavior |
|------|---------------------|--------------------------|
| 1. Partner | Partner type* (`RadioCards`: EHR, Lab, Pharmacy, Payer / Clearinghouse, HIE, API consumer), Partner organization* (`Combobox` over the partner directory, "+ New partner"), Connection name*, Owning facility*, Environment* (Test / Production) | Name unique; Production requires a completed test (step 5) |
| 2. Protocol and endpoint | Standard* (`Select` filtered by partner type: HL7 v2.x, FHIR R4, NCPDP SCRIPT, NCPDP Telecom D.0, X12 5010, C-CDA / Direct), Version*, Transport* (MLLP/TCP, HTTPS REST, SFTP, AS2, Direct secure messaging), Host / base URL*, Port (MLLP), Path, Sending application / facility (MSH-3/4), Receiving application / facility (MSH-5/6) | URL format; port 1–65535; MSH identifiers uppercase, max 20 characters |
| 3. Security and credentials | Authentication method* (None (VPN tunnel), Basic, OAuth 2.0 client credentials, SMART backend services (JWT), mutual TLS, SFTP key), Client ID, Client secret / password (masked `TextInput` with Show), Certificate upload (`FileDropzone` .pem/.pfx), VPN tunnel name | Secrets are stored masked after save; certificate expiry date is read from the (mock) file and shown |
| 4. Message types | Checklist of message types for the standard (for example ORM^O01, ORU^R01, ADT^A01/A03/A04/A08, ACK), direction per type, mapping profile (`Select` from the Workbench mappings), ACK mode (Original / Enhanced), retry policy (attempts 0–5, backoff 30 s / 2 min / 10 min) | At least one message type |
| 5. Test and activate | Embedded **Test connection** panel (see 3.3), then "Activate connection" (primary) | Activation requires a passing test |

**On success:** toast "Connection created · CON-LAB-RL · Open", the card appears in the grid and on the dashboard, and an audit event "Integration connection created" is written (module 19).

**Empty state:** "No connections yet · Add connection".

---

### 3.3 Connection Detail — `/app/integration/connections/:connectionId`

**Purpose:** configure, test, enable or disable, and observe one interface.

**Layout:** header with the connection name, partner, protocol tags, `StatusBadge`, and an enabled `Toggle` ("Enabled"); actions: Test connection (secondary), Edit (primary on the Configuration tab only), `ActionMenu` (Duplicate, Export configuration JSON, Rotate credentials, Delete connection).

**Tabs:**

| Tab | Content |
|-----|---------|
| Overview | `DescriptionList`: partner, owning facility, environment, direction, protocol/version, transport, endpoint, sending/receiving application, created/modified by. `StatTile`s: messages today, success rate, average ACK latency, open errors. `LineChart` volume and failures for 7 days. "Recent messages" compact table (10 rows) with "View all" → Message Log filtered to this connection |
| Configuration | Read-only `FormSection`s matching wizard steps 2 and 4; "Edit" turns them editable with a `StickyFormFooter`. Changes to endpoint or message types on a Production connection require a reason and create an audit event |
| Credentials | Credential rows (Client ID, Client secret, SFTP password, Certificate) shown masked (`••••••••••••7c2e`) with an `EyeOff` icon. "Reveal" opens the step-up MFA modal from module 19 and shows the value for 30 seconds with a countdown and `CopyToClipboard`. Certificate row: subject, issuer, thumbprint, valid until (Expiring within 30 days = warning badge; Expired = critical badge), "Upload new certificate". "Rotate credentials" (confirm) generates a new mock secret and marks the old one "Valid until Dec 8, 2026 · 9:00 AM" (24-hour grace) |
| Message types | `DataTable`: message type (ORM^O01), description (General order message), direction, mapping profile (link to Workbench), ACK mode, enabled `Toggle`, volume today. "Add message type" modal |
| Routing and retries | Routing rules table: condition (for example `OBR-4 LOINC in Lab panel list` or `MSH-9 = ADT^A08`) → destination module (LIS Test Orders, EHR Results, Population registry, Pharmacy queue, RCM eligibility) or another connection; retry policy; dead-letter behavior ("After 3 failed attempts → Error Queue"); business hours / throttle (messages per minute) |
| Activity | `Timeline`: enabled, disabled, tests run (pass/fail), configuration changes with `DiffView` link, credential rotations, certificate uploads |

**Test connection (panel inside a `Modal` `md`):** a vertical checklist that animates through simulated steps, each taking 300–800ms: (1) Resolve host, (2) Open connection / TLS handshake (shows "TLS 1.2 · certificate valid until Mar 2, 2027"), (3) Authenticate, (4) Send test message (HL7: an `ADT^A08` test patient "ZZTEST, INTERFACE" and wait for `ACK` with `MSA|AA`; FHIR: `GET /metadata` returns a CapabilityStatement; X12: a `270` for a test member returns a `271` or `TA1`; NCPDP: a `Status` message), and (5) Measure round trip ("Round trip 412 ms"). Each step shows ✓ or the critical icon with the reason. The seeded State Immunization Registry connection fails at step 2 with "Certificate expired Dec 5, 2026"; the result card offers "Upload new certificate". The test result is written to the Activity tab.

**Enable / disable:** switching the `Toggle` off opens a `ConfirmDialog` ("Disable Regional Lab LIS? Outbound orders will queue and inbound results will be refused until re-enabled.") with a required reason. While disabled, the status is Inactive, the dashboard card turns neutral, and new outbound messages for that connection show status Pending ("Queued — connection disabled"). Re-enabling releases the queued messages in order, and a toast reports "12 queued messages sent".

**Delete connection:** `ConfirmDialog` requiring the word "DELETE"; blocked with an explanation while there are queued or open-error messages.

---

### 3.4 Message Log — `/app/integration/messages`

**Purpose:** the searchable record of every message exchanged with outside systems and between CareSuite modules: HL7 v2, FHIR resources, NCPDP SCRIPT, and X12 transactions, each with its status.

**Layout:** PageHeader ("Message Log", secondary "Export", no primary action), saved-view tabs, `FilterBar`, then a virtualized `DataTable` (the log holds 30 days, about 520,000 rows in the aggregate seed, of which 5,000 are detailed). A "New messages (6) · Refresh" pill appears as the simulator posts traffic.

**Saved views (tabs):** All · HL7 v2 · FHIR · NCPDP · X12 · Failed / Rejected · Awaiting ACK · My connections.

**Columns:**

| Column | Content |
|--------|---------|
| Time | Date + time to the second (`Dec 7, 2026 · 10:45:38 AM`) |
| Message ID | `MSG-8F2A11C9D0` monospace link → Message Viewer |
| Direction | → Outbound / ← Inbound |
| Standard | HL7 v2.5.1 / FHIR R4 / NCPDP SCRIPT / X12 5010 `Tag` |
| Type | `ORM^O01`, `ORU^R01`, `ADT^A04`, `Observation (POST)`, `NewRx`, `270`, `271`, `837P`, `835`, `278` |
| Connection | Regional Lab LIS (link) |
| Source / target module | EHR → LIS, LIS → EHR, RCM → Payer, etc. |
| Patient | `PatientCell` (masked for users without `patients:read_phi`) |
| Business ID | Linked record: `ORD-330918`, `LAB-78433`, `RX-4410023`, `CLM-26004417`, `PA-10422` |
| Status | `StatusBadge`: Sent, Delivered, Accepted, Pending (awaiting ACK), Retrying, Rejected, Failed |
| ACK | `AA` / `AE` / `AR`, `999 A/R`, HTTP `201`, or "—" |
| Latency | ACK round trip ("1.2 s") |

**Filters:** Date/time range (presets plus Last 15 minutes and Last hour), Standard, Message type (`MultiSelect` grouped by standard), Direction, Connection, Source module, Status, ACK code, Patient (`PatientSearch`), Business ID (exact), and "Contains text" (searches the raw payload, for example `4548-4`). Saved views store these filters.

**Row click:** opens a `Drawer` (720px) with a summary, the `StatusPipeline` for the message (Created → Sent → Delivered → Acknowledged → Filed), the first 20 lines of the raw payload in a `CodeBlock`, and "Open full page" → Message Viewer.

**Bulk actions** (`integration:reprocess`): Export, Resend, Copy IDs.

**Cross-module event sources.** Every exchange in CareSuite writes a row here at the moment the triggering action happens in its module:

| Source action (module) | Message(s) written | Connection | Where else it is visible |
|------------------------|--------------------|-----------|--------------------------|
| Patient registered or updated (HMS, Practice) | `ADT^A04` / `ADT^A08` outbound; FHIR `Patient` PUT to the HIE | CGH ADT feed, Metro HIE | HMS Patient Profile Audit tab |
| Inpatient admitted / discharged (HMS) | `ADT^A01` / `ADT^A03` outbound | CGH ADT feed, Metro HIE (encounter notification) | HMS Admission Timeline |
| Lab order placed (EHR) | `ORM^O01` outbound → ACK `AA` | Regional Lab LIS | LIS Test Orders (`/app/lab/orders`), EHR Orders tab "Transmitted ✓" |
| Specimen accessioned (LIS) | `ORM^O01` status update (`ORC-1 = SC`) inbound | Regional Lab LIS | EHR Orders tab shows "Accessioned" |
| Result released (LIS) | `ORU^R01` inbound → filed; FHIR `Observation` + `DiagnosticReport` to population registry and portal | Regional Lab LIS | EHR Results tab, Clinical Inbox, Population registries, Portal |
| e-Prescription signed (EHR, Telehealth) | `NCPDP NewRx` outbound | Community Pharmacy | Pharmacy Prescription Queue "Incoming", Portal Medications |
| Refill request / dispense (Pharmacy) | `RxRenewalRequest` inbound, `RxFill` inbound | Community Pharmacy | EHR Clinical Inbox, Portal refills |
| Eligibility check (RCM, Practice, HMS) | `X12 270` outbound → `271` inbound | Horizon X12 gateway | RCM Insurance Verification, Payer Eligibility Verification |
| Claim submitted (RCM) | `X12 837P` / `837I` → `999` → `277CA` | Clearinghouse 837 | RCM Submissions, Payer Claims Processing |
| Remittance (Payer) | `X12 835` inbound | Horizon X12 gateway | RCM Payment Posting |
| Prior auth requested / decided (RCM, Payer) | `X12 278` request / response | Horizon X12 gateway | Payer Prior Authorization Queue, RCM Claim Editor (auth number) |
| Referral summary shared (EHR, CRM) | C-CDA CCD via Direct, FHIR `DocumentReference` | Metro HIE | Health Data Exchange (3.7), CRM Referral Detail |
| RPM reading received (Telehealth) | FHIR `Observation` (POST) inbound | RPM Device Hub API | Telehealth RPM Dashboard |

---

### 3.5 Message Viewer — `/app/integration/messages/:messageId`

**Purpose:** inspect one message in depth: raw content, parsed structure with field meanings, acknowledgement, linked records, and reprocessing.

**Layout:**

```
Header: MSG-7D40E19B2A · ORU^R01 · Inbound · Regional Lab LIS     [Accepted]     [Download] [Reprocess ▸primary]
StatusPipeline: Received 10:45:38 ✓ → Parsed ✓ → Mapped ✓ → Filed to EHR 10:45:52 ✓ → ACK sent (AA) 10:45:52 ✓
┌ Tabs: Parsed | Raw | FHIR | ACK | Linked records | History ───────────────┬ Summary rail (300px) ─────────┐
│ Segment tree (left 280px)        │ Field grid for selected segment        │ Patient: Bell, Beatrice       │
│ ▾ MSH  Message header            │ # │ Field name        │ Value          │ MRN-118204 · 52 y · F         │
│ ▾ PID  Patient identification    │ 3 │ Patient ID list   │ MRN-118204     │ Order ORD-330918              │
│ ▸ PV1  Patient visit             │ 5 │ Patient name      │ BELL^BEATRICE  │ Specimen LAB-78433            │
│ ▾ ORC  Common order              │ 7 │ Date of birth     │ 19740303       │ Ordering Dr. Anil Rao         │
│ ▾ OBR  Observation request       │ 8 │ Administrative sex│ F              │ Connection CON-LAB-RL         │
│   ▾ OBX 1  HbA1c 8.1 % H         │   (hover a field → tooltip)            │ Control ID 2026120710453801   │
└──────────────────────────────────┴────────────────────────────────────────┴───────────────────────────────┘
```

**Tabs and behavior:**

- **Parsed (HL7 v2):** a segment tree on the left (MSH, PID, PV1, ORC, OBR, OBX, NTE, each with its human name) and a field grid on the right (field number, field name, data type, value, components). Hovering or focusing a field shows a `Tooltip` with the field definition, for example "OBX-8 Abnormal flags · H = Above high normal" or "PID-3 Patient identifier list · CX data type · repeating". Components are expandable (`PID-5.1` family name `BELL`, `PID-5.2` given name `BEATRICE`). A "Highlight in raw" link jumps to the Raw tab with the field selected. Empty required fields show a warning icon ("OBR-16 Ordering provider is empty").
- **Raw:** `CodeBlock` with HL7 syntax highlighting (segment IDs bold, field separators `|` muted, component separators `^` colored), one segment per line, line numbers, and a `SegmentedControl` Raw / Escaped (shows `\F\`, `\S\` escapes). Clicking any field in the raw view selects the same field in the Parsed tab. Copy and Download (.hl7). Example raw content:

```
MSH|^~\&|REGLAB_LIS|FAC-LAB|CARESUITE_EHR|SFC|20261207104538||ORU^R01|2026120710453801|P|2.5.1
PID|1||MRN-118204^^^SFC^MR||BELL^BEATRICE||19740303|F
PV1|1|O|SFC^^^SUNRISE FAMILY CLINIC||||1902345678^RAO^ANIL^^^DR
ORC|RE|ORD-330918|LAB-78433||CM
OBR|1|ORD-330918|LAB-78433|4548-4^Hemoglobin A1c/Hemoglobin.total in Blood^LN|||20261207092000|||||||||1902345678^RAO^ANIL^^^DR||||||20261207104500|||F
OBX|1|NM|4548-4^Hemoglobin A1c/Hemoglobin.total in Blood^LN||8.1|%|4.0-5.6|H|||F|||20261207104500
```

- **FHIR (for FHIR messages, and as the normalized view of HL7 messages):** a collapsible JSON tree (`CodeBlock` in tree mode) of the resource or Bundle, with resource-type chips (`Observation`, `DiagnosticReport`, `Patient` reference). Each node shows its path (`Observation.valueQuantity.value = 8.1`) on hover, and references (`subject.reference: Patient/pat-118204`) are links that open the referenced resource in a nested `Drawer`. A `SegmentedControl` Tree / JSON toggles the pretty-printed source. For HL7 inbound messages this tab is labeled "Normalized (FHIR)" and shows how the message was mapped, with a link to the mapping profile used.
- **NCPDP and X12:** NCPDP SCRIPT messages show an XML tree with the same tooltip behavior (`Patient/HumanPatient/Name/LastName`). X12 messages show loops and segments (`ISA`, `GS`, `ST`, loop `2000A`, `2100C`, `EB`, `CLP`, `SVC`) with element tooltips ("EB01 Eligibility or benefit information · 1 = Active coverage").
- **ACK:** the acknowledgement message in a `CodeBlock` (`MSA|AA|2026120710453801`), ACK code with plain-language meaning (AA Application accept, AE Application error, AR Application reject), round-trip time, and for X12 the `999` / `TA1` / `277CA` acknowledgements. Rejected messages show the error segment (`ERR|^^^207&Application internal error`) in a critical `InlineAlert`.
- **Linked records:** cards linking to the records the message created or updated: EHR Results tab for Beatrice Bell, LIS Result Review Detail (`/app/lab/results/ORD-330918`), Population Health diabetes registry entry, Portal result release. Each card shows the record ID, module tag, and "Open".
- **History:** `Timeline` of every processing step and every reprocess attempt, with the actor (system or user) and the outcome.

**Reprocess (primary, `integration:reprocess`):** a `Modal` (`md`) with options `RadioGroup`: "Resend as is", "Re-run mapping and file again" (inbound), "Edit and resend" (opens the editor described in 3.10). A required reason. On confirm, a new attempt row appears in History, the status changes to Retrying, and after the simulated latency to Accepted; toast "Message reprocessed · MSG-7D40E19B2A · ACK AA". Duplicate-filing protection: re-filing an inbound result that was already filed shows a warning "Result already filed on Dec 7, 2026 · 10:45 AM. Filing again will create a corrected result version." with "Continue" / "Cancel".

**PHI masking:** users without `patients:read_phi` see PHI fields (PID-5, PID-7, PID-11, PID-13, PID-19 and the FHIR `Patient.name`, `birthDate`, `telecom`, `address`) replaced with the masked format and an `EyeOff` "Masked" badge in the parsed, raw, and FHIR views; clinical values (OBX-5) remain visible to integration engineers because they are needed to troubleshoot mappings. Each viewer open writes a PHI-view audit event (module 19).

---

### 3.6 HL7 and FHIR Workbench — `/app/integration/standards`

**Purpose:** the configuration and learning space for standards-based exchange: how HL7 v2 fields map to CareSuite and FHIR, which code systems are translated, and what each FHIR resource looks like.

**Layout:** `Tabs`: **Mapping profiles** · **Code mappings** · **FHIR resource explorer** · **Message tester** · **Conformance**.

**Mapping profiles tab:** a left list of profiles (Regional Lab ORU v2.5.1 inbound, Regional Lab ORM v2.5.1 outbound, CGH ADT A01/A03/A04/A08, Community Pharmacy NCPDP NewRx, Horizon 270/271, Clearinghouse 837P). Selecting one shows a mapping table:

| Column | Content |
|--------|---------|
| Source | HL7 path (`PID-5.1`), NCPDP path, or X12 element (`NM103`) |
| Source description | Patient family name |
| Target | CareSuite field (`patient.lastName`) and FHIR path (`Patient.name.family`) |
| Transform | None / Uppercase / Date format `yyyyMMdd` → ISO / Code map (link) / Default value / Split / Concatenate |
| Required | Checkbox |
| Sample value | `BELL` → `Bell` |

Actions: "Edit mapping" (inline cell editing with a `StickyFormFooter`), "Add row", "Version" (`Select` v3 Active / v2 Archived, with `DiffView` between versions), and "Publish version" (primary; confirm; audit event). A "Test with sample" button runs the current mapping over a sample message from the Message tester.

**Code mappings tab:** `DataTable`s per value set with a left list: Lab test codes (local `RL-HBA1C` → LOINC `4548-4` Hemoglobin A1c; `RL-K` → LOINC `2823-3` Potassium; `RL-CBC` → LOINC `58410-2` CBC panel), Sex (HL7 `F`/`M`/`U` ↔ FHIR `female`/`male`/`unknown`), Abnormal flags (`H`, `L`, `HH`, `LL`, `A` ↔ FHIR interpretation codes; `HH` and `LL` map to the CareSuite critical flag that triggers the `CriticalAlertModal`), Facility codes (`SFC` ↔ `FAC-SFC`), Provider identifiers (NPI ↔ internal provider ID), Payer IDs (`HHP01` ↔ `PAY-HHP`), and Drug codes (NDC ↔ RxNorm). Unmapped codes received in messages appear in a warning "Unmapped (3)" view with a "Map now" action that opens a `Combobox` over LOINC/RxNorm.

**FHIR resource explorer tab:**

```
┌ Resource types (left 240px) ┬ Sample instance (JSON tree) ───────────────────┬ Definition (right 320px) ─────┐
│ Patient                     │ ▾ Observation                                   │ Observation.valueQuantity     │
│ Encounter                   │   resourceType: "Observation"                   │ Quantity · 0..1               │
│ Observation        ●        │   status: "final"                               │ The value of the observation  │
│ DiagnosticReport            │   ▾ code.coding[0]                              │ when it is a measured amount. │
│ ServiceRequest              │     system: "http://loinc.org"                  │ CareSuite source:             │
│ MedicationRequest           │     code: "4548-4"                              │ OBX-5 + OBX-6                 │
│ Condition · AllergyIntol.   │   subject.reference: "Patient/pat-118204"  ↗    │                               │
│ Coverage · Claim            │   ▾ valueQuantity  value: 8.1  unit: "%"        │                               │
│ DocumentReference · Bundle  │   interpretation: H (High)                      │                               │
└─────────────────────────────┴─────────────────────────────────────────────────┴───────────────────────────────┘
```

- Resource types: Patient, Practitioner, Organization, Encounter, Observation, DiagnosticReport, ServiceRequest, MedicationRequest, Condition, AllergyIntolerance, Immunization, Coverage, CoverageEligibilityRequest / Response, Claim, ExplanationOfBenefit, DocumentReference, Bundle, CapabilityStatement.
- Each type shows a seeded sample instance drawn from the demo cast (Patient = Beatrice Bell; Observation = HbA1c 8.1%; AllergyIntolerance = penicillin; MedicationRequest = metformin 1000 mg BID; Coverage = Horizon Health Plan PPO; Observation = RPM blood pressure 168/98 for David Dunn).
- Clicking any element shows its definition, cardinality, data type, and the CareSuite source field in the right panel.
- A "Try a query" bar simulates FHIR REST calls: `GET /fhir/R4/Observation?patient=pat-118204&code=http://loinc.org|4548-4`. "Run" (primary in this tab) returns a searchset Bundle after the mock latency, with HTTP status, response time, and the JSON tree.

**Message tester tab:** paste or pick a sample message (`Select`: ORM, ORU, ADT A04, NewRx, 270), choose a mapping profile, and "Validate" (shows parser errors with line and field, for example "Line 4 OBR-4: code RL-HBA1X not in Lab test codes"), then "Transform" (shows the resulting FHIR resources side by side). Nothing is sent; a neutral `InlineAlert` says "Test only. No message will be transmitted."

**Conformance tab:** the CareSuite FHIR CapabilityStatement in a readable table (resource, supported interactions read/search/create/update, search parameters, profiles such as US Core), plus the supported HL7 v2 message list with versions. "Download CapabilityStatement" (JSON).

---

### 3.7 Health Data Exchange — `/app/integration/exchange`

**Purpose:** share clinical documents and events securely with other organizations (HIE, referral partners), with patient consent enforced.

**Layout:** PageHeader ("Health Data Exchange", primary "Share document"), `Tabs`: **Outbound** · **Inbound** (`CountBadge` for items awaiting reconciliation) · **Partners** · **Consents** · **Event notifications**.

**Outbound tab (`DataTable`):** sent time, document ID (`DOC-` + 8 digits), document type (C-CDA CCD, Referral Note, Discharge Summary, Transition of Care), patient, recipient partner and address (Direct address in monospace), channel (Direct, HIE query response, FHIR `DocumentReference`), triggered by (user or event, for example "CRM referral REF-40233"), consent check (✓ Consent on file / critical "Blocked — patient opted out"), status (Sent, Delivered, Failed), and actions (Preview, Resend, View message).

**Share document modal (`lg`):**

| Field | Behavior |
|-------|----------|
| Patient* | `PatientSearch`; shows consent status inline (Active HIE consent ✓ / Opted out / Restricted: behavioral health excluded) |
| Document type* | CCD (continuity of care), Referral summary, Discharge summary, Specific encounter note |
| Sections to include | Checklist for CCD: Allergies, Medications, Problems, Results, Vital signs, Immunizations, Procedures, Encounters, Plan of care, Social history. Sections excluded by consent or by sensitive-record rules (module 19) are unchecked and locked with a tooltip ("Excluded by patient restriction") |
| Date range | Last 12 months by default |
| Recipient* | `Combobox` over the partner directory (organization, Direct address, provider) |
| Purpose of use* | Treatment / Payment / Operations / Patient request |
| Message to recipient | `Textarea` |

A **Preview** button opens a `DocumentPreview` rendering of the C-CDA (human-readable stylesheet: header with patient, author, custodian; then each section as a table) with a toggle to view the raw XML in a `CodeBlock`. "Send" (primary) writes the outbound row, a Message Log entry, and a PHI disclosure audit event (module 19, "Accounting of disclosures"); toast "CCD sent to Lakeside Endocrinology · DOC-26120714".

**Inbound tab:** documents received from partners: received time, type, sender, patient match status (Matched to `MRN-118204` ✓ / Possible match (2) / No match), reconciliation status (Pending, Reconciled, Rejected), and "Review". The **Review drawer** (720px) shows `DocumentPreview`, the patient match card (demographics side by side with a "Confirm match" or "Choose another patient" action), and a **reconcile** panel listing incoming medications, allergies, and problems with checkboxes "Add to chart" and conflict markers ("Already on chart: metformin 500 mg BID; incoming 1000 mg BID"). "Reconcile" (primary) files the selected items to the EHR chart (Documents tab and the relevant lists) and writes audit events.

**Partners tab:** `EntityCard`s for partner organizations (Metro Health Information Exchange, Lakeside Endocrinology, Summit Orthopedics, City General Hospital, State Immunization Registry): type, connection link, Direct addresses, supported document types, data use agreement status (Active / Expiring / Expired with date), and "Edit partner".

**Consents tab:** `DataTable` of patient exchange consents: patient, consent type (HIE participation opt-in, opt-out, restriction for specific sections, 42 CFR Part 2 consent for substance-use records), scope (all partners / named partner), effective and expiry dates, source (Portal, front desk paper form scanned), status (Active, Expired, Withdrawn). "Record consent" modal (patient, type, scope, dates, attachment `FileDropzone`, signature). Consents here are the same records used by module 19 Patient Data Privacy; editing in either place updates both.

**Event notifications tab:** subscriptions for encounter notifications (ADT-based admit/discharge alerts sent to the PCP's organization through the HIE), with subscriber, trigger events (A01, A03, A04), patient panel, and status. Toggle per subscription.

---

### 3.8 API Management — `/app/integration/apis`

**Purpose:** expose CareSuite APIs to partners and apps and manage them: clients, keys, scopes, authentication methods, rate limits, throttling, and quotas.

**Layout:** PageHeader ("API Management", secondary "API Monitoring", primary "Register API client"), `Tabs`: **Clients** · **Keys** · **Scopes** · **Rate limits and quotas** · **Endpoints**.

**Clients tab (`DataTable`):**

| Column | Content |
|--------|---------|
| Client | Name + client ID (`cli_sfcportal_01`) |
| Owner / organization | Sunrise Family Clinic (Patient app), Horizon Health Plan (Eligibility gateway), Summit Orthopedics (Referral portal), CareSuite Analytics warehouse (ETL), RPM Device Hub |
| Authentication | OAuth 2.0 client credentials / SMART on FHIR (authorization code + PKCE) / SMART backend services (JWT) / API key |
| Scopes | `TagList` (`patient/Observation.read`, `system/Patient.read`, `eligibility:check`) |
| Rate limit | 600 req/min · burst 100 |
| Quota used | `ProgressCell` 412,880 / 1,000,000 this month |
| Status | Active / Inactive / Blocked (automatically blocked after quota hard stop or by an admin) |
| Last call | Relative time |

Row click opens a `Drawer` (720px) with tabs Details, Keys, Scopes, Limits, Usage (mini charts from 3.9), and Activity.

**Register API client modal (`lg`, `FormStepper` 3 steps):** (1) Details: name*, organization*, contact email*, environment (Sandbox / Production), description; (2) Authentication: method* (`RadioCards`), redirect URIs (for SMART; https only, one per line), JWKS URL (backend services), allowed IP ranges (placeholder for the backend phase); (3) Access: scopes* (`MultiSelect` grouped by resource, with a least-privilege hint "Choose read-only scopes unless the client must write data"), rate limit preset (Standard 600/min, Partner 1,200/min, Bulk 60/min with large payloads, Custom), monthly quota, overage behavior (Hard stop / Throttle to 10% / Allow and notify). Finish shows a one-time **client secret** card: "Copy this secret now. You won't be able to see it again." with `CopyToClipboard` and a required checkbox "I stored the secret securely".

**Keys tab (`DataTable`):** key name, client, prefix and masked value (`cs_live_••••••••••••3f9a`), created, last used, expires, status (Active, Expiring, Expired, Revoked shown as Inactive). Actions per key:

- **Reveal:** step-up MFA (module 19 `StepUpMfaModal`), then the full key shows for 30 seconds with a countdown and `CopyToClipboard`; the reveal is audited.
- **Rotate:** `ConfirmDialog` with a grace period `Select` (Immediately, 24 hours, 7 days). A new key appears as Active; the old key shows "Expiring · valid until Dec 8, 2026 · 3:40 PM".
- **Revoke:** `ConfirmDialog` (danger) that requires typing "REVOKE"; the key becomes Revoked immediately, and calls using it return `401` in API Monitoring.
- **Create key:** modal with client, name, expiry (30/90/180/365 days), and environment.

**Scopes tab:** a catalog table: scope (`patient/Observation.read`), description, resource, access level (read/write), PHI (Yes `Tag`), clients using it, and "Requires approval" toggle. Write scopes and `system/*.read` require privacy officer approval (shows a Pending badge on the client until approved in this tab by a privacy officer).

**Rate limits and quotas tab:** policy cards (Standard, Partner, Bulk, Custom per client) with requests per minute, burst size, concurrent connections, monthly quota, and throttling behavior (`429 Too Many Requests` with `Retry-After`). A `Slider` per policy adjusts the limit with a live preview "At current traffic, Horizon Eligibility gateway would be throttled 0.4% of minutes". "Save policies" (primary in this tab).

**Endpoints tab:** the published API catalog: method, path (`GET /fhir/R4/Patient/{id}`, `POST /api/v1/eligibility`, `POST /fhir/R4/Observation`), description, scopes required, version, status (Active / Deprecated with sunset date), and "Try it" (opens the Workbench query bar prefilled).

---

### 3.9 API Monitoring — `/app/integration/apis/monitoring`

**Purpose:** watch API traffic in near real time: calls per minute, latency, error rates, throttling, and per-client usage.

**Layout:**

```
PageHeader: API Monitoring      Period [Last 1 hour ▾]  Client [All ▾]  Environment [Production ▾]       [Export]
┌ KPI row ──────────────────────────────────────────────────────────────────────────────────────────────┐
│ Calls/min 312 │ p95 latency 240 ms │ Error rate 0.6% │ 4xx 1.9k │ 5xx 41 │ Throttled (429) 118 │ Uptime 99.98% │
├──────────────────────────────────────────────────────┬──────────────────────────────────────────────────┤
│ Calls per minute (line, by client, stacked toggle)   │ Latency p50 / p95 / p99 (line, SLO 500 ms dashed) │
├──────────────────────────────────────────────────────┼──────────────────────────────────────────────────┤
│ Error rate by status class (stacked bar 2xx/4xx/5xx) │ Per-client usage vs quota (horizontal bars)       │
├──────────────────────────────────────────────────────┴──────────────────────────────────────────────────┤
│ Top endpoints table · Live request tail (pause/resume)                                                  │
└─────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Components and behavior:**

- `KpiCard` × 7 (the row wraps on narrower screens). Error rate and 5xx deltas are green when they fall.
- `LineChart` **Calls per minute** with one series per client (palette order) and a stacked toggle; clicking a client in the legend filters the whole page to that client.
- `LineChart` **Latency** p50, p95, p99 with a dashed SLO line at 500 ms; points above the SLO show a warning marker.
- `BarChart` **Error rate by status class** per 5-minute bucket; clicking a 5xx segment opens the live tail filtered to those calls.
- **Per-client usage vs quota** `BarChart` (horizontal) with quota as a dashed line; clients above 90% of quota show a warning badge and an "Adjust quota" link to 3.8.
- **Per-client charts:** choosing a client (filter or legend) adds a client panel with its own calls/min `Sparkline`, latency, error rate, top scopes used, and rejected-auth count (for example revoked key calls returning `401`).
- **Top endpoints** `DataTable`: endpoint, calls, p95 latency, error rate, throttled count.
- **Live request tail** (compact table fed by a simulator every 2 seconds): time, client, method, path, status code (`200`, `201`, `401`, `429`, `503` with tone badges), latency, request ID (`req_` + 8 hex). A row opens a drawer with request and response headers and a truncated body (PHI masked by default).
- **Alerts:** "Alert rules" button opens a drawer with rules (error rate > 2% for 5 minutes, p95 > 500 ms for 10 minutes, quota > 90%), each with notification recipients and an enabled toggle. A triggered rule creates a notification (bell) and a warning `AlertBanner` on this page.

---

### 3.10 Error and Retry Queue — `/app/integration/errors`

**Purpose:** work every failed or rejected message to resolution: see why it failed, fix it, resend it, or retry in bulk.

**Layout:** PageHeader ("Error and Retry Queue", primary "Retry selected" enabled when rows are selected), KPI strip (Open 14 · Auto-retrying 3 · Resolved today 22 · Oldest open 3h 12m), saved-view tabs: Open · Auto-retrying · Needs edit · Resolved · Ignored.

**Columns:**

| Column | Content |
|--------|---------|
| First failed | Date + time |
| Message | Message ID link + type (`ORU^R01`) |
| Connection | Regional Lab LIS |
| Error category | `Tag`: Patient not matched, Validation, Mapping (unmapped code), Rejected by partner, Transport / timeout, Authentication, Duplicate |
| Error reason | "PID-3 MRN-990112 not found in master patient index", "999 rejected: NM109 missing billing provider NPI", "HTTP 422: Observation.code required", "TLS certificate expired", "Gateway timeout (504)" |
| Attempts | "2 of 3" with next auto-retry time ("Next retry in 1 min 40 s") |
| Business record | Linked ID (`CLM-26004417`, `RX-4410023`) |
| Status | Failed / Retrying / Rejected / Closed (resolved) |
| Assignee | Avatar or "Unassigned" |
| Actions | `ActionMenu`: Retry now, Edit and resend, Assign, Ignore with reason, Open message |

**Filters:** Connection, Error category, Message type, Age (> 1 h, > 4 h, > 24 h), Assignee.

**Row click:** `Drawer` (720px) with the error detail: error text, the failing segment or element highlighted in a `CodeBlock`, a plain-language **suggested fix** ("The patient was registered at Regional Lab under a different MRN. Match to an existing patient or create a merge request."), attempt history (`Timeline`), and actions.

**Edit and resend (`Modal` `xl`):** a two-pane editor: left, the parsed field grid (as in 3.5) with editable cells; right, the raw message updating live. Common fixes are one-click helpers: "Match patient" (opens `PatientSearch`; selecting Beatrice Bell rewrites PID-3 to `MRN-118204`), "Apply code mapping" (for unmapped codes; also offers "Save to code mappings"), "Insert billing provider NPI" (from the provider directory). Before sending, a `DiffView` shows the original against the edited message, and a reason is required. "Resend" (primary) moves the row to Retrying, then to Closed after the mock ACK; toast "Message resent · ACK AA · filed to EHR". Edited messages keep a link to the original in History, and the edit is audited (module 19).

**Bulk retry:** selecting rows shows the bulk bar ("5 selected · Retry · Assign · Ignore · Clear"). Retry runs the selected messages sequentially with a progress `Modal` (per-row ✓ or the critical icon) and a summary ("4 succeeded, 1 failed again: authentication").

**Automatic retries:** messages with transient errors (timeout, 5xx, connection refused) follow the connection's retry policy and show Retrying with a countdown; after the last attempt they become Failed and create a notification for the connection owner. Non-transient errors (validation, patient not matched) skip automatic retry and land in "Needs edit".

**Empty state:** "No failed messages · All interfaces are healthy" with a `CheckCircle2` icon.

---

## 4. End-to-end workflow in the UI — "Order and Result Exchange"

The Scenario Launcher seeds Beatrice Bell (`MRN-118204`, Sunrise Family Clinic, PCP Dr. Anil Rao) with no open HbA1c order. Persona switches are noted per step.

| Source step | Screen and exact interaction | Visible result |
|-------------|------------------------------|----------------|
| 1. EHR places a lab order; integration engine sends HL7 ORM to the lab system | As **Physician (Dr. Rao)**: EHR chart → Orders → **New order** → HbA1c (LOINC 4548-4), Regional Lab → **Sign order**. Switch to **Integration engineer (Ken Watanabe)**: Dashboard live feed → click the new `ORM^O01` row | Order `ORD-330918` appears in LIS Test Orders; Message Log shows `MSG-3C71A0E5B2` `ORM^O01` → Regional Lab LIS, status Accepted, ACK `AA` in 1.1 s; EHR Orders tab shows "Transmitted ✓" |
| 2. Lab accessions the sample and later returns an HL7 ORU result | As **Lab technologist (Lee Kim)**: LIS Accessioning → scan specimen `LAB-78433` → accession; Result Entry → HbA1c 8.1 % → **Verify and release**. Switch to **Integration engineer**: Message Log tab "HL7 v2" | An inbound status update (`ORC-1 = SC`) then `ORU^R01` `MSG-7D40E19B2A` at 10:45:38 with status Accepted; the Message Viewer Parsed tab shows OBX-5 = 8.1, OBX-8 = H with tooltips |
| 3. Result is normalized and written into the EHR chart and population registry | In the Message Viewer: **Normalized (FHIR)** tab → `Observation` with LOINC 4548-4, `valueQuantity` 8.1 % → **Linked records** tab → open the EHR Results card, then the Population registry card | EHR Results tab shows HbA1c 8.1 % (High) filed at 10:45:52 and a Clinical Inbox item for Dr. Rao; the Population Health diabetes program registry updates Beatrice Bell's latest A1C to 8.1 % (not controlled) |
| 4. If a specialty referral is needed, FHIR/document exchange shares the CCD summary | As **Physician (Dr. Rao)**: create a referral to Lakeside Endocrinology (CRM referral `REF-40233`) → **Share CCD**. As **Integration engineer**: Health Data Exchange → Outbound → open `DOC-26120714` → **Preview** | Consent check ✓ (HIE consent active); CCD with Problems, Medications (metformin 1000 mg BID), Allergies (penicillin), Results (HbA1c 8.1 %) rendered in `DocumentPreview`; status Delivered; Message Log row "C-CDA CCD · Direct · Metro HIE" |
| 5. Eligibility API checks coverage before the specialty visit | As **Front desk (Maria Lopez)**: RCM Insurance Verification → Beatrice Bell → **Check eligibility** (Horizon Health Plan). As **Integration engineer**: API Monitoring → Client "Horizon Eligibility gateway" | The first `270` times out (`504`) and goes to Retrying; auto-retry after 30 s returns a `271`: Active coverage, PPO, specialist copay $50, deductible remaining $650. API Monitoring shows the call, the `504`, and the successful retry in the live tail |
| 6. API monitoring dashboard tracks success rates and failed message retries | As **Integration engineer**: Integration Health Dashboard → Recent failures shows the `270` row as "Resolved by retry"; Error and Retry Queue → **Resolved** tab; API Monitoring → error-rate chart | Success rate remains 99.2 %, the failure count returns to its prior value, and the scenario's messages (ORM, status, ORU, CCD, 270/271) are all visible with linked records |

## 5. Practical example demo script — Clinic EHR sends an HL7 lab order to Regional Lab; results return automatically within minutes of verification, with no fax

1. Open the Integration Health Dashboard; on the interface status grid, note **Sunrise EHR** and **Regional Lab LIS** both Connected, and the result turnaround strip "median 48 s".
2. Open Message Log → search Business ID `LAB-78421`. Three rows appear for Julia Martin (CBC + BMP, ordered at Sunrise Family Clinic): `ORM^O01` outbound (7:52 AM, ACK `AA`), the accession status update (8:10 AM collection, accessioned at Regional Lab), and `ORU^R01` inbound received at 9:45:31 AM.
3. Open the `ORU^R01` in the Message Viewer → Parsed tab → OBX for potassium (LOINC 2823-3) shows 6.4 mmol/L with OBX-8 = `HH`; the tooltip explains "HH = Critical high", and the code mapping links it to the CareSuite critical flag.
4. Open the History tab: Received 9:45:31 → Mapped → Filed to EHR 9:45:44 → ACK `AA` sent. The summary rail shows "Verified 9:45 AM → filed in chart 13 s later".
5. Open Linked records → EHR Results card: the result is in Julia Martin's chart with no manual entry, the `CriticalAlertModal` was raised for the ordering clinician, and the entry exists in `/app/lab/critical`.
6. Return to the dashboard: the message volume chart shows the morning lab traffic, and there is no fax or manual-entry step anywhere in the trail.

## 6. Mock data

| Entity | Seed |
|--------|------|
| Connections | 12: Sunrise EHR (HL7 v2.5.1 MLLP, bidirectional), CGH ADT feed (HL7 ADT outbound), Regional Lab LIS (`CON-LAB-RL`, ORM out / ORU in), Community Pharmacy (NCPDP SCRIPT 2017071), Community Pharmacy claims (NCPDP Telecom D.0), Horizon X12 gateway (270/271, 278, 835), Clearinghouse 837 (837P/837I, 999, 277CA; seeded Retrying), Metro HIE (C-CDA over Direct, FHIR R4, ADT notifications), Lakeside Endocrinology (Direct), Summit Orthopedics EHR (FHIR R4), State Immunization Registry (HL7 VXU; seeded Failed with an expired certificate), RPM Device Hub (FHIR Observation inbound) |
| Partners | 6 organizations with Direct addresses, data use agreements, and supported document types |
| Messages | 5,000 detailed messages (7 days) across all types and statuses, plus aggregate counts for 30 days (≈520,000); scenario messages for Beatrice Bell (`ORD-330918`, `LAB-78433`) and Julia Martin (`LAB-78421`); simulator adds a message every 15 s |
| Errors | 14 open (5 patient not matched, 3 validation, 2 unmapped codes, 2 transport, 1 authentication, 1 duplicate), 22 resolved today, 3 auto-retrying |
| Mapping profiles | 6 profiles with 20–60 rows each; 3 versions of the Regional Lab ORU profile |
| Code mappings | ≈150 lab codes (local → LOINC), sex, abnormal flags, facility, provider NPI, payer IDs, 350 NDC ↔ RxNorm |
| FHIR samples | One sample instance per resource type, drawn from the demo cast |
| Exchange documents | 140 outbound, 60 inbound (8 awaiting reconciliation), 310 exchange consents (12 opt-outs, 4 Part 2 consents) |
| API clients and keys | 5 clients, 9 keys (1 expiring, 1 revoked), 24 scopes, 4 rate-limit policies |
| API traffic | 7 days of per-minute aggregates per client; a live-tail simulator emitting a request every 2 s, including periodic `429` and `401` responses |

## 7. Feature coverage checklist

| Source feature | Where it lives in the UI |
|----------------|--------------------------|
| EHR/EMR Integration — exchange demographics, encounters, notes, and orders with EHR systems | 3.2 Connections (Sunrise EHR, CGH ADT feed, Summit Orthopedics EHR), 3.3 Connection Detail (message types ADT/ORM/MDM, routing), 3.4 event sources table (ADT A01/A03/A04/A08, ORM, notes as MDM/C-CDA), 3.6 mapping profiles, 3.7 inbound reconciliation into the chart |
| HL7 and FHIR Integration — HL7 v2 messages and FHIR APIs for standards-based exchange | 3.4 Message Log (HL7 v2 and FHIR views), 3.5 Message Viewer (segment parser, field tooltips, raw, FHIR JSON tree, ACK), 3.6 Workbench (mapping profiles, code mappings, FHIR resource explorer, message tester, conformance) |
| Laboratory and Pharmacy Integration — send orders/prescriptions and receive results/dispense status | 3.2/3.3 Regional Lab LIS and Community Pharmacy connections, 3.4 ORM/ORU and NCPDP NewRx/RxFill/RxRenewal rows, 3.5 linked records into LIS, EHR, and Pharmacy, section 5 demo |
| Insurance and Payer Integration — eligibility, claims, remittance, and prior-auth transactions | 3.2/3.3 Horizon X12 gateway and Clearinghouse 837, 3.4 X12 270/271, 837P/837I, 999, 277CA, 835, 278 rows, 3.5 X12 loop viewer, 3.8 Horizon Eligibility API client, section 4 step 5 |
| Healthcare Data Exchange — share clinical documents and events across organizations securely | 3.7 Health Data Exchange (outbound and inbound C-CDA documents, preview, reconciliation, partners, consents, ADT event notifications), consent enforcement shared with module 19 |
| API Integration and Management — expose/manage APIs with authentication, throttling, and monitoring | 3.8 API Management (clients, keys with reveal/rotate/revoke, scopes, authentication methods, rate limits, throttling, quotas, endpoint catalog), 3.9 API Monitoring (calls/min, latency, error rates, per-client charts, live tail, alert rules), 3.1 dashboard KPI |

## 8. Acceptance criteria

- [ ] The dashboard shows the five KPIs, the interface status grid grouped by partner type, volume and success charts, recent failures, the live feed, and the result turnaround strip; each element links to its filtered page.
- [ ] A connection can be created through the 5-step wizard, tested with the animated step checklist, enabled and disabled with a reason, and its credentials are masked until revealed through step-up MFA.
- [ ] The seeded State Immunization Registry connection fails its test at the TLS step with an expired-certificate message, and its dashboard card shows the critical badge.
- [ ] Placing a lab order in the EHR creates an `ORM^O01` row; releasing a result in LIS creates an `ORU^R01` row; signing an e-Rx creates an `NCPDP NewRx` row; eligibility checks, claim submissions, remittances, and prior auths create the matching X12 rows; each row links back to its business record.
- [ ] The Message Viewer parses HL7 into a segment tree and field grid with tooltips, highlights raw fields when a parsed field is selected, shows the FHIR JSON tree with clickable references, shows the ACK, and lists linked records.
- [ ] PHI fields in message content are masked for users without `patients:read_phi`, and every viewer open writes an audit event.
- [ ] The Workbench mapping profiles are editable and versioned with a `DiffView`; unmapped codes can be mapped; the FHIR explorer shows a sample for every listed resource type; the message tester validates and transforms without sending.
- [ ] A CCD can be previewed and shared only when consent allows; excluded sections are locked; inbound documents can be matched and reconciled into the chart.
- [ ] API keys can be created, revealed (with step-up MFA, for 30 seconds), rotated with a grace period, and revoked (typed confirmation); revoked keys produce `401` responses in API Monitoring.
- [ ] API Monitoring shows calls/min, latency percentiles with the SLO line, error rates by status class, per-client usage against quota, and a live request tail that can be paused.
- [ ] Failed messages appear in the Error and Retry Queue with a reason and suggested fix; edit and resend shows a `DiffView` and requires a reason; bulk retry reports per-row results; transient errors auto-retry with a countdown.
- [ ] The Scenario Launcher runs "Order and Result Exchange" end to end without dead ends.

## 9. Advanced capabilities

Every page in this module meets the [Advanced Experience Standard](../foundation/09-advanced-experience-standard.md): universal capabilities U1–U15 and the requirements of its archetype. The table adds the module-specific advanced features on top of section 3.

**Module-wide:** every message links to the business event that produced it and the record it changed in other modules; throughput and error rates stream in real time; replay and resend are audited; PHI inside messages is masked for users without PHI permission.

| Page | Advanced functionality | Advanced UI |
|------|------------------------|-------------|
| 3.1 Integration Health Dashboard | Throughput, latency, and error rate per connection with SLOs; anomaly detection; incident timeline | Live charts; connection health tiles; TV mode |
| 3.2 Connections | Health score per connection; certificate and credential expiry; bulk pause and resume | Status chips; expiry countdowns; saved views |
| 3.3 Connection Detail | Configuration versioning; test message send; mapping overview; uptime history | Tabs with counts; diff before save; uptime bar |
| 3.4 Message Log | Full-text search across segments; correlation by patient or order; live tail with pause | Live feed with "Pause"; virtualized list; group by status |
| 3.5 Message Viewer | Segment tree with field descriptions; compare two messages; validation against the profile | Code view with wrap toggle; diff view; copy field path |
| 3.6 HL7 and FHIR Workbench | Mapping builder with test runs; validation against profiles; transform preview | Split input/output; live validation |
| 3.7 Health Data Exchange | Query patient records from external networks (simulated); consent checks; record reconciliation | Result list with source chips; reconcile side by side |
| 3.8 API Management | API keys with scopes, rotation, and expiry; rate limits; developer documentation preview | Step-up MFA for key reveal; copy with masking |
| 3.9 API Monitoring | Latency percentiles; error breakdown; consumer usage | Percentile charts; drill to requests |
| 3.10 Error and Retry Queue | Root-cause grouping; bulk retry with progress; fix-and-replay; auto-retry policies | Group by error; bulk progress toast; partial failure summary |

**Additional acceptance criteria**

- [ ] Every message shows the business event and the records it touched, with links into the other modules.
- [ ] A bulk retry reports progress and lists every message that failed again with its reason.
