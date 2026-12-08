# 03 — Component Library

Every reusable component used by the 19 modules. Module blueprints reference these components by name (for example "`DataTable` with row selection") and only describe module-specific behavior. If a module needs something not listed here, it is defined inside that module's document under "Module-specific components".

Location: `src/components/`. Each component has a Storybook-style demo page at `/app/dev/components` (visible to `super_admin` only) so the client can review the kit in isolation.

Every component also implements its animation from [07-motion-and-animation.md](07-motion-and-animation.md) section 3 and its device behavior from [08-responsive-design.md](08-responsive-design.md) section 3 (for example, `DataTable` switches to card mode on phones, `Modal` becomes a full-screen sheet, and `Drawer` becomes a bottom sheet). Pages get animation and responsiveness from the components by default.

---

## 1. Actions

### Button

| Variant | Look | Use |
|---------|------|-----|
| `primary` | `--primary-700` fill, white text, hover `--primary-800` | The single main action of a page, form, or modal (Save, Submit Claim, Admit Patient) |
| `secondary` | White fill, `--ink-200` border, `--ink-800` text, hover `--ink-50` | Alternative actions (Cancel, Export, Print) |
| `ghost` | No border, `--ink-600` text, hover `--ink-50` | Toolbar and inline actions |
| `danger` | White fill, `--primary-900` border and text; confirm step required | Destructive actions (Delete, Deny, Revoke, Cancel Admission) |
| `link` | `--primary-700` text, underline on hover | Inline navigation inside text and tables |

- Sizes: `sm` 32px, `md` 40px (default), `lg` 48px (Portal and login).
- Optional leading icon (16px). Icon-only buttons need an `aria-label` and a tooltip.
- **Loading state**: label is replaced by a spinner plus a verb in progress ("Saving…"), and the button is disabled. Every mock service call shows this state for its simulated latency (300–900ms).
- Rule: at most one `primary` button visible per page header, per modal footer, and per form.

### SplitButton / ActionMenu

- `SplitButton`: primary action plus a chevron that opens related actions (for example "Submit Claim ▾ → Submit & Next, Save as Draft").
- `ActionMenu`: a `⋯` (kebab) button on table rows and cards that opens a dropdown of row actions. Destructive items sit last, separated by a divider and styled `danger`.

### IconButton, Toggle, SegmentedControl

- `SegmentedControl` switches views on the same data (Day / Week / Month, Table / Board, Chart / Table).
- `Toggle` is used for boolean settings (Enable MFA, Auto-refill). Label sits on the left and the description below it.

---

## 2. Inputs and forms

All inputs share: label above (`caption` weight 500, `--ink-600`), optional helper text below, a required asterisk in `--primary-700`, error text with an icon below, and a 40px height. Focus shows the `--focus-ring` token.

| Component | Notes |
|-----------|-------|
| `TextInput` | Supports prefix/suffix (for example `$`, `mg`, `kg`), a clear button, and a character counter |
| `Textarea` | Auto-grow up to 12 rows; used for notes |
| `NumberInput` | Steppers; unit suffix |
| `Select` | Single select with search when more than 8 options |
| `MultiSelect` | Chips inside the field, plus "Select all" |
| `Combobox` | Async search (patients, providers, drugs, ICD-10, CPT). Shows the top 8 results with a highlighted match, plus code + description |
| `DatePicker`, `DateRangePicker` | Presets: Today, Last 7 days, Last 30 days, This month, Last month, This year, Custom |
| `TimePicker` | 15-minute steps by default |
| `Checkbox`, `RadioGroup`, `RadioCards` | `RadioCards` are bordered cards with an icon, used for choices such as Admission Type (Elective / Emergency) |
| `PhoneInput`, `EmailInput`, `SSNInput` | Masks and format validation |
| `FileDropzone` | Drag and drop or browse; accepts types and size limits; shows a file list with progress (simulated) and remove |
| `SignaturePad` | Canvas signature for consents and discharge acknowledgement |
| `OtpInput` | Six separate boxes; auto-advance; paste support (MFA) |
| `SearchInput` | Magnifier icon, 300ms debounce, `/` shortcut focuses the page search |
| `Slider` | Pain score, risk threshold settings |

