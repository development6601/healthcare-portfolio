# 02 — Design System (Red Theme)

Clean, modern, minimal, professional. One brand color family (red), generous white space, quiet neutrals, and strong typographic hierarchy. Every screen in every module uses only the tokens in this document.

All tokens are defined once as CSS variables in `src/styles/tokens.css` and mapped into Tailwind's theme (`tailwind.config.ts`), so classes such as `bg-primary-700` or `text-ink-600` resolve to these variables.

---

## 1. Design principles

1. **Clinical clarity first.** Patient identity, allergies, critical values, and alerts must be readable in under two seconds. Decoration never competes with them.
2. **Red is the brand, not the noise.** Red marks primary actions, active navigation, focus, and key highlights. Large surfaces stay white or warm-neutral.
3. **Critical never relies on color alone.** Because the brand is red, every critical or error state also carries an icon, a text label, and (for alerts) a distinct filled style. See section 3.4.
4. **Density by context.** Work queues and tables use compact density; patient-facing and form pages use comfortable density.
5. **One way to do one thing.** The same action looks the same everywhere: one primary button per view, the same drawer for quick views, and the same modal for confirmations.

---

## 2. Color tokens

### 2.1 Brand red scale

| Token | Hex | Use |
|-------|-----|-----|
| `--primary-50` | `#FEF2F2` | Active nav background, selected row tint, soft callouts |
| `--primary-100` | `#FEE2E2` | Hover tint on selectable cards, chip backgrounds |
| `--primary-200` | `#FECACA` | Focus ring outer halo, progress track |
| `--primary-300` | `#FCA5A5` | Chart secondary series, disabled primary border |
| `--primary-400` | `#F87171` | Chart series, illustrations in empty states |
| `--primary-500` | `#EF4444` | Chart primary series on dark backgrounds only |
| `--primary-600` | `#DC2626` | Icons on white, links on hover |
| `--primary-700` | `#B91C1C` | **Primary buttons, links, active nav text, focus ring, key numbers** |
| `--primary-800` | `#991B1B` | Primary button hover / pressed |
| `--primary-900` | `#7F1D1D` | Critical alert fills, headings inside red callouts |
| `--primary-950` | `#450A0A` | Login page brand panel background |

Contrast: `--primary-700` on white = 6.5:1 (passes AA for normal text). White on `--primary-700` = 6.5:1.

### 2.2 Neutrals (warm gray, "ink")

| Token | Hex | Use |
|-------|-----|-----|
| `--ink-0` | `#FFFFFF` | Cards, tables, modals, inputs |
| `--ink-25` | `#FCFAFA` | App background (Staff Workspace) |
| `--ink-50` | `#F7F4F4` | Table header row, sidebar background, read-only fields |
| `--ink-100` | `#EFEBEB` | Dividers inside cards, zebra rows (optional) |
| `--ink-200` | `#E4DEDE` | Borders on cards, inputs, tables |
| `--ink-300` | `#CFC7C7` | Disabled borders, placeholder icons |
| `--ink-400` | `#A39999` | Placeholder text |
| `--ink-500` | `#7A6F6F` | Secondary text, captions, helper text |
| `--ink-600` | `#5C5252` | Labels, table header text |
| `--ink-800` | `#2B2323` | Body text |
| `--ink-900` | `#1A1414` | Headings, patient name in banner |

### 2.3 Semantic colors

| Meaning | Text / icon | Background | Border | Example use |
|---------|-------------|------------|--------|-------------|
| Success | `#15803D` | `#F0FDF4` | `#BBF7D0` | Verified, Paid, Active, Gap closed |
| Warning | `#B45309` | `#FFFBEB` | `#FDE68A` | Due soon, Pending review, Low stock, Moderate interaction |
| Info | `#1D4ED8` | `#EFF6FF` | `#BFDBFE` | Scheduled, In transit, Informational alerts |
| Neutral | `#5C5252` | `#F7F4F4` | `#E4DEDE` | Draft, Inactive, Cancelled |
| Critical / Error | `#FFFFFF` on `#7F1D1D` (filled) or `#991B1B` text on `#FEF2F2` (soft) | — | `#991B1B` | Critical lab value, severe interaction, denied, failed message, validation error |

### 2.4 Critical vs. brand red rule

- **Brand red** appears as outline-free accents: primary buttons, links, active nav, focus rings.
- **Critical** always uses one of two fixed styles, never a plain red text color:
  - **Critical badge**: filled `--primary-900` background, white bold text, `AlertOctagon` icon, uppercase label (for example "CRITICAL", "SEVERE", "DENIED").
  - **Critical banner**: `#FEF2F2` background, 4px left border `--primary-900`, `AlertOctagon` icon, bold title, body text in `--ink-900`.
- Validation errors use `--primary-800` text with an `AlertCircle` icon and a message, plus the field border becomes `--primary-700`.

### 2.5 Data-visualization palette

Charts use this ordered palette so series colors are consistent across modules:

