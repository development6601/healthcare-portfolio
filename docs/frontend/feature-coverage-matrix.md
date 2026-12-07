# Feature Coverage Matrix

Every feature in the reference document, [`Healthcare_Software_Detailed_Feature_Documentation.docx`](../Healthcare_Software_Detailed_Feature_Documentation.docx), mapped to the page(s) where it is implemented. 19 modules, 118 features.

The primary pages listed here come from each module blueprint's section 7, "Feature coverage checklist". That checklist also lists secondary placements such as dashboards, drawers, and embedded components. Feature IDs (`F<module>.<n>`) follow the order of the source tables; page numbers (`3.N`) refer to section 3 of the module blueprint.

## 1. Hospital Management System (HMS)

Blueprint: [modules/01-hospital-management.md](modules/01-hospital-management.md)

| # | Source feature | Primary pages (route) |
|---|----------------|-----------------------|
| F1.1 | Patient Registration and Management | 3.2 Patient Registry (`/app/hms/patients`)<br>3.3 Register Patient (wizard) (`/app/hms/patients/new`)<br>3.4 Patient Profile (`/app/hms/patients/:patientId`) |
| F1.2 | Appointment and Admission Management | 3.5 OPD Appointments (`/app/hms/appointments`)<br>3.6 Admissions (`/app/hms/admissions`)<br>3.7 New Admission (wizard) (`/app/hms/admissions/new`)<br>3.8 Admission Detail (Episode of Care) (`/app/hms/admissions/:admissionId`) |
| F1.3 | Bed and Room Management | 3.9 Bed and Room Board (`/app/hms/beds`)<br>3.10 Wards, Rooms and Beds Setup (`/app/hms/beds/setup`) |
| F1.4 | Doctor and Staff Management | 3.11 Doctor and Staff Directory (`/app/hms/staff`)<br>3.12 Staff Profile (`/app/hms/staff/:staffId`)<br>3.13 Duty Roster (`/app/hms/roster`)<br>3.14 Departments (`/app/hms/departments`)<br>3.7 New Admission (wizard) (`/app/hms/admissions/new`)<br>3.8 Admission Detail (Episode of Care) (`/app/hms/admissions/:admissionId`) |
| F1.5 | Discharge Management | 3.15 Discharge Tracker (`/app/hms/discharges`)<br>3.16 Discharge Workspace (`/app/hms/discharges/:admissionId`) |
| F1.6 | Hospital Billing and Reports | 3.8 Admission Detail (Episode of Care) (`/app/hms/admissions/:admissionId`)<br>3.17 Hospital Billing (Invoices) (`/app/hms/billing`)<br>3.18 Invoice Detail (`/app/hms/billing/:invoiceId`)<br>3.19 Billing Packages and Charge Master (`/app/hms/billing/packages`)<br>3.20 Hospital Reports (`/app/hms/reports`)<br>3.1 HMS Dashboard (`/app/hms`) |

## 2. Electronic Health Records (EHR/EMR)

Blueprint: [modules/02-ehr.md](modules/02-ehr.md)

