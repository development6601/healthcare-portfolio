# 03 - Domain Page Template

| | |
|---|---|
| Route | `/solutions/:slug` |
| Title | `<Domain name> | Healthcare Portfolio` |
| Used by | all 19 files in [domains/](domains/) |
| Data | one entry in `src/data/domains.ts` |

One component renders every domain. Each [domain document](domains/) holds the content and any page-specific notes; this document defines the structure, data model, and behaviour.

## Data model

```ts
type Group = "clinical" | "revenue" | "care" | "platform";

interface Feature {
  name: string;
  details: string;
}

interface Domain {
  slug: string;            // matches the route
  number: number;          // 1 to 19, source document order
  name: string;            // full display name
  shortName: string;       // used in nav chips and related links
  group: Group;
  overview: string;
  features: Feature[];     // 6 or 7 items
  workflow: {
    title: string;         // "Emergency Admission to Discharge"
    steps: string[];       // always 6
  };
  practicalExample: string;
  related: string[];       // 2 to 3 slugs
}
```

Rules:

- `slug` values are exactly those listed in [README.md](README.md).
- `features.length` equals the count printed in the source (6 or 7).
- `workflow.steps.length` is 6 for every domain.
- `related` slugs must exist; a domain never relates to itself.
- Prev / next order follows `number`, wrapping is not used (first has no previous, last has no next).

## Page structure (top to bottom)

```mermaid
flowchart TD
  breadcrumb[Breadcrumb] --> header[Page header]
  header --> overview[Overview]
  overview --> features[Features]
  features --> workflow[End-to-end example]
  workflow --> practical[Practical example]
  practical --> related[Related and prev next]
  related --> cta[Contact CTA]
```

### 1. Breadcrumb

`Solutions / <Group label> / <Domain shortName>`. `Solutions` links to `/solutions`; the group label links to `/solutions?group=<group>`; the last item is plain text.

### 2. Page header

- Label: group name in small accent caps plus `Domain N of 19`.
- h1: domain `name`.
- No hero image.

### 3. Overview

- h2 `Overview`.
- One paragraph, reading width.

### 4. Features

- h2 `Features (N)`.
- `FeatureList`: one row per feature, feature name in semibold, details in regular text beneath on mobile or beside on desktop (two columns at 720px and up). Rows separated by 1px borders. No icons.

### 5. End-to-end example

- h2 `End-to-end example`; subtitle is the workflow `title`.
- `WorkflowSteps`: ordered list of 6 steps. Each step has a small accent label `Step 1` to `Step 6` and the step text. A 1px vertical line joins the steps on desktop.
- Step text is shown exactly as the source. The first sentence part before the colon in the source (for example "Step 1:") is not repeated.

### 6. Practical example

- h2 `Practical example`.
- `PracticalCallout`: `--color-accent-soft` background, 3px accent left border, text in the source wording with the leading `Example:` removed.

### 7. Related and navigation

- h2 `Related solutions`: 2 to 3 `DomainCard`s from `related`.
- Previous / next row: `Previous: <shortName>` and `Next: <shortName>` as text links.

### 8. Closing CTA

`Discuss <shortName>` primary button to `/contact?topic=<slug>`.

## Behaviour

| Case | Behaviour |
|------|-----------|
| Valid slug | render the template |
| Unknown slug | render [Not found](05-not-found.md) with a link to `/solutions` |
| Slug with different case or trailing slash | normalised to lowercase and no trailing slash, otherwise Not found |
| Navigation between domains | scroll to top and move focus to the h1 |
| `?topic=` handled | not on this page; consumed by [Contact](04-contact.md) |

## Accessibility notes

- Breadcrumb is a `nav` with `aria-label="Breadcrumb"` and `aria-current="page"` on the last item.
- Steps use an `ol`; features use a `dl` or a semantic list.
- Related and prev / next links have clear text, not "click here".

## Acceptance checklist (applies to all 19)

- [ ] Renders from data only; no per-domain markup.
- [ ] Section order and headings as above.
- [ ] Features count in the heading matches the list length.
- [ ] Exactly six steps, numbered 1 to 6.
- [ ] Practical example shown once, in the callout.
- [ ] Breadcrumb group link filters the catalog.
- [ ] Prev / next follow document order; first and last handle the missing side.
- [ ] CTA opens Contact with the domain pre-selected.
- [ ] Title is `<Domain name> | Healthcare Portfolio`.