| Order | Hex | Typical meaning |
|-------|-----|-----------------|
| 1 | `#B91C1C` | Primary metric / current period |
| 2 | `#F87171` | Secondary metric |
| 3 | `#7A6F6F` | Comparison / prior period / benchmark |
| 4 | `#D97706` | Warning band / target line |
| 5 | `#2563EB` | Contrast series (only when 4+ series) |
| 6 | `#15803D` | Achieved / goal met |
| 7 | `#CFC7C7` | "Other" / remainder |

Target and benchmark lines are dashed `#7A6F6F`. Risk tiers use a red ramp: Tier 1 (highest) `#7F1D1D`, Tier 2 `#B91C1C`, Tier 3 `#F87171`, Tier 4 `#FECACA`, each also labeled in text.

---

## 3. Typography

- Font family: `"Inter", "Segoe UI", system-ui, -apple-system, sans-serif`. Inter is self-hosted through the `@fontsource/inter` package (Latin subset, bundled into the build), weights 400, 500, 600, 700. JetBrains Mono comes from `@fontsource/jetbrains-mono` (400).
- Numbers in tables and KPI cards use `font-variant-numeric: tabular-nums`.
- Monospace (MRN, claim numbers, HL7 messages, API keys): `"JetBrains Mono", "Consolas", monospace`, 13px.

| Token | Size / line height | Weight | Use |
|-------|-------------------|--------|-----|
| `display` | 32 / 40 | 700 | Login headline, Portal welcome |
| `h1` | 24 / 32 | 600 | Page title (one per page) |
| `h2` | 20 / 28 | 600 | Section titles inside a page |
| `h3` | 16 / 24 | 600 | Card titles, drawer titles |
| `body` | 14 / 20 | 400 | Default Staff Workspace text |
| `body-lg` | 16 / 24 | 400 | Patient Portal default text, form-heavy pages |
| `small` | 13 / 18 | 400 | Table cells (compact), helper text |
| `caption` | 12 / 16 | 500 | Badges, timestamps, table header (uppercase, 0.04em tracking) |
| `kpi` | 28 / 36 | 600 | KPI card values |

The Patient Portal uses `body-lg` as its base and never goes below 14px.

---

## 4. Spacing, sizing, layout grid

- Spacing scale (px): `2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64`. Tokens `--space-0_5` to `--space-16`.
- Page padding: 24px desktop, 16px tablet and mobile.
- Card padding: 20px (comfortable), 16px (compact).
- Grid: 12 columns, 24px gutter, max content width 1440px in the Staff Workspace (full-bleed for boards such as Bed Board and Scheduler), 1120px in the Patient Portal.
- Control heights: 32px (compact, tables and toolbars), 40px (default), 48px (Patient Portal and login).
- Sidebar width: 264px expanded, 72px collapsed. Top bar height: 64px. Patient banner height: 72px (collapses to 48px on scroll).

### Breakpoints

