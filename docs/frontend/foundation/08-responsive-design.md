# 08 — Responsive Design for All Devices

Every CareSuite page must be **fully functional** on phones, tablets, laptops, desktops, and large monitors, in portrait and landscape. "Functional" means every feature, action, form, and data view in the module blueprints is reachable and usable on every device class; layouts adapt, features are never removed.

This document is the authoritative source for breakpoints and responsive behavior. It replaces the short breakpoint table in [02-design-system.md](02-design-system.md) section 4 and refines the layout notes in [04-app-shell-navigation-and-routing.md](04-app-shell-navigation-and-routing.md).

---

## 1. Device matrix and breakpoints

| Class | Breakpoint (Tailwind) | Width range | Reference devices (test viewports) |
|-------|------------------------|-------------|-------------------------------------|
| Small phone | base | 320–389px | iPhone SE (375×667), Galaxy S8 (360×740), 320px minimum |
| Phone | base | 390–639px | iPhone 15 (393×852), Pixel 8 (412×915), iPhone 15 Pro Max (430×932) |
| Large phone / phone landscape | `sm` | 640–767px | Phones in landscape (667–932 wide, ~375–430 tall) |
| Tablet portrait | `md` | 768–1023px | iPad mini (768×1024), iPad 10th gen (820×1180), Galaxy Tab (800×1280) |
| Tablet landscape / small laptop | `lg` | 1024–1279px | iPad landscape (1180×820), iPad Pro 12.9" (1024×1366 portrait), Surface Go |
| Laptop | `xl` | 1280–1535px | 1280×800, 1366×768, 1440×900 MacBook Air |
| Desktop | `2xl` | 1536–1919px | 1536×864, 1680×1050 |
| Large desktop / ultra-wide | `3xl` (custom) | ≥1920px | 1920×1080, 2560×1440, 3440×1440 |

Rules:

- Build **mobile-first**: base styles target 360px; enhance with `sm:`, `md:`, `lg:`, `xl:`, `2xl:`, `3xl:`.
- Minimum supported width: **320px** with no horizontal page scroll (only specific components such as wide tables or code blocks may scroll inside themselves).
- Use **container queries** (`@container`) for components that live in variable-width areas (cards in drawers, side panels, dashboard tiles), so a component adapts to its container, not just the window.
- Height-aware rules: when the viewport height is under 600px (phones in landscape), sticky headers shrink, bottom sheets max out at 90% height, and the patient banner stays condensed.

Tailwind config:

```ts
screens: { sm: '640px', md: '768px', lg: '1024px', xl: '1280px', '2xl': '1536px', '3xl': '1920px' }
```

---

## 2. Shell behavior by device

### 2.1 Staff Workspace (`/app/*`)

| Element | Phone (<768) | Tablet (768–1023) | Tablet landscape / small laptop (1024–1279) | Laptop and up (≥1280) |
|---------|--------------|-------------------|---------------------------------------------|------------------------|
| Sidebar | Off-canvas drawer (full height, 85% width, max 320px) via ☰ or swipe from the left edge | Off-canvas drawer (320px) | Collapsed 72px icon rail with hover/tap flyouts | Expanded 264px (user can collapse; choice persisted) |
| Top bar | 56px: ☰, product mark, search icon (opens full-screen palette), 🔔, avatar. "+ New" moves into the bottom nav | 64px: ☰, compact search field, + New (icon), 🔔, ✓, avatar | Full top bar | Full top bar |
| **Bottom navigation** | 64px + safe area: **Home · Search · + New · Tasks · Menu** (Menu opens the sidebar drawer). Hidden while the keyboard is open | Not shown | Not shown | Not shown |
| Breadcrumbs | Replaced by a "← Parent" back link | Last two segments | Full | Full |
| Page header | Title on its own line; description hidden behind an ⓘ; actions: the primary action becomes a full-width button below the title or a floating action button (FAB) on list pages; secondary actions go into a "⋯" menu | Title and actions on one row; up to two visible actions, rest in "⋯" | Full | Full |
| Page padding | 16px (12px under 360px) | 16px | 24px | 24px; content max width 1440px, centered on `3xl` (boards stay full-bleed) |
| Patient banner | 56px condensed: name, age/sex, MRN, allergy count chip (tap to expand into a sheet with full demographics, allergies, coverage, care team) | 72px, wraps to two lines | Full | Full |

