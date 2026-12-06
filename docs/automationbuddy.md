# Automation Buddy

Served at `/automationbuddy` from the prebuilt bundle in `public/automationbuddy/`. The lead form posts to `api/automationbuddy-lead.js`, which forwards to GoHighLevel.

## Source

The app is built in a separate project that is **not in this repository**, and its location is not recorded yet. Add the repo/path and the built commit here. Until then, dependency scanners cannot see the bundle's dependencies, and patches have to be made to the built files.

## Patches applied to the built files (2026-12-05)

Re-apply these after any rebuild from source, or make them in the source project:

- **Fonts self-hosted.** Google Fonts links were removed from `index.html`, because they sent visitor IPs to Google before consent. `fonts/` holds Inter Variable 5.3.0 (opsz + wght) and Roboto Condensed 300 from `@fontsource`, both SIL OFL 1.1, with their licenses alongside. Only the Latin subset is included. In source, use `@fontsource-variable/inter` and `@fontsource/roboto-condensed` instead of the Google `<link>`.
- **DOMPurify 3.4.17 → 3.5.1.** Fixes GHSA-qm7q-q8h9-jg8q and GHSA-hrxw-jjj6-2g2j. `assets/purify.es-B4f0ivBy.js` was replaced with `dompurify@3.5.1/dist/purify.es.mjs`, keeping the filename that jsPDF dynamically imports (it only needs the default export). In source, add `"overrides": {"dompurify": "^3.5.1"}`.
- **Canonical.** Changed to `https://www.thebluedotagency.com/automationbuddy` to match the rest of the site.

## Lead relay

`api/automationbuddy-lead.js` rebuilds the GHL payload from a per-event allowlist and sets tags, consent text and source itself. It accepts only same-site origins (production or this deployment's own Vercel URL) and JSON bodies. If the app starts sending new fields, add them to the relay, or they are dropped. The in-memory rate limit is per instance, so production also needs a Vercel Firewall rate-limit rule on `/api/automationbuddy-lead`.

Needs `GHL_WEBHOOK_URL` (an `https://services.leadconnectorhq.com/...` or `hooks.leadconnectorhq.com` URL) in Vercel for Production and Preview.

See `security-reports/cyber-security-2026-12-05-automationbuddy.md` (local, git-ignored) for the audit.
