---
version: alpha
name: "Valet"
description: "A public valet website with warm hospitality imagery and clear event-planning information."
colors:
  night-asphalt: "#102224"
  ticket-stock: "#F4EBD8"
  dispatch-cobalt: "#2848C8"
  tail-light-coral: "#E85D45"
  windshield-mist: "#BCD6D4"
  headlamp-white: "#FFFCF5"
typography:
  display:
    fontFamily: "Bricolage Grotesque Variable, Arial, sans-serif"
  body:
    fontFamily: "Source Sans 3 Variable, Arial, sans-serif"
  mono:
    fontFamily: "IBM Plex Mono, monospace"
rounded:
  DEFAULT: "0.5rem"
  control: "0.5rem"
  ticket: "0.75rem"
  full: "999px"
spacing:
  1: "0.25rem"
  2: "0.5rem"
  3: "0.75rem"
  4: "1rem"
  5: "1.5rem"
  6: "2rem"
  7: "3rem"
  8: "4.5rem"
  page-max: "75rem"
components:
  button: {}
  action-link: {}
---

# Valet Design System

## Overview

### Creative North Star

Guest-arrival operations: welcoming attendants, curb markings, vehicle glass, and event wayfinding. The interface should feel as ordered and calm as a well-run handoff, not like a generic luxury concierge site.

### Product context and register

- **Audience and primary job:** Venue operators, event planners, and hospitality teams need to decide whether to request a valet quote.
- **Target market(s) and evidence:** US-focused public marketing and lead form; the launch architecture specifies `en-US`.
- **Locale(s) and language policy:** `en-US` copy is the initial owned locale. Future locales require reviewed copy and compatible font fallbacks before release.
- **Usage scene:** Phone-first venue research and desktop planning, often time-sensitive; scanable information and clear calls to action matter more than decorative density.
- **Register:** Hybrid. Public routes use the brand language; quote and contact flows remain familiar, native-control public forms.
- **Memorable signature:** Welcoming valet photography, a clear service headline, and a numbered arrival sequence.
- **Restraint:** Photography and the process route line carry the visual identity. Forms, navigation, and service facts stay quiet and direct.
- **Anti-references:** Avoid black-and-gold luxury clichés, generic hospitality gradients, floating-glass cards, and dashboard-like marketing sections; none communicate an organized curbside handoff.
- **Token ownership/runtime mapping:** Model A. This file is canonical; `src/styles/tokens.css` is its hand-maintained runtime adapter. Shared components consume semantic variables only. `npx -p @google/design.md designmd lint DESIGN.md` is the structural drift gate.

## Colors

Night Asphalt is the primary ink and dark surface; Ticket Stock is the warm document-like canvas. Dispatch Cobalt is the primary action and route-marker color. Tail-light Coral is reserved for alert, error, and small directional emphasis, never body text. Windshield Mist supports quiet fields and panels; Headlamp White supplies raised surfaces and inverse text. The initial release is a light system; forced-colors remains system-controlled. Focus uses a Ticket Stock offset with a Headlamp White outer ring on solid actions, and Night Asphalt on pale surfaces, so it remains visible on both pale and dark surfaces.

## Typography

Bricolage Grotesque is display-only: headlines and limited callouts can feel constructed without compromising scanability. Source Sans 3 carries body copy, navigation, fields, and actions at a readable 16px base. IBM Plex Mono is reserved for labels, reference codes, route metadata, and compact operational details. Use sentence case, not all-caps paragraphs; mono labels may use controlled uppercase and tracking. The packaged font files are loaded locally, with Arial and monospace fallbacks to avoid remote font requests.

## Layout

The public shell centers at 75rem, narrows to 62rem for reading-heavy content, and keeps a 1rem edge gutter on phones, 1.5rem on tablet, and 2rem on desktop. The rhythm is the documented 0.25rem-to-4.5rem scale, with 3rem section spacing on small screens and 4.5rem on large screens. The hero uses a single column with a balanced headline, supporting copy, and contact actions above a wide valet photograph. Mobile preserves that order. Do not reintroduce the decorative claim ticket. Keep document scrolling natural, reserve control geometry during busy states, and leave safe clearance for the later mobile action bar.

## Elevation & Depth

Ticket Stock and Headlamp White establish surfaces through tonal contrast and a fine Night Asphalt border before shadow. Use the soft shadow only for a raised ticket, menu, or floating action; static content stays flat. Do not use blur, glassmorphism, or stacked shadows as hierarchy.

