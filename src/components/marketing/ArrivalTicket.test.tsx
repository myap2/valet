import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react";

import { fallbackContent } from "../../content/defaults";
import { ArrivalTicket } from "./ArrivalTicket";

it("uses the valet handoff photograph as the claim-ticket visual", () => {
  render(<ArrivalTicket settings={fallbackContent.settings} />);

  const photo = screen.getByRole("img", { name: /valet attendant exchanging car keys and a claim ticket beside a sedan/i });
  expect(photo).toHaveAttribute("src", expect.stringContaining("valet-handoff.png"));
  expect(screen.getByText(/car drop-off/i)).toBeInTheDocument();
  expect(screen.getByText(/key handoff/i)).toBeInTheDocument();
  expect(screen.getByText(/vehicle return/i)).toBeInTheDocument();
});

it("crops the valet handoff photograph to a wide ticket banner", () => {
  const stylesheet = document.createElement("style");
  stylesheet.textContent = readFileSync(resolve(process.cwd(), "src/app/(marketing)/marketing.css"), "utf8");
  document.head.append(stylesheet);

  try {
    const rules = Array.from(stylesheet.sheet?.cssRules ?? []).filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule);
    const frameRule = rules.find((rule) => rule.selectorText === ".arrival-ticket__photo-frame");
    const photoRule = rules.find((rule) => rule.selectorText === ".arrival-ticket__photo-frame img");

    expect(frameRule?.style.aspectRatio).toBe("2 / 1");
    expect(photoRule?.style.objectFit).toBe("cover");
  } finally {
    stylesheet.remove();
  }
});