| # | Source feature | Primary pages (route) |
|---|----------------|-----------------------|
| F2.1 | Patient Medical Records | 3.3 Patient Chart Search / My Patients (`/app/ehr/patients`)<br>3.4 Patient Chart — shell and Summary (`/app/ehr/patients/:patientId`)<br>3.13 Vitals and Flowsheet (`/app/ehr/patients/:patientId/vitals`)<br>3.14 Documents and Encounters Timeline (`/app/ehr/patients/:patientId/documents`) |
| F2.2 | Medical History and Diagnosis | 3.5 Problems, History and Diagnoses (`/app/ehr/patients/:patientId/history`)<br>3.8 Note Editor (SOAP / progress / procedure) (`/app/ehr/patients/:patientId/notes/:noteId`) |
| F2.3 | Medication and Allergy Management | 3.6 Medications and Allergies (`/app/ehr/patients/:patientId/medications`) |
| F2.4 | Clinical Notes and Care Plans | 3.7 Clinical Notes list (`/app/ehr/patients/:patientId/notes`)<br>3.8 Note Editor (SOAP / progress / procedure) (`/app/ehr/patients/:patientId/notes/:noteId`)<br>3.9 Care Plans (`/app/ehr/patients/:patientId/care-plans`)<br>3.15 Note Templates and Order Sets (admin) (`/app/ehr/settings/templates`) |
| F2.5 | Lab and Imaging Results | 3.10 Lab and Imaging Results (`/app/ehr/patients/:patientId/results`)<br>3.2 Clinical Inbox (`/app/ehr/inbox`)<br>3.11 Orders (with Order Entry modal) (`/app/ehr/patients/:patientId/orders`) |
| F2.6 | Electronic Prescriptions | 3.12 Prescriptions (with e-Prescribe modal) (`/app/ehr/patients/:patientId/prescriptions`)<br>3.2 Clinical Inbox (`/app/ehr/inbox`)<br>3.6 Medications and Allergies (`/app/ehr/patients/:patientId/medications`) |

## 3. Practice Management System

Blueprint: [modules/03-practice-management.md](modules/03-practice-management.md)

| # | Source feature | Primary pages (route) |
|---|----------------|-----------------------|
| F3.1 | Practice and Provider Management | 3.10 Practice Setup (`/app/practice/settings`)<br>3.2 Appointment Scheduler (`/app/practice/schedule`) |
| F3.2 | Patient Management | 3.3 Patient List (`/app/practice/patients`)<br>3.4 Patient Account (`/app/practice/patients/:patientId`) |
| F3.3 | Appointment Scheduling | 3.2 Appointment Scheduler (`/app/practice/schedule`)<br>3.1 Front Office Dashboard (`/app/practice`) |
| F3.4 | Insurance Management | 3.5 Payers and Plans (`/app/practice/insurance`)<br>3.4 Patient Account (`/app/practice/patients/:patientId`)<br>3.1 Front Office Dashboard (`/app/practice`)<br>3.3 Patient List (`/app/practice/patients`) |
| F3.5 | Medical Billing | 3.6 Visit Charges (`/app/practice/billing/charges`)<br>3.7 Practice Claims (`/app/practice/billing/claims`)<br>3.8 Patient Balances and Collections (`/app/practice/billing/balances`)<br>3.1 Front Office Dashboard (`/app/practice`)<br>3.4 Patient Account (`/app/practice/patients/:patientId`) |
| F3.6 | Practice Performance Reports | 3.9 Practice Performance Reports (`/app/practice/reports`)<br>3.1 Front Office Dashboard (`/app/practice`) |

## 4. Patient Portal

Blueprint: [modules/04-patient-portal.md](modules/04-patient-portal.md)

| # | Source feature | Primary pages (route) |
|---|----------------|-----------------------|
| F4.1 | Patient Registration and Login | 3.2 Account Activation (wizard) (`/portal/activate`)<br>3.1 Patient Sign-in (`/portal/login`)<br>3.3 Patient Password Recovery (`/portal/forgot`)<br>3.18 Profile, Insurance, Family Access, Notifications, Security (`/portal/profile`)<br>3.20 Patient Accounts and Invitations (`/app/portal-admin/accounts`)<br>3.23 Portal Settings (`/app/portal-admin/settings`) |
| F4.2 | View Medical Records | 3.5 My Health Record (`/portal/records`)<br>3.6 Visit Summary (`/portal/records/visits/:visitId`)<br>3.18 Profile, Insurance, Family Access, Notifications, Security (`/portal/profile`) |
| F4.3 | Appointment Booking | 3.8 Book Appointment (wizard) (`/portal/appointments/book`)<br>3.7 My Appointments (`/portal/appointments`)<br>3.17 My Virtual Visits (`/portal/virtual-visits`)<br>3.23 Portal Settings (`/app/portal-admin/settings`) |
| F4.4 | Prescription and Refill Requests | 3.9 Medications and Refills (`/portal/prescriptions`)<br>3.22 Refill Request Queue (`/app/portal-admin/refills`) |
| F4.5 | Lab Results | 3.10 Test Results (`/portal/results`)<br>3.11 Result Detail (`/portal/results/:resultId`)<br>3.23 Portal Settings (`/app/portal-admin/settings`) |
| F4.6 | Secure Communication with Providers | 3.12 Messages Inbox (`/portal/messages`)<br>3.13 Message Thread (`/portal/messages/:threadId`)<br>3.21 Patient Message Pools (`/app/portal-admin/messages`) |
| F4.7 | Online Bill Payment | 3.14 Billing and Statements (`/portal/billing`)<br>3.15 Pay Balance (checkout) (`/portal/billing/pay`)<br>3.16 Receipt (`/portal/billing/receipts/:receiptId`)<br>3.23 Portal Settings (`/app/portal-admin/settings`) |

