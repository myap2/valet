# Red Rock Valet

## GitHub Pages hosting

`npm run build:pages` builds the complete static site into `out/`. It stages an isolated copy, excludes server API routes, disables server image optimization, and exports directory-style URLs. The original source is not moved or deleted. The Pages workflow deploys verified changes on `main`. Set the repository Pages source to **GitHub Actions** and the custom domain to `redrockvalet.com`.

The Pages contact form prepares an email draft addressed to `redrockvalet.requests@gmail.com`; visitors send it from their own email application. Copy-draft and phone alternatives remain available. This mode does not store inquiries, issue reference numbers, or send automated email. No backend keys or paid hosting are required.

The sections below describe the retained server-backed implementation, which is not deployed to GitHub Pages.

Public website for valet service inquiries in Saint George, Utah. The contact form saves requests privately and queues an owner notification plus a customer confirmation. There is no online booking or payment flow.

**Free hosting:** deploy to Netlify Free using the [owner launch checklist](docs/launch-checklist.md). It supports commercial sites and this app's request API and scheduled email retries. Provider accounts, production settings, domain verification, and actual inbox tests are still required. The free plan has a shared monthly credit limit; it can pause the site if exhausted.

## Development

Requires Node.js 22 or newer.

```bash
npm ci
npm run dev
npm run verify
npm run test:e2e
npm run release:check
```

`verify` runs lint, TypeScript, unit/database tests, and a production build. Database behavior tests run against embedded PostgreSQL (PGlite), with no external database or credentials. `test:e2e` builds a separate `.next-e2e` preview on port 3100 with real provider credentials disabled; successful UI journeys mock the API, while a separate test checks the real unconfigured API fails. It never reuses a running local server.

`release:check` loads production `.env*` files like Next.js and fails until launch configuration is complete. Launch-enabled builds use the same guard. Content approval and live delivery verification are explicit owner acknowledgments; the script does not contact providers or prove receipt.

Keep secrets in ignored `.env.local` and the hosting dashboard. `.env.example` lists settings and contains no keys. Never use a `NEXT_PUBLIC_` prefix for secrets. Ordinary local development cannot submit live requests because the API requires the configured host's trusted client-IP header; use the deployed test procedure in the checklist for provider integration.

## Request flow

1. The API validates input and checks an atomic database rate limit using a hashed client IP.
2. A single database transaction creates the request and two immutable email payloads. Concurrent retries of the same token return the saved reference; different data with that token is rejected.
3. The receipt returns after storage commits; email processing starts after the response. Each email has its own delivery state, lease, and Resend API idempotency key. Success requires a saved request; an email delay does not discard it.
4. The protected notification worker runs every ten minutes on the published Netlify production deployment. The scheduler calls that deployment directly with authentication and batches of two; previews do not run it. Interrupted work is retried. Ambiguous deliveries older than 23 hours require review before any further send.

Apply the [contact migration](supabase/migrations/202609120001_contact_request_delivery.sql) once to a fresh Supabase project. Request tables and RPCs are restricted to server access. Public content remains in [defaults](src/content/defaults.ts); the optional legacy public content backend is not needed for this launch.

Resend sends from the verified company domain. Notifications and customer replies go to `redrockvalet.requests@gmail.com`; replies to company notifications go to the customer. `sent` in the database means Resend accepted the email, not guaranteed inbox delivery.

## Routes

- `/`, `/services`, `/how-it-works`, `/about`, `/privacy`
- `/contact` and `/contact/thank-you`
- `/api/contact-submissions` — public request endpoint
- `/api/internal/retry-contact-notifications` — secret-protected scheduled worker
- `/request-a-quote` redirects to `/contact`

The [original launch audit](docs/launch-review-2026-09-12.md) is historical. Use the owner checklist for current launch actions.