### 2.2 Patient Portal (`/portal/*`)

| Element | Phone (<768) | Tablet (768–1023) | ≥1024 |
|---------|--------------|-------------------|-------|
| Navigation | Top bar (logo, 🔔, avatar) + **bottom tab bar**: Home, Appointments, Messages, Results, More (sheet) | Top bar with icon+label nav that scrolls horizontally if needed | Full top nav |
| Content | Single column, cards full width, 16px padding | Two-column card grid | Max width 1120px, two or three columns |
| "Need help?" bubble | Bottom-right, above the tab bar (respects safe area) | Bottom-right | Bottom-right |
| Forms and wizards | Full-screen steps with a sticky footer (Back / Continue) | Centered 640px card | Centered 720px card |

### 2.3 Virtual Visit Room (`/visit/:id`)

| Device | Layout |
|--------|--------|
| Phone portrait | Remote video fills the screen; self-view is a draggable picture-in-picture (PiP) tile (96×128px) that snaps to corners. Controls bar at the bottom (mic, camera, flip camera, chat, more, leave) auto-hides after 3s. Side panels (chat, notes, vitals, documents, participants) open as a bottom sheet with tabs |
| Phone landscape | Remote video fills; self PiP; controls in a vertical bar on the right edge; panels open as a right sheet (60% width) |
| Tablet portrait | Video top 60%, panel bottom 40% (tabs) when a panel is open; otherwise full video |
| Tablet landscape / laptop | Video left, 360px side panel right (toggleable) |
| Desktop / ultra-wide | Video grid supports up to 4 tiles (interpreter, family) plus a 400px side panel; clinician layout can show the chart summary panel alongside |

### 2.4 Auth pages

| Device | Layout |
|--------|--------|
| Phone | Brand panel becomes a 96px top strip with logo and one-line value statement; form is full width (16px padding); inputs 48px tall |
| Tablet portrait | 120px top strip; form centered at 420px |
| ≥1024 | Split screen as in 04 |

---

## 3. Component responsive rules

These rules are implemented once inside the shared components (see [03-component-library.md](03-component-library.md)), so every page inherits them.

