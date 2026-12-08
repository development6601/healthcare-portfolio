# 09 — Advanced Experience Standard

CareSuite is a showcase product. Every page must feel like a mature, enterprise-grade healthcare application, not a basic CRUD screen. This document defines the **advanced level** that every page and every shared component must reach, in functionality and in UI.

It applies on top of the page specs in the module blueprints:

- A module page spec (section 3) says **what** the page contains.
- This standard says **how deep** every page must go: the power features, intelligence, collaboration, and polish that turn a page from "works" into "advanced".
- Each module blueprint lists its page-by-page advanced additions in **section 9, "Advanced capabilities"**.

If a page spec and this standard differ, implement the more capable behavior, unless it breaks the design system ([02](02-design-system.md)), motion rules ([07](07-motion-and-animation.md)), responsive rules ([08](08-responsive-design.md)), or accessibility (WCAG 2.1 AA). Everything stays frontend-only: "real-time", "AI", and "collaboration" features are simulated by the mock engine ([05](05-mock-data-and-frontend-state.md)) and labeled as simulated where the user could mistake them for real.

---

## 1. What "advanced" means

| Level | Description | Accepted? |
|-------|-------------|-----------|
| Basic | Renders the data from the spec; one action per record; static numbers; generic empty state | No |
| Complete | Every field, action, and state from the spec works | No, this is the minimum input |
| **Advanced** | Complete, plus the universal capabilities in section 2, the archetype features in section 3, the UI quality bar in section 4, and the module's section 9 additions | **Yes, required for every page** |

A page is advanced when a power user can work through it **fast** (keyboard, bulk, saved views), **safely** (validation, undo, audit), **with context** (related records, history, insight), and **without leaving it** (drawers, inline edit, quick actions), and when it looks and moves like a premium product on every device.

---

## 2. Universal capabilities (every page)

Every routed page implements all of these unless the row says when it applies.

| # | Capability | Requirement |
|---|------------|-------------|
| U1 | **Live data context** | "Updated 12s ago" caption with a manual refresh button. Operational pages (dashboards, queues, boards, feeds) auto-refresh (default 60s) and show a `LiveDot`. New or changed records animate in (07 section 3.3). |
| U2 | **Optimistic updates with rollback** | Mutations update the UI immediately, show a pending indicator on the affected item, and roll back with an error toast and "Retry" if the mock service fails. |
| U3 | **Deep links for every view state** | Tabs, filters, sort, search, date range, selected record, and open drawer live in the URL. A "Copy link" action exists in the page header `⋯` menu. Reloading restores the exact view. |
| U4 | **Keyboard power** | Page shortcuts are registered with the global `?` help overlay. Lists support `j`/`k` (or arrow keys) to move, `x` to select, `Enter` to open, `e` to edit where editing exists. The page's main actions are also registered as CommandPalette actions. |
| U5 | **Undo before confirm** | Reversible actions (archive, reassign, move stage, mark read, dismiss) complete instantly and show a toast with "Undo" (6s). Irreversible or clinical-risk actions use `ConfirmDialog` with a reason; high-risk ones require step-up MFA (06 section 5a). |
| U6 | **Audit and activity** | Every record detail has an Activity timeline: who, what, when, from where, with field-level before/after (`DiffView`). Every mutation writes an audit event (module 19). |
| U7 | **Related context** | Detail pages show a related-records rail (patient, encounters, orders, claims, tasks, documents across modules), with deep links. Patient-scoped pages show the `PatientBanner`. |
| U8 | **Intelligence** | Where the data supports it, the page surfaces at least one insight: an `InsightCard` (anomaly, trend, risk, next best action), smart defaults, or CDS/AI suggestions. AI and CDS output is always labeled ("AI-generated", "CDS rule") with evidence and Accept / Dismiss / Snooze. |
| U9 | **Personalization** | Saved views, favorites (star) and "Recently viewed" for records, density and column preferences, and dashboard widget layout persist per user in `caresuite:v1:<store>`. |
| U10 | **Output** | Lists and reports export CSV, Excel, and PDF (selected rows or all matching). Detail pages have a print-ready view (`PrintLayout`). Reports can be scheduled (simulated) and shared by link. |
| U11 | **Complete states** | Shape-matched skeleton; first-use empty state with illustration and guided action; "no results" with "Clear filters"; error with Retry and a "Details" disclosure; permission-denied with "Request access"; per-widget partial failure (one broken card never blanks the page); read-only mode for view-only roles (actions visible but disabled with a reason tooltip); masked PHI for users without PHI permission; a stale-data banner when the simulated connection drops. |
| U12 | **Collaboration** | Records that people work on together (patients, admissions, claims, referrals, cases, prior auths, tasks, tickets) support comments with `@mentions`, an owner/assignee, "Follow" for notifications, and "Create task" prefilled from the record. A simulated presence chip ("Dr. Rao is viewing") appears on shared records. |
| U13 | **Data quality** | Inline validation, duplicate detection on create, completeness meters on records, and "last verified" dates for identity, insurance, and credentials. |
| U14 | **Bulk and batch** | Any list where the user handles more than one item at a time supports multi-select, "Select all N matching", bulk actions with a progress toast ("Updating 24 claims… 18/24"), and a summary of partial failures. |
| U15 | **Time awareness** | Due dates, SLAs, and aging show as countdown chips or rings that change tone as they near breach (neutral, then warning at 25% remaining, then critical when breached). Times respect the scenario clock. |