## 5. Telehealth Platform

Blueprint: [modules/05-telehealth.md](modules/05-telehealth.md)

| # | Source feature | Primary pages (route) |
|---|----------------|-----------------------|
| F5.1 | Online Video Consultations | 3.4 Pre-visit Device Check (`/visit/:visitId/check`)<br>3.5 Virtual Visit Room (`/visit/:visitId`)<br>3.3 Virtual Waiting Room (`/app/telehealth/waiting-room`)<br>3.12 Patient entry — My Virtual Visits (`/portal/virtual-visits`) |
| F5.2 | Virtual Appointment Scheduling | 3.2 Virtual Appointment Scheduler (`/app/telehealth/schedule`)<br>3.12 Patient entry — My Virtual Visits (`/portal/virtual-visits`) |
| F5.3 | Patient and Provider Dashboard | 3.1 Telehealth Dashboard (`/app/telehealth`)<br>3.3 Virtual Waiting Room (`/app/telehealth/waiting-room`)<br>3.6 Visit History (`/app/telehealth/visits`)<br>3.12 Patient entry — My Virtual Visits (`/portal/virtual-visits`) |
| F5.4 | Remote Patient Monitoring | 3.8 Remote Patient Monitoring Dashboard (`/app/telehealth/rpm`)<br>3.9 RPM Patient Detail (`/app/telehealth/rpm/:patientId`)<br>3.10 RPM Enrollment (wizard) (`/app/telehealth/rpm/enroll`)<br>3.5 Virtual Visit Room (`/visit/:visitId`) |
| F5.5 | Consultation Notes | 3.5 Virtual Visit Room (`/visit/:visitId`)<br>3.7 Consultation Notes and Visit Summary (`/app/telehealth/visits/:visitId`) |
| F5.6 | Follow-up Management | 3.7 Consultation Notes and Visit Summary (`/app/telehealth/visits/:visitId`)<br>3.11 Follow-up Management (`/app/telehealth/follow-ups`) |

## 6. Revenue Cycle Management (RCM)

Blueprint: [modules/06-revenue-cycle.md](modules/06-revenue-cycle.md)

| # | Source feature | Primary pages (route) |
|---|----------------|-----------------------|
| F6.1 | Patient Insurance Verification | 3.2 Insurance Verification (`/app/rcm/eligibility`)<br>3.5 Claim Editor / Detail (`/app/rcm/claims/:claimId`) |
| F6.2 | Medical Charge Capture | 3.3 Charge Capture (`/app/rcm/charges`) |
| F6.3 | Claims Management | 3.4 Claims Worklist (scrubber) (`/app/rcm/claims`)<br>3.5 Claim Editor / Detail (`/app/rcm/claims/:claimId`) |
| F6.4 | Claims Submission and Tracking | 3.6 Claim Submission and Tracking (`/app/rcm/submissions`)<br>3.5 Claim Editor / Detail (`/app/rcm/claims/:claimId`) |
| F6.5 | Payment Posting | 3.7 Payment Posting (`/app/rcm/payments`)<br>3.8 ERA Posting Detail (`/app/rcm/payments/:eraId`)<br>3.9 Patient Statements (`/app/rcm/statements`) |
| F6.6 | Denial Management | 3.10 Denial Management (`/app/rcm/denials`)<br>3.11 Denial / Appeal Workspace (`/app/rcm/denials/:denialId`) |
| F6.7 | Revenue and Financial Reports | 3.12 Revenue and Financial Reports (`/app/rcm/reports`)<br>3.1 RCM Dashboard (`/app/rcm`) |