| Component | Phone (<768) | Tablet (768–1023) | ≥1024 |
|-----------|--------------|-------------------|-------|
| **DataTable** | Switches to **card list mode**: each row is a card showing the primary column as title, 2–4 "mobile priority" columns as label/value pairs, the status badge top-right, and row actions in a "⋯" menu. Swipe left on a card reveals up to two quick actions. Selection via long-press or a "Select" toggle. Infinite scroll ("Load more") replaces pagination numbers | Table with lower-priority columns hidden (each column declares `priority: 1–4`); a "Columns" menu restores them; horizontal scroll with a sticky first column for wide tables | Full table; sticky header; density toggle |
| **FilterBar** | Search field + "Filters (n)" button opening a bottom sheet with all filters and Apply/Reset; applied filters show as a horizontally scrollable chip row | Search + 2 inline filters + "More filters" popover | All filters inline (overflow into "More filters" if needed) |
| **Bulk action bar** | Fixed above the bottom nav, full width; actions collapse into "Actions ▾" when more than two | Floating bar at the table bottom | Floating bar |
| **Tabs** | Horizontally scrollable with edge fade masks and the active tab auto-scrolled into view; more than 6 tabs adds a "More ▾" tab | Scrollable | Full |
| **Modal** | Becomes a **full-screen sheet** (`sm`/`md` sizes) with a sticky header (title + ✕) and a sticky footer for actions; `xs` confirm dialogs stay as centered dialogs at 90% width | Centered, max 90% width | Standard sizes (480/640/880/1120px) |
| **Drawer** | Becomes a **bottom sheet** (snap points 50% and 92%) with a drag handle; "Open full page" stays in the header | Right drawer at 80% width (max 560px) | Right drawer 480 or 640px |
| **Popover / dropdown / select** | Long lists (>8 options) open as a bottom sheet with search; short ones stay as popovers | Popover | Popover |
| **Date picker / date range** | Native-feeling full-width calendar sheet with quick ranges as chips | Popover | Popover with two months for ranges |
| **Command palette** | Full-screen with the keyboard open | Centered 600px | Centered 640px |
| **Toast** | Bottom-center above the bottom nav, full width minus 16px | Bottom-right | Bottom-right |
| **FormStepper** | Compact header: "Step 2 of 6 · Insurance" with a progress bar; tap opens the step list sheet | Horizontal stepper with labels for current and adjacent steps | Full horizontal (or vertical left rail for 7+ steps) |
| **Forms** | One column; label above input; 48px controls; sticky footer for primary actions; correct `inputmode`/`autocomplete` (tel, email, numeric, one-time-code) | Two columns where fields are short (name, DOB, phone) | Two or three columns per the page spec |
| **KpiCard row** | 2 per row (1 per row under 360px); horizontally scrollable snap row when there are more than 4 KPIs | 2–3 per row | 4–6 per row |
| **ChartCard** | Full width; height 220px; legend moves below the chart; tooltips on tap (tap elsewhere to dismiss); x-axis labels thinned; "⤢ Expand" opens the chart full-screen in landscape-friendly view | Full or half width; 260px | Grid per page spec; 280–320px |
| **KanbanBoard** | One column visible at a time with **snap-scroll** horizontally and a column switcher chip row showing counts; move cards via drag (touch sensor, long-press 200ms) **or** the card's "Move to ▸" menu | Two to three columns visible, horizontal scroll | All columns (scroll on narrower laptops) |
| **CalendarGrid** | Day view or **agenda list** by default; week strip at the top for date navigation; tap a slot to book; swipe left/right changes day | 3-day or week view | Week/month; multi-provider resource view on ≥1280 |
| **SlotPicker** | Horizontal date chip scroller + vertical slot list grouped Morning/Afternoon/Evening | Date chips + slot grid (3 columns) | Calendar + slot grid |
| **Timeline / ActivityFeed** | Full width, compact (icon + text, timestamp under) | Same with timestamps on the right | Same |
| **DescriptionList** | 1 column | 2 columns | 2–3 columns |
| **Split-pane workspaces** (list + detail, editor + side panel) | Single pane; selecting an item navigates to the detail view with a back button; side panels open as bottom sheets via toolbar buttons | List 40% / detail 60%, or editor + collapsible panel | List + detail + optional third panel |
| **DocumentPreview** | Full-screen viewer with pinch-zoom; page thumbnails hidden behind a "Pages" button | Viewer with thumbnails strip | Viewer with thumbnail rail |
| **Code / message viewer (HL7, FHIR JSON)** | Horizontal scroll inside the block with a "Wrap lines" toggle; segment tree above the detail | Stacked | Side by side |
| **Signature pad** | Full-width; suggests rotating to landscape for more room | 560px | 560px |
| **Charts with many series** | Show top 5 series with an "Others" group; series toggle as chips | Full | Full |

---

## 4. Page archetypes

Every page spec in the module blueprints maps to one of these archetypes. Implement the archetype layouts once and reuse them.

