# Valet Website MVP Implementation Plan

> Historical implementation plan. The current launch is a marketing site with a contact form; quote forms, uploads, and content administration below are deferred. Use [the owner launch checklist](docs/launch-checklist.md) for current release requirements.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and publish the source repository for a premium, responsive valet-company website that captures quote and contact leads in Supabase and sends transactional notifications through Resend.

**Architecture:** Next.js App Router renders cacheable marketing routes with narrowly scoped client components for navigation and forms. Server-only adapters validate submissions, write private Supabase records, issue signed Storage uploads, and send idempotent Resend messages; Supabase Studio is the staff lead inbox and content editor.

**Tech Stack:** Next.js, React, TypeScript, CSS Modules, Zod, React Hook Form, Supabase Postgres and Storage, Resend, Vitest, Testing Library, axe-core, Playwright, Vercel, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-08-30-valet-website-design.md`

## Global Constraints

- Public routes are `/`, `/services`, `/how-it-works`, `/about`, `/request-a-quote`, `/contact`, and `/privacy`, plus non-sensitive thank-you routes.
- v1 has no website-hosted staff login, custom admin, assignment workflow, quote builder, or customer quote acceptance.
- Supabase Studio is the private lead inbox and content-management surface.
- The Supabase service-role key is imported only by modules marked `server-only`; private lead tables expose no anonymous policies.
- Quote attachments allow at most three JPG, PNG, WebP, or PDF files, each no larger than 10 MiB, in a private bucket.
- Accepted database persistence precedes successful confirmation; email failure must not create duplicate leads.
- Placeholder company data is centralized and visibly marked in operational data. Unverified trust claims never render.
- Forms use native select, date, and time controls, application-owned validation, stable busy states, and keyboard-accessible errors.
- The visual system maps `DESIGN.md` through one CSS-variable token layer and honors reduced motion.
- Accessibility target is WCAG 2.2 AA.
- Raw IP addresses, complete form payloads, uploaded bodies, and email contents are never written to application logs.

## Locked File Structure

```text
.
├── DESIGN.md
├── PLAN.md
├── README.md
├── premium-ui.json
├── package.json
├── next.config.ts
├── tsconfig.json
├── vitest.config.ts
├── playwright.config.ts
├── src
│   ├── app
│   │   ├── (marketing)
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── services/page.tsx
│   │   │   ├── how-it-works/page.tsx
│   │   │   ├── about/page.tsx
│   │   │   ├── request-a-quote/page.tsx
│   │   │   ├── request-a-quote/thank-you/page.tsx
│   │   │   ├── contact/page.tsx
│   │   │   ├── contact/thank-you/page.tsx
│   │   │   └── privacy/page.tsx
│   │   ├── api/contact-submissions/route.ts
│   │   ├── api/quote-requests/route.ts
│   │   ├── api/quote-uploads/route.ts
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── not-found.tsx
│   │   ├── robots.ts
│   │   └── sitemap.ts
│   ├── components
│   │   ├── forms
│   │   ├── marketing
│   │   ├── site
│   │   └── ui
│   ├── content
│   ├── features
│   │   ├── contact
│   │   └── quotes
│   ├── lib
│   │   ├── email
│   │   ├── security
│   │   └── supabase
│   └── styles
├── supabase
│   ├── migrations
│   ├── tests
│   └── seed.sql
├── tests
│   ├── e2e
│   └── support
└── .github/workflows/ci.yml
```

---

### Task 1: Project foundation and canonical design system

**Files:**
- Create: `package.json`
- Create: `package-lock.json`
- Create: `tsconfig.json`
- Create: `next-env.d.ts`
- Create: `next.config.ts`
- Create: `eslint.config.mjs`
- Create: `vitest.config.ts`
- Create: `vitest.setup.ts`
- Create: `playwright.config.ts`
- Create: `.gitignore`
- Create: `DESIGN.md`
- Create: `premium-ui.json`
- Create: `src/styles/tokens.css`
- Create: `src/app/globals.css`
- Create: `src/app/layout.tsx`
- Create: `src/components/ui/Button.tsx`
- Test: `src/components/ui/Button.test.tsx`

**Interfaces:**
- Produces: `Button`, `ActionLink`, `ButtonProps`, and `ActionLinkProps` with `emphasis: "solid" | "outline" | "ghost"` and `intent: "brand" | "neutral" | "danger"`.
- Produces: canonical CSS variables `--color-night`, `--color-ticket`, `--color-dispatch`, `--color-tail`, `--color-mist`, `--color-headlamp`, font-role variables, spacing, radius, shadow, focus, and motion tokens.
- Produces: npm scripts `dev`, `build`, `start`, `lint`, `typecheck`, `test`, `test:run`, `test:e2e`, and `verify`.

- [ ] **Step 1: Create the package and tool configuration**

Use npm to install the runtime dependencies and exact lockfile:

```bash
npm install next@latest react@latest react-dom@latest @supabase/ssr @supabase/supabase-js @hookform/resolvers react-hook-form zod resend clsx server-only @fontsource-variable/bricolage-grotesque @fontsource-variable/source-sans-3 @fontsource/ibm-plex-mono
npm install --save-dev typescript @types/node @types/react @types/react-dom eslint eslint-config-next vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event vitest-axe @axe-core/playwright @playwright/test
```

Set these scripts in `package.json`:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint . --max-warnings=0",
    "typecheck": "tsc --noEmit",
    "test": "vitest",
    "test:run": "vitest run",
    "test:e2e": "playwright test",
    "verify": "npm run lint && npm run typecheck && npm run test:run && npm run build"
  },
  "engines": { "node": ">=22" }
}
```