---

## 3. Archetype requirements

Every page spec maps to an archetype in [08](08-responsive-design.md) section 4. In addition to the universal capabilities, each archetype must include the following.

### 3.1 Dashboard (role homes, module overviews)

- **Scope controls:** date range with presets plus **compare to previous period / same period last year**; facility, department, or entity scope switcher where data allows.
- **KPI cards** with count-up value, delta vs comparison, sparkline, **target with progress**, status threshold coloring, and drill-down to the filtered list that produced the number.
- **Charts** with tooltips that show the comparison value, click-to-drill to a filtered list or drawer, legend toggling of series, target/benchmark lines, and event annotations (for example "EHR downtime", "Flu season start").
- **Insight strip:** the top 3 anomalies or opportunities as `InsightCard`s, each with a one-click action.
- **Action center:** "Needs your attention" list (overdue, critical, assigned to me) with inline quick actions.
- **Customize:** show, hide, and reorder widgets (desktop drag with @dnd-kit, phones and keyboard via "Move up/down"), persisted per user, with "Reset layout".
- **Presentation mode:** a full-screen, auto-rotating TV view for operational dashboards (bed board, lab, pharmacy, ED, integration health).
- **Snapshot export:** "Export dashboard as PDF" with the current filters printed in the header.

### 3.2 List / worklist

- **Saved views** as a tab strip with live **counts**, built-in views from the spec plus user "Save view" (name, share with team toggle), rename, and delete.
- **Search** across all visible fields plus IDs, with highlighted matches.
- **Filters:** quick filter chips, the `FilterBar`, and an **advanced filter builder** (field, operator, value; AND groups) for power users.
- **Sorting:** single click sorts; **Shift+click adds secondary sorts** (order numbers shown in headers).
- **Columns:** show/hide, **reorder**, and reset, persisted per user.
- **Row expansion** for a quick inline preview without leaving the list; **preview drawer** with "Previous / Next" (`j`/`k`) through the current result set.
- **Inline edit** of simple fields (assignee, status, priority, due date) where the role allows, with optimistic save.
- **Selection:** per row, per page, and "Select all N matching"; bulk actions with progress and partial-failure summary (U14).
- **Totals footer** for numeric/currency columns (sum, average, count) computed on the filtered set.
- **Aging and SLA** columns rendered as countdown chips (U15); priority rendered as an icon plus text.
- **Group by** (status, owner, payer, department…) with collapsible group headers and group counts, for worklists where the spec names a grouping.
- **Live rows:** inserted rows highlight for 3s; a "3 new items · Show" pill appears instead of shifting the list while the user is scrolling.
- Lists above 200 rows virtualize or paginate; the phone card list uses "Load more".

### 3.3 Detail with tabs (records)