### Form layout components

- `FormSection`: titled group with an optional description on the left (desktop) and fields on the right in a 2-column grid.
- `FormStepper` (wizard): horizontal step indicator (numbered circles, completed steps show a check in `--primary-700`), with **Back** and **Next** / **Finish** buttons pinned in a footer bar. Steps validate before advancing, and the user can jump back to any completed step.
- `StickyFormFooter`: Save / Cancel bar pinned to the bottom of long forms; shows "Unsaved changes" when the form is dirty.
- **Unsaved-changes guard**: navigating away from a dirty form opens a `ConfirmDialog` ("Discard changes?").

### Validation rules

- Validate on blur, and again on submit. On submit, scroll to and focus the first invalid field, and show an `InlineAlert` at the top summarizing the error count.
- Schemas live in `src/features/<module>/schemas.ts` (Zod).

---

## 3. Data display

### DataTable (most used component)

Built on TanStack Table. Used for every list page.

- **Toolbar** (above table): `SearchInput` (left), filter chips / `FilterBar`, "Columns" menu (show/hide), density toggle (compact / comfortable), "Export" menu (CSV, Excel, PDF), and the page's primary action (right).
- **Header**: `--ink-50` background, `caption` uppercase text, sortable columns show a sort arrow on hover; click cycles asc → desc → none.
- **Rows**: 44px compact / 56px comfortable. Hover `--ink-25`; selected `--primary-50` with a 2px left `--primary-700` bar. Clicking a row opens the record (detail page or drawer, as specified per page). The checkbox column enables bulk actions.
- **Bulk action bar**: when 1+ rows are selected, a dark bar slides up from the bottom of the table: "3 selected · Assign · Export · Change status ▾ · Clear".
- **Cell types**: text, `PatientCell` (avatar initials + name + MRN + age/sex), `ProviderCell`, `StatusBadge`, `DateCell` (relative tooltip), `CurrencyCell` (right-aligned), `ProgressCell`, `TagList`, `ActionMenu`.
- **Pagination**: "Rows per page 10 / 25 / 50 / 100", "1–25 of 312", previous / next. Virtualized scrolling for 1,000+ rows (registries, message logs).
- **Saved views**: a tab strip above the toolbar ("All", "My queue", "Overdue", plus "+ Save view"). Saved views store filters, sort, and columns in localStorage.
- **States**: skeleton rows (8) while loading; `EmptyState` when no data; "No results match your filters" with a "Clear filters" link when filters return nothing; `ErrorState` with "Retry".

### FilterBar

Horizontal row of filter buttons ("Status: Any ▾", "Provider: Any ▾", "Date: Last 30 days ▾"). An applied filter turns into a filled chip (`--primary-50` background, `--primary-700` text) with an ✕. A "More filters" button opens a right `Drawer` with every filter for that page. "Reset" clears all.

### Cards

| Component | Description |
|-----------|-------------|
| `Card` | White surface, 1px border, `--radius-lg`, optional header (title, subtitle, actions) and footer |
| `KpiCard` | Label (caption), value (`kpi` size), delta chip (▲ 4.2% vs last month; green when good, red when bad, as defined per metric), optional sparkline, click-through link |
| `ChartCard` | Card with a title, period selector, chart, legend, and a "View as table" toggle (accessibility) |
| `StatTile` | Smaller KPI for dense grids (icon + value + label) |
| `EntityCard` | Avatar/icon, title, meta lines, status badge, actions (used for providers, campaigns, integrations) |
| `InsightCard` | `Sparkles` icon, AI or CDSS finding, evidence list, "Accept / Dismiss / Snooze" actions (see modules 10 and 17) |

