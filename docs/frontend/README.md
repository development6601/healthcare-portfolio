# CareSuite — Frontend Implementation Blueprint

This is the page-by-page frontend blueprint for the CareSuite healthcare platform. It turns every feature, end-to-end example, and practical example in the client's reference document, [`Healthcare_Software_Detailed_Feature_Documentation.docx`](../Healthcare_Software_Detailed_Feature_Documentation.docx), into concrete screens, components, interactions, and navigation flows.

| Scope | Count |
|-------|-------|
| Modules (one per domain in the reference document) | 19 |
| Source features covered | 118 of 118 ([coverage matrix](feature-coverage-matrix.md)) |
| Routed pages (registry) | 240 |
| Page specifications in module blueprints | 228 (+ authentication and global pages) |
| Guided end-to-end scenarios | 19 + 1 cross-module "connected care" walkthrough |

**Phase:** frontend only. Every page, form, table, button, modal, and flow works against in-browser mock data. Backend APIs, databases, and server-side logic are out of scope until the client approves the frontend (see [foundation 01](foundation/01-product-scope-and-architecture.md), section 2).

**Theme:** clean, modern, minimal, professional, with a consistent red brand palette (see [foundation 02](foundation/02-design-system.md)).

---

## How to read this blueprint

1. **Start with the foundation documents.** They define everything shared by all pages, which module documents do not repeat.
2. **Then read a module blueprint.** Each one follows the same nine sections: summary, page map, page specifications, end-to-end workflow, practical example script, mock data, feature coverage checklist, acceptance criteria, and advanced capabilities.
3. **Build every page at the advanced level.** Section 3 of a module says what a page contains; [foundation 09](foundation/09-advanced-experience-standard.md) and the module's section 9 say how deep it must go. No page ships as a simple CRUD screen.
4. **Use the flows document** to see how modules connect into one product and to run the guided scenarios.
5. **Use the coverage matrix** to trace any source feature to the exact page(s) that implement it.

## Foundation

| # | Document | What it defines |
|---|----------|-----------------|
| 01 | [Product scope and architecture](foundation/01-product-scope-and-architecture.md) | Product definition, the three applications (Staff Workspace, Patient Portal, Virtual Visit Room), phase scope, 17 roles and personas, module map, shared entities, tech stack, source folder structure |
| 02 | [Design system](foundation/02-design-system.md) | Red brand scale, neutrals, semantic colors, the critical-vs-brand-red rule, typography, spacing, breakpoints, icons, motion, shared status vocabulary, formatting rules |
| 03 | [Component library](foundation/03-component-library.md) | Buttons, inputs, forms and wizards, `DataTable`, filters, cards, KPI and chart components, badges, timelines, Kanban, modals, drawers, command palette, toasts and states, patient-context components, scheduling components, document preview, accessibility |
| 04 | [App shell, navigation, and routing](foundation/04-app-shell-navigation-and-routing.md) | Layouts (sidebar, top bar, portal, visit room, auth), navigation patterns, route guards, **complete route registry**, sidebar configuration, cross-module navigation map |
| 05 | [Mock data and frontend state](foundation/05-mock-data-and-frontend-state.md) | Service layer, simulated server behavior, demo controls, demo cast (patients, providers, facilities), ID formats, Scenario Launcher and scenario clock, persistence, backend-readiness |
| 06 | [Authentication and global pages](foundation/06-auth-and-global-pages.md) | Sign-in, MFA challenge and setup, password recovery, session timeout, policy acknowledgement, step-up MFA, role-based Home, global search, notifications, tasks, profile, organization settings, system pages |
| 07 | [Motion, animation, and visual polish](foundation/07-motion-and-animation.md) | Motion tokens, Motion for React setup, animation catalog for every component, signature animation per module, page choreography, visual-polish rules, reduced motion, performance |
| 08 | [Responsive design for all devices](foundation/08-responsive-design.md) | Device matrix and breakpoints, shell behavior per device (including staff bottom navigation and visit room layouts), component responsive rules, page archetypes, complex screens per module, touch and input, responsive testing |
| 09 | [Advanced experience standard](foundation/09-advanced-experience-standard.md) | The advanced level every page and component must reach: universal capabilities (live data, deep links, keyboard power, undo, audit, insight, personalization, collaboration, bulk, SLAs), per-archetype requirements, the UI quality bar, and shared component capabilities |

## Module blueprints

