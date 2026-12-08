# 01 — Product Scope and Frontend Architecture

This document defines what the frontend product is, who uses it, how it is split into applications and modules, and how the codebase is organized. Every other document in `docs/frontend/` builds on these decisions.

Primary reference: [`docs/Healthcare_Software_Detailed_Feature_Documentation.docx`](../../Healthcare_Software_Detailed_Feature_Documentation.docx) (19 domains, 118 features, 19 end-to-end examples, 19 practical examples).

---

## 1. Product definition

**Working product name:** **CareSuite** (a single constant `APP_NAME` in `src/config/app.ts`, so the client can rename it in one place).

CareSuite is one unified healthcare platform made of **19 modules**, one per domain in the reference document. Modules share one patient master index, one provider directory, one design system, one navigation shell, and one set of security rules. A user signs in once and sees only the modules their role allows.

The product is delivered in three visual "applications" that live in the same React codebase:

| Application | Route base | Audience | Shell |
|-------------|-----------|----------|-------|
| **Staff Workspace** | `/app/*` | Hospital, clinic, pharmacy, lab, billing, care management, payer, credentialing, analytics, IT and compliance staff | Left sidebar + top bar (see [04-app-shell-navigation-and-routing.md](04-app-shell-navigation-and-routing.md)) |
| **Patient Portal** | `/portal/*` | Patients and caregivers | Top navigation bar, simpler and larger type, mobile-first |
| **Virtual Visit Room** | `/visit/:visitId` | Both patients and providers during a telehealth call | Full-screen, no navigation chrome |

Authentication pages (`/login`, `/mfa`, `/portal/login`, etc.) sit outside all shells.

---

## 2. Phase scope

### In scope (this phase)

- Every page, layout, component, form, table, chart, filter, modal, drawer, toast, and navigation path for all 19 modules and 118 features.
- Fully clickable UI: buttons perform visible actions against **in-browser mock data** (create, edit, status change, delete, approve, deny, sign, send, etc.), and the change is reflected across every page that reads that data during the session.
- Simulated behaviors that would normally need a server: login, MFA codes, eligibility responses, claim adjudication, HL7 message traffic, AI drafting, video calls, device readings, alerts. These are driven by deterministic mock services with artificial latency (see [05-mock-data-and-frontend-state.md](05-mock-data-and-frontend-state.md)).
- Role-based visibility of modules, pages, actions, and masked fields, driven by a client-side role switcher for demonstration.
- Responsive layouts (desktop first for the Staff Workspace, mobile first for the Patient Portal).
- Accessibility to WCAG 2.1 AA.
- Export actions (PDF/CSV/Excel) produce client-generated files from mock data.

### Out of scope (later phase, after client approval)

- Backend APIs, databases, server-side logic, real authentication or identity providers.
- Real HL7/FHIR/X12 transport, real payer or pharmacy connections, real payment gateways, real video infrastructure (WebRTC signalling), real AI models, real device ingestion.
- Real PHI. All data is fictional.
- Email/SMS delivery (UI shows "sent" status only).

### Backend-readiness rule

All data access goes through a **service layer** (`src/services/<module>.service.ts`) whose functions return Promises with the same shape a future REST/FHIR API would return. Pages never import mock JSON directly. When the backend phase starts, only the service implementations change; pages, components, and state stay as they are.

---

## 3. Roles and personas

Roles drive the sidebar, page access, action buttons, and PHI masking. A **role switcher** in the user menu (demo-only, clearly labeled "Demo: switch role") lets reviewers experience each persona without logging out.

