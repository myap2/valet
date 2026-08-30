import { render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { fallbackContent } from "../../content/defaults";
import { ArrivalPath } from "../../components/marketing/ArrivalPath";
import { ArrivalTicket } from "../../components/marketing/ArrivalTicket";
import { SectionHeading } from "../../components/marketing/SectionHeading";

const { contentLoader } = vi.hoisted(() => ({ contentLoader: vi.fn(async () => fallbackContent) }));

vi.mock("../../content/load.server", () => ({
  loadSiteContent: contentLoader,
}));

import HomePage from "./page";
import ServicesPage from "./services/page";
import HowItWorksPage from "./how-it-works/page";
import RequestQuotePage from "./request-a-quote/page";
import ContactPage from "./contact/page";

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

it("uses second-level headings for service and process route content", async () => {
  const { unmount } = render(await ServicesPage());
  expect(screen.getByRole("heading", { level: 1, name: /arrival support/i })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 2, name: /restaurants/i })).toBeInTheDocument();
  unmount();

  render(await HowItWorksPage());
  expect(screen.getByRole("heading", { level: 1, name: /shared plan/i })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 2, name: /^plan$/i })).toBeInTheDocument();
});

it("connects named sections to a real heading ID", () => {
  render(<SectionHeading id="service-preview-heading" title="Services for arrival operations" />);

  expect(screen.getByRole("heading", { name: /services for arrival operations/i })).toHaveAttribute("id", "service-preview-heading");
});

it("supports a document-level heading for route introductions", () => {
  render(<SectionHeading as="h1" title="Arrival support for the way your venue operates" />);

  expect(screen.getByRole("heading", { level: 1, name: /arrival support for the way your venue operates/i })).toBeInTheDocument();
});

it("uses fallback hero text and omits empty optional sections", async () => {
  contentLoader.mockResolvedValueOnce({
    ...fallbackContent,
    settings: { ...fallbackContent.settings, homepageHeadline: "", homepageBody: "" },
    services: [],
    processSteps: [],
    faqs: [],
    serviceAreas: [],
    proof: { status: "hidden" },
  });

  render(await HomePage());

  expect(screen.getByRole("heading", { level: 1, name: fallbackContent.settings.homepageHeadline })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: /services for arrival operations/i })).not.toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: /how the arrival plan moves/i })).not.toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: /common questions/i })).not.toBeInTheDocument();
  expect(screen.getAllByRole("link", { name: /request a quote/i }).length).toBeGreaterThan(0);
});

it("does not reserve a homepage proof wrapper for an empty published payload", async () => {
  contentLoader.mockResolvedValueOnce({
    ...fallbackContent,
    proof: { status: "published", testimonials: [], trustItems: [] },
  });

  const { container } = render(await HomePage());

  expect(container.querySelector(".proof-section")).toBeNull();
  expect([...container.querySelectorAll(".site-shell")].some((shell) => shell.childElementCount === 0)).toBe(false);
});

it("omits ticket route metadata when there are no process steps", () => {
  render(<ArrivalTicket settings={fallbackContent.settings} steps={[]} />);

  expect(screen.queryByText(/^route$/i)).not.toBeInTheDocument();
});

it("renders honest interim quote and contact destinations without a fake form submit", async () => {
  const { unmount } = render(await RequestQuotePage());
  expect(screen.getByRole("heading", { level: 1, name: /request a quote/i })).toBeInTheDocument();
  expect(screen.getByText(/form setup is in progress/i)).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /submit|send/i })).not.toBeInTheDocument();
  unmount();

  render(await ContactPage());
  expect(screen.getByRole("heading", { level: 1, name: /contact/i })).toBeInTheDocument();
  expect(screen.getByText(/form setup is in progress/i)).toBeInTheDocument();
});