Breakpoints are `sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px, `2xl` 1536px, and `3xl` 1920px (custom), built mobile-first from a 320px minimum. Shell, component, and page behavior at each breakpoint is defined in [08-responsive-design.md](08-responsive-design.md), which is the authoritative source.

---

## 5. Shape, elevation, borders

| Token | Value | Use |
|-------|-------|-----|
| `--radius-sm` | 4px | Badges, chips, checkboxes |
| `--radius-md` | 8px | Buttons, inputs, table container |
| `--radius-lg` | 12px | Cards, modals, drawers |
| `--radius-full` | 9999px | Avatars, pills, toggle |
| `--shadow-xs` | `0 1px 2px rgba(26,20,20,.05)` | Cards |
| `--shadow-md` | `0 4px 12px rgba(26,20,20,.08)` | Dropdowns, popovers |
| `--shadow-lg` | `0 12px 32px rgba(26,20,20,.14)` | Modals, drawers |
| Border | 1px `--ink-200` | Every card, table, input |

Gradients are limited to the login brand panel (`--primary-950` to `--primary-800`, 135deg) and the three subtle accents listed in [07-motion-and-animation.md](07-motion-and-animation.md) section 6 (Patient Portal welcome header, AI card borders, primary KPI top accent). Interactive cards lift on hover (translateY -2px, `--shadow-md`).

---

## 6. Iconography

- Library: lucide-react, 1.5px stroke, 16px in tables and buttons, 20px in navigation, 24px in empty states and KPI cards.
- Module icons (sidebar): HMS `Hospital`, EHR `FileHeart`, Practice `Stethoscope`, Patient Portal `UserRound`, Telehealth `Video`, RCM `Receipt`, CRM `HeartHandshake`, Pharmacy `Pill`, Laboratory `FlaskConical`, CDSS `ShieldAlert`, Population Health `Users`, ACO `Network`, Care Management `ClipboardHeart` (fallback `ClipboardList`), Analytics `BarChart3`, Payer `Landmark`, Credentialing `BadgeCheck`, Healthcare AI `Sparkles`, Interoperability `Cable`, Security `Lock`.
- Status icons: success `CheckCircle2`, warning `AlertTriangle`, info `Info`, critical `AlertOctagon`, pending `Clock`, locked `Lock`, masked `EyeOff`.

---

## 7. Motion

- Durations: 120ms (hover, press), 200ms (dropdowns, tooltips), 280ms (drawers, modals). Easing `cubic-bezier(.2,.8,.2,1)`.
- Drawers slide from the right; modals fade and scale from 98% to 100%; toasts slide up from bottom-right.
- Skeleton shimmer: 1.2s linear loop.
- Respect `prefers-reduced-motion`: replace transitions with instant changes and stop the shimmer.
- The full motion system (tokens, Motion for React variants, the animation catalog for every component, per-module signature animations, page choreography, reduced-motion fallbacks, and performance rules) is in [07-motion-and-animation.md](07-motion-and-animation.md).

---

## 8. Status vocabulary (shared)

Statuses render with the `StatusBadge` component. The color is decided by the status's **tone**, defined once in `src/config/statuses.ts`. The same word always has the same tone in every module.

| Tone | Statuses |
|------|----------|
| Success | Active, Verified, Approved, Paid, Completed, Dispensed, Released, Closed, Accepted, Signed, Ready to Bill, Clean, Delivered, Connected, Met, Coded, Reconciled, Visit Completed, Promoter, Graduated, Stepped Down, Overturned |
| Info | Scheduled, Booked, Submitted, In Progress, Accessioned, In Transit, Admitted, Checked-In, Arrived, Enrolled, Open, Sent, Roomed, With Provider, Checkout, Ordered, Collected, In Analysis, Ready for Pickup, Requested, Contacted, Queued, In Process, In Review |
| Warning | Pending, Pending Review, Due Soon, Expiring, Low Stock, On Hold, Needs Info, Partially Paid, Rescheduled, Awaiting Signature, Retrying, Moderate, Pended, Documented, Near Target, Contact Due, Waiting External, Not Ready |
| Neutral | Draft, Inactive, Cancelled, Discharged, Vacant, Archived, Withdrawn, No Show, Not Started, Excluded, Not Supported, Declined, Lost, Opted Out, Passive, Disenrolled, Upheld |
| Critical (filled) | Critical, Severe, Denied, Rejected, Failed, Expired, Overdue, Blocked, Sanctioned, Break-Glass, Suspended, Out of Stock, Rejected Claim, Below Target, Detractor |

Bed states have their own palette (see HMS Bed Board): Vacant (white with green dot), Occupied (red-50 with patient initials), Reserved (info), Cleaning (warning), Blocked / Isolation (neutral hatch pattern with `Biohazard` icon).

---

## 9. Formatting rules

| Data | Format | Example |
|------|--------|---------|
| Date | `MMM d, yyyy` | Dec 7, 2026 |
| Date + time | `MMM d, yyyy · h:mm a` | Dec 7, 2026 · 9:45 AM |
| Relative (activity feeds) | `5 min ago`, `Yesterday`, then absolute | — |
| Currency | USD, 2 decimals, thousands separators | $1,240.00 |
| Percent | 1 decimal for rates, 0 for completion | 67%, 8.1% |
| Patient name | `Last, First` in tables; `First Last` in banners and portal | Brown, Alice |
| Age / sex | `54 y · F` | 54 y · F |
| MRN / Hospital ID | Monospace, prefix | `HID-2026-004512` |
| Phone | `(555) 012-3456` | — |
| Masked PHI | Bullets with last 4 visible + `EyeOff` icon | `•••-••-6789` |

---

## 10. Theme file reference

`src/styles/tokens.css` (excerpt; the full file includes every token above):

```css
:root {
  --primary-50:#FEF2F2; --primary-100:#FEE2E2; --primary-200:#FECACA;
  --primary-300:#FCA5A5; --primary-400:#F87171; --primary-500:#EF4444;
  --primary-600:#DC2626; --primary-700:#B91C1C; --primary-800:#991B1B;
  --primary-900:#7F1D1D; --primary-950:#450A0A;
  --ink-0:#FFFFFF; --ink-25:#FCFAFA; --ink-50:#F7F4F4; --ink-100:#EFEBEB;
  --ink-200:#E4DEDE; --ink-300:#CFC7C7; --ink-400:#A39999; --ink-500:#7A6F6F;
  --ink-600:#5C5252; --ink-800:#2B2323; --ink-900:#1A1414;
  --success:#15803D; --success-bg:#F0FDF4; --warning:#B45309; --warning-bg:#FFFBEB;
  --info:#1D4ED8; --info-bg:#EFF6FF;
  --radius-sm:4px; --radius-md:8px; --radius-lg:12px;
  --focus-ring:0 0 0 2px #FFFFFF, 0 0 0 4px var(--primary-700);
}
```

Dark mode is out of scope for this phase. Tokens are named semantically so a dark theme can be added later without touching components.
