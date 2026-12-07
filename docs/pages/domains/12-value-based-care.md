# 12. ACO and Value-Based Care Management

| | |
|---|---|
| Route | `/solutions/value-based-care` |
| Title | `ACO and Value-Based Care | Healthcare Portfolio` |
| Group | Care |
| Position | Domain 12 of 19 (previous: Population Health; next: Care Management) |
| Features | 7 |
| Structure | [Domain page template](../03-domain-page-template.md) |

## Purpose

Show how an ACO manages attribution, risk adjustment, quality, care gaps, cost, and performance reporting.

## Content

### Overview

ACO / Value-Based Care tools manage participating providers, attribution, HCC/risk adjustment, quality measures, care gaps, cost/utilization, and ACO performance.

### Features (7)

| Feature | Details |
|---------|---------|
| ACO and Provider Management | Manage ACO entities, TINs/practices, and participating providers. |
| Patient Attribution | Track attributed membership and month-to-month attribution changes. |
| HCC and Risk Adjustment | Identify HCC recapture/suspect opportunities and coding workflows. |
| Quality Measure Tracking | Monitor ACO quality measures and reporting readiness. |
| Care Gap Management | Prioritize and close value-based care opportunities (AWV, TCM, etc.). |
| Cost and Utilization Analysis | Analyze PMPM, ED/IP utilization, and spend variation. |
| ACO Performance Reporting | Produce shared-savings, quality, and operational performance reports. |

### End-to-End Example: AWV + HCC Opportunity Cycle

Actors: ACO analyst, practice staff, scheduler, clinician, leadership.

1. Attribution file loads 12,400 attributed lives for the performance year.
2. Opportunity engine flags patients due for Annual Wellness Visit and HCC recapture.
3. Practice worklist prioritizes high-risk patients without AWV this year.
4. Scheduler books AWV; clinician documents chronic conditions supporting HCC codes.
5. Quality and risk dashboards update completion and RAF opportunity status.
6. Monthly ACO report shows AWV rate, risk capture progress, and utilization trends.

### Practical example

An ACO identifies 850 members missing AWV. After outreach and visits, AWV completion rises from 42% to 67%, with HCC suspects addressed during those visits.

## Page-specific notes

- This domain uses many acronyms (ACO, HCC, AWV, TCM, PMPM, RAF, TIN). Expand each once, in a small `Terms` list below the features, using standard definitions: Accountable Care Organization, Hierarchical Condition Category, Annual Wellness Visit, Transitional Care Management, per member per month, risk adjustment factor, tax identification number. Do not add other content.
- The page title uses the short form `ACO and Value-Based Care`; the h1 is the full source name.

## Related solutions

`population-health`, `analytics`, `care-management`

## Acceptance checklist

- [ ] 7 features and 6 steps, wording as above.
- [ ] Terms list covers every acronym used on the page.
- [ ] Previous goes to `/solutions/population-health`; next to `/solutions/care-management`.
- [ ] Contact CTA opens `/contact?topic=value-based-care`.
