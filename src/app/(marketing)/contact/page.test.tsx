import { render, screen } from "@testing-library/react";
import { vi } from "vitest";

import { fallbackContent } from "../../../content/defaults";

const { loader } = vi.hoisted(() => ({ loader: vi.fn(async () => fallbackContent) }));
vi.mock("../../../content/load.server", () => ({ loadSiteContent: loader }));

import ContactPage from "./page";

it("renders one route heading and withholds public contact links for placeholder settings", async () => {
  render(await ContactPage());
  expect(screen.getByRole("heading", { level: 1, name: /^contact$/i })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: /call|email/i })).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: /send message/i })).toBeInTheDocument();
});

it("renders public call and email links only for published contact", async () => {
  loader.mockResolvedValueOnce({ ...fallbackContent, settings: { ...fallbackContent.settings, isPlaceholderBranding: false, phoneE164: "+13035550123", phoneDisplay: "(303) 555-0123", email: "hello@valet.example" } });
  render(await ContactPage());
  expect(screen.getByRole("link", { name: /call/i })).toHaveAttribute("href", "tel:+13035550123");
  expect(screen.getByRole("link", { name: /email/i })).toHaveAttribute("href", "mailto:hello@valet.example");
});
