# 07 — Motion, Animation, and Visual Polish

CareSuite must feel alive, polished, and attractive without ever slowing down clinical work. This document defines the motion system (tokens, library, rules), the full catalog of animations for every component and screen type, signature animations per module, and the visual-polish rules that make the red theme look premium.

It extends [02-design-system.md](02-design-system.md) section 7 and applies to every page in every module.

---

## 1. Motion principles

1. **Purposeful.** Every animation explains something: where an element came from, what changed, what is loading, or what needs attention. Nothing moves only for decoration.
2. **Fast.** Interface feedback lands within 100–300ms. A full page choreography finishes within 600ms. Users never wait for an animation to finish before they can act.
3. **Calm for clinicians, warm for patients.** The Staff Workspace uses short, crisp motion. The Patient Portal uses slightly softer springs and friendlier success moments.
4. **Attention is rationed.** Only critical clinical events (critical lab values, severe interactions, RPM breaches, break-glass) use attention-grabbing motion, and even then for at most two pulses. No continuous flashing; nothing flashes more than 3 times per second (WCAG 2.3.1).
5. **Reduced motion is a first-class mode.** With `prefers-reduced-motion: reduce` (or the in-app "Reduce motion" preference), every animation has a defined fallback (section 7).
6. **Performance is part of the design.** Animate only `transform` and `opacity` (plus `clip-path`/SVG `stroke-dashoffset` for charts). Target 60fps on a mid-range Android phone.

---

## 2. Library and implementation

| Concern | Choice |
|---------|--------|
| Component animation, layout transitions, gestures | **Motion for React** (`motion`, formerly Framer Motion): `motion.div`, `AnimatePresence`, `layout`, `layoutId`, `useReducedMotion`, drag |
| Simple hover/press/focus transitions | Tailwind `transition-*` utilities using the duration and easing tokens |
| Drag and drop (Kanban, roster, bed swap, schedule) | `@dnd-kit/core` + `@dnd-kit/sortable` (mouse, touch, and keyboard sensors), with Motion for lift/drop visuals |
| Bottom sheets on mobile | `vaul` (drawer primitive with drag-to-dismiss and snap points) styled with our tokens |
| Charts | Recharts built-in animation, configured with our durations and easings |
| Number count-up | Small `useCountUp` hook built on `requestAnimationFrame` (Motion `animate()` on a motion value) |
| Lottie / heavy animation files | **Not used.** All illustrations are SVG animated with Motion to keep bundles small |

Shared code lives in `src/motion/`:

```
src/motion/
  tokens.ts        # durations, easings, springs, distances, stagger
  variants.ts      # fadeIn, fadeUp, scaleIn, slideInRight, slideUp, listStagger, collapse, popIn, shake, pulseCritical
  transitions.tsx  # <PageTransition>, <StaggerList>, <FadeSwap>, <Collapse>, <CountUp>
  useMotionPrefs.ts# merges prefers-reduced-motion and the user's "Reduce motion" setting
```

### 2.1 Motion tokens (`src/motion/tokens.ts`)

| Token | Value | Use |
|-------|-------|-----|
| `duration.instant` | 80ms | Checkbox, toggle thumb, radio dot |
| `duration.fast` | 120ms | Hover, press, focus ring, color change |
| `duration.base` | 200ms | Dropdowns, tooltips, tabs indicator, chips |
| `duration.moderate` | 280ms | Modals, drawers, page transitions, accordions |
| `duration.slow` | 400ms | Chart draw-in, count-up (max 800ms for large numbers), wizard step slide |
| `duration.deliberate` | 600ms | Success moments (payment complete, registration complete), empty-state illustration |
| `ease.standard` | `cubic-bezier(.2,.8,.2,1)` | Default for enter and move |
| `ease.exit` | `cubic-bezier(.4,0,1,1)` | Elements leaving (slightly faster: duration × 0.75) |
| `ease.emphasized` | `cubic-bezier(.2,0,0,1)` | Modals, sheets, page transitions |
| `spring.snappy` | `{ type: 'spring', stiffness: 520, damping: 38 }` | Kanban drop, toggles, popovers |
| `spring.gentle` | `{ type: 'spring', stiffness: 260, damping: 30 }` | Portal cards, bottom sheets, success check |
| `distance.sm / md / lg` | 4px / 8px / 16px | Offset for fade-up and slide-in |
| `stagger.list` | 30ms per item, max 8 items (items after the 8th appear together) | Lists, KPI rows, card grids |

