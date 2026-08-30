# Task 1 — Project foundation and canonical design system

## Implementation summary

Created the Next.js/TypeScript project toolchain, local Fontsource typography setup, Vitest and Playwright configuration, canonical `DESIGN.md`, `premium-ui.json`, CSS token adapter, root layout, and shared `Button` / `ActionLink` primitives.

`DESIGN.md` is the canonical Model A contract. `src/styles/tokens.css` maps its six approved colors, three font roles, spacing, radius, elevation, focus, motion, and scrollbar roles into runtime CSS variables. `Button` and `ActionLink` consume semantic classes rather than screen-local color values. The root layout loads packaged fonts and stylesheet layers, declares default metadata, and provides a keyboard skip link.

## TDD evidence

### RED

Command:

```text
npm run test:run -- src/components/ui/Button.test.tsx
```

Observed failure before `Button.tsx` existed:

```text
Error: Failed to resolve import "./Button" from "src/components/ui/Button.test.tsx". Does the file exist?
```

### GREEN

After implementing `Button`, the same focused command passed with `1 passed` test. The test confirms a busy button is disabled, exposes `aria-busy="true"`, and does not invoke its click handler.

## Verification

- `npx -p @google/design.md designmd lint DESIGN.md` — passed with zero errors.
- Premium strict audit with `--no-write` — passed with zero findings.
- `npm run test:run -- src/components/ui/Button.test.tsx && npm run typecheck && npm run lint` — passed.
- `npm run verify` — passed: ESLint, TypeScript, Vitest (1/1), and Next.js production build.

## Scoped files

- Configuration: `package.json`, `package-lock.json`, TypeScript, Next.js, ESLint, Vitest, Playwright, and ignore files.
- Design: `DESIGN.md`, `premium-ui.json`, `src/styles/tokens.css`, and `src/app/globals.css`.
- Runtime: `src/app/layout.tsx`, `src/components/ui/Button.tsx`, and `src/components/ui/Button.test.tsx`.

## Concerns

None. `test:e2e` is configured but intentionally has no evidence file yet; Task 8 owns E2E coverage.

## Fix Round 1

### Files changed

- `src/components/ui/Button.tsx` and `src/components/ui/Button.test.tsx`
- `src/styles/tokens.css`, `src/styles/tokens.test.ts`, and `src/app/globals.css`
- `DESIGN.md`

### RED

Command:

```text
npm run test:run -- src/components/ui/Button.test.tsx src/styles/tokens.test.ts
```

Observed five expected failures: disabled and busy `ActionLink` instances lacked `aria-disabled` and remained activatable; the visual contract was missing `--color-danger-ink`; the Cobalt focus ring had a 1:1 comparison with the Cobalt action surface; and the Mist scrollbar thumb had 1.2928:1 contrast against Ticket Stock.

### GREEN

`ActionLink` now removes its `href`, removes itself from the tab order with `tabIndex={-1}`, emits `aria-disabled` and `aria-busy` as applicable, and prevents click activation when disabled or busy. The contrast contract maps danger ink and scrollbar thumb to Night Asphalt, and uses Ticket Stock offset plus Headlamp White focus ring on solid actions. The focused suite passed with 7/7 tests.

### Verification

- `npm run test:run -- src/components/ui/Button.test.tsx src/styles/tokens.test.ts` — passed, 7/7 tests.
- `npx -p @google/design.md designmd lint DESIGN.md` — passed with zero errors.
- Premium strict audit with `--no-write` — passed with zero findings.
- `npm run verify` — passed: ESLint, TypeScript, Vitest (7/7), and Next.js production build.

## Fix Round 2

### Files changed

- `src/components/ui/Button.tsx` and `src/components/ui/Button.test.tsx`
- `src/app/globals.css`

### RED

Command:

```text
npm run test:run -- src/components/ui/Button.test.tsx
```

Observed two expected failures: disabled and busy `ActionLink` instances did not expose the stable `data-disabled` presentation state marker.

### GREEN

Unavailable ActionLinks now emit `data-disabled`, and all shared hover/pressed selectors explicitly exclude that state. The same marker receives the native disabled button's muted and `not-allowed` visual treatment; enabled ActionLinks continue to omit the marker.

### Verification

- `npm run test:run -- src/components/ui/Button.test.tsx src/styles/tokens.test.ts` — passed, 7/7 tests.
- `npm run verify` — passed: ESLint, TypeScript, Vitest (7/7), and Next.js production build.