## 7. Healthcare CRM

Blueprint: [modules/07-healthcare-crm.md](modules/07-healthcare-crm.md)

| # | Source feature | Primary pages (route) |
|---|----------------|-----------------------|
| F7.1 | Patient Relationship Management | 3.2 Patient Relationships (`/app/crm/patients`)<br>3.3 Relationship Profile (360°) (`/app/crm/patients/:patientId`) |
| F7.2 | Patient Communication | 3.4 Communications Hub (`/app/crm/communications`) |
| F7.3 | Referral Management | 3.5 Referrals (`/app/crm/referrals`)<br>3.6 Referral Detail (`/app/crm/referrals/:referralId`) |
| F7.4 | Patient Follow-up | 3.7 Follow-up Tasks (`/app/crm/follow-ups`) |
| F7.5 | Patient Engagement Campaigns | 3.8 Campaigns (`/app/crm/campaigns`)<br>3.9 Campaign Builder (wizard) (`/app/crm/campaigns/new`)<br>3.10 Campaign Performance (`/app/crm/campaigns/:campaignId`) |
| F7.6 | Feedback and Satisfaction Tracking | 3.11 Feedback and Satisfaction (`/app/crm/feedback`)<br>3.7 Follow-up Tasks (`/app/crm/follow-ups`)<br>3.3 Relationship Profile (360°) (`/app/crm/patients/:patientId`)<br>3.1 CRM Dashboard (`/app/crm`) |

## 8. Pharmacy Management System

Blueprint: [modules/08-pharmacy.md](modules/08-pharmacy.md)

| # | Source feature | Primary pages (route) |
|---|----------------|-----------------------|
| F8.1 | Medication and Drug Management | 3.4 Drug Catalog and Formulary (`/app/pharmacy/drugs`)<br>3.5 Drug Detail (`/app/pharmacy/drugs/:drugId`) |
| F8.2 | Prescription Management | 3.2 Prescription Queue (`/app/pharmacy/queue`)<br>3.3 Prescription Processing (`/app/pharmacy/rx/:rxId`)<br>3.10 Pharmacy Billing and Point of Sale (`/app/pharmacy/billing`) |
| F8.3 | Pharmacy Inventory | 3.6 Inventory (`/app/pharmacy/inventory`)<br>3.7 Purchase Orders and Receiving (`/app/pharmacy/inventory/orders`)<br>3.3 Prescription Processing (`/app/pharmacy/rx/:rxId`)<br>3.1 Pharmacy Dashboard (`/app/pharmacy`) |
| F8.4 | Drug Interaction Alerts | 3.3 Prescription Processing (`/app/pharmacy/rx/:rxId`)<br>3.8 Interaction Alert Log (`/app/pharmacy/alerts`)<br>3.5 Drug Detail (`/app/pharmacy/drugs/:drugId`) |
| F8.5 | Refill Management | 3.9 Refill Management (`/app/pharmacy/refills`) |
| F8.6 | Pharmacy Billing | 3.10 Pharmacy Billing and Point of Sale (`/app/pharmacy/billing`)<br>3.3 Prescription Processing (`/app/pharmacy/rx/:rxId`) |

## 9. Laboratory Information System (LIS)

Blueprint: [modules/09-laboratory.md](modules/09-laboratory.md)