| Archetype | Phone | Tablet | Desktop |
|-----------|-------|--------|---------|
| **Dashboard** (role homes, module overviews) | KPI 2-up grid → charts stacked → lists as cards; "Customize" hidden behind "⋯" | KPI 3-up → 2-column chart grid | KPI 4–6-up → 12-column grid of charts and lists |
| **List / worklist** | FilterBar (sheet) → card list → FAB for primary action | Table with priority columns | Full table, optional preview drawer |
| **Detail with tabs** | Header card → scrollable tabs → sections stacked; actions in a sticky bottom action bar | Header + tabs + 1–2 column content | Header + tabs + main column + right summary column |
| **Wizard** | Full-screen steps, sticky Back/Continue footer, compact stepper | Centered card | Centered card with left step rail |
| **Board** (Kanban, Bed Board, flow board) | One column/ward at a time with switcher chips and counts | 2–3 columns | All columns, full-bleed |
| **Calendar / scheduler** | Agenda/day view | 3-day/week | Week, multi-provider resource grid |
| **Workspace** (note editor, Rx processing, claim editor, result entry, PA review) | Main task full screen; supporting panels in bottom sheets opened by toolbar icons; sticky action footer | Main + collapsible side panel | Main + one or two side panels |
| **Conversation** (secure messages, AI assistant, chat) | Thread list → thread view (separate screens), composer pinned above the keyboard | Two panes | Two or three panes (with context panel) |
| **Settings / admin** | Section list → section page | Left section nav + content | Left section nav + content |
| **Matrix** (permission matrix, scorecards, roster) | Accordion by row group with toggles/values inside; one entity at a time | Sticky first column, horizontal scroll | Full grid |
| **Visit room** | See section 2.3 | See section 2.3 | See section 2.3 |

---

## 5. Complex screens by module

Each module blueprint's page specs must follow these device adaptations (in addition to the component rules above).

