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

`release:check` is expected to fail in the current preview: placeholder branding remains, launch approval is false, and the contact gateway deliberately does not send or store messages.

## Public routes

- `/` — overview and service preview
- `/services`, `/how-it-works`, `/about`, and `/privacy`
- `/contact` — call, email, and a client-validated message form
- `/contact/thank-you` — non-sensitive contact status route
- `/request-a-quote` redirects to `/contact`

The App Router marketing layout owns the shared header, footer, mobile actions, and main landmark. Shared content loads from `src/content/`; safe fallback content is defined in [`src/content/defaults.ts`](src/content/defaults.ts).

## Preview behavior

Without public content settings, the site uses clearly marked placeholder fallback content. Phone and email links are hidden until published contact details are available. The contact form validates locally but its production gateway intentionally reports that the message was **not sent or stored**. No preview flow should be used to collect operational leads. Quotes are prepared by the company after a call, email, or message — not by a website quote form.

`.env.example` contains only non-secret public preview and release settings. Do not add service-role keys, mail-provider keys, or other secrets to frontend environment files.

## Launch procedure

The Supabase, rate-limit, upload, and Resend backend scaffold is deferred on the **local-only** `backend-scaffold-wip` branch; it is not available to a fresh clone. Before a real launch, publish truthful company content; connect a production contact gateway if the message form should deliver; set a valid non-local `NEXT_PUBLIC_SITE_URL`; and set `SITE_LAUNCH_READY=true` only after the complete operational checklist and live smoke tests pass. A launch-enabled production build invokes the same release guard as `npm run release:check` and will fail until the production contact gateway replaces its current unavailable implementation.
