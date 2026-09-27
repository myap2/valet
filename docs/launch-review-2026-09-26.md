# Red Rock Valet launch readiness — September 26, 2026

Reviewed local branch `contact-only-conversion`, commit `3d351a5`. This is an assessment, not a deployment or approval to launch. Use [the owner checklist](launch-checklist.md) for setup instructions.

**Follow-up implementation:** The finishing items identified below are now addressed on this branch: footer link spacing, About editorial copy, aligned guest-process descriptions, more specific service/home copy, page descriptions, favicon/Apple icon, and a branded sharing image. The original plan is marked historical. Review also found and fixed a recovery issue: uncertain contact submissions now preserve their original payload for safe retries. Fresh post-fix verification passes lint, TypeScript, 178 unit/database tests, a production build, all 14 browser tests, and the strict UI audit. Sharing-image inheritance has a browser regression assertion. Provider setup was reported complete by the owner later in the session; live storage/email/retry verification is still not established by these local checks. The sections below preserve the initial audit evidence and launch sequence.

The site is close to launch as a marketing website with a contact form. Current checks pass; production configuration and real request delivery remain unverified. No additional booking, payment, upload, or admin features are required for the documented launch scope.

## Fresh verification

| Check | Result |
| --- | --- |
| `npm run verify` | Passed: lint, TypeScript, 176 tests across 35 files, production build |
| `npm run test:e2e` | All 14 Chromium tests passed |
| Premium UI static audit, strict mode | No findings; temporary output at `/tmp/valet-launch-ui-audit.json` |
| Browser inspection | Desktop home/About and 390px contact page inspected; form validation focuses Name, and quick actions hide while the form has focus |
| `npm run release:check` | Blocked by nine local configuration/approval findings |

Browser tests cover public routes, serious/critical automated accessibility findings, navigation, narrow layouts, keyboard interaction, confirmation UI, redirects, unsaved changes, 404, metadata, mobile focus, menu rotation, and the unconfigured API's failure response. Successful submissions use mocked API responses. Database tests use embedded PostgreSQL. Neither proves the deployed Supabase schema, real inbox receipt, or scheduled delivery recovery. Physical phone/Safari checks and deployed performance measurements remain outstanding.

## Required launch work, in order

1. **Verify Resend's sending domain.** Confirm `redrockvalet.com` in Resend and add its assigned DNS records in Squarespace. The local release guard accepts the format of the existing email configuration; that does not establish key validity, DNS verification, or delivery.
2. **Provision or verify the Supabase database.** Apply the repository's contact migration to a fresh project, or review existing tables before making changes. Confirm private request storage and provide the server URL/key in hosting settings. The local release check currently lacks valid database configuration.
3. **Deploy the reviewed code on Vercel.** Ensure Production uses `contact-only-conversion` at the reviewed revision or a reviewed merge containing it. Configure the final site URL, database/email settings, distinct random rate-limit and cron secrets. Keep launch flags false during testing. Confirm hosted values directly; local values are not evidence of hosting configuration. The app currently requires Vercel's trusted client-IP header.
4. **Prove the full request path on the deployment.** With authorization for test emails, submit a labeled inquiry, match its reference in Supabase and both inboxes, inspect Reply-To destinations, and confirm the scheduled notification worker runs. Perform the checklist's controlled email-failure/retry test before customer traffic. Preserve the reference and test outcome as release evidence.
5. **Approve the business content and operating policy.** Confirm actual services, coverage, phone/email, handling of inquiries, photo suitability, and privacy copy. Choose retention duration and responsibility for deletion requests; the current checklist leaves these decisions open. Finish the content/UI items below.
6. **Connect the domain and enable indexing.** Once the checks pass, set the three approval/launch flags, redeploy, configure root/www and HTTPS, and repeat a real request on the final domain. Verify canonical URLs, sitemap, and robots behavior. Establish daily checks of both the inbox and stored requests, plus failed-delivery and provider quota monitoring.

Vercel Hobby is restricted to personal, noncommercial use; the checklist's Pro deployment path remains appropriate for this business site. The existing retry schedule runs every ten minutes, while Hobby cron schedules are limited to once daily. Sources checked during this review: [Vercel Hobby](https://vercel.com/docs/plans/hobby), [cron limits](https://vercel.com/docs/cron-jobs/usage-and-pricing).

The local release guard's nine findings are: launch flag, final HTTPS origin, content approval, gateway verification, Vercel environment, Supabase URL, Supabase server key, rate-limit secret, and cron secret. Some may already be configured externally; no provider dashboard or deployed environment was verified. A web-tool attempt to open the public domain was unsuccessful and does not establish whether the domain is live.

## Finish before announcing

| Item | Evidence | Action |
| --- | --- | --- |
| Footer contact links visually run together | Confirmed in the 390px browser view; `src/components/site/SiteFooter.tsx` renders adjacent links and `marketing.css:344` supplies no inter-link spacing | Stack or space phone/email/privacy, then check narrow layouts |
| About page exposes editorial process copy | `src/app/(marketing)/about/page.tsx:29`: “Use published information only when it is ready for public review.” | Remove it or replace it with an owner-approved customer-facing operating principle |
| Process titles and explanations disagree | `src/content/defaults.ts:32`: “Vehicle drop-off” describes sharing event details; other steps also describe planning | Choose whether this explains arranging service or the guest's valet experience, then align titles and descriptions |
| Marketing copy is thin and repetitive | Home headline/body repeat the same idea; eight services have short generic descriptions; About gives little company-specific information | Tighten the opening message and add verified business details without inventing claims |

## Useful polish, not a reason to delay a working inquiry service

- Add a branded favicon and social-sharing image; neither is currently present in the app/public assets or metadata.
- Improve page-specific descriptions and local service wording; the shared description currently describes “valet parking information.”
- Add real team/event photography and verified testimonials when available. The proof section is intentionally hidden.
- Measure the deployed site on a phone and run a performance audit before driving substantial traffic.
- Mark the original `PLAN.md` as historical or reconcile it with the contact-only launch so deferred quote/upload work is not mistaken for a blocker.

No application behavior, credentials, DNS records, or provider settings were changed during this review.