| # | Source feature | Primary pages (route) |
|---|----------------|-----------------------|
| F9.1 | Lab Test Management | 3.2 Test Catalog (`/app/lab/tests`)<br>3.3 Test / Panel Editor (`/app/lab/tests/:testId`) |
| F9.2 | Test Order Management | 3.4 Test Orders (`/app/lab/orders`)<br>3.1 Lab Dashboard (`/app/lab`) |
| F9.3 | Sample Tracking | 3.5 Specimen Collection (`/app/lab/collection`)<br>3.6 Accessioning Station (`/app/lab/accessioning`)<br>3.7 Specimen Tracking Detail (`/app/lab/specimens/:specimenId`) |
| F9.4 | Lab Result Management | 3.9 Result Entry and Verification (`/app/lab/results`)<br>3.10 Result Review Detail (`/app/lab/results/:orderId`)<br>3.11 Critical Value Log (`/app/lab/critical`) |
| F9.5 | Laboratory Reports | 3.12 Laboratory Reports (`/app/lab/reports`)<br>3.1 Lab Dashboard (`/app/lab`) |
| F9.6 | Laboratory Workflow Management | 3.6 Accessioning Station (`/app/lab/accessioning`)<br>3.8 Bench and Analyzer Worklists (`/app/lab/worklists`)<br>3.9 Result Entry and Verification (`/app/lab/results`)<br>3.1 Lab Dashboard (`/app/lab`) |

## 10. Clinical Decision Support System (CDSS)

Blueprint: [modules/10-clinical-decision-support.md](modules/10-clinical-decision-support.md)

| # | Source feature | Primary pages (route) |
|---|----------------|-----------------------|
| F10.1 | Clinical Alerts and Notifications | 3.2 Clinical Alerts and Notifications (`/app/cds/alerts`)<br>3.10 Embedded: Order-time safety checks — inside EHR Order Entry and e-Prescribe<br>3.15 Embedded: Risk alert chips and clinical notifications<br>3.9 Rule Library and Alert Settings (`/app/cds/rules`)<br>3.1 CDS Dashboard (`/app/cds`) |
| F10.2 | Drug Interaction Alerts | 3.11 Embedded: `CriticalAlertModal` — warfarin + ciprofloxacin<br>3.10 Embedded: Order-time safety checks — inside EHR Order Entry and e-Prescribe<br>3.3 Drug Interaction Checker (`/app/cds/interactions`)<br>3.9 Rule Library and Alert Settings (`/app/cds/rules`) |
| F10.3 | Clinical Guidelines | 3.4 Clinical Guidelines and Order Sets (`/app/cds/guidelines`)<br>3.5 Guideline Detail (`/app/cds/guidelines/:guidelineId`)<br>3.12 Embedded: Guideline side panel — Note Editor |
| F10.4 | Diagnosis Support | 3.6 Diagnosis Support (`/app/cds/diagnosis`)<br>3.13 Embedded: Diagnosis support panel — Note Editor |
| F10.5 | Preventive Care Recommendations | 3.7 Preventive Care Recommendations (`/app/cds/preventive`)<br>3.14 Embedded: Preventive care banner — chart Summary |
| F10.6 | Patient Risk Alerts | 3.8 Patient Risk Alerts (`/app/cds/risk`)<br>3.15 Embedded: Risk alert chips and clinical notifications<br>3.1 CDS Dashboard (`/app/cds`) |

## 11. Population Health Management

Blueprint: [modules/11-population-health.md](modules/11-population-health.md)

| # | Source feature | Primary pages (route) |
|---|----------------|-----------------------|
| F11.1 | Patient Population Management | 3.2 Populations and Cohorts (`/app/population/cohorts`)<br>3.3 Cohort Builder (`/app/population/cohorts/new`)<br>3.4 Cohort Detail (`/app/population/cohorts/:cohortId`) |
| F11.2 | Patient Risk Stratification | 3.5 Risk Stratification (`/app/population/risk`)<br>3.1 Population Overview (`/app/population`) |
| F11.3 | Chronic Disease Management | 3.6 Chronic Disease Programs (`/app/population/programs`)<br>3.7 Program Registry (`/app/population/programs/:programId`) |
| F11.4 | Preventive Care Tracking | 3.8 Preventive Care Tracking (`/app/population/preventive`) |
| F11.5 | Care Gap Identification | 3.9 Care Gap Worklist (`/app/population/care-gaps`)<br>3.3 Cohort Builder (`/app/population/cohorts/new`)<br>3.11 Measure Detail (`/app/population/quality/:measureId`) |
| F11.6 | Quality Performance Monitoring | 3.10 Quality Performance (`/app/population/quality`)<br>3.11 Measure Detail (`/app/population/quality/:measureId`)<br>3.1 Population Overview (`/app/population`) |