### Badges and chips

- `StatusBadge`: pill, `caption` text, tone from section 8 of the design system, optional leading dot.
- `Tag`: neutral rectangular chip for categories (for example "Cardiology", "Medicare").
- `CountBadge`: red circular counter on nav items and tabs (for example "Denials 12").
- `RiskBadge`: Tier 1–4 or Low / Medium / High / Very High, with score.

### Timeline and activity

- `Timeline`: vertical list of events with a time, icon, actor, and description. Used for patient journey, claim history, referral history, and audit trails.
- `StatusPipeline`: horizontal stage tracker (for example Ordered → Collected → Accessioned → In Analysis → Verified → Released). The current stage is in `--primary-700`, completed stages have a check, and future stages are gray. Each stage shows a timestamp tooltip.
- `ActivityFeed`: compact timeline for dashboards.

### Charts (Recharts wrappers)

`LineChart`, `AreaChart`, `BarChart` (grouped/stacked, horizontal option), `DonutChart` (center total), `Sparkline`, `Gauge` (semi-circle, for rates vs target), `Heatmap` (grid of cells, for occupancy by hour or utilization), `FunnelChart` (referral conversion, claim lifecycle), `ScatterPlot` (provider comparison). All charts:

- Use the palette from the design system, show a tooltip on hover, and support keyboard focus on data points.
- Have a "View as table" alternative.
- Show a dashed target or benchmark line when a target exists.
- Support click-to-drill where noted in module documents.

### Other display components

`DescriptionList` (label/value pairs in 2–3 columns), `Avatar` (initials, color derived from name using red/neutral tints), `ProgressBar` (red fill), `ProgressRing`, `Stepper`, `Tabs` (underline style, active `--primary-700` with a 2px underline, optional `CountBadge`), `Accordion`, `Tooltip`, `CopyToClipboard` (IDs, API keys), `CodeBlock` (HL7/JSON with syntax highlighting and a copy button), `DiffView` (side-by-side before/after for audit and AI edits), `KanbanBoard` (draggable columns, used for referrals, denials, prior auths, care tasks), `CalendarGrid` (see scheduling).

---

## 4. Overlays

### Modal (Dialog)

- Sizes: `sm` 400px (confirmations), `md` 560px (short forms), `lg` 800px (multi-section forms), `xl` 1040px (previews, wizards).
- Structure: header (title, optional subtitle, close ✕), scrollable body, footer (secondary left of primary, right-aligned).
- `Esc` and the ✕ close it unless the form is dirty (then a discard confirm appears). Focus is trapped; focus returns to the trigger on close.

### ConfirmDialog

Used for every destructive or irreversible action. The title states the action ("Deny prior authorization PA-10422?"), the body explains the consequence, and an optional required reason field appears. The confirm button uses the `danger` variant and repeats the verb ("Deny"). High-risk actions (break-glass, deleting a provider, revoking API keys) require typing a confirmation word.

### Drawer (side panel)

- Slides from the right; widths 400px (quick view), 560px (edit forms), 720px (detail with tabs).
- Used for quick views (patient, claim, order, message), filters, and edit-in-place forms where the list should stay visible behind.
- Header has a title, a status badge, "Open full page" (↗) when a full page exists, and close.

### Popover, Dropdown, Tooltip, ContextMenu

Standard Radix behavior. Tooltips appear after 400ms and never contain the only copy of important information.

### CommandPalette

`Ctrl/⌘ + K` opens a global palette: search patients, providers, claims, and orders; jump to any page; run quick actions ("Register patient", "Book appointment", "New referral"). Results are grouped by type, and arrow keys plus Enter work. See [04-app-shell-navigation-and-routing.md](04-app-shell-navigation-and-routing.md).

---

## 5. Feedback