## Shapes

Controls use the 0.5rem control radius; tickets use 0.75rem. Full pills are only for concise status labels, never the default CTA shape. Borders are crisp, thin, and high-contrast enough to evoke printed ticket stock without becoming ornamental.

## Components

### Foundational visual states

All enabled actions show a pointer cursor, Ticket Stock offset focus treatment, hover, and pressed treatment. Solid actions receive the Headlamp White focus ring; pale surfaces retain a Night Asphalt outline. Disabled and busy actions remain the same size, lose pointer affordance, and cannot activate. Busy state exposes `aria-busy` and a polite status. Reduced motion removes transitions and any later route-line reveal immediately settles to its final state.

### Buttons and actions

Button presentation is two-axis: `solid`, `outline`, or `ghost` emphasis with `brand`, `neutral`, or `danger` intent. Solid Brand is the primary quote action; Danger is isolated to a consequential action and never used as an ordinary primary CTA. Outline and ghost Danger use the high-contrast Night Asphalt danger ink on light surfaces; Tail-light Coral stays as a dark-surface boundary accent. ActionLink shares the same axes for semantic navigation and becomes genuinely inert when disabled or busy. Both consume component variables that derive from the six-color palette.

### Navigation and data display

Navigation is text-led and direct. The numbered arrival sequence makes the service process readable. Public FAQ and service content prioritize full-value access over dense cards; mobile preserves document order and action visibility.

Service-card headings link to service details. Detail pages reuse the reading shell, text links, and contact call to action. They expose a named breadcrumb navigation with a current-page marker, one h1, and sections named by stable heading IDs. The shared main landmark is the keyboard-focusable skip-link destination.

### Forms and overlays

Quote and contact forms own validation and use `noValidate`; native Select/Listbox, Date, and Time pickers are intentionally platform-owned for this public mobile flow. Shared `FormField`, `FormErrorSummary`, `InlineStatus`, and `Dialog` components own labels, errors, feedback, and discard confirmation. Contact submission waits for server acceptance, blocks duplicate activation, and keeps the same submission token for retries after uncertain responses. A confirmed message retains an inline reference if browser storage or confirmation-page navigation is unavailable. Scrollbar styling is global.

After an uncertain submission, contact fields remain read-only and retries use the original details and token until receipt is confirmed. The form explains this recovery state and points to Call for corrections. A definitive server validation rejection allows editing again.

The mobile Request a quote/Call action bar is hidden while the contact form has focus, leaving the field and Send message control clear when the software keyboard is open. It returns when focus leaves the form. Mobile navigation is a non-modal disclosure: Escape closes it and restores toggle focus; route changes and the 48rem desktop breakpoint close it and release its scroll lock.

### Iconography

Use a restrained outlined icon family only when it adds meaning. Keep action text alongside icons unless an icon is universally understood and has an accessible label.

### Motion

Motion is brief and mechanical: 120ms press/focus feedback and 180ms surface transitions with an ease-out curve. The route line may receive one intentional reveal; no motion is required to understand a state. `prefers-reduced-motion: reduce` disables nonessential transition and animation.

### Content and data visualization

Voice is welcoming, direct, and specific: describe attendants parking and returning vehicles, use “Request a quote” for service inquiry actions, and explain what details customers should provide. Keep “Contact” as the navigation destination and “Send message” as the form action; requesting a quote uses the contact form and does not reserve a date. Public copy omits tipping and avoids unverified insurance, staffing, key-security, pricing, or response-time claims. Reference codes and service metadata use mono. If charts arrive later, Cobalt, Coral, and Mist need text/table alternatives and must not encode meaning by color alone.

## Do's and Don'ts

- **Do:** Keep the opening focused on the service, contact actions, and welcoming valet imagery.
- **Do:** Keep every shared control tied to the runtime token adapter rather than adding screen-local colors.
- **Don't:** Turn every surface into a card or use gold, black, and luxury-concierge styling.
- **Don't:** Let a visual busy state change an action's size, semantics, focus visibility, or keyboard behavior.

## GitHub Pages contact mode

The static Pages build uses an email composer with the same shared fields and visual tokens. “Prepare email” validates details; “Open email app” opens a draft for the visitor to send. Copy draft, manual email, phone, and edit remain available. Never display a server receipt or imply that preparing or opening a draft sends it. The original server submission flow remains only in non-Pages builds.