## 12. ACO and Value-Based Care Management

Blueprint: [modules/12-value-based-care.md](modules/12-value-based-care.md)

| # | Source feature | Primary pages (route) |
|---|----------------|-----------------------|
| F12.1 | ACO and Provider Management | 3.2 ACO Entities, TINs and Participants (`/app/aco/entities`)<br>3.3 ACO Entity Detail (`/app/aco/entities/:entityId`) |
| F12.2 | Patient Attribution | 3.4 Patient Attribution (`/app/aco/attribution`) |
| F12.3 | HCC and Risk Adjustment | 3.5 HCC and Risk Adjustment (`/app/aco/hcc`)<br>3.6 Patient HCC Review (`/app/aco/hcc/:patientId`) |
| F12.4 | Quality Measure Tracking | 3.7 Quality Measure Tracking (`/app/aco/quality`) |
| F12.5 | Care Gap Management | 3.8 Care Gap and Opportunity Worklist (`/app/aco/opportunities`) |
| F12.6 | Cost and Utilization Analysis | 3.9 Cost and Utilization (`/app/aco/cost`) |
| F12.7 | ACO Performance Reporting | 3.10 ACO Performance Reports (`/app/aco/reports`)<br>3.1 ACO Performance Dashboard (`/app/aco`) |

## 13. Care Management System

Blueprint: [modules/13-care-management.md](modules/13-care-management.md)

| # | Source feature | Primary pages (route) |
|---|----------------|-----------------------|
| F13.1 | Patient Care Plans | 3.4 Care Record: Care Plan (`/app/care/patients/:patientId`)<br>3.3 Enroll Patient (wizard) (`/app/care/enroll`) |
| F13.2 | Care Team Management | 3.5 Care Team (`/app/care/patients/:patientId/team`)<br>3.8 Care Teams (`/app/care/teams`)<br>3.3 Enroll Patient (wizard) (`/app/care/enroll`) |
| F13.3 | Chronic Care Management | 3.6 CCM Activities and Time (`/app/care/patients/:patientId/activities`)<br>3.9 CCM Time and Billing Readiness (`/app/care/ccm`)<br>3.1 My Caseload (`/app/care`)<br>3.2 Enrolled Patients (`/app/care/patients`) |
| F13.4 | Care Coordination | 3.10 Care Coordination Tasks (`/app/care/coordination`)<br>3.4 Care Record: Care Plan (`/app/care/patients/:patientId`) |
| F13.5 | Post-Discharge Follow-up | 3.11 Post-Discharge Follow-up (TCM) (`/app/care/transitions`)<br>3.1 My Caseload (`/app/care`)<br>3.9 CCM Time and Billing Readiness (`/app/care/ccm`) |
| F13.6 | Patient Progress Tracking | 3.7 Progress Tracking (`/app/care/patients/:patientId/progress`)<br>3.4 Care Record: Care Plan (`/app/care/patients/:patientId`)<br>3.2 Enrolled Patients (`/app/care/patients`) |

## 14. Healthcare Analytics and Reporting

Blueprint: [modules/14-analytics.md](modules/14-analytics.md)

| # | Source feature | Primary pages (route) |
|---|----------------|-----------------------|
| F14.1 | Clinical Performance Dashboards | 3.2 Clinical Performance (`/app/analytics/clinical`)<br>3.1 Executive Overview (`/app/analytics`) |
| F14.2 | Financial Performance Reports | 3.3 Financial Performance (`/app/analytics/financial`)<br>3.1 Executive Overview (`/app/analytics`)<br>3.8 Report Library, Builder, Schedules and Exports (`/app/analytics/reports`) |
| F14.3 | Patient Population Analytics | 3.4 Population Analytics (`/app/analytics/population`) |
| F14.4 | Quality Measure Reports | 3.5 Quality Measure Reports (`/app/analytics/quality`) |
| F14.5 | Provider Performance Analytics | 3.6 Provider Performance (`/app/analytics/providers`) |
| F14.6 | Operational Reports | 3.7 Operational Reports (`/app/analytics/operational`) |