Tailwind mirrors these as `duration-fast`, `duration-base`, `ease-standard`, and so on.

---

## 3. Global animation catalog

### 3.1 Navigation and layout

| Element | Animation |
|---------|-----------|
| **Route change** (`<PageTransition>`) | Outgoing page fades out (120ms). Incoming page fades in and rises 8px (280ms, `ease.emphasized`). The shell (sidebar, top bar) never animates on route change |
| **Top loading bar** | A 2px `--primary-700` bar at the top of the content area grows while lazy route chunks or slow mock calls load (> 300ms), then fades out |
| **Sidebar collapse/expand** | Width animates 264 ↔ 72px (280ms); labels fade out before width shrinks and fade in after it grows; icons stay fixed |
| **Sidebar module accordion** | Pages list height auto-animates (`<Collapse>`, 200ms); chevron rotates 90° |
| **Active nav indicator** | The 3px red bar and the `--primary-50` background slide between items using a shared `layoutId` |
| **Mobile off-canvas sidebar** | Slides in from the left (280ms) over a scrim that fades to 40% black; supports swipe-to-close |
| **Mobile bottom navigation** | Active icon scales 1 → 1.1 and the label color changes; a small red pill indicator slides between tabs (`layoutId`) |
| **Breadcrumbs / page header** | Title fades up 4px on first render |
| **Tabs** | The 2px red underline slides to the selected tab (`layoutId`, 200ms); tab panel content cross-fades (120ms out, 200ms in) |
| **Patient banner** | On scroll past 80px it condenses from 72px to 48px (height + font-size transition, 200ms); allergy badges stay visible |
| **Sticky headers and footers** | Gain `--shadow-xs` with a 120ms fade when content scrolls beneath them |

### 3.2 Overlays

| Element | Animation |
|---------|-----------|
| **Modal** | Scrim fades to 45% (200ms). Dialog fades in and scales 0.96 → 1 with 8px rise (280ms, `ease.emphasized`). Exit: fade + scale to 0.98 (200ms) |
| **Drawer (desktop/tablet)** | Slides in from the right (280ms); content sections stagger in (30ms) |
| **Bottom sheet (mobile)** | Slides up with `spring.gentle`; drag handle supports drag-to-dismiss and snap points (50%, 90%) |
| **Dropdown / popover / select menu** | Fade + scale 0.98 → 1 from the trigger origin (200ms) |
| **Tooltip** | Fade in after 400ms delay (120ms); no movement |
| **Command palette** | Scrim fade; palette drops 8px and fades in (200ms); result rows stagger (20ms); selected row highlight slides (`layoutId`) |
| **Toast** | Slides up 16px and fades in (desktop bottom-right; mobile bottom-center above the bottom nav); a thin progress line shows the auto-dismiss timer; swipe right (or down on mobile) to dismiss; stacked toasts shift with `layout` |
| **ConfirmDialog (destructive)** | Same as modal; the danger button has no special motion (calm, not alarming) |
| **CriticalAlertModal** | Enters with the standard modal motion, then the 4px critical border **pulses twice** (opacity 1 → 0.4 → 1, 400ms each) and the `AlertOctagon` icon scales 1 → 1.15 → 1 once. Then it stays still. No auto-dismiss |

### 3.3 Data and content

| Element | Animation |
|---------|-----------|
| **Skeleton → content** | Skeletons shimmer (1.2s linear gradient sweep using `--ink-50` → `--ink-100`). When data arrives, skeletons cross-fade (200ms) into content, so the layout never jumps (skeletons match the final shape) |
| **DataTable rows (first load)** | Rows fade up 4px with a 20ms stagger (first 12 rows only) |
| **New row (created or pushed by a simulator)** | Inserts with height expand + fade (200ms), then a `--primary-50` background highlight fades out over 3s |
| **Row removal** | Height collapse + fade (200ms) |
| **Sorting / filtering** | Rows reorder with `layout` animation when fewer than 50 rows are visible; above 50 rows (and in virtualized tables) the change is instant with a 120ms opacity dip |
| **Row selection** | Checkbox check draws (80ms); row background transitions to `--primary-50`; the 2px left red bar grows from the center |
| **Bulk action bar** | Slides up from the table bottom with `spring.snappy`; the count number rolls when it changes |
| **Filter chips** | Applied chip pops in (scale 0.9 → 1, `spring.snappy`); removing it shrinks and fades |
| **"New items (n) · Refresh" pill** | Drops in from the top of the list; count increments with a roll |
| **Accordion / expandable rows / "Show more"** | Height auto-animation 200ms; chevron rotation |
| **Description lists / cards (page entry)** | Cards fade up 8px with a 40ms stagger |
| **Inline edit** | Field morphs from text to input (cross-fade 120ms); save shows a small check that draws then fades |

