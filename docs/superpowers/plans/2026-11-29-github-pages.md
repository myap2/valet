# GitHub Pages Implementation Plan

**Goal:** Serve redrockvalet.com on free GitHub Pages with useful contact options and no Vercel dependency.

**Architecture:** Export the existing Next.js marketing site. In Pages mode, replace server submission with an explicit email composer and call/email alternatives. Retain the original backend source for reversibility, but exclude API routes from the isolated export build. Deploy the static artifact with GitHub Actions, then change the existing Squarespace web records.

**Tech Stack:** Existing Next.js/React, GitHub Pages/Actions, Squarespace DNS.

**Spec:** User requested free GitHub Pages and no Vercel; proceed without further architecture questions. Email handoff is an implementation choice disclosed in chat; no server receipt or automatic confirmation is claimed.

## Constraints
- No paid services or new backend accounts.
- Preserve existing visual design, business contact details, and email DNS records.
- Never publish secrets or server source in the static artifact.
- Keep inquiry text in the browser until the visitor opens their own email application; show a copy/manual-email fallback.

## Review focus
- Email query injection and Unicode encoding.
- Empty/invalid input and a missing email application.
- Deep links, images, static metadata, and old quote URLs.
- No false receipt on the thank-you page.
- Exactly four GitHub A records and www CNAME; HTTPS verified separately.

## Tasks
- [ ] Test and implement the email composer using shared form components; validate before opening, preserve input, provide a manual fallback.
- [ ] Add isolated static export build, static privacy/status copy, Pages deployment workflow; verify generated files and absence of API routes.
- [ ] Run lint, types, unit tests, export, and browser checks. Review the diff.
- [ ] Publish verified build to Pages; update Squarespace web records; verify DNS and HTTPS.