## 15. Insurance and Payer Management

Blueprint: [modules/15-payer-management.md](modules/15-payer-management.md)

| # | Source feature | Primary pages (route) |
|---|----------------|-----------------------|
| F15.1 | Member Management | 3.2 Members (`/app/payer/members`)<br>3.3 Member Detail (`/app/payer/members/:memberId`) |
| F15.2 | Insurance Plan Management | 3.4 Insurance Plans (`/app/payer/plans`)<br>3.5 Plan Builder / Detail (`/app/payer/plans/:planId`) |
| F15.3 | Eligibility Verification | 3.6 Eligibility Verification (`/app/payer/eligibility`) |
| F15.4 | Claims Processing | 3.7 Claims Processing Queue (`/app/payer/claims`)<br>3.8 Claim Adjudication (`/app/payer/claims/:claimId`) |
| F15.5 | Prior Authorization | 3.9 Prior Authorization Queue (`/app/payer/prior-auth`)<br>3.10 Prior Authorization Review (`/app/payer/prior-auth/:authId`) |
| F15.6 | Appeals and Grievance Management | 3.11 Appeals and Grievances (`/app/payer/appeals`)<br>3.12 Appeal / Grievance Case (`/app/payer/appeals/:caseId`) |

## 16. Provider Credentialing System

Blueprint: [modules/16-credentialing.md](modules/16-credentialing.md)

| # | Source feature | Primary pages (route) |
|---|----------------|-----------------------|
| F16.1 | Provider Profile Management | 3.3 Provider Onboarding (wizard) (`/app/credentialing/providers/new`)<br>3.4 Provider Credential File (`/app/credentialing/providers/:providerId`)<br>3.2 Provider Roster (`/app/credentialing/providers`) |
| F16.2 | License and Certification Tracking | 3.3 Provider Onboarding (wizard) (`/app/credentialing/providers/new`)<br>3.4 Provider Credential File (`/app/credentialing/providers/:providerId`)<br>3.5 Licenses and Certifications (`/app/credentialing/licenses`) |
| F16.3 | Credential Verification | 3.6 Primary-Source Verification Queue (`/app/credentialing/verifications`)<br>3.4 Provider Credential File (`/app/credentialing/providers/:providerId`) |
| F16.4 | Insurance Payer Enrollment | 3.7 Payer Enrollment Tracker (`/app/credentialing/enrollments`)<br>3.4 Provider Credential File (`/app/credentialing/providers/:providerId`)<br>3.2 Provider Roster (`/app/credentialing/providers`) |
| F16.5 | Credential Renewal Alerts | 3.8 Renewal Alerts (`/app/credentialing/alerts`)<br>3.4 Provider Credential File (`/app/credentialing/providers/:providerId`)<br>3.5 Licenses and Certifications (`/app/credentialing/licenses`) |
| F16.6 | Credentialing Reports | 3.9 Credentialing Reports (`/app/credentialing/reports`)<br>3.1 Credentialing Dashboard (`/app/credentialing`) |

## 17. Healthcare AI Solutions

Blueprint: [modules/17-healthcare-ai.md](modules/17-healthcare-ai.md)

| # | Source feature | Primary pages (route) |
|---|----------------|-----------------------|
| F17.1 | AI Medical Documentation | 3.2 AI Documentation Sessions (`/app/ai/scribe`)<br>3.3 Ambient Scribe Session (`/app/ai/scribe/:sessionId`) |
| F17.2 | AI Clinical Assistant | 3.4 AI Clinical Assistant (`/app/ai/assistant`) |
| F17.3 | Automated Medical Coding Assistance | 3.5 Coding Assistance Queue (`/app/ai/coding`)<br>3.6 Coding Review (`/app/ai/coding/:encounterId`) |
| F17.4 | Patient Risk Prediction | 3.7 Patient Risk Prediction (`/app/ai/risk`) |
| F17.5 | AI-Based Clinical Insights | 3.8 AI Clinical Insights Feed (`/app/ai/insights`) |
| F17.6 | Automated Patient Support | 3.9 Automated Patient Support (`/app/ai/patient-support`) |
| F17.7 | Healthcare Data Analysis | 3.10 Healthcare Data Analysis (`/app/ai/analysis`) |

