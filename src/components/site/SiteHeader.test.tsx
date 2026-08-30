import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

const { usePathname } = vi.hoisted(() => ({ usePathname: vi.fn(() => "/services") }));

vi.mock("next/navigation", () => ({ usePathname }));

import { SiteHeader } from "./SiteHeader";
import { MobileNav } from "./MobileNav";
import { CallToAction } from "../marketing/CallToAction";
import { fallbackContent } from "../../content/defaults";

it("provides every required navigation destination", async () => {
  const user = userEvent.setup();
  render(<SiteHeader settings={fallbackContent.settings} />);
  await user.click(screen.getByRole("button", { name: /open navigation/i }));

  for (const name of ["Home", "Services", "How it works", "About", "Request a quote", "Contact"]) {
    expect(screen.getByRole("link", { name: new RegExp(`^${name}$`, "i") })).toBeInTheDocument();
  }
});

it("marks the active route as the current page", async () => {
  const user = userEvent.setup();
  render(<MobileNav settings={fallbackContent.settings} />);
  await user.click(screen.getByRole("button", { name: /open navigation/i }));

  expect(screen.getByRole("link", { name: /^services$/i })).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("link", { name: /^about$/i })).not.toHaveAttribute("aria-current");
});

it("opens the mobile menu and returns focus to its toggle after Escape", async () => {
  const user = userEvent.setup();
  render(<MobileNav settings={fallbackContent.settings} />);

  const toggle = screen.getByRole("button", { name: /open navigation/i });
  await user.click(toggle);
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByRole("link", { name: /^about$/i })).toBeVisible();

  await user.keyboard("{Escape}");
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
  expect(screen.getByRole("link", { name: /^call$/i })).toHaveAttribute("href", "tel:+13035550111");
  expect(screen.getByRole("link", { name: /^email$/i })).toHaveAttribute("href", "mailto:arrivals@example.org");

  rerender(<CallToAction settings={fallbackContent.settings} title="Plan the arrival handoff" />);
  expect(screen.getByText(/contact setup is needed/i)).toBeInTheDocument();
  expect(screen.getByText(/^call$/i)).not.toHaveAttribute("href");
  expect(screen.getByText(/^email$/i)).not.toHaveAttribute("href");
});
