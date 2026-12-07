# CareSuite — Step-by-Step Build Prompts

This is the ordered plan to build the complete CareSuite frontend with an AI coding agent (Cursor Agent or similar). Give the prompts **one at a time, in order**. Each step lists its goal, the exact prompt to paste, and a "Done when" checklist to verify before moving on.

The blueprint documents in `docs/frontend/` are the specification. The prompts tell the agent which part of the specification to build in each step.

---

## How to use this plan

1. **One prompt per step, in order.** Don't merge steps; smaller steps give better results and are easier to review.
2. **Start a new chat at each phase** (or whenever the chat gets long). `AGENTS.md` (created in step 0.1) carries the standing rules into every new chat automatically.
3. **Attach the referenced docs.** In Cursor, type `@` and pick the files named in the prompt (for example `@02-design-system.md`) so the agent reads them.
4. **Verify after every step.** Run the app (`npm run dev`), check the "Done when" list, and paste the **Check prompt** (below) if anything looks off.
5. **Commit after every step** with the step number in the message (for example `git commit -m "Step 1.2: DataTable"`), so you can roll back a bad step.
6. **If a step fails or drifts,** paste the **Fix prompt** (below) instead of starting over.

### Reusable Check prompt (paste after any step)

```text
Review what you just built against the docs referenced in this step and against AGENTS.md.
List every gap: missing pages, sections, components, states (loading, empty, error, permission),
animations from foundation 07, and responsive behavior from foundation 08 at 360px, 768px, 1024px, and 1440px.
Then fix all gaps, run `npm run typecheck` and `npm run lint`, and summarize what changed.
```

### Reusable Fix prompt

```text
This is not right: <describe what you see, on which page and screen size>.
Expected behavior (from <doc name, section>): <paste or describe>.
Fix it without changing unrelated code, then tell me how to verify it.
```

---

## Phase 0 — Project setup and foundations

### Step 0.1 — Project rules file (`AGENTS.md`)

**Goal:** standing rules the agent follows in every chat.

```text
Create AGENTS.md in the project root with exactly these rules:

# CareSuite — rules for every task
- Product: CareSuite, a frontend-only healthcare platform demo. The specification is in docs/frontend/ (README.md is the index). Always read the docs referenced in the task before coding.
- Frontend only: no backend, no real APIs, no database. All data comes from src/services/* (async functions returning Promises) backed by src/mocks/*. Pages and components never import from src/mocks directly.
- Stack: Vite, React 18, TypeScript strict, React Router v6 (lazy routes), Tailwind CSS mapped to CSS variables, Radix UI primitives, lucide-react icons, TanStack Table v8, React Hook Form + Zod, Recharts, date-fns, Zustand (persisted to localStorage key caresuite:v1:<store>), TanStack Query, Motion for React (`motion`), @dnd-kit, vaul.
- Design: clean, modern, minimal, professional, red theme exactly as in docs/frontend/foundation/02-design-system.md. Use tokens only, never hard-coded hex values in components. Critical clinical states use the critical style (filled --primary-900 badge + AlertOctagon icon + label), never plain brand red.
- Motion: every component and page animates per docs/frontend/foundation/07-motion-and-animation.md using src/motion tokens and variants. Always support reduced motion. Animate only transform and opacity (plus SVG stroke/clip-path for charts).
- Responsive: every page is fully functional from 320px to 2560px, portrait and landscape, per docs/frontend/foundation/08-responsive-design.md. Mobile-first Tailwind. Touch targets >= 44px on coarse pointers. No hover-only features. Never hide a feature on small screens.
- Every page has loading (skeleton), empty, error (with Retry), and permission-denied states.
- Use the shared components from docs/frontend/foundation/03-component-library.md; only create module-specific components when the module doc defines them.
- Routes, page names, and file names must match docs/frontend/foundation/04-app-shell-navigation-and-routing.md and the module docs (one page file per "### 3.N" page spec in features/<module>/pages/).
- Demo data must use the canonical demo cast and ID formats in docs/frontend/foundation/05-mock-data-and-frontend-state.md.
- Accessibility: WCAG 2.1 AA, keyboard reachable, visible focus, labels on every input, aria-live for toasts and live updates.
- Code: small typed components, no `any`, no dead code, comments only for constraints the code can't show. US English in UI text.
- After each task: run `npm run typecheck` and `npm run lint`, fix errors, and summarize what was built and how to verify it.
```

**Done when:** `AGENTS.md` exists with these rules.

### Step 0.2 — Scaffold the project

**Goal:** a running Vite + React + TypeScript app with all libraries and the folder structure.

```text
Read @docs/frontend/foundation/01-product-scope-and-architecture.md (sections 5 and 6).
Scaffold the project in the repository root (keep the docs folder untouched):
1. Vite + React 18 + TypeScript (strict), path alias "@/" -> src/.
2. Install every library from the stack table in section 5 (including motion, @dnd-kit/core, @dnd-kit/sortable, vaul, Radix UI packages, @tanstack/react-table, @tanstack/react-query, react-hook-form, zod, @hookform/resolvers, recharts, date-fns, zustand, lucide-react, jspdf, jspdf-autotable, papaparse, xlsx) and dev tools (eslint, prettier, vitest, @testing-library/react, @playwright/test, @tailwindcss/container-queries).
3. Create the full folder structure from section 6 with index files, including src/motion and src/hooks.
4. Add scripts: dev, build, preview, typecheck, lint, format, test, e2e.
5. Add src/config/app.ts with APP_NAME = "CareSuite" and demo flags.
6. Render a placeholder page that says "CareSuite is running".
```

**Done when:** `npm run dev` shows the placeholder; `npm run typecheck` and `npm run lint` pass.

### Step 0.3 — Design tokens and global styles

