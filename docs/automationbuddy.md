# Automation Buddy

A five-question quiz at `/automationbuddy`. Visitors pick their business type, a follow-up based on it, lead volume, jobs a week and team size, then give an email and see their top 3 fixes with a link to book a call.

## Files

- `automationbuddy/index.html`: the page entry, listed in `vite.config.js`.
- `src/automationbuddy/`: the React page and its CSS. DM Sans is self-hosted through `@fontsource-variable/dm-sans`, so nothing loads from Google before consent.
- `src/lib/automationbuddy.js`: the questions, the follow-up options and 3 fixes for each business type, and the calls to the relay. Edit questions and fixes here.
- `api/automationbuddy-lead.js`: the relay to GoHighLevel.
- `docs/automationbuddy-feature-design.html`: the feature design.

The fixes come from a fixed list per business type. The size answers are sent to GHL but don't change the fixes yet, and the page shows no hours or dollar estimates.

## Lead relay

The email step posts `event: "email"` with the answers, the 3 fixes and a random 16-character `map_id`. Clicking "Book a free call" posts `event: "click"`, `button: "book-call"`. If the relay fails, the visitor still sees their fixes, with a note that the email didn't go out.

`api/automationbuddy-lead.js` rebuilds the GHL payload from a per-event allowlist and sets tags, consent text and source itself. Its `CONSENT_TEXT` must match `CONSENT_LABEL` in `src/lib/automationbuddy.js`. It accepts only same-site origins (production or this deployment's own Vercel URL) and JSON bodies. Any new field the page sends must be added to the relay, or it is dropped. The in-memory rate limit is per instance, so production also needs a Vercel Firewall rate-limit rule on `/api/automationbuddy-lead`.

Needs `GHL_WEBHOOK_URL` (an `https://services.leadconnectorhq.com/...` or `hooks.leadconnectorhq.com` URL) in Vercel for Production and Preview. Without it the relay returns 503 and no email is sent.

Submitting the email step on a deployment with the webhook set creates a real GHL contact.