| Role ID | Display name | Demo user | Primary modules |
|---------|--------------|-----------|-----------------|
| `super_admin` | Super Administrator | Alex Morgan | All modules, Security and Compliance, Integration |
| `hospital_admin` | Hospital Administrator | Priya Nair | HMS (all), Analytics, Credentialing (read) |
| `front_desk` | Front Desk / Registration | Maria Lopez | HMS registration and admissions, Practice scheduling, CRM |
| `physician` | Physician | Dr. Rao, Dr. Chen | EHR, CDSS, Telehealth, Lab results, AI documentation |
| `nurse` | Nurse | Nina Patel, RN | EHR (vitals, allergies), HMS ward view, Telehealth, Portal messages |
| `pharmacist` | Pharmacist | Sam Okafor, PharmD | Pharmacy |
| `lab_tech` | Lab Technologist | Lee Kim | Laboratory |
| `pathologist` | Pathologist | Dr. Iyer | Laboratory (verification, critical values) |
| `biller` | Biller / Coder | Jordan Blake | RCM, Practice billing, AI coding assist, HMS billing |
| `care_manager` | Care Manager | Grace Hall, RN | Care Management, Population Health, ACO worklists, CRM follow-ups, RPM |
| `aco_analyst` | ACO / Quality Analyst | Omar Haddad | ACO and Value-Based Care, Population Health, Analytics |
| `payer_reviewer` | Payer Utilization / Claims Reviewer | Linda Brooks, RN | Payer Management |
| `credentialing` | Credentialing Specialist | Tara Singh | Credentialing |
| `integration_admin` | Integration Engineer | Ken Watanabe | Interoperability and Integration |
| `privacy_officer` | Privacy / Compliance Officer | Rachel Green | Security and Compliance, Audit logs |
| `executive` | Executive / Leadership | Dana White | Analytics (all), read-only dashboards |
| `patient` | Patient (Portal) | Mrs. C, Mr. D, Ms. B | Patient Portal, Virtual Visit Room |

The full permission matrix (module × role × action) lives in [Module 19 — Security and Compliance](../modules/19-security-compliance.md), section "Role-Based Access Control". The frontend reads it from `src/mocks/data/roles.ts`.

---

## 4. Module map

Modules are grouped in the sidebar into four groups. The group order and module order below are the sidebar order.

| # | Module | Route base | Sidebar group | Blueprint |
|---|--------|-----------|---------------|-----------|
| 1 | Hospital Management System (HMS) | `/app/hms` | Clinical | [01-hospital-management.md](../modules/01-hospital-management.md) |
| 2 | Electronic Health Records (EHR/EMR) | `/app/ehr` | Clinical | [02-ehr.md](../modules/02-ehr.md) |
| 3 | Practice Management | `/app/practice` | Clinical | [03-practice-management.md](../modules/03-practice-management.md) |
| 4 | Patient Portal (staff admin + patient app) | `/app/portal-admin`, `/portal` | Clinical | [04-patient-portal.md](../modules/04-patient-portal.md) |
| 5 | Telehealth | `/app/telehealth`, `/visit/:id` | Clinical | [05-telehealth.md](../modules/05-telehealth.md) |
| 8 | Pharmacy Management | `/app/pharmacy` | Clinical | [08-pharmacy.md](../modules/08-pharmacy.md) |
| 9 | Laboratory Information System (LIS) | `/app/lab` | Clinical | [09-laboratory.md](../modules/09-laboratory.md) |
| 10 | Clinical Decision Support (CDSS) | `/app/cds` | Clinical | [10-clinical-decision-support.md](../modules/10-clinical-decision-support.md) |
| 6 | Revenue Cycle Management (RCM) | `/app/rcm` | Revenue and Network | [06-revenue-cycle.md](../modules/06-revenue-cycle.md) |
| 7 | Healthcare CRM | `/app/crm` | Revenue and Network | [07-healthcare-crm.md](../modules/07-healthcare-crm.md) |
| 15 | Insurance and Payer Management | `/app/payer` | Revenue and Network | [15-payer-management.md](../modules/15-payer-management.md) |
| 16 | Provider Credentialing | `/app/credentialing` | Revenue and Network | [16-credentialing.md](../modules/16-credentialing.md) |
| 11 | Population Health Management | `/app/population` | Care | [11-population-health.md](../modules/11-population-health.md) |
| 12 | ACO and Value-Based Care | `/app/aco` | Care | [12-value-based-care.md](../modules/12-value-based-care.md) |
| 13 | Care Management | `/app/care` | Care | [13-care-management.md](../modules/13-care-management.md) |
| 14 | Analytics and Reporting | `/app/analytics` | Platform | [14-analytics.md](../modules/14-analytics.md) |
| 17 | Healthcare AI | `/app/ai` | Platform | [17-healthcare-ai.md](../modules/17-healthcare-ai.md) |
| 18 | Interoperability and Integration | `/app/integration` | Platform | [18-interoperability.md](../modules/18-interoperability.md) |
| 19 | Security and Compliance | `/app/security` | Platform | [19-security-compliance.md](../modules/19-security-compliance.md) |

