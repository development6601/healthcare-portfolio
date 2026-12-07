# 00 - Global Design and Layout

Applies to every page. Individual page documents do not repeat these rules.

## Principles

- Red, minimal. One accent colour, lots of white space, no decoration without a job.
- Content first: the portfolio is the 19 domain write-ups.
- Static: no network calls, no accounts, no stored data.

## Design tokens

Defined once in `src/styles/theme.css` as CSS variables.

| Token | Value | Use |
|-------|-------|-----|
| `--color-bg` | `#FAF7F6` | page background |
| `--color-surface` | `#FFFFFF` | cards, callouts, form fields |
| `--color-text` | `#1A1212` | body and headings |
| `--color-muted` | `#6B5F5F` | secondary text, captions |
| `--color-border` | `#E8DEDC` | 1px dividers and card borders |
| `--color-accent` | `#B42318` | links, active nav, step numbers, small labels, primary button |
| `--color-accent-hover` | `#8E1B12` | hover and pressed state |
| `--color-accent-soft` | `#FBEAE8` | callout background, focus ring tint |
| `--radius` | `6px` | cards, buttons, inputs |
| `--space-*` | 4, 8, 16, 24, 40, 64, 96 px | spacing scale |
| `--content-width` | `1080px` | max page width |
| `--reading-width` | `720px` | text column on domain pages |

Rules:

- Accent red is never used as a large background fill. Only the primary button and the soft callout tint use red-based fills.
- No gradients, no drop shadows heavier than a 1px border, no stock photography, no illustrations.
- Contrast: body text on `--color-bg` and accent on `--color-surface` must pass WCAG AA (4.5:1 for text).

## Typography

- Family: system sans stack (`Inter`, `system-ui`, `Segoe UI`, `sans-serif`). No webfont is required.
- Scale: h1 40/48, h2 28/36, h3 20/28, body 16/26, small 14/22. Reduce h1 to 32/40 under 640px.
- Weights: 400 body, 600 headings. No italics for emphasis.
- Small caps-style labels (group names, "Step 1") use 12px, uppercase, letter-spacing 0.08em, accent colour.

## Layout shell

Every route renders inside `Layout`:

```
Header (sticky)
Main (page content, max --content-width, centred)
Footer
```

### Header

- Left: wordmark "Healthcare Portfolio" linking to `/`. Text only, with a small red square mark.
- Right: links Home (`/`), Solutions (`/solutions`), Contact (`/contact`).
- Active link: accent colour with a 2px underline. "Solutions" is active on `/solutions` and every `/solutions/:slug`.
- Height 64px, 1px bottom border, background `--color-bg`.
- Under 720px: links collapse into a menu button that opens a simple full-width list. No animation required.

### Footer

- One line: "Illustrative portfolio. Features and examples are for capability review, not a technical specification."
- Links: Home, Solutions, Contact.
- 1px top border, muted text.

## Components

| Component | Purpose | Used on |
|-----------|---------|---------|
| `Layout` | header, main, footer | all |
| `PageHeader` | label + h1 + intro paragraph | all |
| `DomainCard` | name, overview line, feature count, arrow | Home, Catalog, Related |
| `GroupSection` | group label + grid of `DomainCard` | Home, Catalog |
| `FeatureList` | feature name + details rows | Domain |
| `WorkflowSteps` | numbered vertical steps | Domain |
| `PracticalCallout` | tinted callout for the practical example | Domain |
| `RelatedLinks` | previous / next + related domains | Domain |
| `Button` | primary (red fill) and secondary (outline) | Contact, Not found, Home |

## Responsive behaviour

| Width | Behaviour |
|-------|-----------|
| 1024px and up | catalog grid 3 columns, domain page single reading column |
| 640 to 1023px | catalog grid 2 columns |
| under 640px | 1 column, header collapses to menu, page padding 16px |

## Accessibility

- One `h1` per page. Heading levels do not skip.
- Keyboard: all links, menu button, and form fields reachable; visible focus ring (2px accent outline with `--color-accent-soft` offset).
- `Skip to content` link as the first focusable element.
- Colour is never the only signal (active nav also uses underline).
- Respect `prefers-reduced-motion`: no animation is required anyway.
- Each route sets `document.title` as `<Page title> | Healthcare Portfolio`.

## Routing

| Path | Page |
|------|------|
| `/` | Home |
| `/solutions` | Solutions catalog |
| `/solutions/:slug` | Domain page (19 valid slugs) |
| `/contact` | Contact |
| `*` | Not found |

- Scroll to top on route change.
- Use client-side links (`Link`); no full reloads.
- Static hosting needs a fallback to `index.html` for deep links.

## Out of scope

Backend, authentication, search, CMS, analytics, cookie banners, dark mode, multi-language, any real PHI or sample patient data beyond the illustrative text in the source.