**Goal:** the red theme as code.

```text
Read @docs/frontend/foundation/02-design-system.md completely.
1. Create src/styles/tokens.css with every CSS variable (brand red scale, ink neutrals, semantic colors, data-viz palette, typography, spacing, radii, shadows) exactly as specified, including the section 10 theme file.
2. Map all tokens in tailwind.config (colors, fontFamily, fontSize scale, spacing, borderRadius, boxShadow) and set screens to sm 640, md 768, lg 1024, xl 1280, 2xl 1536, 3xl 1920. Enable the container-queries plugin.
3. Create src/styles/globals.css: Inter font, base typography, focus-visible ring (2px red with 2px white offset), selection color, scrollbar styling, tabular numbers utility, print base styles.
4. Add utils in src/utils/format.ts for the formatting rules in section 9 (dates, times, currency, phone, MRN/HID, percentages).
5. Add a StatusBadge tone map covering the full status vocabulary in section 8 (including the critical style rule from section 2.4).
Show a temporary token preview page with color swatches, type scale, and status badges.
```

**Done when:** the preview page shows the red scale, neutrals, type scale, and every status badge correctly.

### Step 0.4 — Motion system

**Goal:** shared animation tokens, variants, and helpers.

```text
Read @docs/frontend/foundation/07-motion-and-animation.md completely.
Build src/motion/:
1. tokens.ts with every duration, easing, spring, distance, and stagger token from section 2.1; mirror durations and easings in tailwind.config (duration-fast, ease-standard, etc.).
2. variants.ts: fadeIn, fadeUp, scaleIn, slideInRight, slideInLeft, slideUp, listStagger, collapse, popIn, shake, pulseCritical, tabPanel, wizardStep (direction-aware).
3. transitions.tsx: <PageTransition>, <StaggerList>, <FadeSwap>, <Collapse>, <CountUp> (respects locale formatting), <DrawCheck> (animated success check), <LiveDot>.
4. useMotionPrefs.ts: merges prefers-reduced-motion with a persisted "Reduce motion" user preference (Zustand) and returns full or reduced variants per section 7.
5. A MotionProvider using LazyMotion (domAnimation by default, domMax loaded where drag/layout is needed) and MotionConfig with reducedMotion support; wrap the app with it.
6. A skeleton shimmer utility class (1.2s) that becomes static under reduced motion.
Add a temporary demo page that replays each variant, with a reduced-motion toggle.
```

**Done when:** every variant replays smoothly; toggling reduced motion switches to the fallbacks in section 7.

### Step 0.5 — Responsive foundation

**Goal:** the hooks and utilities every responsive component needs.

```text
Read @docs/frontend/foundation/08-responsive-design.md (sections 1, 6, and 7).
Create:
1. src/hooks/useBreakpoint.ts (returns current breakpoint and helpers isPhone, isTablet, isDesktop) and useMediaQuery.ts.
2. src/hooks/usePointer.ts (coarse vs. fine) and apply a global rule so interactive elements get a 44px minimum hit area on coarse pointers.
3. src/hooks/useVirtualKeyboard.ts using visualViewport so sticky footers and the bottom nav can move above or hide behind the keyboard.
4. Tailwind utilities for safe-area insets (pt-safe, pb-safe, etc.) and dvh/svh heights.
5. Responsive typography rules from section 7 (h1 24px -> 28px at lg, h2 20 -> 22px; portal body 16px; inputs at least 16px on phones).
6. A dev-only viewport indicator chip (bottom-left) that shows the current breakpoint.
```

**Done when:** the indicator changes correctly when resizing from 320px to 1920px; no horizontal scroll at 320px.

---

## Phase 1 — Component library

Each prompt builds part of [03-component-library.md](foundation/03-component-library.md) with its animation (07, section 3) and device behavior (08, section 3).

### Step 1.1 — Actions, inputs, and forms

```text
Read @docs/frontend/foundation/03-component-library.md sections 1 and 2, @07-motion-and-animation.md section 3.6, and @08-responsive-design.md section 3 (Forms row) and section 6.
Build in src/components/ui and src/components/forms:
- Button (all variants and sizes, loading state with locked width, optional success-check morph, hover lift and press scale), IconButton, SplitButton/ActionMenu, Toggle, SegmentedControl.
- Input, Textarea, Select, Combobox, Checkbox, Radio, Switch, DatePicker and DateRangePicker (bottom sheet on phones), TimePicker, NumberInput, CurrencyInput, PhoneInput, MaskedInput (SSN/MRN), OTPInput (pop, shake, success animations), FileDropzone (drag-over animation, progress), SignaturePad, TagInput, SearchInput.
- Form layout: FormSection, FieldRow, AddressFields, InsuranceFields, sticky FormFooter; validation messages that slide in; shake on submit only.
- Correct inputmode, autocomplete, and enterkeyhint per field type. Labels, helper text, and error text wired with aria attributes.
Add each to the component gallery placeholder list.
```

**Done when:** all controls work with keyboard and touch, show error states, and look correct at 360px and 1440px.

### Step 1.2 — DataTable and FilterBar

```text
Read @docs/frontend/foundation/03-component-library.md section 3 (DataTable, FilterBar), @07-motion-and-animation.md section 3.3, and @08-responsive-design.md section 3 (DataTable, FilterBar, Bulk action bar).
Build DataTable on TanStack Table v8 with: sorting, column filters, global search, column visibility, column priority (1–4), sticky header, sticky first column option, density toggle (compact for fine pointers, comfortable for coarse), row selection with animated bulk action bar, pagination (desktop) and "Load more" (phones), row click to drawer or page, row actions menu, export (CSV, Excel, PDF), skeleton, empty, and error states.
On screens under 768px, render card list mode: title column, 2–4 priority fields as label/value, status badge top-right, actions in a "⋯" menu, swipe-left quick actions, long-press to select.
Animations: first-load row stagger, new-row insert with 3s highlight, removal collapse, layout reorder under 50 rows only, selection bar spring.
Build FilterBar: inline filters on desktop, "More filters" popover on tablet, "Filters (n)" bottom sheet on phones, removable animated filter chips, URL sync for all filters.
Demo with 60 generated rows.
```

