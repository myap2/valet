# Free hosting for Red Rock Valet

Move the existing Next.js application to Netlify Free so the business website can run without a paid Vercel subscription. The user needs to create a Netlify account. Account access, production secrets, inbox tests, and DNS cutover remain live deployment prerequisites.

## Approaches

Netlify Free supports the existing Node.js routes and after-response work, permits commercial projects, and includes scheduled functions. This is the implementation choice because it preserves the existing request database and email flow with a small migration. Its 300 monthly credits cover production deploys, bandwidth, requests, and compute; exhausting them pauses sites. Cloudflare would require a different adapter and validating the backend against its 10 ms free CPU limit. Static-only hosting cannot preserve the current request API without separating that backend.

## Changes and constraints

- Keep the existing Supabase transaction, Resend delivery leases, idempotency, and marketing pages.
- Set HOSTING_PROVIDER=netlify in Netlify environment settings for builds and functions. Trust only x-nf-client-connection-ip on that host; retain Vercel compatibility. Fail closed on unknown hosts or invalid addresses.
- Add netlify.toml with Node 22, npm run build, .next output, and a functions directory. Keep tests outside that directory.
- Run a scheduled function every ten minutes only on the published production deployment. Call the existing authenticated retry route on that deployment's Netlify permalink, with redirects disabled, a 25-second deadline, and a batch of two messages. Do not use the custom domain before DNS cutover.
- Keep launch flags false until content, actual storage, inbox delivery, and scheduled recovery have been verified. Do not copy provider credentials into code or chat.
- Keep Squarespace as registrar/DNS provider. Replace only website records after the Netlify address has passed checks.

## Verification

Test trusted IP selection, malformed addresses, unknown hosts, release gating, authenticated batch size, scheduler deployment isolation, missing configuration, HTTP failures, timeout behavior, and secret-safe errors. Run lint, types, all unit/database tests, and a production build. Hosted Next.js adapter behavior, inbox delivery, and DNS require the new account.
