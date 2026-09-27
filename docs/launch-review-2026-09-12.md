# Red Rock Valet launch review — September 12, 2026

> Historical audit of the pre-fix branch. The request, database, notification, rate-limit, launch-guard, and mobile findings are addressed by the current fixes. Unverified business promises were removed. For remaining account, DNS, and owner checks, follow [launch-checklist.md](launch-checklist.md). The original findings and test results below are retained as history.

Target: a public website where a customer sends a service request and the owner reliably receives it. Bookings, payments, uploads, and a custom admin are outside this launch scope.

**Decision: do not publish the current checkout as a working request service.** The presentation is close, but the contact endpoint confirms requests even when nothing is saved or sent. A next-day launch is plausible if the delivery fixes, business details, and production accounts are resolved today; account access and domain/email verification remain external dependencies.

## Initial review snapshot

- Current branch: `contact-only-conversion`, HEAD `320fddd`. Five commits ahead of local `main`, including contact-only conversion, photo adjustments, and Red Rock Valet/Saint George branding and mobile navigation.
- Local branch is one commit ahead of its remote tracking ref. The new API route, contact service, private Supabase client, and accompanying content/test changes are uncommitted or untracked.
- GitHub default branch is `main`; no open PR was found. Read-only GitHub checks found the latest CI success on the older `e2389f3` main revision, not the current working tree: [CI run](https://github.com/myap2/valet/actions/runs/33409337387).
- README and PLAN describe older or broader work. Neither is a reliable statement of current launch readiness.

## Initial verification results

| Check | Result |
| --- | --- |
| `npm run verify` | Pass: lint, TypeScript, 101 tests across 30 files, production build |
| `npm run test:e2e` | 11 pass, 1 fail: mobile sticky actions overlap the focused message field |
| `npm run release:check` | Blocked with the current local environment |
| Release guard with only launch flag + public URL | Incorrectly passes despite no delivery credentials |
| Local browser request with no credentials | Incorrectly shows “Message received” and a reference |
| Mobile menu opened at 375px, then resized to 812px | Body remains scroll-locked; menu and close control disappear |

The successful browser submission tests currently accept the false-success behavior. They prove navigation to confirmation, not persistence or email receipt. All six public pages passed the suite's serious/critical axe checks; that does not establish complete accessibility conformance.

Before the requested feature-branch commit/push, verification was repeated: lint, TypeScript, 103 unit tests, and the production build passed. The browser suite again passed 11 of 12 tests, with the same message-field overlap failure. Email and private database credentials were overridden with empty values and the tests used a dedicated server, so the run sent no real email and made no private database writes. The actual local key is excluded from Git. This is a work-in-progress checkpoint, not a launch approval.

## Required fixes, in priority order

### 1. Prevent lost requests and false confirmations

Evidence: `src/features/contact/service.server.ts:120`, `:151`, `:209`; `src/app/api/contact-submissions/route.ts:22`.

Persistence is skipped when credentials are absent. Supabase insert error objects are ignored and thrown errors are swallowed. The service nevertheless returns `ok: true`, and the API returns success. A local browser request reproduced the confirmation with no Supabase or Resend configuration at all.

Require a successful durable database write before returning an accepted reference. Handle SDK error objects and exceptions. When saving fails, preserve the form and show an accurate retry/call message. Do not send a customer acceptance email for an unsaved request.

### 2. Make notification failures and retries recoverable

Evidence: `src/features/contact/service.server.ts:127`, `:137`, `:184`, `:190`.

Existing-token requests report notifications as sent without checking delivery. Customer email errors are ignored, and delivery states are not persisted. Concurrent duplicate submissions can lose the unique-token race yet still send emails using a second, unsaved reference. Isolated tests of the actual service with mocked providers reproduced these cases; no external emails were sent.

Use unique submission tokens and recover the winning row after a conflict. Store separate company/customer notification states and provide a retry path. Use the Resend SDK's actual idempotency option rather than only an email header. For the initial launch, a documented manual inbox/retry process can supplement stored delivery status; staff must know where every accepted lead is saved.

### 3. Provision the database and validate real configuration

Evidence: `.env.example`, `src/lib/env.ts:11`, `src/lib/supabase/database.types.ts`.

No Supabase SQL migrations exist on the active branch. A local-only `backend-scaffold-wip` branch contains deferred scaffold work, which needs review before selective reuse. Type declarations do not create tables or permissions.

Create a reproducible schema for contact submissions, notification tracking, and shared rate limits; enforce unique tokens/references and private lead access. Verify anonymous clients cannot read submitted personal information. The current in-memory rate limiter resets per process and is not a shared production limit.

Configure these names in the production host, with secrets restricted to server configuration:

| Setting | Required value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Final HTTPS origin |
| `NEXT_PUBLIC_SUPABASE_URL` | Actual project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only project secret |
| `RESEND_API_KEY` | Server-only mail provider key |
| `RESEND_FROM_EMAIL` | Sender on a verified domain |
| `COMPANY_NOTIFICATION_EMAIL` | `redrockvalet.requests@gmail.com` — owner-selected inbox; delivery still unverified |
| `RATE_LIMIT_SECRET` | Random secret, not the example string |
| `SITE_LAUNCH_READY` | `true` for the final tested launch build |

At the initial review, no actual environment file or app environment values were present locally. Subsequently, the owner supplied a Resend API key; it was moved from the tracked `.env.example` template into git-ignored `.env.local`, with the sender and recipient settings. The template key remains blank. Next's environment loader reads these local email settings. API authentication, domain verification, hosted values, and deployed database state remain unverified. Supabase settings have not yet been supplied locally. Never paste secrets into the review or commit them.

### 4. Repair the release guard

Evidence: `scripts/check-release.mjs:25`.

The guard infers both final branding and gateway readiness from `SITE_LAUNCH_READY=true`; it defaults gateway readiness to true unless explicitly disabled. The configuration `{ SITE_LAUNCH_READY: "true", NEXT_PUBLIC_SITE_URL: "https://redrockvalet.com" }` reproduces a passing report with no other settings.

Validate the required production configuration independently. Keep actual storage/email smoke tests as separate release evidence: the presence of keys alone does not prove delivery. Add failure-path tests for absent configuration, database rejection, provider failure, and repeated submissions.

The standalone script also does not load `.env*` files, whereas Next does. Align its loading with `@next/env` or document explicit environment injection so the check and build evaluate the same settings.

### 5. Publish verified contact information and business terms

Evidence: `src/content/defaults.ts:9`, `:20`, `:40`; `src/app/(marketing)/privacy/page.tsx`.

**Phone replacement resolved after review:** the owner confirmed `(385) 288-8065` (`+13852888065`), and the code defaults now use that number. The original audit found Call links using `(435) 555-0199`, a fictitious/nonworking number in the reserved 555 range. Verify the updated phone links on the deployed site. [NANPA reference](https://nanpa.com/numbering/555-line-numbers).

**Contact email selected after review:** the owner reports creating `redrockvalet.requests@gmail.com` and chose it for both the public contact email and `COMPANY_NOTIFICATION_EMAIL`. This replaces the original public `info@redrockvalet.com` address and example owner destination. Actual delivery to the new inbox remains unverified; the production backend and verified Resend sender still need configuration.

For Resend, the automated sender remains `inquiries@redrockvalet.com`, which requires domain verification. Gmail is the receiving mailbox and customer reply address; it cannot be used as a Resend sender because the business does not own `gmail.com`. Reply routing has been added: owner notifications reply to the submitting customer, and customer confirmations reply to the owner-selected Gmail inbox. Two focused regression tests verify these envelopes with a mocked provider; no live emails were sent. The persistence and notification-recovery findings above remain unresolved.

Confirm or remove the newly asserted insurance coverage, additional-insured certificates, key handling, large-event capacity, 72-hour full refund, and incident policies. Confirm the privacy copy and decide who handles deletion requests and retention. These are business facts that repository code cannot establish.

### 6. Finish mobile request usability

Evidence: `e2e/public-release.spec.ts:209`; `src/components/site/MobileNav.tsx:37`; `src/app/(marketing)/marketing.css:444`.

At 320×700, the focused message field extends about 17px under the fixed action bar. The existing end-to-end test fails and its screenshot confirms the overlap. Adjust focus scrolling/layout and rerun that journey.

Opening the mobile menu then rotating past the desktop breakpoint leaves `body` overflow hidden while CSS hides the menu and toggle. Close/reset menu state on the breakpoint transition and verify scrolling is restored.

## Suggested next 24 hours

| When | Work | Exit condition |
| --- | --- | --- |
| First hour | Phone and contact email supplied; verify updated contact links and confirm domain/hosting access, Supabase and Resend accounts, sender verification, and business policies | Remaining business inputs and account access available; delivery verification remains required |
| Today, first work block | Fix acceptance/persistence, retry/idempotency, release validation, shared limiting, and mobile defects | Failure scenarios tested; every accepted request has one stored reference |
| Today, second work block | Provision reviewed schema; configure server secrets and verified sender; deploy a preview from committed code | Preview uses real services and staff can inspect leads |
| Before tomorrow's announcement | Complete an authorized test with a controlled recipient; verify lead storage, owner email, confirmation, retries, phone links | Receipt is independently confirmed, not inferred from a thank-you page |
| Launch | Deploy the reviewed revision; connect domain; verify HTTPS, redirects, canonical URLs, sitemap and indexing | Public domain serves the tested app and accepts a verified request |

Read-only checks found [redrockvalet.com](https://redrockvalet.com) serving a Squarespace “Coming Soon” page. It needs hosting/domain coordination before this Next.js app can replace that destination. No GitHub deployment records or local Vercel project link were found; that does not exclude deployments elsewhere.

After fixes, run `npm run verify`, then `npm run test:e2e`, and run the corrected release check with production configuration. Preview tests currently hardcode localhost and noindex expectations; retain preview coverage and add a distinct check for the final production URL and indexing state. Production metadata is generated during the build, so rebuild with the intended URL and launch settings.

For launch day, assign one person to monitor the lead inbox and delivery failures and follow up on requests. Additional visual polish, testimonials, a custom admin, quote automation, and payments can follow later.

The original review added this document and generated local build/test artifacts; it made no application fixes, external lead submissions, deployments, DNS changes, commits, or pushes. The subsequent owner-confirmed phone replacement and selected contact email are recorded above; delivery, backend, hosting, sender verification, and all other unresolved findings remain outstanding.