**Done when:** the demo table works fully on desktop, tablet, and phone (card mode), including selection, filters, and export.

### Step 1.3 — Cards, KPIs, charts, status, boards, and tabs

```text
Read @docs/frontend/foundation/03-component-library.md section 3 (Cards, Badges, Timeline, Charts, Other display components), @07-motion-and-animation.md sections 3.4, 3.5, and 6, and @08-responsive-design.md section 3.
Build: Card, KpiCard (count-up value, delta chip, sparkline, optional gradient top accent for the primary KPI), ChartCard with Recharts wrappers (Line, Area, Bar, StackedBar, Donut, Gauge, Sparkline, Heatmap, Waterfall) using our palette and the draw-in/morph animations, tap tooltips and legend-below on phones, "Expand" to full-screen; InsightCard (AI gradient border); StatusBadge (cross-fade on change), Chip, CountBadge (rolling numbers); Timeline and ActivityFeed (new-item slide-in); StatusPipeline and FormStepper (animated connector fill, compact "Step 2 of 6" on phones); KanbanBoard on @dnd-kit with mouse/touch/keyboard sensors, lift/tilt/drop/invalid-shake animations, one-column snap-scroll with column switcher chips on phones, and a "Move to" menu alternative; Tabs (sliding underline via layoutId, scrollable with fade masks, "More" overflow); DescriptionList (1/2/3 columns); Accordion; ProgressBar/ProgressRing; Avatar and AvatarGroup (name-based tints); LiveDot.
```

**Done when:** each component renders in the gallery with its animation and adapts at 360px, 768px, and 1440px.

### Step 1.4 — Overlays and feedback

```text
Read @docs/frontend/foundation/03-component-library.md sections 4 and 5, @07-motion-and-animation.md sections 3.2 and 3.7, and @08-responsive-design.md section 3 (Modal, Drawer, Popover, Command palette, Toast).
Build on Radix and vaul:
- Modal (sizes xs–xl; full-screen sheet with sticky header and footer on phones), ConfirmDialog, Drawer (right drawer on tablet/desktop, bottom sheet with snap points on phones, "Open full page" action), Popover, Dropdown, Tooltip, ContextMenu (long lists become bottom sheets on phones), CommandPalette (Ctrl/⌘ K; full-screen on phones; grouped results; keyboard navigation; sliding highlight).
- Toast system (success, info, warning, error, critical; progress line; swipe to dismiss; bottom-right on desktop, bottom-center above the bottom nav on phones; aria-live).
- CriticalAlertModal (two-pulse border, icon pop, no auto-dismiss, required reason for override).
- AlertBanner, InlineAlert, EmptyState with line-art SVG illustrations that draw in (create 20 illustrations in src/assets/illustrations), ErrorState with Retry, PermissionState, page and section Skeletons that match final layouts, TopLoadingBar.
All overlays must trap focus, close on Esc, and restore focus.
```

**Done when:** every overlay opens and closes with the specified motion on desktop and as a sheet on phones; focus handling works by keyboard.

### Step 1.5 — Patient context, scheduling, and documents

```text
Read @docs/frontend/foundation/03-component-library.md sections 6, 7, and 8, and the matching rows in @08-responsive-design.md section 3.
Build: PatientBanner (72px, condenses to 48px on scroll with animation; 56px condensed version on phones with tap-to-expand sheet; allergies always visible), PatientQuickView (560px drawer / bottom sheet), PatientSearch combobox (name, HID/MRN, DOB), PatientAvatar, ProviderCell and ProviderPicker (credentialing lock rule: In Process, Expired, Suspended locked with reason; Expiring still selectable with warning), CalendarGrid (day/week/month, provider resource columns on xl, agenda view on phones, swipe between days, drag to reschedule with @dnd-kit), SlotPicker (date chips + grouped slots on phones), DocumentPreview (pinch-zoom, thumbnails rail on desktop, full-screen on phones), PrintLayout and print styles for wristbands, labels, invoices, and summaries.
```

**Done when:** these work in the gallery with sample data at all breakpoints.

### Step 1.6 — Component gallery

```text
Build the component gallery page at /app/dev/components (super_admin only later; open for now).
Left list of all components grouped like docs/frontend/foundation/03-component-library.md; right preview area with:
- tabs "Examples", "States" (loading, empty, error, disabled), and "Motion" (replay buttons for every animation and a reduced-motion toggle),
- a viewport switcher (360, 768, 1024, 1440) that renders the preview inside a resizable frame,
- the accessibility checklist from section 9 shown per component.
```

**Done when:** every component from 03 appears in the gallery with its states and motion.

---

## Phase 2 — App frame: data, shell, routing, auth, global pages

### Step 2.1 — Mock engine and service layer

```text
Read @docs/frontend/foundation/05-mock-data-and-frontend-state.md sections 1, 2, 3, 5.1, 6, and 7.
Build:
1. src/mocks/engine: seeded random generator, latency simulation (300–900ms, configurable), error injection, ID generators for every ID format in the doc, event simulators (new orders, results, arrivals, RPM readings, interface messages), and the scenario clock (Advance time, Fast-forward, "Simulated date" chip).
2. src/services: one service file per module with typed async functions (list, get, create, update, actions), returning API-shaped responses with pagination metadata. Start with shared services: patients, providers, facilities, users, notifications, tasks, audit (every mutation writes an audit event).
3. TanStack Query setup (query keys per service, optimistic updates helper, retry on demo errors).
4. Zustand stores persisted to localStorage under caresuite:v1:<store>, with versioning and "Reset demo data".
5. Demo controls panel (avatar menu and /app/settings Demo tab): latency, error rate, simulators on/off, clock, reset.
```

