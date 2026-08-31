# Valet

Public, claim-ticket-inspired website for a professional valet parking operation. It is currently preview-complete, not launch-ready.

Repository: [github.com/myap2/valet](https://github.com/myap2/valet)

## Run locally

Requires Node.js 22 or newer.

```bash
npm ci
npm run dev
npm run verify
npm run test:e2e
npm run release:check
```

`npm run test:e2e` serves the production build produced by `npm run verify`; run the commands in that order when working locally.

`release:check` is expected to fail in the current preview: placeholder branding remains, launch approval is false, and the quote/contact gateways deliberately do not send or store requests.

## Public routes

- `/` — overview and service preview
- `/services`, `/how-it-works`, `/about`, and `/privacy`
- `/request-a-quote` and `/contact` — client-side validation and review flows
- non-sensitive thank-you status routes for quote and contact requests

The App Router marketing layout owns the shared header, footer, mobile actions, and main landmark. Shared content loads from `src/content/`; safe fallback content is defined in [`src/content/defaults.ts`](src/content/defaults.ts).

## Preview behavior

Without public content settings, the site uses clearly marked placeholder fallback content. Phone and email links are hidden until published contact details are available. Quote and contact forms validate locally but their production gateways intentionally report that the request was **not sent or stored**. No preview flow should be used to collect operational leads.

`.env.example` contains only non-secret public preview and release settings. Do not add service-role keys, mail-provider keys, or other secrets to frontend environment files.

## Launch procedure

The Supabase, rate-limit, upload, and Resend backend scaffold is deferred on the **local-only** `backend-scaffold-wip` branch; it is not available to a fresh clone. Before a real launch, merge and verify that backend work; publish truthful company content; configure private storage and transactional email; set a valid non-local `NEXT_PUBLIC_SITE_URL`; and set `SITE_LAUNCH_READY=true` only after the complete operational checklist and live smoke tests pass. A launch-enabled production build invokes the same release guard as `npm run release:check` and will fail until the production quote and contact gateways replace their current unavailable implementations.