### 3.4 Numbers, KPIs, and charts

| Element | Animation |
|---------|-----------|
| **KpiCard value** | Counts up from 0 (first render) or from the previous value (refresh) over 400–800ms with `ease.standard`; currency and percent formatting are preserved during the count |
| **Delta chip** | Fades in after the count finishes; arrow nudges 2px in its direction once |
| **Line / area chart** | Line draws left to right (`stroke-dashoffset`, 600ms); area fades in under it; points pop in at the end |
| **Bar chart** | Bars grow from the baseline with a 30ms stagger (400ms) |
| **Donut chart** | Segments sweep clockwise (600ms); center total counts up |
| **Gauge** | Needle/arc sweeps to value with `spring.gentle`; the target tick is static |
| **Sparkline** | Draws in 300ms |
| **Heatmap** | Cells fade in row by row (15ms stagger, max 400ms total) |
| **Chart data change (filter/date range)** | Bars and lines morph to new values (400ms) instead of redrawing from zero |
| **Chart tooltip** | Follows the pointer with a 60ms lag; the active point enlarges 1.4× |
| **Progress bar / ring** | Fills to value (400ms); completion turns the fill green with a check that draws |
| **Live data dot** ("Live" indicator, RPM streaming) | A soft ring pulse every 2s (scale 1 → 2, opacity 0.6 → 0) |

### 3.5 Status, workflow, and boards

| Element | Animation |
|---------|-----------|
| **StatusBadge change** | Cross-fades to the new tone (200ms) with a single subtle scale pop (1 → 1.06 → 1) |
| **StatusPipeline advance** | The connector fills red from the completed stage to the next (400ms); the new current stage's circle scales in; completed stage shows a check that draws |
| **FormStepper** | Same as StatusPipeline; step content slides horizontally (forward: from right 24px; back: from left), 280ms |
| **KanbanBoard drag** | On pickup the card lifts (`--shadow-lg`, scale 1.03, rotate 1.5°); the placeholder slot opens with a `layout` animation; on drop the card settles with `spring.snappy`. An invalid drop snaps back with a 3-step horizontal shake (6px, 300ms total) and a tooltip explaining why |
| **Timeline new event** | New item slides in at the top; its icon dot pulses once |
| **Count badges** (sidebar, tabs) | Number rolls vertically when it changes; a new non-zero badge pops in |
| **Notification bell** | When a new notification arrives the bell rotates ±12° twice (500ms); critical notifications add a red ring pulse twice |
| **Task completion** | Checkbox fills, title gets a strikethrough that draws left-to-right (200ms), then the row collapses after 1.5s (Undo available) |

### 3.6 Forms and feedback

| Element | Animation |
|---------|-----------|
| **Button hover / press** | Hover: background color transition (120ms) and, for primary buttons, a 1px rise with a soft red shadow (`0 4px 12px rgba(185,28,28,.25)`). Press: scale 0.97 (80ms) |
| **Button loading** | Label fades to the spinner + progressive verb ("Saving…"); width is locked so the button doesn't jump |
| **Button success (optional, key actions)** | Spinner morphs into a check (300ms), holds 600ms, returns to the label |
| **Input focus** | Border color and focus ring fade in (120ms); floating helper text fades |
| **Validation error** | Error message slides down 4px and fades in; the field shakes once (2 × 4px, 200ms) only on submit, never while typing |
| **Toggle / checkbox / radio** | Thumb slides with `spring.snappy`; checkmark draws (80ms) |
| **OTP input** | Each box pops on entry; wrong code shakes the whole group once; success turns boxes green in a 30ms stagger |
| **File upload** | Dropzone border animates (dashed border "marching" at 1s per cycle) while dragging over; progress bars fill; completed file shows a check |
| **Signature pad** | Stroke follows the pointer with smoothing; "Clear" fades the signature out |
| **Wizard completion screens** (registration complete, booking confirmed, payment success) | A large circular check draws (stroke 400ms) inside a soft red-50 circle that scales in with `spring.gentle`; the key ID (HID, booking time, receipt number) fades up beneath it |
| **Copy to clipboard** | Icon swaps to a check for 1.5s with a "Copied" tooltip |