- **Header:** identity, status badge, key facts, owner, and the record's **next step** (`StatusPipeline` with the current stage and the action that advances it).
- **Tabs with counts** (for example "Orders 4", "Documents 12"); the active tab is in the URL.
- **Right summary rail** (desktop) with related records (U7), alerts, and quick facts; on phones it becomes a "Summary" sheet.
- **Edit in place:** sections switch to edit mode individually, with a sticky Save/Cancel bar and dirty-state guard.
- **Activity, comments, attachments** (U6, U12) as tabs or rail sections.
- **Previous / Next record** navigation when opened from a list, keeping the list context.
- **Version history** for documents, plans, and configurations, with compare (`DiffView`) and restore.
- **Print / export** of the record (face sheet, summary, packet).

### 3.4 Wizard

- **Autosave draft** to local storage on every step change and every 10s, with "Resume draft" on return and "Discard draft".
- **Prefill** from context (patient, encounter, referral, selected rows) and smart defaults (most-used values for this user).
- **Live summary rail** (desktop) or "Review so far" sheet (phones) that updates as the user types.
- **Conditional steps** that appear only when needed, with the stepper updating smoothly.
- **Duplicate and conflict checks** before the final step (patients, members, providers, appointments, campaigns).
- **Review step** with "Edit" links back to each step, and a clear statement of what will happen on submit.
- **Success screen** with the created ID, a success animation, and the 2–3 most likely next actions.

### 3.5 Board (Kanban, bed board, flow board)

- Column counts and totals (for example claim amounts), **WIP limits** with a warning when exceeded.
- **Swimlanes / group by** (owner, priority, payer, ward).
- Card **aging** chips and SLA rings (U15); priority and risk badges.
- Drag with **transition rules** (invalid drops shake and explain why), keyboard move, and the "Move to" menu; bulk move for selected cards.
- Collapsible columns; quick filters; card quick view drawer; "Card / Table" toggle to the same data as a list.

### 3.6 Calendar / scheduler

- Drag to reschedule and drag to resize, with **conflict detection** (double booking, provider unavailable, room conflict, credentialing lock) and an explanation before confirm.
- Availability shading, blocked time, overbooking indicator, and a "now" line.
- Multi-provider resource view, provider and location filters, color legend by visit type.
- **Next available** finder, **waitlist auto-offer** when a slot opens, recurring appointments, and print day sheet.
- Mini month navigator with appointment density dots.

### 3.7 Workspace (note editor, Rx processing, claim editor, result entry, PA review)

- **Autosave** with a "Saved 3s ago" indicator and version history.
- **Resizable split panes** (desktop) with remembered sizes; supporting panels as sheets on phones.
- **Context panels:** history, prior values, guidelines, CDS/AI suggestions, related documents.
- **Templates and smart phrases** (for example `.vitals`, `.ros`), quick-pick lists of favorites and recent items.
- **Pre-submit checklist** that blocks sign/submit until required items pass, with jump links to each issue.
- **Sign / attest / submit** with step-up MFA for sensitive actions; post-submit next-item flow ("Submit & next").
- Keyboard-first operation with shortcuts listed in the `?` overlay.

### 3.8 Conversation (messages, AI assistant, chat)

- Thread list with unread state, filters (unread, assigned to me, flagged), and search inside threads.
- **Assignment and routing** to people or pools, response-time SLA chips, and status (Open, Waiting on patient, Closed).
- **Quick replies and templates**, attachments with preview, and an **AI-drafted reply** (labeled, editable, never auto-sent).
- Typing indicator and read receipts (simulated), and an "Escalate to visit / task" action.

### 3.9 Settings / admin

- Section search, a **change preview** and **diff before save**, "Reset to default", and per-setting help text.
- **Impact summary** before save ("This affects 42 users").
- Change history per section with who/when and restore.

### 3.10 Matrix (permission matrix, scorecards, roster)

- Sticky headers on both axes, row and column bulk toggles, search, and a pending-changes highlight with "Review changes" before save.
- Compare two entities side by side (two roles, two providers, two weeks).

### 3.11 Reports and analytics

- Date range with comparison, filters, and **drill-down chains** with breadcrumbs (chart → segment → list → record).
- Chart / table toggle, pivot or group-by, benchmarks and targets, and annotations.
- **Narrative summary** (labeled "AI-generated summary") that explains the top changes in plain language.
- Save as custom report, schedule delivery (simulated email), export PDF/Excel/CSV, and share link.

