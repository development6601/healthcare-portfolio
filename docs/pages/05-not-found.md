# 05 - Not Found

| | |
|---|---|
| Route | `*` (any route not matched) and unknown `/solutions/:slug` |
| Title | `Page not found | Healthcare Portfolio` |
| Purpose | Recover gracefully from a bad link |

## Goal

Tell the visitor plainly that the page does not exist and offer the two most useful ways back.

## Triggers

- Any path other than `/`, `/solutions`, `/solutions/:slug`, `/contact`.
- A `/solutions/:slug` whose slug is not one of the 19 valid slugs (after lowercase and trailing-slash normalisation).

## Content

- Label: `404`
- h1: `Page not found`
- Text: `The page you are looking for does not exist or has moved.`
- Actions: primary `Browse solutions` to `/solutions`; secondary `Go to home` to `/`.
- When triggered by a bad domain slug, add a third line: `We could not find a domain called "<slug>".` Render the slug as text (escaped), never as HTML.

## Layout

Standard `Layout` shell. Centred column at reading width, generous vertical padding. No illustration.

## Behaviour

- The page sets `document.title` and uses `h1` focus on entry.
- Static hosting should still return `index.html` so the router can show this page; the HTTP status of `200` from a static host is acceptable for this project.

## Acceptance checklist

- [ ] `/does-not-exist` shows this page.
- [ ] `/solutions/not-a-domain` shows this page with the slug message.
- [ ] Both buttons navigate correctly.
- [ ] Slug is escaped (try `/solutions/<b>x</b>`).
- [ ] Header and footer still present.