**Done when:** a test page lists patients through the service with skeleton → data animation; changing latency or error rate visibly affects it; reset works.

### Step 2.2 — Seed data (demo cast)

```text
Read @docs/frontend/foundation/05-mock-data-and-frontend-state.md section 4 and the "Mock data" section (section 6) of every module in docs/frontend/modules/.
Create seed data in src/mocks/data for: facilities and organizations (including TINs Sunrise 82-4410021, Riverside 82-4410378, Lakeside 82-4410592 and Sunrise locations Main, Northside, Lakeview), all scenario patients with their canonical IDs (Aaron Adams HID-2026-004512 in CCU 204-B, Beatrice Bell MRN-118204, and the rest of the cast exactly as listed), providers and staff with roles and credentialing statuses, reference catalogs (ICD-10, CPT, LOINC tests, drugs and formulary, payers and plans), and 150+ background patients generated deterministically.
Make sure every cross-module record (orders, Rx, claims, referrals, admissions, specimens, prior auths, encounters) uses the same IDs in every module.
```

**Done when:** a dev page shows counts per entity, and searching the canonical IDs finds the right records.

### Step 2.3 — Layouts and app shell

```text
Read @docs/frontend/foundation/04-app-shell-navigation-and-routing.md sections 1, 2, and 5, @08-responsive-design.md section 2, and @07-motion-and-animation.md section 3.1.
Build:
- StaffLayout: sidebar (264px expanded / 72px rail with flyouts / off-canvas drawer under 1024px with swipe), facility switcher, grouped modules with accordion, active indicator via layoutId, count badges; top bar (search → CommandPalette, + New menu, notifications popover, tasks popover, avatar menu with Demo: switch role and Demo: data controls); staff bottom navigation under 768px (Home, Search, + New, Tasks, Menu) that hides when the keyboard is open; AlertBanner "Demo mode"; Breadcrumbs (back link on phones); PageHeader (actions collapse to "⋯" and FAB on phones).
- PortalLayout: top nav on desktop, bottom tab bar with More sheet on phones, footer, floating "Need help?" bubble.
- VisitLayout: full-screen dark layout (controls built later in Telehealth).
- AuthLayout: split screen on ≥1024, top brand strip on smaller screens, animated brand panel.
- src/config/navigation.ts with all groups, modules, pages, icons, and required permissions.
- PageTransition on route changes and TopLoadingBar for lazy routes.
```

**Done when:** the shell looks and behaves as specified at 360, 768, 1024, 1280, and 1920px, with smooth sidebar, drawer, and route animations.

### Step 2.4 — Full route registry, guards, and roles

```text
Read @docs/frontend/foundation/04-app-shell-navigation-and-routing.md sections 3 and 4 and @01-product-scope-and-architecture.md section 3.
1. Register every route in section 4 (all 240) as lazy routes. For each, create the page file in features/<module>/pages/ named after its page spec, rendering a placeholder with PageHeader, breadcrumbs, and "Coming in step X".
2. Guards: RequireAuth, RequireMfa, RequirePermission, with PermissionState for denied access.
3. The 17 roles and the permission matrix; sidebar and + New menu filtered by role; Demo: switch role updates everything instantly with a toast.
4. Deep-link support (tabs, filters, selected record in URL), scroll restoration, unsaved-changes prompt, keyboard shortcuts (Ctrl/⌘ K, /, g h, ?, Esc, j/k, Enter).
5. 404, 403, 500, and maintenance pages.
```

**Done when:** every sidebar link opens its placeholder; switching role hides and shows the correct modules; unknown URLs show 404.

### Step 2.5 — Authentication pages

```text
Read @docs/frontend/foundation/06-auth-and-global-pages.md sections 1 to 5a.
Build: Staff Sign-in (demo accounts list per role, password Demo@2026), MFA Challenge (OTP, demo code 246810, animated states), MFA Setup, Forgot and Reset Password, Session timeout modal with countdown, Policy acknowledgement interstitial, and StepUpMfaModal for sensitive actions. Include every validation, error, lockout, and success state in the doc, with the animations from 07 section 3.6 and the auth layouts from 08 section 2.4.
```

**Done when:** you can sign in as each role, complete MFA, and land on the right Home; all error states work on phone and desktop.

### Step 2.6 — Home dashboards and global pages

```text
Read @docs/frontend/foundation/06-auth-and-global-pages.md sections 6 to 13.
Build: role-based Home dashboards (each role's KPIs, worklists, and shortcuts, with page choreography from 07 section 5), Global Search Results, Notification Center, My Tasks, My Profile (including Preferences: density, Reduce motion, notification settings), Organization Settings (including the Demo tab), and the system pages. Use the Dashboard archetype from 08 section 4.
Also create the Scenario Launcher shell (list of 19 scenarios with "Start", progress, and the Scenario Guide spotlight overlay); scenario steps are filled in later.
```

**Done when:** every role sees a distinct, animated Home that works on phones; all section 13 acceptance criteria pass.

---

## Phase 3 — Modules

Every module prompt follows the same pattern. Paste them in this order (it follows the build order in the [README](README.md)). For each module, the agent must read the whole module document, but builds only the listed page specs in that step.

Standard ending used in every module prompt (already included below):

> "Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the pages built."

### Step 3.1 — HMS part 1: dashboard, patients, appointments, admissions