### 3.12 Patient-facing pages (Patient Portal, patient side of telehealth)

- Plain-language explanations with "What this means" disclosures; friendly, encouraging copy.
- Personalized next steps on Home (due screenings, unpaid balance, upcoming visit check-in).
- **Proxy access switcher** (parent, caregiver) and a language toggle (English / Spanish UI labels, simulated).
- Reminders and "Add to calendar"; progress indicators for multi-step tasks; larger targets (48px) and readable type.

---

## 4. Advanced UI quality bar

| Area | Requirement |
|------|-------------|
| Page header | Title, context line (facility, scope, record ID with copy), status badge, live/updated caption, one primary action, secondary actions, and a `⋯` menu (Copy link, Print, Export, Shortcuts). |
| Hierarchy | Every section has a title, an optional count, and an optional action at the right. Content follows the 8px spacing grid and the 12-column layout on desktop. |
| Rich cells | `PatientCell`, `ProviderCell`, progress cells, sparkline cells, relative-time cells with absolute tooltips, SLA countdown chips, currency right-aligned with tabular numbers. |
| Data visualization | Comparison values in tooltips, target lines, annotations, legend toggling, accessible "View as table", and click-to-drill with a hover/focus affordance. |
| Density | Comfortable and compact modes for lists; the compact mode is the default for fine pointers on worklists. |
| Empty and first-use | Illustration (src/assets/illustrations), a sentence explaining the value of the page, the primary action, and a secondary "Load sample data" in demo mode. |
| Feedback | Every action gives feedback within 100ms (pressed state, pending indicator, or optimistic change) and a result (toast, inline success, or animation). |
| Motion | Page choreography, signature animations, and micro-interactions exactly as in [07](07-motion-and-animation.md); nothing animates without purpose. |
| Responsiveness | Every advanced feature exists on phones too, in its phone form (sheets, card lists, step screens) per [08](08-responsive-design.md). |
| Accessibility | All advanced controls are keyboard operable, labeled, and announced (live regions for counts, saves, and streaming text). |

---

## 5. Shared component capabilities required by this standard

These capabilities are part of the shared components in [03](03-component-library.md) section 10, so pages get them by configuration rather than by re-implementing them:

| Component | Advanced capabilities |
|-----------|-----------------------|
| `DataTable` | Saved views with counts, multi-sort, column reorder, row expansion, keyboard row navigation, select all matching, totals footer, live-row highlight, export of selection or all matching |
| `FilterBar` | Quick chips, filter popovers, "More filters", phone sheet, advanced filter builder, URL sync |
| `KpiCard` | Target with progress, comparison delta, sparkline, footnote, drill-down, per-card loading and error |
| `ChartCard` | Insight line, series toggling via the legend, "View as table", CSV export of the chart data, expand to full screen, drill callback |
| `KanbanBoard` | WIP limits, column totals, aging chips, transition rules, keyboard and "Move to" alternatives |
| `FormStepper` and wizards | Autosave draft and resume, conditional steps, review step with edit links |
| `Timeline` / `ActivityFeed` | Filters by event type, field-level diffs, live insert |
| `CommandPalette` | Page-registered actions, recent records, favorites |

---

## 6. How to apply it when building a page

1. Read the module page spec (section 3) and the module's **section 9** row for that page.
2. Identify the archetype and add its section 3 requirements.
3. Add the universal capabilities (section 2) that are not already provided by shared components.
4. Check the UI quality bar (section 4) at 360px, 768px, 1024px, and 1440px.
5. Verify with the acceptance criteria below.

## 7. Acceptance criteria

- [ ] Every page implements the universal capabilities U1–U15 that apply to it.
- [ ] Every page implements its archetype requirements from section 3.
- [ ] Every row of the module's section 9 "Advanced capabilities" table is implemented and demonstrable with seed data.
- [ ] The shared components expose the section 5 capabilities, and pages use them instead of custom copies.
- [ ] Reloading any page restores its exact view from the URL; saved views and preferences survive a reload.
- [ ] Every mutation is optimistic, undoable or confirmed as specified, and visible in the audit log.
- [ ] Every AI or CDS element is labeled, shows its evidence, and can be accepted, dismissed, or snoozed.
- [ ] All advanced features work by keyboard and on a 360px phone.