### 3.7 Empty states, onboarding, and brand moments

| Element | Animation |
|---------|-----------|
| **Empty state illustration** | Line-art SVG (red and neutral strokes) draws in once (600ms), then stays still |
| **Login brand panel** | A slow, subtle line-pattern drift (40s loop, 3% opacity movement) and the headline words fade up in sequence on load. Paused under reduced motion |
| **Portal home greeting** | "Good morning, Carol" fades up; summary cards stagger in (40ms) |
| **Scenario Guide spotlight** | The target element gets a 2px red ring that pulses softly (2 pulses), with a dimmed backdrop cut-out that animates to the target position |
| **First-run tips** | Coach-mark popovers fade + scale from their anchor |

---

## 4. Signature animations per module

These give each module a memorable, product-quality feel. All follow the tokens above.

| Module | Signature animation |
|--------|---------------------|
| 01 HMS | **Bed Board**: a tile that changes state cross-fades its color and shows a brief ring ripple; a newly admitted patient's initials scale in; cleaning beds show a slow progress shimmer; ER arrivals slide into the feed |
| 02 EHR | **Chart**: tab panels cross-fade; new results in the Inbox slide in with a highlight; the allergy badge pops when a new allergy is added; trend charts morph between date ranges |
| 03 Practice | **Flow board**: patient cards glide between status columns (`layout`); waiting-time chips tick and turn amber/red with a color transition |
| 04 Patient Portal | Soft springs on cards, a friendly success check on booking and payment, result values count up, message bubbles pop in from their side |
| 05 Telehealth | **Visit room**: participant tiles scale in when joining; a speaking indicator ring pulses with voice level; controls auto-hide (fade) after 3s of inactivity; RPM readings pulse when new values stream in; connection bars animate level changes |
| 06 RCM | **Claim lifecycle**: the submission timeline fills step by step as 999/277CA/835 events arrive; scrubber errors resolve with a check that replaces the warning icon |
| 07 CRM | **Campaign funnel**: stages fill from top to bottom; referral cards glide across the board; NPS gauge sweeps |
| 08 Pharmacy | **Rx processing**: the step list advances with checks; the barcode scan field flashes green on a match (single 300ms flash) or shakes on a mismatch |
| 09 Laboratory | **Specimen pipeline**: the tube icon moves along the StatusPipeline; critical values open the CriticalAlertModal with its two-pulse border |
| 10 CDSS | Insight cards slide in beside the order; overridden alerts collapse into a compact "Override documented" chip |
| 11 Population Health | **Risk pyramid / tier bars** grow on load; the cohort builder's live count rolls as rules change; care-gap closure progress fills |
| 12 ACO | Gauges sweep for quality and AWV rates; the RAF capture bar fills; PMPM bridge (waterfall) bars build left to right |
| 13 Care Management | **CCM timer** pill with a ticking seconds counter and a progress ring toward 20/40/60 minutes; goal progress bars fill; the 48-hour TCM clock ring drains |
| 14 Analytics | Dashboard tiles stagger in; drill-down opens with a shared-element zoom from the clicked bar to the drawer header |
| 15 Payer | Prior-auth SLA countdown rings; adjudication lines resolve one by one (paid/denied badges pop in sequence) |
| 16 Credentialing | Expiration timeline markers slide into place; verification checks resolve with a check per source |
| 17 Healthcare AI | **Streaming text** with a blinking caret; a "thinking" shimmer on the AI avatar; scribe waveform bars react to the mic level; accepted suggestions fly into the note/claim (shared-element) |
| 18 Interoperability | Live message feed rows slide in; interface status dots pulse on activity; failed → retried → accepted transitions animate the status badge |
| 19 Security | Audit rows slide in live; the permission matrix cells animate their tri-state change; break-glass banner enters with the critical two-pulse |

---

## 5. Page-level choreography

When a page first renders (after its data resolves), elements enter in this order, with the whole sequence finishing within 600ms:

1. Page header (title, actions): fade up 4px, 0ms.
2. KPI cards: stagger 40ms each, values count up.
3. Charts: draw in (start at 120ms).
4. Tables and lists: rows stagger (start at 160ms).
5. Secondary panels (activity feeds, side cards): fade in (start at 200ms).

