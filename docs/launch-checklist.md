# Red Rock Valet: owner launch checklist

Start here. This is the remaining owner setup for launching a site that accepts service requests. Submitting a request does **not** book an event or collect payment.

**Contact:** (385) 288-8065 · redrockvalet.requests@gmail.com

**Domain:** redrockvalet.com

**Recommended setup:** private GitHub repository → Vercel → Supabase request storage + Resend email. Squarespace keeps managing your domain.

The code changes address request acceptance, durable email retries, shared rate limiting, mobile form/menu issues, and launch checks. They do not create your provider accounts, verify DNS, or prove delivery to your actual inbox. Complete the checks below before announcing the site.

## 1. Start email domain verification now

DNS is the step most likely to delay a next-day launch.

- [ ] In **Resend → Domains**, add `redrockvalet.com` and open its DNS records.
- [ ] Open [Squarespace Domains](https://account.squarespace.com/domains) → select the domain → **DNS → DNS Settings → Custom Records → Add record**. Save a copy of the existing records first.
- [ ] Add each sending record **exactly as Resend displays it**. Depending on domain setup, these may be TXT/MX or CNAME records. Do not copy sample DNS values from an old tutorial. [Resend record formats](https://resend.com/docs/knowledge-base/how-do-i-avoid-conflicting-with-my-mx-records).

| Squarespace field | Enter |
| --- | --- |
| Host / Name | Resend's name without the ending `.redrockvalet.com`; use `@` for the root. |
| Type | The exact TXT, MX, or CNAME type shown. |
| Data / Text / Mail Server | Resend's complete value. |
| Priority | The displayed priority for MX records. |
| TTL | The default unless Resend specifies another value. |

- [ ] Keep current website records and existing mailbox MX records for now. Leave Resend's optional **Receiving / Inbound** disabled; Gmail is your inbox.
- [ ] Click **Verify DNS Records** in Resend and wait for verified status. DNS verification may take up to 72 hours. [Resend's Squarespace instructions](https://resend.com/docs/knowledge-base/squarespace), [Squarespace DNS settings](https://support.squarespace.com/hc/en-us/articles/360002101888-Edit-your-domain-s-DNS-records).

Use `inquiries@redrockvalet.com` as the automated sender. You do not need to buy a mailbox at that address for this flow: customer replies go to `redrockvalet.requests@gmail.com`, and replies to owner notifications go to the customer. Resend still requires an API key; Gmail does not replace that key. Your local key is in ignored `.env.local`; copy it privately into hosting settings, never into `.env.example` or GitHub.

## 2. Create the request database

- [ ] Create a Supabase project and save its database password privately.
- [ ] Open **SQL Editor → New query**. Paste the entire [contact migration](../supabase/migrations/202609120001_contact_request_delivery.sql) and run it **once on a fresh project**. Do not run the old scaffold from another branch. If tables already exist, stop and have that database reviewed instead of deleting them.
- [ ] In **Table Editor**, confirm `contact_submissions`, `email_deliveries`, and `form_rate_limits` exist. They are private; do not add public access policies.
- [ ] Copy the project URL from **Connect**, and a server **secret key** (`sb_secret_…`) from **Settings → API Keys**. Put the secret into this application's `SUPABASE_SERVICE_ROLE_KEY` setting; the name also supports older service-role keys. A public/publishable key is not sufficient. [Supabase key guidance](https://supabase.com/docs/guides/getting-started/api-keys).

The launch uses content from `src/content/defaults.ts`. Leave the optional `NEXT_PUBLIC_SUPABASE_*` content settings blank; this migration provisions private requests, not a content management system.

## 3. Deploy the fixed branch to Vercel

- [ ] Keep the repository private. GitHub Pages cannot run this app's request API or email worker.
- [ ] Import `myap2/valet` into Vercel with the **Next.js** preset, repository root, default install command, and `npm run build`.
- [ ] Choose **Vercel Pro** for this business site. Its current base fee is $20/month with one deploying seat, plus applicable usage/taxes. Hobby is for personal, noncommercial use. [Vercel Pro](https://vercel.com/docs/plans/pro-plan), [Hobby terms](https://vercel.com/docs/plans/hobby).
- [ ] Make sure the production deployment uses the fixed code on `contact-only-conversion`: either merge the reviewed branch into `main`, or set that branch as the project's **Production Branch**. Do not deploy the old `main` accidentally.
- [ ] Add these in **Project → Settings → Environment Variables**, scoped to **Production**, then redeploy. Keep all three launch/review flags false initially.

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://redrockvalet.com` |
| `SITE_LAUNCH_READY` | `false` until step 5 |
| `SITE_CONTENT_APPROVED` | `false` until business review below |
| `CONTACT_GATEWAY_VERIFIED` | `false` until live checks below |
| `SUPABASE_URL` | Your project's HTTPS URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase server secret key |
| `RESEND_API_KEY` | Your Resend sending API key |
| `RESEND_FROM_EMAIL` | `inquiries@redrockvalet.com` |
| `COMPANY_NOTIFICATION_EMAIL` | `redrockvalet.requests@gmail.com` |
| `RATE_LIMIT_SECRET` | A random string of at least 32 characters |
| `CRON_SECRET` | A different random string of at least 32 characters |

Generate the two random values separately with a password manager, or run `openssl rand -hex 32` twice locally and copy the results privately. Vercel supplies `VERCEL=1` automatically. Do not set `VALET_E2E` in hosting settings. Another host needs a trusted client-IP adapter and a scheduled retry job; this launch path is configured for Vercel.

[Supabase](https://supabase.com/pricing) and [Resend](https://resend.com/pricing) have free entry plans. Supabase Free can pause inactive projects and does not include automatic backups; review those limits before relying on it. Each accepted inquiry queues **two emails**, which count against Resend's quota. You do not need Google Workspace for this launch.

## 4. Verify on the deployed Vercel address

The app can accept requests while `SITE_LAUNCH_READY=false`; that setting keeps search indexing disabled. A noindex setting is not access protection. Use the Vercel production deployment address for testing before moving the domain.

- [ ] Submit a clearly labeled test using an email you control. Record the confirmation reference.
- [ ] Find that same reference in **Supabase → Table Editor → contact_submissions**, with the correct message.
- [ ] Confirm the owner notification arrives at `redrockvalet.requests@gmail.com` and the customer confirmation arrives at the test address. Check spam folders. Both must show the same reference. Check Resend delivery status as well; database `sent` means the provider accepted the email, not that it reached the inbox.
- [ ] Click Reply on each email to inspect its destination: owner notification → customer; customer confirmation → your request Gmail.
- [ ] Open **Vercel → Project → Settings → Cron Jobs**. Confirm the notification retry job is enabled and a scheduled run succeeds. The repository schedules it every ten minutes. Vercel sends `CRON_SECRET` automatically and only schedules production deployments. [Vercel cron setup](https://vercel.com/docs/cron-jobs/quickstart), [securing cron jobs](https://vercel.com/docs/cron-jobs/manage-cron-jobs).
- [ ] Test a failed notification: before DNS cutover, temporarily set an invalid Resend API key on the production deployment, redeploy, submit one labeled inquiry, and confirm it is saved with pending deliveries. Restore the real key immediately, redeploy, and verify the next scheduled retry completes both emails with the original reference. Keep this controlled check before accepting customer traffic.
- [ ] On your phone, complete the form with the keyboard open, rotate an open menu, and test Call/Email links.

## 5. Approve the business content, then connect the domain

- [ ] Read every public page. Confirm the company name, phone, Gmail, service area, service offerings, and how you will respond to requests. Unsupported insurance, large-event capacity, and refund promises have been removed; add specific promises only after you confirm them.
- [ ] Review `/privacy`. Choose and record how long to keep inquiries and who handles deletion requests. Apply that policy to Supabase, Resend, and Gmail. No automatic lead deletion policy has been invented or enabled.
- [ ] After step 4 passes, set `SITE_CONTENT_APPROVED=true`, `CONTACT_GATEWAY_VERIFIED=true`, and `SITE_LAUNCH_READY=true` in Vercel **Production** and redeploy. The build checks configuration and these acknowledgments; it cannot verify your inbox for you.
- [ ] In **Vercel → Project → Settings → Domains**, add `redrockvalet.com` and `www.redrockvalet.com`, and redirect `www` to the preferred root address. Copy the records Vercel assigns to this project. [Vercel domain setup](https://vercel.com/docs/domains/working-with-domains/add-a-domain).
- [ ] In Squarespace DNS, replace only conflicting website records: root `@` gets Vercel's assigned **A** value; `www` gets its assigned **CNAME**. Preserve email/verification records and registrar service. [Squarespace website DNS](https://support.squarespace.com/hc/en-us/articles/31119879125645-DNS-records-for-web-hosting).
- [ ] Verify both HTTPS addresses, `/contact`, and a fresh end-to-end request on the real domain. Confirm `/robots.txt` allows indexing and `/sitemap.xml` uses `https://redrockvalet.com`.

## After launch: check requests even if email is quiet

Check the Gmail inbox and Supabase requests daily at first. The database is the durable record when an email is delayed. This query in Supabase SQL Editor shows delivery progress without selecting the full messages:

```sql
select s.reference_code, d.recipient_kind, d.status, d.attempt_count,
       d.resend_message_id, d.last_error_summary
from public.email_deliveries d
join public.contact_submissions s on s.id = d.contact_submission_id
order by d.created_at desc;
```

`pending` retries automatically; `processing` has a short lease and is retried if interrupted. `manual_review` means reconcile the reference/recipient in Resend's logs before sending anything manually. Automated retries stop after 23 hours from the first attempt because Resend's idempotency protection lasts 24 hours. Do not reset those rows blindly. [Resend idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys).

For an approved deletion, find the exact request in Supabase Table Editor and delete that request; its two stored email payloads are deleted with it. Also handle related mail/provider copies according to your policy. Rate-limit hashes older than two days are pruned when new rate-limit checks run. Keep provider billing/quota alerts enabled and inspect failed cron runs.