## 18. Healthcare Interoperability and Integration

Blueprint: [modules/18-interoperability.md](modules/18-interoperability.md)

| # | Source feature | Primary pages (route) |
|---|----------------|-----------------------|
| F18.1 | EHR/EMR Integration | 3.2 Connections (`/app/integration/connections`)<br>3.3 Connection Detail (`/app/integration/connections/:connectionId`)<br>3.4 Message Log (`/app/integration/messages`)<br>3.6 HL7 and FHIR Workbench (`/app/integration/standards`)<br>3.7 Health Data Exchange (`/app/integration/exchange`) |
| F18.2 | HL7 and FHIR Integration | 3.4 Message Log (`/app/integration/messages`)<br>3.5 Message Viewer (`/app/integration/messages/:messageId`)<br>3.6 HL7 and FHIR Workbench (`/app/integration/standards`) |
| F18.3 | Laboratory and Pharmacy Integration | 3.2 Connections (`/app/integration/connections`)<br>3.3 Connection Detail (`/app/integration/connections/:connectionId`)<br>3.4 Message Log (`/app/integration/messages`)<br>3.5 Message Viewer (`/app/integration/messages/:messageId`) |
| F18.4 | Insurance and Payer Integration | 3.2 Connections (`/app/integration/connections`)<br>3.3 Connection Detail (`/app/integration/connections/:connectionId`)<br>3.4 Message Log (`/app/integration/messages`)<br>3.5 Message Viewer (`/app/integration/messages/:messageId`)<br>3.8 API Management (`/app/integration/apis`) |
| F18.5 | Healthcare Data Exchange | 3.7 Health Data Exchange (`/app/integration/exchange`) |
| F18.6 | API Integration and Management | 3.8 API Management (`/app/integration/apis`)<br>3.9 API Monitoring (`/app/integration/apis/monitoring`)<br>3.1 Integration Health Dashboard (`/app/integration`) |

## 19. Healthcare Security and Compliance

Blueprint: [modules/19-security-compliance.md](modules/19-security-compliance.md)

| # | Source feature | Primary pages (route) |
|---|----------------|-----------------------|
| F19.1 | Role-Based Access Control | 3.4 Roles and Permission Matrix (`/app/security/roles`)<br>3.2 Users (`/app/security/users`)<br>3.3 User Detail (`/app/security/users/:userId`)<br>3.9 Access Reviews (`/app/security/access-reviews`) |
| F19.2 | User Authentication | 3.5 Authentication Policies (`/app/security/authentication`)<br>3.3 User Detail (`/app/security/users/:userId`) |
| F19.3 | Multi-Factor Authentication | 3.6 MFA Policy and Enrollment Status (`/app/security/mfa`)<br>3.3 User Detail (`/app/security/users/:userId`)<br>3.10 Break-Glass Events (`/app/security/break-glass`) |
| F19.4 | Patient Data Privacy | 3.7 Patient Data Privacy (`/app/security/privacy`)<br>3.10 Break-Glass Events (`/app/security/break-glass`) |
| F19.5 | Audit Logs and Access Tracking | 3.8 Audit Logs and Access Tracking (`/app/security/audit`)<br>3.9 Access Reviews (`/app/security/access-reviews`)<br>3.10 Break-Glass Events (`/app/security/break-glass`)<br>3.1 Security and Compliance Dashboard (`/app/security`) |
| F19.6 | HIPAA Compliance Support | 3.11 HIPAA Compliance Center (`/app/security/hipaa`) |

**Total features mapped: 118**
