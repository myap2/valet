import { render, screen } from "@testing-library/react";
import { vi } from "vitest";

import { fallbackContent } from "../../../content/defaults";

const placeholderContent = {
  ...fallbackContent,
  settings: {
    ...fallbackContent.settings,
    isPlaceholderBranding: true,
    phoneDisplay: "(000) 000-0000",
    phoneE164: "+10000000000",
    email: "hello@example.com",
  },
};

const { loader } = vi.hoisted(() => ({ loader: vi.fn(async () => placeholderContent) }));
vi.mock("../../../content/load.server", () => ({ loadSiteContent: loader }));

import ContactPage from "./page";

it("renders one route heading and withholds public contact links for placeholder settings", async () => {
  loader.mockResolvedValueOnce(placeholderContent);
  render(await ContactPage());
  expect(screen.getByRole("heading", { level: 1, name: /^contact$/i })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: /call|email/i })).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: /send message/i })).toBeInTheDocument();
});

it("renders public call and email links for published contact settings", async () => {
  loader.mockResolvedValueOnce(fallbackContent);
  render(await ContactPage());
  expect(screen.getByRole("link", { name: /call/i })).toHaveAttribute("href", `tel:${fallbackContent.settings.phoneE164}`);
  expect(screen.getByRole("link", { name: /email/i })).toHaveAttribute("href", `mailto:${fallbackContent.settings.email}`);
});