### Shared entities (one source of truth across modules)

| Entity | Owned by | Consumed by |
|--------|----------|-------------|
| Patient (master patient index, MRN / hospital ID) | HMS registration, Practice patient management | Every clinical, revenue, care, and portal module |
| Provider (NPI, specialty, schedule) | HMS doctor and staff, Practice provider setup | Credentialing (status), scheduling, EHR, ACO, Analytics |
| Appointment / Encounter | HMS, Practice, Telehealth | EHR, RCM charge capture, CRM, Portal |
| Order (lab, imaging, medication) | EHR | LIS, Pharmacy, CDSS, Integration message log |
| Result | LIS | EHR, Portal, Population registry, CDSS |
| Prescription | EHR, Telehealth | Pharmacy, Portal refills, CDSS |
| Claim | RCM, Practice billing, Pharmacy billing | Payer claims processing, Analytics |
| Care gap / Risk score | Population Health, ACO, AI, CDSS | Care Management, CRM campaigns, EHR banner |
| Task | Any module | Global "My tasks" panel |
| Audit event | Every PHI view or change | Security and Compliance audit log |

Because entities are shared, an action in one module is visible elsewhere in the same session. Example: placing a CBC order in the EHR adds a row to the LIS order queue and an HL7 ORM row in the Integration message log.

---

## 5. Recommended frontend stack

| Concern | Choice | Reason |
|---------|--------|--------|
| Build tool | Vite | Fast dev server, simple static build |
| Framework | React 18 + TypeScript (strict) | Component model, typing for shared entities |
| Routing | React Router v6 (data routers, nested layouts, lazy routes per module) | Nested shells and per-module code splitting |
| Styling | Tailwind CSS with design tokens mapped to CSS variables | Consistent red theme, fast iteration |
| Accessible primitives | Radix UI (Dialog, Dropdown, Popover, Tabs, Tooltip, Select, Toast) wrapped in our own components | Keyboard and screen-reader support out of the box |
| Icons | lucide-react | Consistent 1.5px stroke line icons |
| Tables | TanStack Table v8 | Sorting, filtering, column visibility, selection, pagination |
| Forms | React Hook Form + Zod | Validation schemas that can later be shared with the backend |
| Charts | Recharts | Line, bar, area, donut, sparkline, stacked bars |
| Animation | Motion for React (`motion`, formerly Framer Motion) with `LazyMotion` | Page transitions, layout animations, gestures; see [07-motion-and-animation.md](07-motion-and-animation.md) |
| Drag and drop | `@dnd-kit/core` + `@dnd-kit/sortable` | Mouse, touch, and keyboard dragging for boards, roster, and schedules |
| Mobile sheets | `vaul` | Bottom sheets with drag-to-dismiss and snap points on phones; see [08-responsive-design.md](08-responsive-design.md) |
| Calendar / scheduler | Custom grid built on date-fns (day / week / month views) | Full control over provider columns and slot styling |
| Client state | Zustand stores per module, persisted to `localStorage` | Mock data mutations survive page reloads |
| Server-state pattern | TanStack Query wrapping the mock services | Loading, error, and cache states behave like a real API |
| Dates | date-fns | Lightweight |
| Export | `jspdf` + `jspdf-autotable` (PDF), `papaparse` (CSV), `xlsx` (Excel) | Client-side export |
| Testing | Vitest + React Testing Library; Playwright for end-to-end flows | Flows in [../flows/end-to-end-user-flows.md](../flows/end-to-end-user-flows.md) become Playwright specs |