```text
Read @docs/frontend/modules/01-hospital-management.md completely.
Build page specs 3.1 to 3.8: HMS Dashboard, Patient Registry, Register Patient wizard (wristband print, HID generation, success animation), Patient Profile, OPD Appointments, Admissions, New Admission wizard, Admission Detail.
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the pages built.
```

### Step 3.2 — HMS part 2: beds, staff, roster, departments

```text
Read @docs/frontend/modules/01-hospital-management.md (focus on page specs 3.9 to 3.14).
Build: Bed and Room Board (live tiles, state-change ripple, ward accordion on phones, floor plan with pinch-zoom), Wards/Rooms/Beds Setup, Doctor and Staff Directory, Staff Profile, Duty Roster (week grid with drag on desktop, day list on phones), Departments.
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the pages built.
```

### Step 3.3 — HMS part 3: discharge, billing, reports

```text
Read @docs/frontend/modules/01-hospital-management.md (focus on page specs 3.15 to 3.20 and sections 4, 5, 7, and 8).
Build: Discharge Tracker, Discharge Workspace, Hospital Billing (Invoices), Invoice Detail, Billing Packages and Charge Master, Hospital Reports. Then run the practical example script in section 5 end to end and fix anything that breaks.
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the whole module.
```

### Step 3.4 — EHR part 1: clinician home, inbox, chart

```text
Read @docs/frontend/modules/02-ehr.md completely.
Build page specs 3.1 to 3.7: Clinician Home, Clinical Inbox, Patient Chart Search / My Patients, Patient Chart shell and Summary (PatientBanner, chart tabs), Problems/History/Diagnoses, Medications and Allergies, Clinical Notes list.
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the pages built.
```

### Step 3.5 — EHR part 2: notes, orders, prescriptions, results

```text
Read @docs/frontend/modules/02-ehr.md (focus on page specs 3.8 to 3.15 and sections 4, 5, 7, and 8).
Build: Note Editor (SOAP/progress/procedure; side panels as sheets on phones), Care Plans, Lab and Imaging Results (trend charts that morph between ranges), Orders with Order Entry modal, Prescriptions with e-Prescribe modal, Vitals and Flowsheet (sticky first column), Documents and Encounters Timeline, Note Templates and Order Sets admin. Leave clearly marked slots where CDSS embedded components will plug in (step 3.7). Then run the section 5 practical example end to end.
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the whole module.
```

### Step 3.6 — Practice Management

```text
Read @docs/frontend/modules/03-practice-management.md completely.
Build page specs 3.1 to 3.10: Front Office Dashboard (patient flow board), Appointment Scheduler (multi-provider grid on desktop, agenda on phones, ProviderPicker lock rule), Patient List, Patient Account, Payers and Plans, Visit Charges, Practice Claims, Patient Balances and Collections, Practice Performance Reports, Practice Setup. Run the section 5 practical example.
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the whole module.
```

### Step 3.7 — Clinical Decision Support (pages and embedded components)

```text
Read @docs/frontend/modules/10-clinical-decision-support.md completely.
Build page specs 3.1 to 3.9 (CDS Dashboard, Clinical Alerts, Drug Interaction Checker, Guidelines and Order Sets, Guideline Detail, Diagnosis Support, Preventive Care Recommendations, Patient Risk Alerts, Rule Library and Alert Settings) and the embedded components 3.10 to 3.15, plugging them into the EHR slots from step 3.5 (order-time checks, CriticalAlertModal for warfarin + ciprofloxacin, guideline and diagnosis panels in the Note Editor, preventive care banner, risk chips). Run the section 5 practical example.
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the whole module.
```

### Step 3.8 — Laboratory part 1: catalog, orders, collection, accessioning

```text
Read @docs/frontend/modules/09-laboratory.md completely.
Build page specs 3.1 to 3.6: Lab Dashboard, Test Catalog, Test/Panel Editor, Test Orders, Specimen Collection, Accessioning Station (tablet-optimized scan field, simulated camera scan on mobile, green flash on match, shake on mismatch).
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the pages built.
```

### Step 3.9 — Laboratory part 2: tracking, worklists, results, critical values

```text
Read @docs/frontend/modules/09-laboratory.md (focus on page specs 3.7 to 3.12 and sections 4, 5, 7, and 8).
Build: Specimen Tracking Detail (animated specimen pipeline), Bench and Analyzer Worklists, Result Entry and Verification (analyte cards on phones), Result Review Detail, Critical Value Log (CriticalAlertModal and call-back documentation), Laboratory Reports. Results must flow into the EHR results tab and the clinician inbox. Run the section 5 practical example (Julia Martin, ORD-330952, LAB-78421).
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the whole module.
```

### Step 3.10 — Pharmacy

```text
Read @docs/frontend/modules/08-pharmacy.md completely.
Build page specs 3.1 to 3.10: Pharmacy Dashboard, Prescription Queue (stage board, tabs on phones), Prescription Processing (steps, interaction checks, barcode verification, label preview), Drug Catalog and Formulary, Drug Detail, Inventory, Purchase Orders and Receiving, Interaction Alert Log, Refill Management, Pharmacy Billing and Point of Sale. E-prescriptions from the EHR must appear in the queue. Run the section 5 practical example (Nora Quinn, RX-4410041).
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the whole module.
```

### Step 3.11 — Patient Portal part 1: access, home, records, appointments, medications

```text
Read @docs/frontend/modules/04-patient-portal.md completely.
Build page specs 3.1 to 3.10: Patient Sign-in, Account Activation wizard, Password Recovery, Patient Home (warm greeting, staggered cards, gradient welcome header), My Health Record, Visit Summary, My Appointments, Book Appointment wizard (full-screen steps on phones, SlotPicker, success check), Medications and Refills, Test Results. Use the portal's softer springs and friendly copy (07 sections 1 and 6) and mobile-first layouts with the bottom tab bar.
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the pages built.
```

