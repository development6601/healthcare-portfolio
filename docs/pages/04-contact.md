# 04 - Contact

| | |
|---|---|
| Route | `/contact` |
| Title | `Contact | Healthcare Portfolio` |
| Purpose | Let a visitor start a conversation about a domain or a bundle |
| Backend | None. The form is client-only and sends nothing. |

## Goal

Provide a clear, simple enquiry form that validates input and shows a confirmation, without transmitting or storing data.

## Important constraint

There is no server. Submitting the form must not make a network request, write to local storage, or log the values. The confirmation message must not claim the message was sent to anyone (see wording below). If real delivery is wanted later, it is a separate decision (for example a `mailto:` link or a hosted form service) and is out of scope.

## User flow

```mermaid
flowchart TD
  open[Open Contact] --> fill[Fill form]
  fill --> submit[Submit]
  submit --> valid{Valid}
  valid -->|no| errors[Show field errors]
  errors --> fill
  valid -->|yes| confirm[Show confirmation]
  confirm --> back[Back to Solutions or Home]
```

## Sections

### 1. Page header

- Label: `CONTACT`
- h1: `Discuss a healthcare solution`
- Intro: `Tell us which domain or bundle you are interested in.`

### 2. Form

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| Full name | text | yes | 2 to 80 characters after trimming |
| Organization | text | no | up to 120 characters |
| Work email | email | yes | basic email pattern |
| Area of interest | select | yes | `General enquiry`, one of the 19 domains, or `Bundle of several domains` |
| Message | textarea | yes | 10 to 1000 characters; character counter shown |

- Labels sit above fields. Placeholders are examples only, never the sole label.
- `?topic=<slug>` pre-selects the matching domain in `Area of interest`. Unknown topic falls back to `General enquiry`.
- Submit button: primary, label `Send message`.
- Do not collect phone numbers or any patient information. A one-line note under the message field: `Please do not include patient or health information.`

### 3. Validation behaviour

- Validate on submit, then on blur for fields already touched.
- Errors appear under each field in accent red with text (for example `Enter a valid email address`), and the field border turns accent red. An error summary at the top lists invalid fields with links to them and receives focus.
- Fields keep values after an error.

### 4. Confirmation state

Replaces the form in place (no navigation):

- h2: `Thank you`
- Text: `This is a demo portfolio site. Your message was not sent or stored because there is no backend.`
- Actions: `Back to solutions` (primary), `Send another` (secondary, resets the form).

The wording is deliberate: it is honest about the static nature of the site.

## States

| State | Behaviour |
|-------|-----------|
| Initial | empty form, topic pre-selected if provided |
| Invalid submit | field errors and summary |
| Valid submit | confirmation view |
| Reload after confirmation | empty form again (nothing persisted) |

## Accessibility

- Every input has a programmatic label; required fields marked in the label text, not colour alone.
- Errors linked with `aria-describedby`; summary uses `role="alert"`.
- Select and textarea fully keyboard operable.

## Acceptance checklist

- [ ] No network request on submit (verify in the browser network panel).
- [ ] Required, email, and length rules work, each with a clear message.
- [ ] `?topic=ehr` pre-selects `Electronic Health Records`.
- [ ] Confirmation text states that nothing was sent.
- [ ] `Send another` clears all fields and removes errors.
- [ ] Works at 360px width; labels never overlap fields.