Returning to a page already in the cache (TanStack Query) skips the choreography and shows content instantly; only changed values animate.

---

## 6. Visual polish rules (making the red theme attractive)

These refine the minimal design so it feels premium rather than plain:

- **Depth:** cards use `--shadow-xs`; interactive cards (dashboard tiles, entity cards, portal cards) lift on hover: translateY(-2px) and `--shadow-md` (120ms).
- **Subtle gradients are allowed in four places only:** the login brand panel, the Patient Portal welcome header (`--primary-50` → white, 180deg), AI surfaces (a 1px border gradient `--primary-400` → `#F59E0B` at 20% opacity on AI cards to mark them as AI-generated), and KPI card top accent (a 3px top border gradient `--primary-700` → `--primary-400` on the primary KPI only). Everything else stays flat.
- **Illustrations:** a set of 20 simple line illustrations (empty states, errors, onboarding, portal success) drawn with 1.5px strokes in `--primary-600` and `--ink-300`. Stored as SVG components in `src/assets/illustrations/`.
- **Avatars:** initials on a tint generated from the name (red, rose, amber, slate, teal families at 100-level backgrounds with 700-level text), with a 2px white ring when stacked.
- **Glass effect:** only for the Virtual Visit Room controls bar (background `rgba(26,20,20,.55)` with `backdrop-filter: blur(12px)`), so controls float over video.
- **Rounded, roomy, aligned:** consistent radii (section 5 of 02), an 8px spacing rhythm, and baseline-aligned table numbers.
- **Micro-copy with personality (portal only):** friendly confirmations ("You're all set, Carol! See you Jan 12."), while staff copy stays concise and clinical.
- **Focus states look designed:** a 2px red ring with a 2px white offset, animated in 120ms.

---

## 7. Reduced motion

When `useMotionPrefs()` returns `reduce`:

| Category | Behavior |
|----------|----------|
| Page transitions, stagger, slides | Replaced by a 120ms opacity fade (or instant) |
| Count-up numbers | Show the final value immediately |
| Chart draw-in / morph | Rendered immediately at final state |
| Kanban drag | Card still follows the pointer (required for the gesture) but with no tilt; drop is instant |
| Shake (errors, invalid drop) | Replaced by a static red outline for 1s |
| Pulses (critical, live dot, bell, spotlight) | Replaced by a static ring/border; critical alerts keep their critical badge and icon |
| Skeleton shimmer | Static skeleton blocks |
| Login pattern drift, waveform, streaming caret blink | Static |
| Streaming AI text | Text appears in whole sentences instead of tokens |

Users can also turn on **Reduce motion** in Profile → Preferences regardless of the OS setting.

---

## 8. Performance rules

- Animate only `transform`, `opacity`, `clip-path`, and SVG stroke properties. Never animate `width`, `height`, `top`, or `left` directly; use Motion's `layout` (FLIP) for size and position changes.
- `layout` animations are disabled in virtualized tables and in lists over 50 visible items.
- Use `will-change` only during active animations (Motion handles this).
- Lazy-load Motion features with `LazyMotion` + `domAnimation` to keep the base bundle small; load `domMax` (drag/layout) only in modules that need it.
- Pause off-screen animations (live dots, waveform) using `IntersectionObserver`.
- Budget: interaction-to-next-paint under 200ms on a mid-range Android device (Moto G Power class) with CPU throttling 4× in Chrome DevTools.

---

## 9. Testing motion

- Component gallery (`/app/dev/components`) has a **Motion** tab showing every variant with replay buttons and a reduced-motion toggle.
- Playwright runs with `reducedMotion: 'reduce'` for stable screenshots, plus one smoke project with full motion to catch errors.
- Visual QA checklist per page: entry choreography under 600ms, no layout shift (CLS < 0.05), no animation blocking input, reduced-motion fallback verified.

## 10. Acceptance criteria

- [ ] All tokens and variants exist in `src/motion/` and are used instead of ad-hoc values.
- [ ] Every overlay, list, chart, KPI, badge, pipeline, board, and form control animates as specified in section 3.
- [ ] Each module implements its signature animation from section 4.
- [ ] Critical alerts pulse at most twice and never flash more than 3 times per second.
- [ ] Reduced-motion mode (OS setting and in-app preference) applies every fallback in section 7.
- [ ] Animations hold 60fps on the performance budget device; no animation delays user input.
