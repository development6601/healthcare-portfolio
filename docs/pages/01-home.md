# 01 - Home

| | |
|---|---|
| Route | `/` |
| Title | `Healthcare Portfolio` |
| Purpose | Explain what the portfolio is in one screen and send visitors into the 19 domains |
| Data | `domains.ts` (names, group, overview, feature count) |

## Goal

A visitor understands within five seconds that this is a portfolio of healthcare software domains, sees how they are organised, and reaches any domain in one click.

## User flow

```mermaid
flowchart LR
  land[Land on Home] --> read[Read positioning]
  read --> pickGroup[Choose group]
  pickGroup --> domain[Open domain page]
  read --> all[Open Solutions catalog]
  read --> contact[Open Contact]
```

## Sections (top to bottom)

### 1. Hero

- Label: `HEALTHCARE SOFTWARE PORTFOLIO` (accent small label).
- h1: `Healthcare software across clinical, revenue, care, and platform domains.`
- Intro paragraph (muted): `Nineteen domains, each described with its features, an end-to-end workflow, and a practical example.`
- Actions: primary button `Explore solutions` to `/solutions`; secondary button `Contact` to `/contact`.
- No image, no illustration. A single 1px accent rule above the label is the only ornament.

### 2. Domain groups

Four anchor links in a row: `Clinical (8)`, `Revenue and network (4)`, `Care (3)`, `Platform (4)`. Each scrolls to its section below.

### 3. Domain list

One `GroupSection` per group, in this order. Each domain is a compact `DomainCard`: name, one-line overview, and feature count. The whole card is a link to `/solutions/:slug`.

| Group | Domains (in order) |
|-------|--------------------|
| Clinical | Hospital Management, EHR, Practice Management, Patient Portal, Telehealth, Pharmacy, Laboratory, Clinical Decision Support |
| Revenue and network | Revenue Cycle, Healthcare CRM, Payer Management, Credentialing |
| Care | Population Health, ACO and Value-Based Care, Care Management |
| Platform | Analytics, Healthcare AI, Interoperability, Security and Compliance |

### 4. How each domain is presented

A short three-column strip (stacked on mobile) explaining what is on every domain page:

1. `Features` - what the domain can do.
2. `End-to-end example` - a six-step workflow from start to finish.
3. `Practical example` - one concrete scenario.

### 5. Closing call to action

Single line `Want to discuss a domain or a bundle?` with the `Contact` button.

## Content rules

- No metrics, client names, logos, testimonials, or awards. None exist in the source.
- Card overview text is the first sentence of the domain overview.
- Counts come from the data, never hard-coded in markup.

## States

| State | Behaviour |
|-------|-----------|
| Default | all four groups visible |
| Anchor link clicked | smooth scroll disabled when reduced motion is on; section heading receives focus |
| Narrow screen | cards stack in one column |

## Acceptance checklist

- [ ] All 19 domains appear exactly once, in their group.
- [ ] Group counts read 8, 4, 3, 4 and total 19.
- [ ] Every card links to the correct slug.
- [ ] `Explore solutions` goes to `/solutions`; `Contact` goes to `/contact`.
- [ ] No red full-width blocks; accent used for label, rule, links, and primary button only.
- [ ] Single `h1`; page title is `Healthcare Portfolio`.
- [ ] Usable at 360px width with no horizontal scroll.
