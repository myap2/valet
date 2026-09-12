# Valet

Public, claim-ticket-inspired website for Red Rock Valet in Saint George, Utah. This branch is work in progress and is not ready to collect operational requests.

Repository: [github.com/myap2/valet](https://github.com/myap2/valet)

## Run locally

Requires Node.js 22 or newer.

```bash
npm ci
npm run dev
npm run verify
CI=true RESEND_API_KEY= SUPABASE_SERVICE_ROLE_KEY= SITE_LAUNCH_READY=false npm run test:e2e
npm run release:check
```

`npm run test:e2e` serves the production build produced by `npm run verify`; run the commands in that order when working locally.

The browser tests call the real local API. The command above starts a dedicated test server with email delivery and private database writes disabled, even when `.env.local` contains credentials. Stop any existing server on port 3000 first. These tests verify the interface, not actual email receipt or durable storage.

`release:check` is expected to fail without launch configuration. Its current implementation can incorrectly pass when only the launch flag and site URL are set; a passing result is not proof of readiness. The standalone script reads the shell environment and does not load `.env.local`.

## Public routes

- `/` — overview and service preview
- `/services`, `/how-it-works`, `/about`, and `/privacy`
- `/contact` — call, email, and a message form connected to `/api/contact-submissions`
- `/contact/thank-you` — non-sensitive contact status route
- `/request-a-quote` redirects to `/contact`

The App Router marketing layout owns the shared header, footer, mobile actions, and main landmark. Shared content loads from `src/content/`; safe fallback content is defined in [`src/content/defaults.ts`](src/content/defaults.ts).

## Current request behavior

The centralized defaults publish the owner-supplied phone number and Gmail inbox. The API validates submissions and attempts Supabase persistence and Resend notifications when configured. It currently can report success without saving a request, and failed email delivery is not reliably recoverable. Do not use this branch to collect operational leads until the findings in the [launch review](docs/launch-review-2026-09-12.md) are resolved. Quotes are prepared after a conversation; there is no public booking or payment flow.

`.env.example` documents public and server environment settings. Keep real credentials in git-ignored `.env.local` for local development and in the production host's environment settings for deployment. Never put real keys in the tracked template or prefix server secrets with `NEXT_PUBLIC_`.

Resend sends from a verified company domain, with notifications delivered to `redrockvalet.requests@gmail.com`. Customer confirmations reply to that inbox; company notifications reply to the submitting customer. The Gmail address is not a Resend sending domain.

## Launch procedure

The active branch contains the initial contact API and server integration, but no Supabase SQL migrations. Deferred schema work exists on the **local-only** `backend-scaffold-wip` branch and must be reviewed before reuse; a fresh clone does not include it.

Before launch, fix request acceptance and notification recovery, provision the private database schema and shared rate limiting, validate business claims, resolve mobile defects, configure the verified sender, and test actual receipt and persistence. Build with the final `NEXT_PUBLIC_SITE_URL` and set `SITE_LAUNCH_READY=true` only after completing those checks. The current launch guard still needs repair.

Use the [launch review](docs/launch-review-2026-09-12.md) for the prioritized remaining work and the [Squarespace setup guide](docs/squarespace-setup.md) for email verification and the later website domain cutover. Squarespace can manage the domain while a Next.js-compatible host runs this application.
