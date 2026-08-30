# Valet Company Website Launch Design

**Status:** Approved for implementation on 2026-08-30

## Product goal

Launch a responsive valet-company website that turns venue operators, event planners, and hospitality teams into qualified leads. Visitors can understand the service, call the company, submit a detailed quote request, or send a general message. Staff use Supabase Studio as the private lead inbox and lightweight content-management interface, so v1 does not need a custom admin application.

## Launch principles

- Ship a trustworthy public experience before building internal workflow software.
- Keep brand, contact, trust, and service-area values centralized and replaceable.
- Do not publish invented testimonials, insurance claims, licenses, certifications, or legal assurances.
- Store every accepted submission before treating email delivery as successful.
- Keep personally identifiable information server-side and inaccessible to anonymous database clients.
- Build clear seams for a later CRM and quote-acceptance product without implementing those systems now.

## In scope

### Public website

- Responsive Home, Services, How It Works, About, Request a Quote, and Contact routes.
- Shared desktop navigation, mobile navigation, footer contact details, and mobile Quote/Call action bar.
- Clickable `tel:` and `mailto:` actions populated from site settings.
- Service summaries for restaurants, hotels and resorts, weddings, private events, corporate events, medical offices, nightlife and entertainment venues, and recurring commercial valet.
- Trust and safety content covering key handling, vehicle handoff, incident documentation, and damage reporting.
- Service-area list that never blocks out-of-area quote requests.
- FAQ content for insurance, tipping, keys, parking, event size, cancellation, and liability.
- Conditional testimonials, insurance, license, certification, affiliation, and safety content. Empty or unverified records are not rendered publicly.
- Search metadata, sitemap, robots configuration, accessible semantic markup, and social-sharing defaults.

### Quote request

The quote flow collects:

- customer name;
- company or organization;
- email and phone;
- event or business address;
- selected service type;
- event date, start time, end time, and an explicit next-day-end option;
- estimated vehicles and guests;
- one-time or recurring engagement;
- onsite, offsite, or unknown parking status;
- parking-location description;
- special instructions;
- up to three optional JPG, PNG, WebP, or PDF attachments, each no larger than 10 MiB.

The flow is divided into three accessible steps: Contact and service, Schedule and scale, then Parking and details. A final review appears before submission. Client validation improves speed, while identical server validation remains authoritative. Successful submission produces a reference code, an on-page confirmation, a customer confirmation email, and a company notification email.

### Contact form

The contact form collects name, email, phone, and message. It uses the same server-validation, idempotency, anti-spam, persistence, email-delivery, and confirmation conventions as the quote form.

### Supabase Studio operations

Authorized Supabase project members can:

- review quote and contact records;
- update a quote's basic lead status;
- inspect email-delivery state;
- manage services, process steps, FAQs, testimonials, service areas, trust items, and site settings;
- upload public marketing images and inspect private quote attachments.

## Explicitly deferred

- A website-hosted staff login or admin dashboard.
- Lead assignment, internal notes, audit history, search UI, filters, and CSV export.
- Quote calculation, line items, taxes, terms, PDF generation, and quote email workflows.
- Secure customer quote pages and accept/decline actions.
- A geographic service-area map.
- Online payments, scheduling, contracts, and staff dispatch.

## Architecture

```text
Browser
  |-- public page request ------> Next.js server components
  |                                |-- cached public reads --> Supabase content tables
  |
  |-- quote/contact submission -> Next.js route handlers
  |                                |-- Zod validation
  |                                |-- rate-limit + honeypot checks
  |                                |-- service-role insert --> Supabase private tables
  |                                |-- email dispatch ------> Resend
  |
  |-- signed attachment upload -> Supabase private Storage bucket

Vercel hosts Next.js. Supabase Studio is the staff-only operational surface.
```

### Application stack

