# 17. Healthcare AI Solutions

| | |
|---|---|
| Route | `/solutions/healthcare-ai` |
| Title | `Healthcare AI Solutions | Healthcare Portfolio` |
| Group | Platform |
| Position | Domain 17 of 19 (previous: Provider Credentialing; next: Interoperability and Integration) |
| Features | 7 |
| Structure | [Domain page template](../03-domain-page-template.md) |

## Purpose

Show how AI assists documentation, coding, risk prediction, insights, and patient support, always with human oversight.

## Content

### Overview

Healthcare AI assists documentation, clinical questions, coding, risk prediction, insights generation, patient support, and data analysis—with human oversight.

### Features (7)

| Feature | Details |
|---------|---------|
| AI Medical Documentation | Draft visit notes from ambient audio or clinician prompts. |
| AI Clinical Assistant | Answer workflow/clinical questions using approved knowledge and chart context. |
| Automated Medical Coding Assistance | Suggest ICD/CPT codes from documentation for coder review. |
| Patient Risk Prediction | Predict readmission, deterioration, or high-cost risk for outreach. |
| AI-Based Clinical Insights | Summarize trends and highlight actionable findings from patient data. |
| Automated Patient Support | Provide FAQ/self-service responses and route complex issues to staff. |
| Healthcare Data Analysis | Accelerate exploratory analysis and narrative summaries for operators. |

### End-to-End Example: Ambient Note + Coding Assist

Actors: clinician, AI documentation, coder, risk model, care management.

1. During a visit, ambient AI captures clinician-patient conversation (with consent).
2. System drafts a structured SOAP note for clinician review/edit.
3. Coding assistant suggests ICD-10 and CPT codes from the signed note.
4. Coder validates codes; claim proceeds through RCM.
5. Separately, risk model flags the patient as elevated 30-day readmission risk.
6. Care management receives an insight card and schedules follow-up outreach.

### Practical example

AI drafts a clinic note in 30 seconds; clinician edits and signs. Coding suggestions reduce coder touch-time, and a risk score routes the patient to CCM.

## Page-specific notes

- The words "human oversight", "consent", "review", and "validates" are central to this domain and must stay visible; do not shorten the overview.
- Do not add a chatbot, demo prompt box, or generated output to the site.
- Step 5 starts a separate thread ("Separately"); keep that word.

## Related solutions

`ehr`, `revenue-cycle`, `care-management`

## Acceptance checklist

- [ ] 7 features and 6 steps, wording as above.
- [ ] Group label reads `Platform`.
- [ ] No interactive AI element on the page.
- [ ] Previous goes to `/solutions/credentialing`; next to `/solutions/interoperability`.
- [ ] Contact CTA opens `/contact?topic=healthcare-ai`.
