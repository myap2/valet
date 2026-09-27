import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

const { usePathname } = vi.hoisted(() => ({ usePathname: vi.fn(() => "/services") }));

vi.mock("next/navigation", () => ({ usePathname }));

import { SiteHeader } from "./SiteHeader";
import { MobileNav } from "./MobileNav";
import { CallToAction } from "../marketing/CallToAction";
import { MobileActions } from "./MobileActions";
import { fallbackContent } from "../../content/defaults";

it("renders the company short name in the wordmark", () => {
  render(<MobileNav settings={fallbackContent.settings} />);

  expect(screen.getByRole("link", { name: `${fallbackContent.settings.shortName} home` })).toHaveTextContent("Red Rock Valet");
  expect(screen.getByText("R")).toBeInTheDocument();
});

it("provides every required navigation destination", async () => {
  const user = userEvent.setup();
  render(<SiteHeader settings={fallbackContent.settings} />);
  await user.click(screen.getByRole("button", { name: /open navigation/i }));
  const mobileNav = screen.getByRole("navigation", { name: /mobile navigation/i });

  for (const name of ["Home", "Services", "How it works", "About", "Contact"]) {
    expect(within(mobileNav).getByRole("link", { name: new RegExp(`^${name}$`, "i") })).toBeInTheDocument();
  }

  expect(screen.queryByRole("link", { name: /request a quote/i })).not.toBeInTheDocument();
});

it("marks the active route as the current page", async () => {
  const user = userEvent.setup();
  render(<MobileNav settings={fallbackContent.settings} />);
  await user.click(screen.getByRole("button", { name: /open navigation/i }));
  const mobileNav = screen.getByRole("navigation", { name: /mobile navigation/i });

  expect(within(mobileNav).getByRole("link", { name: /^services$/i })).toHaveAttribute("aria-current", "page");
  expect(within(mobileNav).getByRole("link", { name: /^about$/i })).not.toHaveAttribute("aria-current");
});

it("renders desktop navigation in the initial markup without requiring matchMedia", () => {
  render(<MobileNav settings={fallbackContent.settings} />);

  const desktopNav = screen.getByRole("navigation", { name: /desktop navigation/i });
  expect(desktopNav).not.toHaveAttribute("hidden");
  expect(within(desktopNav).getByRole("link", { name: /^services$/i })).toHaveAttribute("aria-current", "page");
});

it("overlays the mobile menu instead of inserting it into document flow", () => {
  const stylesheet = document.createElement("style");
  stylesheet.textContent = readFileSync(resolve(process.cwd(), "src/app/(marketing)/marketing.css"), "utf8");
  document.head.append(stylesheet);

  try {
    const rules = Array.from(stylesheet.sheet?.cssRules ?? []).filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule);
    expect(rules.find((rule) => rule.selectorText === ".site-header")?.style.position).toBe("relative");
    expect(rules.find((rule) => rule.selectorText === ".site-nav__menu")?.style.position).toBe("absolute");
    expect(rules.find((rule) => rule.selectorText === ".site-nav__menu")?.style.top).toBe("100%");
  } finally {
    stylesheet.remove();
  }
});

it("locks background scrolling while the mobile menu is open", async () => {
  const user = userEvent.setup();
  render(<MobileNav settings={fallbackContent.settings} />);

  expect(document.body.style.overflow).toBe("");
  await user.click(screen.getByRole("button", { name: /open navigation/i }));
  expect(document.body.style.overflow).toBe("hidden");
  await user.keyboard("{Escape}");
  expect(document.body.style.overflow).toBe("");
});

it("closes the mobile menu and unlocks scrolling when rotating to desktop", async () => {
  let onChange: ((event: { matches: boolean }) => void) | undefined;
  const matchMedia = vi.fn(() => ({ matches: false, addEventListener: vi.fn((_name, listener) => { onChange = listener; }), removeEventListener: vi.fn() }));
  vi.stubGlobal("matchMedia", matchMedia);
  try {
    render(<MobileNav settings={fallbackContent.settings} />);
    await userEvent.setup().click(screen.getByRole("button", { name: /open navigation/i }));
    expect(document.body.style.overflow).toBe("hidden");
    act(() => onChange?.({ matches: true }));
    expect(document.body.style.overflow).toBe("");
    expect(screen.getByRole("button", { name: /open navigation/i })).toHaveAttribute("aria-expanded", "false");
  } finally { vi.unstubAllGlobals(); }
});