---

## 6. Source folder structure

```
src/
  main.tsx
  App.tsx                       # router provider
  config/
    app.ts                      # APP_NAME, demo flags, latency settings
    navigation.ts               # sidebar groups, modules, pages, required permissions
  routes/
    index.tsx                   # route tree (auth, /app, /portal, /visit)
    guards.tsx                  # RequireAuth, RequireMfa, RequirePermission
  layouts/
    AuthLayout.tsx
    StaffLayout.tsx             # sidebar + top bar + outlet
    PortalLayout.tsx            # patient top nav
    VisitLayout.tsx             # full-screen video room
  components/
    ui/                         # Button, Input, Select, Badge, Card, Modal, Drawer, Tabs, Table, Toast ...
    data/                       # DataTable, KpiCard, ChartCard, Timeline, StatusPipeline, EmptyState
    patient/                    # PatientBanner, PatientQuickView, PatientSearch, PatientAvatar
    forms/                      # FormSection, FieldRow, AddressFields, InsuranceFields, FileDropzone
    feedback/                   # AlertBanner, ConfirmDialog, InlineAlert, Skeletons
    scheduling/                 # CalendarGrid, SlotPicker, ProviderColumn
  features/
    hms/  ehr/  practice/  portal/  telehealth/  rcm/  crm/  pharmacy/  lab/  cds/
    population/  aco/  care/  analytics/  payer/  credentialing/  ai/  integration/  security/
      pages/                    # one file per page in the module blueprint
      components/               # module-specific components
      store.ts                  # Zustand slice
      types.ts
  services/                     # one service per module, async functions, mock-backed now
  mocks/
    data/                       # seed JSON / TS factories (patients, providers, claims ...)
    engine/                     # latency, random-but-seeded generators, simulated events
  motion/                       # tokens.ts, variants.ts, transitions.tsx, useMotionPrefs.ts
  hooks/                        # usePermission, useDebounce, useExport, useHotkeys, useBreakpoint, useCountUp
  styles/
    tokens.css                  # CSS variables from 02-design-system.md
    globals.css
  utils/                        # formatters (date, currency, MRN, phone), masking, csv/pdf export
```

Rule: a page file in `features/<module>/pages/` maps one-to-one to a page heading in that module's blueprint, using the same name (for example `BedBoardPage.tsx` for "Bed and Room Board").

---

## 7. Conventions used in every module blueprint

Every module document follows the same structure so developers always know where to look:

1. **Module summary** — purpose, roles, route base, sidebar entries.
2. **Page map** — every page with route, features covered, and roles.
3. **Page specifications** — for each page: purpose, entry points, layout wireframe, components, table columns, form fields with validation, filters, actions and their results, modals and drawers, empty/loading/error/permission states.
4. **End-to-end workflow in the UI** — the reference document's end-to-end example converted into an exact click path.
5. **Practical example demo script** — the reference document's practical example seeded in mock data and walked through on screen.
6. **Mock data** — entities and seed records the module needs.
7. **Feature coverage checklist** — every feature from the reference document, mapped to pages and components.
8. **Acceptance criteria** — testable statements a reviewer can tick.
9. **Advanced capabilities** — page-by-page advanced functionality and UI that every page must add on top of section 3, under the [Advanced Experience Standard](09-advanced-experience-standard.md).

Shared behavior (tables, forms, modals, toasts, states) is defined once in [03-component-library.md](03-component-library.md) and is **not** repeated in module documents unless a module changes it.