### Step 3.12 — Patient Portal part 2: results, messages, billing, profile

```text
Read @docs/frontend/modules/04-patient-portal.md (focus on page specs 3.11 to 3.18).
Build: Result Detail (plain-language explanation, count-up values, trend chart), Messages Inbox and Message Thread (two screens on phones, composer above the keyboard), Billing and Statements, Pay Balance checkout (wallet-style buttons, success animation), Receipt, My Virtual Visits, and Profile (insurance card capture, family access, notifications, security). Booking, refill requests, and messages must reach the staff side.
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the pages built.
```

### Step 3.13 — Patient Portal part 3: staff administration

```text
Read @docs/frontend/modules/04-patient-portal.md (focus on page specs 3.19 to 3.23 and sections 4, 5, 7, and 8).
Build: Portal Administration Dashboard, Patient Accounts and Invitations, Patient Message Pools, Refill Request Queue, Portal Settings. Then run the section 5 practical example end to end on a phone viewport (patient side) and a desktop viewport (staff side).
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the whole module.
```

### Step 3.14 — Telehealth part 1: scheduling, waiting room, device check, visit room

```text
Read @docs/frontend/modules/05-telehealth.md completely and @08-responsive-design.md section 2.3.
Build page specs 3.1 to 3.5: Telehealth Dashboard, Virtual Appointment Scheduler, Virtual Waiting Room (live arrivals), Pre-visit Device Check (simulated camera/mic/speaker tests with animated meters), Virtual Visit Room (simulated video tiles, glass controls bar that auto-hides, speaking ring, connection bars, chat/notes/vitals/documents/participants panels, screen share, interpreter join, end-visit flow). Implement all five device layouts from 08 section 2.3 (phone portrait with draggable PiP, phone landscape, tablet portrait, tablet landscape/laptop, desktop).
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the pages built.
```

### Step 3.15 — Telehealth part 2: history, notes, RPM, follow-ups

```text
Read @docs/frontend/modules/05-telehealth.md (focus on page specs 3.6 to 3.12 and sections 4, 5, 7, and 8).
Build: Visit History, Consultation Notes and Visit Summary, Remote Patient Monitoring Dashboard (streaming readings with live dots), RPM Patient Detail, RPM Enrollment wizard, Follow-up Management, and the patient entry My Virtual Visits. Run the section 5 practical example.
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the whole module.
```

### Step 3.16 — Revenue Cycle part 1: eligibility, charges, claims, submissions

```text
Read @docs/frontend/modules/06-revenue-cycle.md completely.
Build page specs 3.1 to 3.6: RCM Dashboard, Insurance Verification, Charge Capture, Claims Worklist with scrubber, Claim Editor/Detail (accordion sections on phones, sticky Submit), Claim Submission and Tracking (animated 999/277CA/835 timeline).
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the pages built.
```

### Step 3.17 — Revenue Cycle part 2: payments, statements, denials, reports

```text
Read @docs/frontend/modules/06-revenue-cycle.md (focus on page specs 3.7 to 3.12 and sections 4, 5, 7, and 8).
Build: Payment Posting, ERA Posting Detail, Patient Statements, Denial Management, Denial/Appeal Workspace, Revenue and Financial Reports. Run the section 5 practical example (Frank Garcia, CLM-26004417).
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the whole module.
```

### Step 3.18 — Payer Management part 1: members, plans, eligibility

```text
Read @docs/frontend/modules/15-payer-management.md completely.
Build page specs 3.1 to 3.6: Payer Operations Dashboard, Members, Member Detail, Insurance Plans, Plan Builder/Detail, Eligibility Verification.
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the pages built.
```

### Step 3.19 — Payer Management part 2: claims, prior auth, appeals

```text
Read @docs/frontend/modules/15-payer-management.md (focus on page specs 3.7 to 3.12 and sections 4, 5, 7, and 8).
Build: Claims Processing Queue, Claim Adjudication (lines resolving in sequence), Prior Authorization Queue (SLA countdown rings), Prior Authorization Review (tabs on phones, three panes on desktop), Appeals and Grievances, Appeal/Grievance Case. Run the section 5 practical example (Laura Nguyen, PA-10422).
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the whole module.
```

### Step 3.20 — Provider Credentialing

```text
Read @docs/frontend/modules/16-credentialing.md completely.
Build page specs 3.1 to 3.9: Credentialing Dashboard, Provider Roster, Provider Onboarding wizard, Provider Credential File, Licenses and Certifications, Primary-Source Verification Queue, Payer Enrollment Tracker (PEN- IDs), Renewal Alerts, Credentialing Reports. Credentialing status must drive the ProviderPicker lock rule everywhere. Run the section 5 practical example.
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the whole module.
```

### Step 3.21 — Healthcare CRM part 1: relationships, communications, referrals

```text
Read @docs/frontend/modules/07-healthcare-crm.md completely.
Build page specs 3.1 to 3.6: CRM Dashboard, Patient Relationships, Relationship Profile (360°), Communications Hub, Referrals (board), Referral Detail (Hannah Lee, REF-40217).
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the pages built.
```

### Step 3.22 — Healthcare CRM part 2: follow-ups, campaigns, feedback

```text
Read @docs/frontend/modules/07-healthcare-crm.md (focus on page specs 3.7 to 3.11 and sections 4, 5, 7, and 8).
Build: Follow-up Tasks, Campaigns, Campaign Builder wizard (live audience count, preview panel on desktop), Campaign Performance (animated funnel), Feedback and Satisfaction (NPS gauge). Run the section 5 practical example.
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the whole module.
```

### Step 3.23 — Population Health