| Component | Behavior |
|-----------|-----------|
| `Toast` | Bottom-right, auto-dismiss 5s (errors persist until closed), tone icon, optional action ("Undo", "View"). Every successful mutation shows one: "Patient registered · HID-2026-004512 · View". |
| `InlineAlert` | Inside a page or form: info, warning, success, critical styles. |
| `AlertBanner` | Full-width under the top bar for system-wide messages ("Demo mode: all data is fictional", "Scheduled maintenance"). Dismissible. |
| `CriticalAlertModal` | Non-dismissible modal for critical clinical alerts (critical lab value, severe interaction). It requires an explicit action (Acknowledge with reason, Override with reason, Change order). Used by CDSS, LIS, Pharmacy. |
| `EmptyState` | 24px icon in a `--primary-50` circle, title, one-line description, primary action (for example "No admissions yet · Admit patient"). |
| `ErrorState` | `AlertTriangle` icon, "Something went wrong loading claims", "Retry" button. Triggered by the mock "simulate errors" setting. |
| `PermissionState` | `Lock` icon, "You don't have access to this page", the required permission name, and "Request access" (opens a prefilled request modal that creates a mock access request in Security). |
| `Skeleton` | Shape-matched placeholders for tables, cards, charts, and banners. |
| `Spinner` | Only inside buttons and small inline areas; pages use skeletons. |

---

## 6. Patient-context components

These appear across clinical, revenue, and care modules.

### PatientBanner

A sticky bar at the top of any patient-scoped page (chart, admission, care plan, claim for a patient).

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ (AA) Aaron Adams   58 y · M   DOB Jun 14, 1968  HID-2026-004512   PCP Dr. Rao   Medicare │
│ [ALLERGY: Penicillin (severe)] [Sulfa]   [Fall risk]   [Care gap: 2]   [Risk Tier 1]  ⋯   │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

- Allergies always appear first. Severe allergies use the critical badge style. "NKDA" (no known drug allergies) shows as a success badge.
- Clicking the name opens `PatientQuickView`. The `⋯` menu holds Open chart, Book appointment, Send message, Create task, and Print face sheet.
- When the user lacks PHI permission, the name, DOB, and identifiers are masked (see module 19), and an `EyeOff` "Masked" badge appears.

### PatientQuickView (drawer, 560px)

Tabs: **Summary** (demographics, contacts, insurance, care team, active problems, meds, allergies), **Encounters**, **Appointments**, **Billing**, **Care gaps**. Footer links: "Open chart" (EHR), "Open in HMS", "Open care plan".

### PatientSearch (Combobox)

Searches by name, MRN/HID, DOB, or phone. Each result shows avatar, name, age/sex, DOB, and MRN. The last item is "+ Register new patient", which opens HMS registration in a modal with the typed name prefilled.

### ProviderCell / ProviderPicker

