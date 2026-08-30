import { render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { fallbackContent } from "../../content/defaults";
import { ArrivalPath } from "../../components/marketing/ArrivalPath";
import { SectionHeading } from "../../components/marketing/SectionHeading";

vi.mock("../../content/load.server", () => ({
  loadSiteContent: vi.fn(async () => fallbackContent),
}));

import HomePage from "./page";

it("renders the homepage conversion sections and quote actions", async () => {
  render(await HomePage());

  for (const heading of [
    /services for arrival operations/i,
    /how the arrival plan moves/i,
    /keys and incident notes/i,
    /service area/i,
    /common questions/i,
    /plan the arrival handoff/i,
  ]) {
    expect(screen.getByRole("heading", { name: heading })).toBeInTheDocument();
  }

  expect(screen.getAllByRole("link", { name: /request a quote/i }).length).toBeGreaterThan(0);
  expect(screen.getByRole("article", { name: /arrival ticket/i })).toBeInTheDocument();
});

it("uses an ordered list for the arrival process", () => {
  render(<ArrivalPath steps={fallbackContent.processSteps} />);

  const process = screen.getByRole("list", { name: /arrival process/i });
  expect(process.tagName).toBe("OL");
  expect(screen.getAllByRole("listitem")).toHaveLength(fallbackContent.processSteps.length);
  expect(screen.getByText(/^1$/)).toBeVisible();
});

it("connects named sections to a real heading ID", () => {
  render(<SectionHeading id="service-preview-heading" title="Services for arrival operations" />);

  expect(screen.getByRole("heading", { name: /services for arrival operations/i })).toHaveAttribute("id", "service-preview-heading");
});

it("supports a document-level heading for route introductions", () => {
  render(<SectionHeading as="h1" title="Arrival support for the way your venue operates" />);

  expect(screen.getByRole("heading", { level: 1, name: /arrival support for the way your venue operates/i })).toBeInTheDocument();
});