- [ ] **Step 2: Write the failing button contract test**

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "./Button";

it("exposes a stable, disabled busy state", async () => {
  const onClick = vi.fn();
  render(<Button busy onClick={onClick}>Request a quote</Button>);
  const button = screen.getByRole("button", { name: /request a quote/i });
  expect(button).toBeDisabled();
  expect(button).toHaveAttribute("aria-busy", "true");
  await userEvent.click(button);
  expect(onClick).not.toHaveBeenCalled();
});
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `npm run test:run -- src/components/ui/Button.test.tsx`

Expected: FAIL because `Button.tsx` does not exist.

- [ ] **Step 4: Implement the design contract and primitive**

Write `DESIGN.md` with the approved claim-ticket direction, exact six-color palette, three font roles, spacing scale, responsive shell widths, native-control decision, interaction states, reduced-motion behavior, and mapping to `src/styles/tokens.css`. Implement the button without screen-local colors:

```tsx
export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  busy?: boolean;
  emphasis?: "solid" | "outline" | "ghost";
  intent?: "brand" | "neutral" | "danger";
};

export function Button({ busy = false, disabled, children, ...props }: ButtonProps) {
  return (
    <button {...props} disabled={disabled || busy} aria-busy={busy || undefined}>
      <span aria-hidden={busy}>{children}</span>
      {busy ? <span role="status" className="visually-hidden">Working</span> : null}
    </button>
  );
}
```

`src/app/layout.tsx` imports packaged font CSS, `tokens.css`, and `globals.css`; emits a skip link; and sets the default metadata without fetching remote content.

- [ ] **Step 5: Verify foundation behavior**

Run: `npm run test:run -- src/components/ui/Button.test.tsx && npm run typecheck && npm run lint`

Expected: PASS with zero TypeScript or ESLint errors.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json tsconfig.json next-env.d.ts next.config.ts eslint.config.mjs vitest.config.ts vitest.setup.ts playwright.config.ts .gitignore DESIGN.md premium-ui.json src/app src/components/ui src/styles
git commit -m "chore: establish valet website foundation"
```

---

### Task 2: Supabase schema, policies, seed data, and server clients

**Files:**
- Create: `.env.example`
- Create: `supabase/config.toml`
- Create: `supabase/migrations/202608300001_initial_schema.sql`
- Create: `supabase/tests/schema.sql`
- Create: `supabase/seed.sql`
- Create: `src/lib/env.ts`
- Create: `src/lib/supabase/database.types.ts`
- Create: `src/lib/supabase/public.server.ts`
- Create: `src/lib/supabase/private.server.ts`
- Test: `src/lib/supabase/schema-contract.test.ts`

**Interfaces:**
- Produces: `createPublicServerClient()` for read-only visible content.
- Produces: `createPrivateServerClient()` for service-role submission work; importing this from a client component must fail the build through `server-only`.
- Produces tables and columns exactly described under the spec's Data model section.
- Produces RPC `consume_form_rate_limit(p_key text, p_form_kind text, p_limit integer, p_window_start timestamptz) returns boolean`.

- [ ] **Step 1: Write a failing schema contract test**

```ts
import { readFileSync } from "node:fs";

const sql = readFileSync("supabase/migrations/202608300001_initial_schema.sql", "utf8");

it.each(["quote_requests", "contact_submissions", "quote_attachments", "email_deliveries"])(
  "enables RLS without an anonymous policy on %s",
  (table) => {
    expect(sql).toMatch(new RegExp(`alter table public\\.${table} enable row level security`, "i"));
    expect(sql).not.toMatch(new RegExp(`create policy[^;]+on public\\.${table}[^;]+to anon`, "i"));
  },
);