- Next.js App Router with TypeScript and React Server Components for public content.
- CSS custom properties and focused CSS modules; no UI component framework.
- Zod for shared content and form schemas.
- React Hook Form for predictable multi-step form state and accessible field wiring.
- Supabase Postgres for content and submissions.
- Supabase Storage for public marketing media and private quote attachments.
- Resend for transactional email.
- Vitest, Testing Library, and axe-core for unit/component tests.
- Playwright for end-to-end, responsive, and browser accessibility checks.
- Vercel for preview and production deployments.

### Source boundaries

- `src/app/` owns routes, metadata, route composition, and HTTP handlers.
- `src/components/marketing/` owns public-site sections and navigation.
- `src/components/forms/` owns accessible field primitives and submission flows.
- `src/components/ui/` owns small reusable controls such as buttons and status messages.
- `src/content/` owns validated launch fallback content and content types.
- `src/features/quotes/` owns the quote schema, payload mapping, persistence service, and emails.
- `src/features/contact/` owns the contact schema, persistence service, and emails.
- `src/lib/supabase/` owns browser, public-server, and private-server clients with explicit trust boundaries.
- `src/lib/email/` owns the Resend adapter and delivery result types.
- `supabase/migrations/` owns the database, RLS, triggers, and Storage policies.
- `supabase/seed.sql` owns editable starter content and clearly marked business placeholders.

## Route design

| Route | Responsibility |
|---|---|
| `/` | Primary conversion page: value proposition, service preview, process, trust, service area, FAQ preview, and calls to action. |
| `/services` | Complete visible service catalog with descriptions and optional images. |
| `/how-it-works` | Arrival, handoff, parking, retrieval, key handling, and incident procedures. |
| `/about` | Company story placeholders, operating principles, trust records, and safety practices. |
| `/request-a-quote` | Three-step quote form and final review. |
| `/request-a-quote/thank-you` | Non-sensitive success state with reference code and next steps. |
| `/contact` | General contact form and public contact methods. |
| `/contact/thank-you` | Contact success state. |
| `/privacy` | Clearly marked draft privacy content that must be reviewed and replaced before a real production launch. |

## Data model

All tables use UUID primary keys, UTC `timestamptz` audit fields, database-managed `updated_at`, and row-level security.

### Public content tables

`site_settings` is a singleton typed record containing company name, short name, logo path, phone display value, E.164 phone value, email, primary service-area summary, IANA business timezone, pricing language, page introductions, homepage copy, social metadata, conditional insurance/procedure copy, and an explicit placeholder-branding flag.

`services` contains `slug`, `name`, `description`, optional `image_path`, `is_visible`, and `sort_order`.

`process_steps` contains `title`, `description`, optional `image_path`, `is_visible`, and `sort_order`.

`faqs` contains `question`, `answer`, `is_visible`, and `sort_order`.

`testimonials` contains `quote`, `customer_name`, optional `customer_context`, `is_verified`, `is_visible`, and `sort_order`. Public queries require both `is_verified` and `is_visible`.

`service_areas` contains `name`, optional `description`, `is_primary`, `is_visible`, and `sort_order`.

`trust_items` contains a constrained `kind` (`insurance`, `license`, `certification`, `affiliation`, `safety`, or `procedure`), `title`, `description`, optional `image_path`, `is_verified`, `is_visible`, and `sort_order`. Claims require both verification and visibility.

Anonymous clients receive read-only access to explicitly public rows. There are no anonymous write policies.

### Private operational tables

`quote_requests` stores the complete validated request, a unique idempotency token, a human-friendly reference code, the selected service UUID plus a label snapshot, the IANA business-timezone snapshot used to interpret event times, and a constrained lead status (`new`, `contacted`, `quote_sent`, `follow_up`, `won`, or `lost`).

`quote_attachments` stores the quote UUID, private object path, original filename, MIME type, and byte size.

`contact_submissions` stores the validated contact request, a unique idempotency token, reference code, and review status.

`email_deliveries` stores the related submission, message kind, recipient, Resend message identifier, delivery attempt count, status, and a bounded last-error summary. It supports idempotent retries without duplicating lead records.

