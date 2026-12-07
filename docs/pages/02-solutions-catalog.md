# 02 - Solutions Catalog

| | |
|---|---|
| Route | `/solutions` |
| Title | `Solutions | Healthcare Portfolio` |
| Purpose | Browse all 19 domains, grouped, and open any of them |
| Data | `domains.ts` |

## Goal

Give a complete, scannable map of the portfolio. This is the main index for the domain pages.

## User flow

```mermaid
flowchart LR
  enter[Arrive from nav or Home] --> scan[Scan groups]
  scan --> filter[Optional group filter]
  filter --> card[Open a domain card]
  card --> domain[Domain page]
```

## Sections

### 1. Page header

- Label: `SOLUTIONS`
- h1: `Healthcare software domains`
- Intro: `Nineteen domains grouped by how they support care delivery, revenue, care coordination, and the shared platform.`

### 2. Group filter (optional, client-side)

- Row of buttons: `All`, `Clinical`, `Revenue and network`, `Care`, `Platform`.
- Default `All`. Selecting a group hides other groups. State lives in the URL query (`?group=clinical`) so it survives refresh and sharing.
- Query values: `clinical`, `revenue`, `care`, `platform`. Unknown value falls back to `All`.
- Buttons use `aria-pressed`. Active button: accent text with underline.

### 3. Grouped grid

One `GroupSection` per visible group. Each card shows:

| Element | Source |
|---------|--------|
| Name | domain `name` |
| One line | first sentence of `overview` |
| Meta | `N features` and `6-step workflow` |
| Link | whole card to `/solutions/:slug` |

Card style: white surface, 1px border, 6px radius. Hover: border becomes accent; arrow shifts 2px. No shadow.

### 4. Footer note

`Domains can be offered individually or combined as bundled healthcare solutions.` (from the source document notes.)

## Domain order and counts

| Group | Domain | Features |
|-------|--------|----------|
| Clinical | Hospital Management System | 6 |
| Clinical | Electronic Health Records | 6 |
| Clinical | Practice Management System | 6 |
| Clinical | Patient Portal | 7 |
| Clinical | Telehealth Platform | 6 |
| Clinical | Pharmacy Management System | 6 |
| Clinical | Laboratory Information System | 6 |
| Clinical | Clinical Decision Support System | 6 |
| Revenue and network | Revenue Cycle Management | 7 |
| Revenue and network | Healthcare CRM | 6 |
| Revenue and network | Insurance and Payer Management | 6 |
| Revenue and network | Provider Credentialing System | 6 |
| Care | Population Health Management | 6 |
| Care | ACO and Value-Based Care Management | 7 |
| Care | Care Management System | 6 |
| Platform | Healthcare Analytics and Reporting | 6 |
| Platform | Healthcare AI Solutions | 7 |
| Platform | Healthcare Interoperability and Integration | 6 |
| Platform | Healthcare Security and Compliance | 6 |

Total features across the portfolio: 118 (four domains with 7 features, fifteen with 6).

## States

| State | Behaviour |
|-------|-----------|
| Default | all groups |
| Group filter active | only that group shown; heading count updates |
| Invalid `group` query | treated as `All` |
| Narrow screen | filter buttons wrap; grid 1 column |

## Acceptance checklist

- [ ] 19 cards, grouped as above, counts match the table.
- [ ] Each card links to the right slug.
- [ ] Filter changes the URL query and works on reload.
- [ ] Nav item `Solutions` is active here.
- [ ] Keyboard: cards and filter buttons reachable and operable.
- [ ] Page title and single `h1` set.
