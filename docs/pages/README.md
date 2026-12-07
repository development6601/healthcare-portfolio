# Page Documentation Index

Page-by-page specification for the Healthcare Portfolio site.

- Static, frontend-only. No backend, API, database, or authentication.
- Red, minimal theme (see [00-global-design-and-layout.md](00-global-design-and-layout.md)).
- Source content: [../Healthcare_Software_Detailed_Feature_Documentation.docx](../Healthcare_Software_Detailed_Feature_Documentation.docx).
- Stack: Vite + React + React Router + TypeScript. Domain content lives in `src/data/domains.ts` and is rendered by one shared template.

## Sitemap

```mermaid
flowchart TD
  home["Home /"]
  catalog["Solutions /solutions"]
  domain["Domain /solutions/:slug (19)"]
  contact["Contact /contact"]
  notFound["Not found *"]
  home --> catalog
  home --> contact
  catalog --> domain
  domain --> catalog
  domain --> domain
  domain --> contact
```

## Documents

### Shared and site-level pages

| # | Document | Route |
|---|----------|-------|
| 00 | [Global design and layout](00-global-design-and-layout.md) | all pages |
| 01 | [Home](01-home.md) | `/` |
| 02 | [Solutions catalog](02-solutions-catalog.md) | `/solutions` |
| 03 | [Domain page template](03-domain-page-template.md) | `/solutions/:slug` |
| 04 | [Contact](04-contact.md) | `/contact` |
| 05 | [Not found](05-not-found.md) | any unmatched route |

### Domain pages (19)

| # | Document | Route | Group |
|---|----------|-------|-------|
| 1 | [Hospital Management System](domains/01-hospital-management.md) | `/solutions/hospital-management` | Clinical |
| 2 | [Electronic Health Records](domains/02-ehr.md) | `/solutions/ehr` | Clinical |
| 3 | [Practice Management System](domains/03-practice-management.md) | `/solutions/practice-management` | Clinical |
| 4 | [Patient Portal](domains/04-patient-portal.md) | `/solutions/patient-portal` | Clinical |
| 5 | [Telehealth Platform](domains/05-telehealth.md) | `/solutions/telehealth` | Clinical |
| 6 | [Revenue Cycle Management](domains/06-revenue-cycle.md) | `/solutions/revenue-cycle` | Revenue and network |
| 7 | [Healthcare CRM](domains/07-healthcare-crm.md) | `/solutions/healthcare-crm` | Revenue and network |
| 8 | [Pharmacy Management System](domains/08-pharmacy.md) | `/solutions/pharmacy` | Clinical |
| 9 | [Laboratory Information System](domains/09-laboratory.md) | `/solutions/laboratory` | Clinical |
| 10 | [Clinical Decision Support](domains/10-clinical-decision-support.md) | `/solutions/clinical-decision-support` | Clinical |
| 11 | [Population Health Management](domains/11-population-health.md) | `/solutions/population-health` | Care |
| 12 | [ACO and Value-Based Care](domains/12-value-based-care.md) | `/solutions/value-based-care` | Care |
| 13 | [Care Management System](domains/13-care-management.md) | `/solutions/care-management` | Care |
| 14 | [Healthcare Analytics and Reporting](domains/14-analytics.md) | `/solutions/analytics` | Platform |
| 15 | [Insurance and Payer Management](domains/15-payer-management.md) | `/solutions/payer-management` | Revenue and network |
| 16 | [Provider Credentialing](domains/16-credentialing.md) | `/solutions/credentialing` | Revenue and network |
| 17 | [Healthcare AI Solutions](domains/17-healthcare-ai.md) | `/solutions/healthcare-ai` | Platform |
| 18 | [Interoperability and Integration](domains/18-interoperability.md) | `/solutions/interoperability` | Platform |
| 19 | [Security and Compliance](domains/19-security-compliance.md) | `/solutions/security-compliance` | Platform |

## Groups

| Group | Domains |
|-------|---------|
| Clinical | Hospital Management, EHR, Practice Management, Patient Portal, Telehealth, Pharmacy, Laboratory, Clinical Decision Support |
| Revenue and network | Revenue Cycle, Healthcare CRM, Payer Management, Credentialing |
| Care | Population Health, ACO and Value-Based Care, Care Management |
| Platform | Analytics, Healthcare AI, Interoperability, Security and Compliance |

## Build order

1. Read [00-global-design-and-layout.md](00-global-design-and-layout.md) and implement tokens and layout.
2. Implement the data model from [03-domain-page-template.md](03-domain-page-template.md) and fill it from the 19 domain files.
3. Build the template, then Catalog, Home, Contact, and Not found.
4. Walk each page's acceptance checklist.

## Source note

Features, workflows, and examples are illustrative, taken from the source document. The site must not present them as real client results, real metrics, or a working product.
