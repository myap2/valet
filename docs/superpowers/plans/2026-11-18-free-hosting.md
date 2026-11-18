# Netlify Free Hosting Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Prepare and verify a free Netlify deployment without changing the contact experience.
**Architecture:** Preserve Next.js API routes and the durable email queue. Add trusted Netlify IP handling and a scheduled HTTP caller of the existing protected retry route.
**Tech Stack:** Next.js 16, Node 22, Netlify Functions, Vitest.
**Spec:** docs/superpowers/specs/2026-11-18-free-hosting-design.md

## Global Constraints

HOSTING_PROVIDER=netlify is set in the dashboard for builds and functions. No secrets in tracked files. Retry every ten minutes with a 25-second caller deadline and two-message batches. Preserve existing Vercel handling. Require published production context for scheduled execution.

## Review Focus

- Spoofed forwarded headers must never replace the host's client IP.
- Preview or unpublished functions must not drain the production queue.
- Custom-domain DNS still pointing to Vercel must not redirect the scheduler or disclose its bearer secret.
- Slow providers and unexpected HTML/HTTP errors must not be reported as successful retries.
- Launch flags must still reject incomplete production configuration.

### Task 1: Host compatibility and scheduled retries

**Files:** src/app/api/contact-submissions/route.ts and tests; scripts/check-release.mjs and tests; src/app/api/internal/retry-contact-notifications/route.ts and tests; netlify/functions/retry-contact-notifications.mjs; scripts/retry-contact-notifications.test.mjs; netlify.toml.
**Interfaces:** Existing POST keeps its response contract. Authenticated GET accepts limit=2, with four messages by default. The scheduled function receives Netlify's request/context and returns no body on success.

- [x] Add tests for Netlify acceptance and invalid/spoofed IPs, release configuration, and bounded retry batches; run and confirm failures.
- [x] Add scheduled-function behavior tests covering the review focus.
- [x] Implement the minimal host selection, authenticated batch selection, scheduled caller, and deployment config.
- [x] Run the focused tests, then npm run verify.

### Task 2: Migration instructions and handoff

**Files:** README.md, .env.example, .gitignore, eslint.config.mjs, docs/launch-checklist.md, docs/squarespace-setup.md.
**Interfaces:** The launch checklist supplies the dashboard environment values and ordered verification/DNS steps used by the owner.

- [x] Update instructions to Netlify Free, preserve existing provider resources, document quota/cold-start limits, and require real inbox checks.
- [x] Ignore Netlify generated artifacts locally and in ESLint.
- [x] Review the diff and report verified checks plus remaining account/deployment work.

## Verification record

- Baseline: 188 tests passed. New host/release/batch regressions failed before implementation; all 15 scheduler tests failed against the stub.
- Final npm run verify: lint and TypeScript passed, 215 tests passed, Next.js 16.3.3 production build passed.
- Netlify CLI 27.20.0 build --offline --context production passed with Next.js Runtime 5.16.8; the Next server handler and scheduled retry function were packaged.
- Independent read-only review found no actionable issues; git diff --check passed.
- Pending live work: owner creates Netlify Free account; import the migration branch, configure production secrets, verify the hosted form/inboxes/scheduled retries, then move website DNS. No production deployment or DNS change has been made.