it("creates both storage buckets with the correct visibility", () => {
  expect(sql).toContain("'quote-attachments', false");
  expect(sql).toContain("'marketing-media', true");
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm run test:run -- src/lib/supabase/schema-contract.test.ts`

Expected: FAIL because the migration does not exist.

- [ ] **Step 3: Implement the migration and seed**

The migration must create:

```sql
create type public.lead_status as enum ('new', 'contacted', 'quote_sent', 'follow_up', 'won', 'lost');
create type public.parking_location as enum ('onsite', 'offsite', 'unknown');
create type public.engagement_type as enum ('one_time', 'recurring');
create type public.email_delivery_status as enum ('pending', 'sent', 'failed');
create type public.trust_item_kind as enum ('insurance', 'license', 'certification', 'affiliation', 'safety', 'procedure');
```

Create typed public content tables `site_settings`, `services`, `process_steps`, `faqs`, `testimonials`, `service_areas`, and `trust_items`; private operational tables `quote_requests`, `quote_attachments`, `contact_submissions`, `email_deliveries`, and `form_rate_limits`; constraints for text lengths, positive guest/vehicle counts, unique idempotency tokens/reference codes, and valid attachment sizes. `site_settings.business_timezone` must be a non-empty IANA identifier, and each quote stores an immutable `event_timezone` snapshot. Add an `updated_at` trigger. Enable RLS on every table. Grant anonymous `select` only through visibility policies on public content, with verification required for testimonials and trust claims. Revoke anonymous access to all private tables and the rate-limit RPC. Grant RPC execution only to `service_role`.

Seed eight service categories, three accurate process steps, safe FAQ starter copy, placeholder site contact values, and no visible testimonial or trust claim. Mark the singleton setting `is_placeholder_branding = true`.

- [ ] **Step 4: Add strict server-client boundaries**

```ts
// src/lib/supabase/private.server.ts
import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getServerEnv } from "@/lib/env";
import type { Database } from "./database.types";

export function createPrivateServerClient() {
  const env = getServerEnv();
  return createClient<Database>(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
```

`getServerEnv()` parses secrets lazily with Zod so unit tests and static marketing builds can use fallback content without real credentials. `.env.example` includes names only: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `COMPANY_NOTIFICATION_EMAIL`, `RATE_LIMIT_SECRET`, and `SITE_LAUNCH_READY`.

- [ ] **Step 5: Verify schema and clients**

Run: `npm run test:run -- src/lib/supabase/schema-contract.test.ts && npm run typecheck && npm run lint`

If local Supabase and Docker are available, also run: `npx supabase db reset && npx supabase test db`

Expected: contract tests pass; local database tests pass when the local service is available.

- [ ] **Step 6: Commit**

```bash
git add .env.example supabase src/lib/env.ts src/lib/supabase
git commit -m "feat: define secure Supabase data foundation"
```

---

### Task 3: Validated public content gateway and safe fallbacks

**Files:**
- Create: `src/content/types.ts`
- Create: `src/content/schema.ts`
- Create: `src/content/defaults.ts`
- Create: `src/content/source.server.ts`
- Create: `src/content/load.server.ts`
- Test: `src/content/load.server.test.ts`

**Interfaces:**
- Produces: `SiteContent`, `SiteSettings`, `Service`, `ProcessStep`, `Faq`, `Testimonial`, `ServiceArea`, and `TrustItem`.
- Produces: `loadSiteContent(source?: ContentSource): Promise<SiteContent>`.
- `SiteContent.proof` is `{ status: "hidden" } | { status: "published"; testimonials: Testimonial[]; trustItems: TrustItem[] }`.

- [ ] **Step 1: Write failing content visibility and fallback tests**

```ts
import { fallbackContent } from "./defaults";
import { loadSiteContent } from "./load.server";

it("fails closed when proof records are unverified", async () => {
  const source = { load: vi.fn().mockResolvedValue({ testimonials: [{ isVisible: true, isVerified: false }] }) };
  const content = await loadSiteContent(source);
  expect(content.proof).toEqual({ status: "hidden" });
});

it("returns safe centralized defaults when content transport fails", async () => {
  const source = { load: vi.fn().mockRejectedValue(new Error("offline")) };
  await expect(loadSiteContent(source)).resolves.toEqual(fallbackContent);
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm run test:run -- src/content/load.server.test.ts`

Expected: FAIL because the content modules do not exist.

- [ ] **Step 3: Implement strict parsing and normalization**

Define `siteContentSourceSchema` with Zod and normalize snake-case database rows into immutable camel-case view types. `fallbackContent` contains all eight approved service categories, process and FAQ copy, `Your Valet Company`, `(000) 000-0000`, `hello@example.com`, `Your service area`, and `isPlaceholderBranding: true`; it contains no published proof.

```ts
export interface ContentSource {
  load(): Promise<unknown>;
}

export async function loadSiteContent(source: ContentSource = createSupabaseContentSource()) {
  try {
    return normalizeSiteContent(siteContentSourceSchema.parse(await source.load()));
  } catch (error) {
    console.error("Public content unavailable", { cause: error instanceof Error ? error.name : "unknown" });
    return fallbackContent;
  }
}
```

Keep cache and Supabase query details inside `source.server.ts`; route files consume only `loadSiteContent()`.

- [ ] **Step 4: Verify content contracts**

Run: `npm run test:run -- src/content/load.server.test.ts && npm run typecheck && npm run lint`

Expected: PASS and no private keys appear in the generated client bundle.

- [ ] **Step 5: Commit**

```bash
git add src/content
git commit -m "feat: add safe editable site content gateway"
```

---

### Task 4: Marketing shell and all public content routes

**Files:**
- Create: `src/components/site/SiteHeader.tsx`
- Create: `src/components/site/MobileNav.tsx`
- Create: `src/components/site/SiteFooter.tsx`
- Create: `src/components/site/MobileActions.tsx`
- Create: `src/components/marketing/ArrivalTicket.tsx`
- Create: `src/components/marketing/ArrivalPath.tsx`
- Create: `src/components/marketing/SectionHeading.tsx`
- Create: `src/components/marketing/ServiceCard.tsx`
- Create: `src/components/marketing/FaqList.tsx`
- Create: `src/components/marketing/ProofSection.tsx`
- Create: `src/components/marketing/CallToAction.tsx`
- Create: `src/app/(marketing)/layout.tsx`
- Create: `src/app/(marketing)/page.tsx`
- Create: `src/app/(marketing)/services/page.tsx`
- Create: `src/app/(marketing)/how-it-works/page.tsx`
- Create: `src/app/(marketing)/about/page.tsx`
- Create: `src/app/(marketing)/privacy/page.tsx`
- Test: `src/components/site/SiteHeader.test.tsx`
- Test: `src/components/marketing/ProofSection.test.tsx`
- Test: `src/app/(marketing)/page.test.tsx`

**Interfaces:**
- Consumes: `SiteContent` and canonical UI primitives.
- Produces: a server-rendered marketing shell; only `MobileNav` is a client component in this task.
- Produces: real `tel:` and `mailto:` links from `SiteSettings`, with disabled setup copy only for invalid preview settings.

- [ ] **Step 1: Write failing navigation and proof tests**

```tsx
it("provides every required navigation destination", () => {
  render(<SiteHeader settings={fallbackContent.settings} />);
  for (const name of ["Home", "Services", "How it works", "About", "Request a quote", "Contact"]) {
    expect(screen.getByRole("link", { name: new RegExp(name, "i") })).toBeInTheDocument();
  }
});

it("renders no claim when proof is hidden", () => {
  const { container } = render(<ProofSection proof={{ status: "hidden" }} />);
  expect(container).toBeEmptyDOMElement();
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm run test:run -- src/components/site/SiteHeader.test.tsx src/components/marketing/ProofSection.test.tsx src/app/'(marketing)'/page.test.tsx`

Expected: FAIL because the site components and routes do not exist.

- [ ] **Step 3: Implement the shared shell and signature visual**

Use server components by default. Implement the hero as a content-first two-column layout with the oversized claim ticket, then carry its route line into the semantic ordered process list. The route line is `aria-hidden`; the same information remains in headings and text. Mobile actions reserve bottom padding and hide while a virtual keyboard-sized viewport is detected through responsive layout rather than focus-driven DOM removal.

`MobileNav` uses a native button, `aria-expanded`, Escape closure, focus return, route links, and no click handlers on non-semantic elements. `SiteHeader` marks the current route with `aria-current="page"`. `FaqList` uses native `<details>` and `<summary>` controls. Optional images reserve aspect ratio and disappear cleanly when missing.

- [ ] **Step 4: Compose all marketing routes**

Each route loads `SiteContent` through the one gateway and renders route-specific composition rather than a generic page builder. The homepage contains hero, service preview, process, procedures, service area, FAQ preview, conditional proof, and final CTA. Services renders every visible service. How It Works renders process, key handling, and damage reporting. About renders business copy and verified trust items. Privacy renders a prominent draft-review notice while `isPlaceholderBranding` is true.

- [ ] **Step 5: Verify the public shell**

Run: `npm run test:run -- src/components/site src/components/marketing src/app/'(marketing)'/page.test.tsx && npm run typecheck && npm run lint && npm run build`

Expected: all routes build with fallback content, proof remains hidden, and tests pass.

- [ ] **Step 6: Commit**

```bash
git add src/app src/components
git commit -m "feat: build responsive valet marketing site"
```

---

### Task 5: Quote domain, secure uploads, persistence, and email orchestration

**Files:**
- Create: `src/features/quotes/schema.ts`
- Create: `src/features/quotes/types.ts`
- Create: `src/features/quotes/reference.ts`
- Create: `src/features/quotes/repository.server.ts`
- Create: `src/features/quotes/email.server.tsx`
- Create: `src/features/quotes/service.server.ts`
- Create: `src/lib/email/resend.server.ts`
- Create: `src/lib/security/request-key.server.ts`
- Create: `src/lib/security/rate-limit.server.ts`
- Create: `src/app/api/quote-uploads/route.ts`
- Create: `src/app/api/quote-requests/route.ts`
- Test: `src/features/quotes/schema.test.ts`
- Test: `src/features/quotes/service.server.test.ts`
- Test: `src/app/api/quote-uploads/route.test.ts`

**Interfaces:**
- Produces: `QuoteRequestInput`, `AttachmentManifest`, and `QuoteSubmissionResult`.
- Produces: `submitQuote(input, context, dependencies): Promise<QuoteSubmissionResult>`.
- `QuoteSubmissionResult` is `{ ok: true; referenceCode: string; notification: "sent" | "pending" } | { ok: false; kind: "invalid" | "rate_limited" | "unavailable"; fieldErrors?: Record<string, string[]> }`.
- Produces: `POST /api/quote-uploads` returning `{ uploads: Array<{ objectPath: string; signedToken: string }> }`.
- Produces: `POST /api/quote-requests` returning the `QuoteSubmissionResult` union.

- [ ] **Step 1: Write failing domain and orchestration tests**

```ts
it("rejects an end time before the start unless next-day is selected", () => {
  const result = quoteRequestSchema.safeParse(validQuote({ startTime: "18:00", endTime: "01:00", endsNextDay: false }));
  expect(result.success).toBe(false);
});

it("persists before sending and returns the original record on replay", async () => {
  const calls: string[] = [];
  const dependencies = fakeQuoteDependencies({
    onPersist: () => calls.push("persist"),
    onNotify: () => calls.push("notify"),
  });
  const first = await submitQuote(validQuote(), requestContext(), dependencies);
  const replay = await submitQuote(validQuote(), requestContext(), dependencies);
  expect(calls[0]).toBe("persist");
  expect(first).toEqual(replay);
  expect(dependencies.repository.insert).toHaveBeenCalledTimes(1);
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm run test:run -- src/features/quotes/schema.test.ts src/features/quotes/service.server.test.ts src/app/api/quote-uploads/route.test.ts`

Expected: FAIL because quote modules do not exist.

- [ ] **Step 3: Implement shared validation and idempotent persistence**

The Zod schema trims text and enforces name 2–100, organization 0–120, email at most 254, phone 7–30, address 5–300, event date no earlier than today in the configured business timezone, valid `HH:mm` times, vehicles 1–10,000, guests 1–50,000, parking description 3–1,000, instructions 0–2,000, constrained enums, UUID token/service ID, and attachment allowlists. Cross-field validation rejects equal start/end times and rejects an earlier end unless `endsNextDay` is true.

`repository.server.ts` first looks up the unique idempotency token. A replay returns the stored reference. A first request inserts the quote and attachment rows, and a unique-conflict race re-reads the winner. Generate reference codes as `VQ-` plus the UTC date and eight uppercase UUID characters.

- [ ] **Step 4: Implement abuse controls and signed uploads**

Derive the rate-limit key with HMAC-SHA256 using `RATE_LIMIT_SECRET`, normalized forwarded address, form kind, and UTC date; persist only the digest. Quote limits are five accepted attempts per rolling fixed hour. Reject a non-empty honeypot with the same generic response as other invalid submissions.

Validate upload metadata before calling `createSignedUploadUrl`. Randomize paths as `pending/{submissionToken}/{uuid}.{safeExtension}`. The final quote route accepts only paths beginning with its exact token scope and records original names as plain metadata. Never create a public download URL.

- [ ] **Step 5: Implement customer and company messages**

Render user text as escaped React text nodes. Company email includes every collected field and attachment count but no private public links. Customer email acknowledges the reference, date, service label, and expected follow-up without promising price or availability. Use Resend idempotency keys `quote:{id}:company` and `quote:{id}:customer`. Record each result in `email_deliveries`; failed delivery produces `notification: "pending"` while the stored quote remains successful.

- [ ] **Step 6: Verify quote backend behavior**

Run: `npm run test:run -- src/features/quotes src/app/api/quote-uploads src/app/api/quote-requests && npm run typecheck && npm run lint`

Expected: validation, persistence ordering, idempotent replay, upload rejection, and email-failure behavior pass.

- [ ] **Step 7: Commit**

```bash
git add src/features/quotes src/lib/email src/lib/security src/app/api/quote-uploads src/app/api/quote-requests
git commit -m "feat: add secure quote submission pipeline"
```

---

### Task 6: Accessible three-step quote experience

**Files:**
- Create: `src/components/forms/FormField.tsx`
- Create: `src/components/forms/FormErrorSummary.tsx`
- Create: `src/components/forms/InlineStatus.tsx`
- Create: `src/components/forms/FileUpload.tsx`
- Create: `src/components/ui/Dialog.tsx`
- Create: `src/features/quotes/QuoteForm.tsx`
- Create: `src/features/quotes/QuoteStepper.tsx`
- Create: `src/features/quotes/quote-gateway.client.ts`
- Create: `src/features/quotes/use-unsaved-guard.ts`
- Create: `src/app/(marketing)/request-a-quote/page.tsx`
- Create: `src/app/(marketing)/request-a-quote/thank-you/page.tsx`
- Test: `src/features/quotes/QuoteForm.test.tsx`
- Test: `src/components/forms/FileUpload.test.tsx`

**Interfaces:**
- Consumes: `QuoteRequestInput`, visible `Service[]`, `/api/quote-uploads`, and `/api/quote-requests`.
- Produces: `QuoteGateway.signUploads(files, submissionToken)` and `QuoteGateway.submit(values, uploadedFiles)`.
- Produces: a stepper state of `contact | schedule | parking | submitting | failed` and success navigation containing only `reference`.

- [ ] **Step 1: Write failing form-state and file tests**

```tsx
it("keeps values while moving backward and focuses the new step heading", async () => {
  render(<QuoteForm services={services} gateway={fakeGateway()} />);
  await userEvent.type(screen.getByLabelText(/name/i), "Jordan Lee");
  await completeContactStep();
  await userEvent.click(screen.getByRole("button", { name: /back/i }));
  expect(screen.getByLabelText(/name/i)).toHaveValue("Jordan Lee");
  expect(screen.getByRole("heading", { name: /contact and service/i })).toHaveFocus();
});

it("rejects a fourth attachment before upload", async () => {
  render(<FileUpload value={[]} onChange={vi.fn()} />);
  await userEvent.upload(screen.getByLabelText(/parking photos or map/i), fourValidFiles());
  expect(screen.getByRole("alert")).toHaveTextContent(/up to 3 files/i);
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm run test:run -- src/features/quotes/QuoteForm.test.tsx src/components/forms/FileUpload.test.tsx`

Expected: FAIL because form components do not exist.

- [ ] **Step 3: Implement shared accessible form primitives**

`FormField` creates stable IDs for label, help, and error; connects `aria-invalid` and `aria-describedby`; and renders one reserved error region. `FormErrorSummary` receives ordered field IDs and focuses itself after a rejected submission. `InlineStatus` uses `role="status"` for progress and `role="alert"` for failures. `FileUpload` supports click/keyboard selection, optional drag/drop, visible filename/type/size, individual removal, and client checks identical to the server limits.

- [ ] **Step 4: Implement the quote stepper and unsaved-change contract**

Use one React Hook Form instance with `shouldUnregister: false`. Each Next action calls `trigger()` for that step's exact field list. The stepper is an `<ol>` with text labels and `aria-current="step"`; completed steps are revisitable buttons. Focus the step heading after navigation. Keep PII in memory, never URL or local storage.

After meaningful edits, the before-unload lifecycle warning handles actual page unload. Internal navigation clicks open the app-owned `Dialog`, initially focus Stay, and resume the intended route only after Leave is chosen. Clear both guards immediately after a stored success.

- [ ] **Step 5: Implement upload, submit, and confirmation behavior**

On final submit, keep button width fixed, sign and upload selected files, then submit normalized paths. Map server field errors back to the owning step and focus the first invalid field. A retryable failure keeps every value and already uploaded path. On success, replace history with `/request-a-quote/thank-you?reference={encodedReference}`. The thank-you page treats the reference as display-only and offers Home, Call, and Contact actions.

- [ ] **Step 6: Verify quote experience**

Run: `npm run test:run -- src/components/forms src/features/quotes/QuoteForm.test.tsx && npm run typecheck && npm run lint`

Expected: step navigation, value retention, error focus, upload limits, duplicate prevention, retry, and success navigation pass.

- [ ] **Step 7: Commit**

```bash
git add src/components/forms src/components/ui/Dialog.tsx src/features/quotes/QuoteForm.tsx src/features/quotes/QuoteStepper.tsx src/features/quotes/quote-gateway.client.ts src/features/quotes/use-unsaved-guard.ts src/app/'(marketing)'/request-a-quote
git commit -m "feat: build accessible quote request experience"
```

---

### Task 7: Contact submission pipeline and public contact route

**Files:**
- Create: `src/features/contact/schema.ts`
- Create: `src/features/contact/types.ts`
- Create: `src/features/contact/repository.server.ts`
- Create: `src/features/contact/email.server.tsx`
- Create: `src/features/contact/service.server.ts`
- Create: `src/features/contact/ContactForm.tsx`
- Create: `src/app/api/contact-submissions/route.ts`
- Create: `src/app/(marketing)/contact/page.tsx`
- Create: `src/app/(marketing)/contact/thank-you/page.tsx`
- Test: `src/features/contact/service.server.test.ts`
- Test: `src/features/contact/ContactForm.test.tsx`

**Interfaces:**
- Produces: `ContactSubmissionInput` with UUID token, name, email, phone, message, and honeypot.
- Produces: the same discriminated result conventions as quote submission with a `VC-` reference code.
- Consumes: shared form primitives, request-key/rate-limit service, Resend adapter, and private Supabase client.

- [ ] **Step 1: Write failing contact service and form tests**

```ts
it("confirms a stored contact even when notification delivery is pending", async () => {
  const dependencies = fakeContactDependencies({ emailFailure: true });
  const result = await submitContact(validContact(), requestContext(), dependencies);
  expect(result).toMatchObject({ ok: true, notification: "pending" });
  expect(dependencies.repository.insert).toHaveBeenCalledTimes(1);
});
```

```tsx
it("focuses the first invalid contact field and preserves the message", async () => {
  render(<ContactForm gateway={fakeContactGateway()} />);
  await userEvent.type(screen.getByLabelText(/message/i), "Please call about weekly service.");
  await userEvent.click(screen.getByRole("button", { name: /send message/i }));
  expect(screen.getByLabelText(/^name$/i)).toHaveFocus();
  expect(screen.getByLabelText(/message/i)).toHaveValue("Please call about weekly service.");
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm run test:run -- src/features/contact`

Expected: FAIL because contact modules do not exist.

- [ ] **Step 3: Implement contact persistence and messages**

Validate name 2–100, email at most 254, phone 7–30, message 10–4,000, UUID token, and empty honeypot. Limit to ten attempts per request-key hour. Persist idempotently before sending company and customer messages with Resend keys `contact:{id}:company` and `contact:{id}:customer`; record both results.

- [ ] **Step 4: Implement the contact route and UI**

Build a single-screen `noValidate` form from shared fields with `name`, `email`, `tel`, and `message` autocomplete/input modes. Keep the button stable while pending, preserve values on recoverable failure, and navigate to `/contact/thank-you?reference={encodedReference}` only after persistence. Render public phone and email beside the form and avoid showing configured recipient internals.

- [ ] **Step 5: Verify contact behavior**

Run: `npm run test:run -- src/features/contact src/app/api/contact-submissions && npm run typecheck && npm run lint`

Expected: invalid, stored, email-pending, replay, rate-limit, and accessible-form cases pass.

- [ ] **Step 6: Commit**

```bash
git add src/features/contact src/app/api/contact-submissions src/app/'(marketing)'/contact
git commit -m "feat: add stored contact request workflow"
```

---

### Task 8: SEO, browser coverage, release guards, and operational documentation

**Files:**
- Create: `src/app/not-found.tsx`
- Create: `src/app/robots.ts`
- Create: `src/app/sitemap.ts`
- Create: `src/app/global-error.tsx`
- Create: `tests/e2e/navigation.spec.ts`
- Create: `tests/e2e/quote.spec.ts`
- Create: `tests/e2e/contact.spec.ts`
- Create: `tests/e2e/accessibility.spec.ts`
- Create: `tests/support/fixtures.ts`
- Create: `scripts/check-release.mjs`
- Create: `README.md`
- Create: `docs/SUPABASE_SETUP.md`

**Interfaces:**
- Produces: `npm run release:check` that requires complete production configuration and explicit `SITE_LAUNCH_READY=true`.
- Produces: stubbed browser adapters that never contact a real database or email provider during CI.
- Produces: setup instructions for applying migrations, seeding content, creating buckets, configuring Resend, and locating leads in Supabase Studio.

- [ ] **Step 1: Write failing critical-path browser tests**

```ts
test("mobile visitor can complete a quote request", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await stubQuoteApis(page, { referenceCode: "VQ-20260830-A1B2C3D4" });
  await page.goto("/request-a-quote");
  await completeQuoteJourney(page);
  await expect(page).toHaveURL(/\/request-a-quote\/thank-you/);
  await expect(page.getByText("VQ-20260830-A1B2C3D4")).toBeVisible();
});

test("every public route has no serious axe violations", async ({ page }) => {
  for (const route of ["/", "/services", "/how-it-works", "/about", "/request-a-quote", "/contact", "/privacy"]) {
    await page.goto(route);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.filter((item) => ["serious", "critical"].includes(item.impact ?? ""))).toEqual([]);
  }
});
```

- [ ] **Step 2: Run browser tests to verify missing coverage fails**

Run: `npx playwright install chromium && npm run test:e2e`

Expected: FAIL until fixtures, metadata routes, and release states are implemented.

- [ ] **Step 3: Implement metadata, stable errors, and release guard**

Create metadata from safe settings, a canonical sitemap, production robots rules, an accessible not-found route, and a retryable global error route without leaking error objects. `check-release.mjs` exits non-zero unless all production variable names are populated, `SITE_LAUNCH_READY` equals `true`, and the public Supabase `site_settings` row reports `is_placeholder_branding = false` with valid company contact and timezone values. The README labels preview use separately from a real business launch.

- [ ] **Step 4: Complete browser fixtures and operational docs**

Stub only network boundaries; render the real pages and forms. Cover desktop/mobile navigation, mobile action visibility, quote validation and success, contact validation and success, keyboard-only completion, reduced motion, 200% zoom, no horizontal overflow at 320 CSS pixels, attachment rejection, recoverable API failure, and accessible 404. Document exact Supabase migration/seed commands, RLS expectations, Storage visibility, Resend sender verification, content editing, lead viewing, and private attachment inspection.

- [ ] **Step 5: Run full verification and Frontend Design Premium audit**

Run:

```bash
npm run verify
npm run test:e2e
python /Users/michaelyap/.codex/plugins/cache/openai-curated-remote/frontend-design-premium/1.4.0/skills/frontend-design-premium/scripts/audit_project.py /Users/michaelyap/repos/valet --mode strict
```

Expected: all commands exit 0. Review desktop and 375-pixel screenshots for visual hierarchy, clipping, placeholder trust claims, focus visibility, and mobile-action obstruction. Fix every blocking audit finding and re-run all three commands.

- [ ] **Step 6: Commit**

```bash
git add src/app tests scripts README.md docs/SUPABASE_SETUP.md package.json package-lock.json
git commit -m "test: harden launch and deployment workflow"
```

---

### Task 9: Continuous integration, final repository verification, and GitHub creation

**Files:**
- Create: `.github/workflows/ci.yml`
- Modify: `README.md`

**Interfaces:**
- Produces: a private GitHub repository named `valet` with `origin` pointing to the authenticated owner's repository.
- Produces: CI that runs install, lint, typecheck, unit tests, production build, Chromium installation, and Playwright tests on pull requests and main-branch pushes.

- [ ] **Step 1: Add CI and verify its commands locally**

Use Node 22 or newer in Actions, `npm ci`, cached npm dependencies, and no production secrets. Browser tests use local fallback content and network stubs.

Run: `npm ci && npm run verify && npm run test:e2e`

Expected: every command exits 0 from a clean dependency install.

- [ ] **Step 2: Inspect tracked content and secret safety**

Run:

```bash
git status -sb
git diff --check
git grep -nE '(SUPABASE_SERVICE_ROLE_KEY=.+|RESEND_API_KEY=.+|RATE_LIMIT_SECRET=.+)' -- ':!PLAN.md' ':!docs/**'
```

Expected: no uncommitted implementation changes, no whitespace errors, and no populated secret assignment.

- [ ] **Step 3: Commit CI**

```bash
git add .github/workflows/ci.yml README.md
git commit -m "ci: verify valet website on GitHub"
```

- [ ] **Step 4: Create and push the GitHub repository**

Confirm `gh auth status` succeeds, then run:

```bash
gh repo create valet --private --source=. --remote=origin --push --description "Responsive valet company website and Supabase lead intake"
```

Expected: GitHub reports the new repository URL, `git remote -v` points to it, and `git status -sb` shows `main` tracking `origin/main` with no local changes.

- [ ] **Step 5: Confirm remote health**

Run: `gh repo view --web=false && gh pr checks 2>/dev/null || true`

Expected: repository metadata is readable. If the initial workflow is running, wait for it and fix any failure before handoff.