Avatar, name, credentials, specialty, and a credentialing status dot. Providers whose credentialing status is **In Process**, **Expired**, or **Suspended** show a `Lock` icon and cannot be selected for scheduling (supports module 16's "prevents scheduling until Active" rule). **Expiring** providers are still Active, so they stay schedulable and show a warning dot instead.

---

## 7. Scheduling components

- `CalendarGrid`: Day view with provider columns × time rows (15-minute grid lines, 30-minute labels); Week view for one provider; Month view with appointment counts. Appointment blocks are colored by type (New patient = `--primary-700` left border, Follow-up = info, Virtual = `Video` icon, Procedure = warning) and show the status badge. Drag to reschedule (with a confirm); click an empty slot to book; click a block to open the appointment drawer.
- `SlotPicker`: list of available slots grouped by date (used in the booking modal and the Patient Portal), with "Next available" shortcuts.
- `WaitlistPanel`: side panel listing patients waiting for earlier slots, with "Offer slot".

---

## 8. Documents and printing

- `DocumentPreview`: A4/Letter paper preview (white page on `--ink-100`) for discharge summaries, invoices, lab reports, statements, and credentialing packets. Toolbar: Print, Download PDF, Send to portal, Zoom.
- Print stylesheet: hides the app chrome, prints the document only, adds the facility header (logo, address) and a footer with page numbers.

---

## 9. Accessibility checklist (applies to every component)

- Keyboard reachable with visible focus; logical tab order; `Esc` closes overlays.
- ARIA roles from Radix; tables use `<table>` semantics with `scope` on headers.
- Icons that convey meaning have text labels or `aria-label`.
- Color contrast AA; status always has text, not only color.
- Live regions announce toasts and async results ("3 results found").
- Minimum touch target of 44×44px in the Patient Portal and the Virtual Visit Room.

---

## 10. Advanced capabilities (required)

Shared components carry the power features of the [Advanced Experience Standard](09-advanced-experience-standard.md), so every page gets them by configuration. A component is not done until it supports the capabilities below, on desktop and in its phone form, by keyboard and by touch.

### DataTable

| Capability | Behavior |
|------------|----------|
| Saved views | Tab strip above the toolbar. Built-in views come from the page spec (`views` prop: label, filters, sort). Users save the current search, filters, and sort as a named view ("+ Save view"), and delete their own views. Each tab shows a live count of matching rows. Views persist in `caresuite:v1:tables`. |
| Multi-sort | Click sorts by one column (asc → desc → none). **Shift+click** adds or cycles a secondary sort; headers show the sort order number. Sorting is mirrored in the URL (`sort=status:asc,date:desc`). |
| Column order | The "Columns" menu shows, hides, and **reorders** columns (Move up / Move down buttons, keyboard accessible). Order persists per table; "Restore default columns" resets visibility and order. |
| Row expansion | Optional `renderExpanded(row)` adds an expand toggle per row (table) or a "Details" toggle per card (phones) that reveals an inline preview without leaving the list. |
| Keyboard row navigation | When focus is on a row: `j` / `ArrowDown` next row, `k` / `ArrowUp` previous row, `Home` / `End` first and last row, `x` toggles selection, `Enter` opens the row, `→` / `←` expand and collapse. |
| Select all matching | After selecting every row on the page, a banner offers "Select all N matching"; bulk actions then apply to the whole filtered set, and "Clear selection" undoes it. |
| Totals footer | Columns may define `footer(rows)` to show a sum, average, or count of the filtered rows in a sticky footer row (table) or a summary strip (phones). |
| Live rows | Rows that appear after the first load highlight for 3 seconds. |
| Export | CSV, Excel, and PDF of the selected rows, or of all matching rows when nothing is selected, using the current column order. |

### FilterBar

Quick filter chips, filter popovers, "More filters", the phone "Filters (n)" sheet, removable chips, URL sync, and (for pages that need it) an **advanced filter builder** with field, operator, and value rows combined with AND.

### KpiCard

Count-up value, comparison delta, sparkline, **target with a progress bar** ("Target 85% · 91% of target"), an optional footnote ("As of 9:42 AM"), drill-down on click, and per-card loading and error states.

### ChartCard

Title, controls, legend below, **legend items that toggle series** when the chart supports it, an optional **insight line** (`Sparkles` icon plus one sentence, for example "ED visits up 18% vs last month"), "View as table", **"Download data (CSV)"**, and "Expand" to full screen.

### Other components

| Component | Advanced capabilities |
|-----------|-----------------------|
| `KanbanBoard` | WIP limits per column, column totals, aging chips, transition rules with an explanation on invalid drops, keyboard move and "Move to" menu |
| `FormStepper` and wizards | Autosave draft and resume, conditional steps, review step with edit links, success screen with next actions |
| `Timeline` / `ActivityFeed` | Filter by event type, field-level diffs (`DiffView`), live insert |
| `CommandPalette` | Page-registered actions, recent records, favorites |
| `Toast` | "Undo" action for reversible mutations; progress toasts for bulk actions with a partial-failure summary |