```text
Read @docs/frontend/modules/11-population-health.md completely.
Build page specs 3.1 to 3.11: Population Overview, Populations and Cohorts, Cohort Builder (rule groups, live rolling count), Cohort Detail, Risk Stratification, Chronic Disease Programs, Program Registry, Preventive Care Tracking, Care Gap Worklist, Quality Performance, Measure Detail. Run the section 5 practical example.
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the whole module.
```

### Step 3.24 — ACO and Value-Based Care

```text
Read @docs/frontend/modules/12-value-based-care.md completely.
Build page specs 3.1 to 3.10: ACO Performance Dashboard (gauges, PMPM waterfall), ACO Entities/TINs/Participants (drill as nested lists on phones), ACO Entity Detail, Patient Attribution, HCC and Risk Adjustment, Patient HCC Review, Quality Measure Tracking, Care Gap and Opportunity Worklist, Cost and Utilization, ACO Performance Reports. Grace Hall must only see Sunrise and Riverside. Run the section 5 practical example.
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the whole module.
```

### Step 3.25 — Care Management

```text
Read @docs/frontend/modules/13-care-management.md completely.
Build page specs 3.1 to 3.11: My Caseload, Enrolled Patients, Enroll Patient wizard, Care Record: Care Plan, Care Team, CCM Activities and Time (floating CCM timer pill that persists across pages, above the bottom nav on phones), Progress Tracking, Care Teams, CCM Time and Billing Readiness, Care Coordination Tasks, Post-Discharge Follow-up (TCM 48-hour clock ring). Run the section 5 practical example.
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the whole module.
```

### Step 3.26 — Healthcare AI part 1: hub, scribe, assistant, coding

```text
Read @docs/frontend/modules/17-healthcare-ai.md completely.
Build page specs 3.1 to 3.6: AI Hub, AI Documentation Sessions, Ambient Scribe Session (reactive waveform, streaming transcript and draft note, tabs on phones), AI Clinical Assistant (streaming answers with caret and "thinking" shimmer, full-screen chat on phones), Coding Assistance Queue, Coding Review (accept suggestions with fly-in animation). All AI output is simulated and clearly labeled as AI-generated.
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the pages built.
```

### Step 3.27 — Healthcare AI part 2: risk, insights, patient support, analysis, governance

```text
Read @docs/frontend/modules/17-healthcare-ai.md (focus on page specs 3.7 to 3.11 and sections 4, 5, 7, and 8).
Build: Patient Risk Prediction, AI Clinical Insights Feed, Automated Patient Support (also powers the portal "Need help?" bubble), Healthcare Data Analysis, AI Governance. Run the section 5 practical example (Robert Hayes, ENC-781455).
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the whole module.
```

### Step 3.28 — Interoperability and Integration

```text
Read @docs/frontend/modules/18-interoperability.md completely.
Build page specs 3.1 to 3.10: Integration Health Dashboard, Connections, Connection Detail, Message Log (live feed), Message Viewer (HL7/FHIR with segment tree, wrap toggle on phones), HL7 and FHIR Workbench, Health Data Exchange, API Management, API Monitoring, Error and Retry Queue. Messages must reflect real events from other modules (orders, results, ADT, claims). Run the section 5 practical example.
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the whole module.
```

### Step 3.29 — Security and Compliance

```text
Read @docs/frontend/modules/19-security-compliance.md completely.
Build page specs 3.1 to 3.11: Security and Compliance Dashboard, Users, User Detail, Roles and Permission Matrix (accordion on phones; edits change real permissions in the app), Authentication Policies, MFA Policy and Enrollment Status, Patient Data Privacy, Audit Logs and Access Tracking (live rows, stacked before/after diff on phones), Access Reviews, Break-Glass Events, HIPAA Compliance Center. Every mutation in the app must already appear in the audit log. Run the section 5 practical example.
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the whole module.
```

### Step 3.30 — Analytics and Reporting

```text
Read @docs/frontend/modules/14-analytics.md completely.
Build page specs 3.1 to 3.10: Executive Overview, Clinical Performance, Financial Performance, Population Analytics, Quality Measure Reports, Provider Performance, Operational Reports, Report Library/Builder/Schedules/Exports (fully usable on phones as step sheets), Action Items, Data Refresh Status. Analytics must read from the other modules' services so numbers match across the app. Use shared-element drill-down from chart to drawer. Run the section 5 practical example.
Follow sections 3 (page specs), 4 (workflow), and 6 (mock data). Every page needs its states, the module's signature animation from 07 section 4, and its device behavior from 08 sections 4 and 5. Replace the placeholders for these routes. Finish by checking the module's section 7 coverage checklist and section 8 acceptance criteria for the whole module.
```

---

## Phase 4 — Integration, scenarios, polish, and testing

### Step 4.1 — Cross-module handoffs

```text
Read @docs/frontend/flows/end-to-end-user-flows.md (handoff matrix and connected-care walkthrough).
Verify every row of the cross-module handoff matrix: the source action must produce the specified visible signal in the target module (record, badge count, notification, toast, timeline entry, audit event). Fix every missing or broken handoff. Then run the Beatrice Bell connected-care walkthrough across all 19 modules and fix any dead end.
Report a table: handoff, status (pass/fixed), and what changed.
```

**Done when:** every handoff row passes and the walkthrough completes without dead ends.

### Step 4.2 — Scenario Launcher and guided scenarios

```text
Read @docs/frontend/foundation/05-mock-data-and-frontend-state.md section 5 and the scenario table in @docs/frontend/flows/end-to-end-user-flows.md.
Implement all 19 guided scenarios plus the connected-care walkthrough in the Scenario Launcher: for each, the starting role, data reset/seed state, scenario clock settings, and step-by-step Scenario Guide with spotlight highlighting of the next element, "Next" and "Back", progress, and a completion screen. Each scenario must work on desktop and on a phone viewport.
```