| Module | Screen | Phone | Tablet | Desktop |
|--------|--------|-------|--------|---------|
| 01 HMS | Bed Board | Ward accordion; beds as 3-per-row compact tiles; tap tile → bottom sheet with bed details and actions | Ward tabs; 6-per-row tiles | Full ward grid + legend + side summary |
| 01 HMS | Floor plan view | Pinch-zoom/pan canvas with a list toggle | Same, larger | Full canvas |
| 01 HMS | Duty roster | Day picker + staff list per shift; edit via sheet | 3-day window, horizontal scroll | Week/month grid with drag to assign |
| 01 HMS | Discharge workspace | Checklist as steps with a progress bar; documents open full screen | Checklist left, content right | Three panes |
| 01 HMS | Invoice / billing detail | Line items as cards; sticky total bar with Pay/Post actions | Table | Table + summary column |
| 02 EHR | Patient chart | Condensed banner; tabs scroll; summary cards stacked | Banner + tabs + 1 column | Banner + tabs + 2 columns |
| 02 EHR | Note editor | Note full screen; Templates, CDS, AI, and Orders panels open as sheets from a toolbar | Editor + collapsible right panel | Editor + right panel (CDS/AI) |
| 02 EHR | Flowsheet / results trend | Sticky first column, horizontal scroll; trend chart full width with range chips | Same with more columns | Full grid + chart side by side |
| 03 Practice | Scheduler | Single-provider agenda with provider chip switcher | Week view for one provider; day view for up to 3 providers | Multi-provider resource grid |
| 03 Practice | Patient flow board | Status tabs with counts instead of columns | 3 columns visible | All columns |
| 04 Portal | Booking, check-in, payments | Full-screen step flows; wallet-style payment buttons; large touch targets | Centered card | Centered card |
| 05 Telehealth | Visit room | See section 2.3 | See section 2.3 | See section 2.3 |
| 05 Telehealth | RPM dashboard | Patient cards with sparkline and alert chip; tap → detail | 2-column cards | Table + detail panel |
| 06 RCM | Claim editor | Sections as accordion (Patient, Coverage, Lines, Diagnoses, Scrubber); sticky "Submit" footer | Two-column sections | Form + scrubber side panel |
| 06 RCM | ERA posting | Claim cards with expandable adjustment lines | Table | Table + variance panel |
| 07 CRM | Campaign builder | Full-screen steps; audience count pill sticky at top | Centered wizard | Wizard + live preview panel |
| 07 CRM | Referral board | Board phone rules | 3 columns | Full board |
| 08 Pharmacy | Rx processing | Steps full screen; label preview full screen; scan uses the device camera (simulated) | Steps + preview side panel | Three panes |
| 09 Lab | Accessioning station | Optimized for tablet; on phone the scan field and current specimen fill the screen | Large scan field + specimen list | Same with side history |
| 09 Lab | Result entry | One analyte card per row with reference range and flag | Grid with sticky analyte column | Full grid |
| 10 CDSS | Critical alert modal | Full-screen sheet; actions stacked full-width; "Acknowledge" pinned bottom | Centered modal | Centered modal |
| 11 Population | Cohort builder | Rule groups stacked; live count sticky at top | Builder + count side card | Builder + preview table |
| 12 ACO | Financial dashboards / TIN drill-down | Drill as nested lists (Network → TIN → Provider) | Charts 2-up | Charts grid + table |
| 13 Care | CCM time tracking | Floating timer pill persists across screens (above bottom nav) | Timer in top bar | Timer in top bar |
| 13 Care | Care plan | Goals as cards; interventions accordion | Two columns | Two columns + team panel |
| 14 Analytics | Report builder | Fully usable: field picker, filters, and visualization each in its own step/sheet; preview full screen | Fields panel + preview | Three panes |
| 15 Payer | PA review | Tabs: Request · Clinical · Criteria · Decision | Two panes | Three panes |
| 15 Payer | Adjudication | Line cards with paid/denied amounts | Table | Table + EOB preview |
| 16 Credentialing | Provider file | Sections accordion; documents list → full-screen preview | Tabs | Tabs + timeline panel |
| 17 AI | Ambient scribe | Tabs: Transcript · Draft note; record button large and centered | Two panes | Two panes + coding suggestions |
| 17 AI | AI assistant | Full-screen chat; composer above the keyboard | Two panes | Chat + context panel |
| 18 Integration | Message viewer / mapping | Segment tree above detail; wrap toggle | Stacked | Side by side |
| 19 Security | Permission matrix | Role picker → module accordion with permission toggles | Sticky role column, horizontal scroll | Full matrix |
| 19 Security | Audit log | Card list with actor, action, record, time; detail sheet with diff stacked (Before above After) | Table | Table + diff drawer side by side |
| Global | Notifications | Full page (bell opens `/app/notifications`) | Popover | Popover |
| Global | Home dashboards | Dashboard archetype | Dashboard archetype | Dashboard archetype |

No screen may show "not available on mobile". Screens that are much better on large screens (report builder, floor plan, permission matrix editing, roster editing, HL7 mapping) may show a dismissible tip: "Tip: this page has more room on a larger screen."

---

## 6. Touch, input, and device features