| # | Module | Route base | Sidebar group | Pages |
|---|--------|-----------|---------------|-------|
| 01 | [Hospital Management System](modules/01-hospital-management.md) | `/app/hms` | Clinical | 20 |
| 02 | [Electronic Health Records](modules/02-ehr.md) | `/app/ehr` | Clinical | 15 |
| 03 | [Practice Management](modules/03-practice-management.md) | `/app/practice` | Clinical | 10 |
| 04 | [Patient Portal](modules/04-patient-portal.md) | `/portal`, `/app/portal-admin` | Clinical | 23 |
| 05 | [Telehealth Platform](modules/05-telehealth.md) | `/app/telehealth`, `/visit` | Clinical | 12 |
| 06 | [Revenue Cycle Management](modules/06-revenue-cycle.md) | `/app/rcm` | Revenue and Network | 12 |
| 07 | [Healthcare CRM](modules/07-healthcare-crm.md) | `/app/crm` | Revenue and Network | 11 |
| 08 | [Pharmacy Management](modules/08-pharmacy.md) | `/app/pharmacy` | Clinical | 10 |
| 09 | [Laboratory Information System](modules/09-laboratory.md) | `/app/lab` | Clinical | 12 |
| 10 | [Clinical Decision Support](modules/10-clinical-decision-support.md) | `/app/cds` + embedded in EHR | Clinical | 15 |
| 11 | [Population Health Management](modules/11-population-health.md) | `/app/population` | Care | 11 |
| 12 | [ACO and Value-Based Care](modules/12-value-based-care.md) | `/app/aco` | Care | 10 |
| 13 | [Care Management](modules/13-care-management.md) | `/app/care` | Care | 11 |
| 14 | [Analytics and Reporting](modules/14-analytics.md) | `/app/analytics` | Platform | 10 |
| 15 | [Insurance and Payer Management](modules/15-payer-management.md) | `/app/payer` | Revenue and Network | 12 |
| 16 | [Provider Credentialing](modules/16-credentialing.md) | `/app/credentialing` | Revenue and Network | 9 |
| 17 | [Healthcare AI Solutions](modules/17-healthcare-ai.md) | `/app/ai` | Platform | 11 |
| 18 | [Interoperability and Integration](modules/18-interoperability.md) | `/app/integration` | Platform | 10 |
| 19 | [Security and Compliance](modules/19-security-compliance.md) | `/app/security` | Platform | 11 |

## Cross-cutting

| Document | Purpose |
|----------|---------|
| [End-to-end user flows](flows/end-to-end-user-flows.md) | Global entry flow, persona daily loops, the "connected care" walkthrough across all 19 modules, cross-module handoff matrix, the 19 guided scenarios, portal journey map, interaction patterns, test mapping |
| [Feature coverage matrix](feature-coverage-matrix.md) | All 118 source features → module → page(s) and routes |
| [Step-by-step build prompts](build-plan-prompts.md) | The ordered, copy-paste prompt plan (one prompt per step) to build the whole frontend with an AI coding agent |

---

## Recommended build order

1. **Foundation (week 1–2):** Vite + React + TypeScript project, design tokens, Tailwind mapping, the component library (03), layouts and routing (04), the mock engine and service layer (05), auth and global pages (06), and the role switcher with the sidebar permission filter.
2. **Shared patient core:** the master patient index, `PatientBanner`, `PatientQuickView`, `PatientSearch`, and the audit-event writer (module 19 depends on it from day one).
3. **Clinical core:** HMS (01), EHR (02), Practice (03), then CDSS embedded components (10), Laboratory (09), Pharmacy (08).
4. **Patient-facing:** Patient Portal (04) and Telehealth with the Virtual Visit Room (05).
5. **Revenue and network:** RCM (06), Payer (15), Credentialing (16), CRM (07).
6. **Care:** Population Health (11), ACO (12), Care Management (13).
7. **Platform:** Healthcare AI (17), Interoperability (18), Security and Compliance admin (19), Analytics (14) last, because it reads from everything.
8. **Scenarios and polish:** Scenario Launcher definitions for all 19 scenarios plus the connected-care walkthrough, Playwright specs, accessibility pass, and responsive QA.

## Definition of done for the frontend phase

- [ ] Every route in the registry renders its specified page, with loading, empty, error, and permission states.
- [ ] Every acceptance criterion in sections 8 of the 19 module blueprints and in foundation 06 passes.
- [ ] All 19 guided scenarios and the connected-care walkthrough run end to end without dead ends.
- [ ] Every row of the cross-module handoff matrix produces its visible signal.
- [ ] The red theme, typography, and status vocabulary match the design system on every page; WCAG 2.1 AA checks pass.
- [ ] No page imports mock data directly; swapping the service layer for real APIs needs no page changes.
- [ ] Every page animates as specified in foundation 07, including reduced-motion fallbacks, and holds 60fps.
- [ ] Every page is fully functional from 320px phones to 2560px monitors, in portrait and landscape, as specified in foundation 08.
- [ ] Every page meets the advanced level in foundation 09 (universal capabilities, archetype requirements, UI quality bar) and its row in the module's section 9, and the shared components expose the capabilities in foundation 03 section 10.

## Source note

All patients, providers, organizations, identifiers, and metrics are fictional and exist only to demonstrate the user interface. The reference document describes its features and examples as illustrative; actual scope, integrations, and workflows will be confirmed with the client before the backend phase.