**Done when:** each scenario can be started, completed, and restarted from the launcher.

### Step 4.3 — Responsive QA pass

```text
Read @docs/frontend/foundation/08-responsive-design.md completely.
Audit every route (use the route registry) at 360×740, 393×852, 820×1180, 1180×820, 1366×768, and 1920×1080, plus phone landscape for the visit room and dashboards. For each page check the section 8 per-page checklist. Work module by module, fix every issue, and report a table: route, issues found, fixes made. Start with the Staff shell, global pages, and modules 01 to 05; I will ask you to continue with the rest.
```

Then paste: `Continue the responsive QA pass with modules 06 to 12.` and `Continue the responsive QA pass with modules 13 to 19 and the Patient Portal.`

**Done when:** no page has horizontal scroll at 320px, and every action is reachable on a phone.

### Step 4.4 — Animation and visual polish pass

```text
Read @docs/frontend/foundation/07-motion-and-animation.md completely.
Audit every module for: page choreography (section 5, under 600ms), component animations (section 3), the module's signature animation (section 4), visual-polish rules (section 6: hover lift, allowed gradients only, illustrations in empty states, avatars, focus rings), reduced-motion fallbacks (section 7), and performance rules (section 8). Fix gaps and inconsistencies (ad-hoc durations, missing exit animations, layout shift, janky lists). Report what changed per module.
```

**Done when:** the whole app feels consistent; reduced motion works everywhere; no visible jank with 4× CPU throttling.

### Step 4.5 — Accessibility pass

```text
Run an accessibility audit (axe via @axe-core/playwright) on every route and fix all violations. Also check manually: keyboard-only navigation through the shell, tables, Kanban (keyboard drag), modals, and wizards; focus order and focus return; screen-reader labels for icons, charts (summary text), and status badges; color contrast for every status tone; aria-live for toasts, live feeds, and streaming AI text; 200% zoom. Use the checklist in @docs/frontend/foundation/03-component-library.md section 9.
```

**Done when:** axe reports zero serious or critical violations.

### Step 4.6 — Performance pass

```text
Optimize performance: confirm per-module lazy routes and per-route chunks, LazyMotion feature splitting, virtualization for tables over 100 rows, memoized heavy charts, debounced resize observers, image lazy loading, and no unnecessary re-renders from Zustand selectors. Run a production build and Lighthouse (mobile) on Home, a large worklist, the patient chart, and the portal home. Targets: Performance 90+, CLS under 0.05, INP under 200ms. Report before and after numbers.
```

**Done when:** targets are met on the four pages.

### Step 4.7 — Automated tests

```text
Read @docs/frontend/flows/end-to-end-user-flows.md (test mapping) and @docs/frontend/foundation/08-responsive-design.md section 8.
1. Vitest + Testing Library unit tests for formatters, the permission matrix, the ProviderPicker lock rule, the critical-value logic, and core components (DataTable modes, Modal/sheet switch, FormStepper).
2. Playwright E2E specs for every flow in the test mapping, run in the projects mobile-small, mobile, tablet, laptop (required) and tablet-landscape, desktop, mobile-landscape (smoke), with reducedMotion: 'reduce' except one full-motion smoke project.
3. Add npm scripts and a GitHub Actions workflow that runs typecheck, lint, unit tests, build, and E2E.
```

**Done when:** all tests pass locally and in CI.

### Step 4.8 — Final definition-of-done audit and demo build

```text
Read @docs/frontend/README.md (definition of done) and @docs/frontend/feature-coverage-matrix.md.
1. Check every item in the definition of done and every acceptance criterion in foundation 06, 07, 08, and sections 8 of all 19 modules. Fix anything failing.
2. Walk the feature coverage matrix: for each of the 118 features, open the mapped route and confirm the feature is present and working. Report any gap and fix it.
3. Produce a static production build, add a short DEMO.md with demo accounts (password Demo@2026, MFA code 246810), the Scenario Launcher instructions, and how to reset demo data, and prepare it for static hosting (Netlify or Vercel config with SPA fallback).
Report the final status table: definition-of-done item, pass/fail.
```

**Done when:** every item passes and the demo build runs from static hosting.

---

## Prompt order at a glance

| Phase | Steps |
|-------|-------|
| 0 Setup and foundations | 0.1 Rules file → 0.2 Scaffold → 0.3 Design tokens → 0.4 Motion system → 0.5 Responsive foundation |
| 1 Component library | 1.1 Actions and inputs → 1.2 DataTable and FilterBar → 1.3 Cards, charts, status, boards, tabs → 1.4 Overlays and feedback → 1.5 Patient, scheduling, documents → 1.6 Gallery |
| 2 App frame | 2.1 Mock engine → 2.2 Seed data → 2.3 Layouts and shell → 2.4 Routes, guards, roles → 2.5 Auth pages → 2.6 Home and global pages |
| 3 Modules | 3.1–3.3 HMS → 3.4–3.5 EHR → 3.6 Practice → 3.7 CDSS → 3.8–3.9 Lab → 3.10 Pharmacy → 3.11–3.13 Portal → 3.14–3.15 Telehealth → 3.16–3.17 RCM → 3.18–3.19 Payer → 3.20 Credentialing → 3.21–3.22 CRM → 3.23 Population → 3.24 ACO → 3.25 Care → 3.26–3.27 AI → 3.28 Integration → 3.29 Security → 3.30 Analytics |
| 4 Integration and polish | 4.1 Handoffs → 4.2 Scenarios → 4.3 Responsive QA → 4.4 Animation polish → 4.5 Accessibility → 4.6 Performance → 4.7 Tests → 4.8 Final audit and demo build |

Total: 55 build prompts (5 + 6 + 6 + 30 + 8), plus the reusable Check and Fix prompts.