- **Touch targets:** at least 44×44px on touch devices (`@media (pointer: coarse)`), even when the visual control is smaller (use padding or an invisible hit area). Table row actions use 40px minimum height in card mode.
- **No hover-only features:** anything shown on hover (row actions, tooltips with essential info, sidebar flyouts, chart values) must also be reachable by tap or long-press and by keyboard.
- **Gestures (always with a non-gesture alternative):** swipe to dismiss sheets and toasts, swipe on list cards for quick actions, pull-to-refresh on mobile lists (triggers the refetch), pinch-zoom on documents, images, and the floor plan, long-press to start drag or select.
- **Keyboard on mobile:** inputs use `inputmode` (numeric for vitals and amounts, tel, email, decimal) and `autocomplete` (name, bday, one-time-code); `enterkeyhint` set ("next", "search", "send"); the sticky footer and bottom nav move above or hide behind the virtual keyboard (use `visualViewport` to adjust).
- **Font size:** inputs at least 16px on phones to prevent iOS zoom-on-focus.
- **Safe areas:** use `env(safe-area-inset-*)` padding for the top bar, bottom nav, bottom sheets, FABs, and the visit room controls (notches and home indicators).
- **Viewport units:** use `dvh`/`svh` instead of `vh` for full-height layouts (mobile browser bars).
- **Orientation:** every screen works in both orientations; the visit room and charts use landscape for more room; nothing locks orientation.
- **Zoom and text scaling:** never disable pinch-zoom; layouts hold up to 200% browser zoom and 200% OS text size (text wraps; truncated labels show full text in a tooltip or on tap).
- **Pointer vs. touch density:** desktop with a mouse uses compact 32px table rows; coarse pointers default to comfortable 44px rows.
- **Camera and scanning (simulated):** on devices with a camera, scan actions (barcodes in Pharmacy and Lab, insurance card capture in Portal and Registration) open a camera-style overlay that returns a seeded value; on desktop a "Simulate scan" field is shown.
- **Printing:** print styles for wristbands, labels, invoices, statements, visit summaries, and reports (A4/Letter, no shell, red accents converted to dark gray where needed).
- **Offline indicator:** a top strip "You're offline. Changes will sync when you reconnect" (simulated via demo controls) so mobile behavior can be shown.

---

## 7. Responsive images, media, and typography

- Typography scales: `h1` 24px on phones → 28px on ≥1024; `h2` 20 → 22px; body stays 14px in the Staff Workspace and 16px in the Patient Portal on all devices.
- Long IDs (claim numbers, MRNs) use `font-variant-numeric: tabular-nums`, never break mid-ID, and truncate with a copy button in tight spaces.
- Images and illustrations are SVG (scale cleanly); avatars and document thumbnails use `srcset` and lazy loading.
- Charts re-render on container resize (ResizeObserver) with debounced updates.

---

## 8. Responsive testing

**Playwright projects** (run every E2E flow in at least the first four):

| Project | Viewport | Notes |
|---------|----------|-------|
| `mobile-small` | 360×740 | Android, touch, `isMobile: true` |
| `mobile` | 393×852 | iPhone 15 profile |
| `tablet` | 820×1180 | iPad portrait, touch |
| `laptop` | 1366×768 | Mouse |
| `tablet-landscape` | 1180×820 | Touch |
| `desktop` | 1920×1080 | Mouse |
| `mobile-landscape` | 852×393 | Visit room and charts |

**Manual device checklist:** iPhone SE and a current iPhone (Safari), a mid-range Android phone (Chrome), an iPad (Safari), a Windows laptop (Edge/Chrome), and a 1920px+ monitor.

**Per-page responsive checks:**

- [ ] No horizontal page scroll at 320px; only designated components scroll internally.
- [ ] Every action in the page spec is reachable on a phone (including bulk actions and row actions).
- [ ] Tables switch to card mode under 768px with the correct priority columns.
- [ ] Modals and drawers become sheets on phones; sticky footers stay above the keyboard and safe area.
- [ ] Touch targets ≥44px on coarse pointers; nothing depends on hover.
- [ ] Works in landscape and at 200% zoom.
- [ ] Layout shift (CLS) under 0.05 while loading.

## 9. Acceptance criteria

- [ ] The breakpoints in section 1 are configured in Tailwind, and container queries are used for components in variable-width areas.
- [ ] Shell behaviors in section 2 work on every device class (including the staff bottom navigation and the visit room layouts).
- [ ] All shared components implement the rules in section 3, so pages get responsive behavior by default.
- [ ] Every page follows its archetype (section 4) and, where listed, its module-specific adaptation (section 5).
- [ ] The Playwright responsive projects pass for all end-to-end flows.