it("closes an open menu when the current route changes outside a menu link", async () => {
  const { rerender } = render(<MobileNav settings={fallbackContent.settings} />);
  await userEvent.setup().click(screen.getByRole("button", { name: /open navigation/i }));
  usePathname.mockReturnValue("/contact");
  try {
    rerender(<MobileNav settings={fallbackContent.settings} />);
    expect(document.body.style.overflow).toBe("");
    expect(screen.getByRole("button", { name: /open navigation/i })).toHaveAttribute("aria-expanded", "false");
  } finally { usePathname.mockReturnValue("/services"); }
});

it("opens the mobile menu and returns focus to its toggle after Escape", async () => {
  const user = userEvent.setup();
  render(<MobileNav settings={fallbackContent.settings} />);

  const toggle = screen.getByRole("button", { name: /open navigation/i });
  await user.click(toggle);
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  expect(within(screen.getByRole("navigation", { name: /mobile navigation/i })).getByRole("link", { name: /^about$/i })).toBeVisible();

  await user.keyboard("{Escape}");
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(toggle).toHaveFocus();
});

it("restores focus to the toggle when the current mobile route is activated", async () => {
  const user = userEvent.setup();
  render(<MobileNav settings={fallbackContent.settings} />);

  const toggle = screen.getByRole("button", { name: /open navigation/i });
  await user.click(toggle);
  await user.click(within(screen.getByRole("navigation", { name: /mobile navigation/i })).getByRole("link", { name: /^services$/i }));

  expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(toggle).toHaveFocus();
});

it("creates live Call and Email links only for published contact settings", () => {
  const publishedSettings = {
    ...fallbackContent.settings,
    isPlaceholderBranding: false,
    phoneDisplay: "(303) 555-0111",
    phoneE164: "+13035550111",
    email: "arrivals@example.org",
  };

  const { rerender } = render(<CallToAction settings={publishedSettings} title="Plan the arrival handoff" />);
  expect(screen.getByRole("link", { name: /^request a quote$/i })).toHaveAttribute("href", "/contact");
  expect(screen.getByRole("link", { name: /^call$/i })).toHaveAttribute("href", "tel:+13035550111");
  expect(screen.getByRole("link", { name: /^email$/i })).toHaveAttribute("href", "mailto:arrivals@example.org");

  const placeholderSettings = {
    ...fallbackContent.settings,
    isPlaceholderBranding: true,
  };

  rerender(<CallToAction settings={placeholderSettings} title="Plan the arrival handoff" />);
  expect(screen.getByText(/contact setup is needed/i)).toBeInTheDocument();
  expect(screen.getByText(/^call$/i)).not.toHaveAttribute("href");
  expect(screen.getByText(/^email$/i)).not.toHaveAttribute("href");
});

it("keeps a long short name accessible without changing the visible toggle target", () => {
  const longName = "Northwest Regional Guest Arrival Operations and Parking Coordination";
  render(<MobileNav settings={{ ...fallbackContent.settings, shortName: longName }} />);

  expect(screen.getByRole("link", { name: `${longName} home` })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /open navigation/i })).toBeInTheDocument();
});

it("labels unavailable mobile call action with setup guidance instead of a false link", () => {
  render(<MobileActions settings={{ ...fallbackContent.settings, isPlaceholderBranding: true }} />);

  expect(screen.getByRole("link", { name: /^request a quote$/i })).toHaveAttribute("href", "/contact");
  expect(screen.getByText(/^call$/i)).not.toHaveAttribute("href");
  const guidance = screen.getByRole("status");
  expect(guidance).toHaveTextContent(/contact setup needed/i);
  expect(guidance).not.toHaveClass("visually-hidden");
});

it("creates a live call action when published contact is available", () => {
  render(<MobileActions settings={fallbackContent.settings} />);

  expect(screen.getByRole("link", { name: /^request a quote$/i })).toHaveAttribute("href", "/contact");
  expect(screen.getByRole("link", { name: /^call$/i })).toHaveAttribute("href", `tel:${fallbackContent.settings.phoneE164}`);
});