`form_rate_limits` stores only an HMAC-derived request key, form kind, fixed time bucket, and count. Raw IP addresses are never persisted.

Private tables have RLS enabled with no anonymous policies. Only the server-only Supabase service client and authorized Supabase project members can access them.

## Submission and attachment flow

1. The client creates one cryptographically random idempotency token for the current form attempt.
2. Client-side Zod validation identifies correctable issues and focuses the first invalid field.
3. The server validates the same payload, checks the honeypot, and atomically consumes a Supabase-backed rate-limit slot.
4. For attachments, the server validates filename, MIME type, count, and declared size, then creates short-lived signed upload tokens for randomized paths scoped to the idempotency token.
5. The browser uploads files directly to the private bucket and reports the resulting object paths with the final quote payload.
6. The server verifies every path belongs to the current token, inserts or returns the idempotent quote record, and attaches file metadata.
7. Resend receives separate idempotent company and customer email requests. Delivery outcomes are recorded without exposing provider errors to the visitor.
8. The browser navigates to the thank-you route only after the lead record exists. Email-provider failure never causes a duplicate lead; it leaves a visible failed delivery record for retry.

## Content loading and failure behavior

Public content is loaded on the server and cached with a five-minute revalidation window. Zod rejects malformed CMS rows before they reach components. A typed local content file supplies preview/build defaults and a minimal public fallback when Supabase is temporarily unavailable.

Fallback content never invents trust claims. Missing testimonials, licenses, insurance details, images, or affiliations remove those blocks instead of rendering empty cards. Missing contact configuration disables Call and Email actions with clear setup copy in non-production environments; production configuration validation fails the deployment rather than publishing unusable actions.

Form values remain intact after correctable client or server errors. Submission buttons keep stable dimensions while busy and reject duplicate activation. Upload errors identify the affected file and allow retry or removal. Global errors state whether the request was stored and what the visitor should do next.

## Security and privacy

- Service-role credentials are imported only by server-only modules.
- Input schemas enforce lengths, formats, numeric ranges, allowed enums, and cross-field date/time rules.
- User text is treated as plain text in the UI and escaped in email templates.
- Private attachment paths are randomized and never exposed through permanent public URLs.
- Upload allowlists check extension, MIME type, count, and size; executable and archive formats are rejected.
- The honeypot and Supabase-backed rate limit reduce automated abuse without adding another vendor account.
- Logs exclude full payloads, raw IP addresses, uploaded file bodies, and email content.
- Submission references are identifiers, not authentication secrets.
- The privacy page remains an explicit launch blocker until the business owner replaces the draft with reviewed policy text.
- Automated lead deletion is not enabled without an owner-approved retention rule; the production checklist requires documenting the chosen retention and manual deletion process.
- Private uploads are not malware-scanned in v1. Staff documentation treats downloads as untrusted files and limits accepted formats and sizes.

## Visual system

### Grounded direction

The subject is guest arrival operations. The audience is a buyer who needs a calm, organized first and last impression at a venue. The page's single job is to make that buyer comfortable requesting a quote.

The initial charcoal, ivory, and gold idea was rejected during self-critique because it is a generic luxury-service default. The chosen direction takes its cues from numbered claim tickets, curb markings, vehicle glass, and event wayfinding.

### Tokens

- **Night Asphalt** `#102224` — primary ink and dark surfaces.
- **Ticket Stock** `#F4EBD8` — warm main canvas.
- **Dispatch Cobalt** `#2848C8` — primary actions and route markers.
- **Tail-light Coral** `#E85D45` — restrained emphasis and alerts, not body text.
- **Windshield Mist** `#BCD6D4` — quiet supporting fields and cards.
- **Headlamp White** `#FFFCF5` — high-contrast text and raised surfaces.

`Bricolage Grotesque` is the expressive display face, `Source Sans 3` is the readable body face, and `IBM Plex Mono` is reserved for ticket labels, reference codes, and utility metadata. Font files are packaged with the application to avoid layout shifts and third-party runtime requests.

### Layout and signature

```text
Desktop hero
+-------------------------------------------------------------+
| wordmark     services  process  about  contact   [quote]   |
+-------------------------------+-----------------------------+
| arrival-focused headline      | oversized claim ticket      |
| supporting copy               | service / handoff / return  |
| [request a quote] [call now]  | perforation + route line    |
+-------------------------------+-----------------------------+

Mobile hero
+-------------------------+
| wordmark          menu   |
| headline                |
| supporting copy         |
| [request a quote]       |
| claim ticket            |
+-------------------------+
| [Quote]        [Call]   |  sticky action bar
+-------------------------+
```

The signature element is an oversized arrival claim ticket. Its route line continues into the ordered How It Works steps, so the device communicates the actual handoff sequence instead of serving as decoration. One orchestrated line-draw/reveal moment is used; all other motion is restrained, and `prefers-reduced-motion` receives an immediate static state.

## Interaction and accessibility contract

- Target WCAG 2.2 AA.
- Use native landmarks, headings, links, buttons, labels, and status regions.
- Use native select, date, and time controls because operating-system pickers are desirable for this public mobile flow.
- Every pointer action has an equivalent keyboard path, visible focus, and at least a 44-by-44 CSS-pixel touch target where practical.
- The mobile action bar never obscures focused fields or page content.
- Forms use `noValidate`, text-linked inline errors, `aria-invalid`, and an error summary that focuses the first invalid control.
- Step changes announce the new step, retain values, and do not depend on animation.
- Upload supports keyboard selection and removal; drag-and-drop is an enhancement, never the only path.
- Busy, success, error, disabled, empty, and missing-content states reserve stable layout space.
- Scrollbars remain visible; focus is not hidden behind sticky navigation.
- Contrast, 200% zoom, narrow mobile, long content, keyboard-only use, and reduced motion are browser-tested.

## Verification strategy

### Unit and component

- Quote and contact schema boundaries, cross-field time checks, and payload mapping.
- Content parsing, visibility rules, verified-trust filtering, and fallback behavior.
- Rate-limit key generation without retaining a raw address.
- Email escaping, message selection, and idempotency keys.
- Form step progression, value retention, error focus, busy state, and file validation.
- Navigation, CTA semantics, mobile menu, and conditional sections.
- Automated axe checks for every route-level component and both forms.

### Integration and end-to-end

- API success, duplicate-token replay, invalid payload, honeypot rejection, rate-limit rejection, database failure, and email-provider failure.
- Signed upload allowlist, size/count rejection, path ownership, and quote attachment persistence.
- Complete quote and contact journeys with Supabase and Resend adapters stubbed in CI.
- Desktop and mobile route navigation, mobile action bar, keyboard form completion, first-error focus, thank-you routes, reduced motion, and no horizontal overflow.
- Production build, typecheck, ESLint, unit tests, Playwright tests, and Frontend Design Premium audit all pass.

## Deployment contract

The repository includes `.env.example`, SQL migrations, seed content, setup documentation, and Vercel configuration. Required production secrets are validated at startup or request boundaries and never committed. The deployment checklist requires:

- a Supabase project with migrations and seed applied;
- private `quote-attachments` and public `marketing-media` buckets;
- verified Resend sender domain and destination company email;
- reviewed company name, phone, email, service area, trust claims, and privacy text;
- reviewed business timezone, PII retention period, and private-file handling procedure;
- Vercel environment variables configured for preview and production;
- a successful live quote/contact smoke test after deployment.

## Future seams

The lead status and immutable reference code can later anchor lead history, assignment, notes, CSV export, and quote records. New authenticated routes can use Supabase Auth without changing public form contracts. Quote line items, customer tokens, accept/decline events, and audit timestamps belong in separate tables rather than expanding `quote_requests` into a catch-all record.
