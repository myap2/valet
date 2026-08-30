import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }));

import { createSubmissionToken, QuoteForm } from "./QuoteForm";

const services = [
  { id: "22222222-2222-4222-8222-222222222222", slug: "weddings", name: "Weddings", description: "Arrival support.", sortOrder: 1 },
];

const gateway = { submit: vi.fn().mockResolvedValue({ status: "unavailable", message: "Online submission is not connected yet." }) };

async function completeContactStep(organization?: string) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/^name/i), "Jordan Lee");
  if (organization) await user.type(screen.getByLabelText(/^organization/i), organization);
  await user.type(screen.getByLabelText(/^email/i), "jordan@example.com");
  await user.type(screen.getByLabelText(/^phone/i), "555-0100");
  await user.type(screen.getByLabelText(/event or business address/i), "100 Main Street");
  await user.selectOptions(screen.getByLabelText(/service type/i), "22222222-2222-4222-8222-222222222222");
  await user.click(screen.getByRole("button", { name: /^continue/i }));
}

it("keeps values while moving backward and focuses the new step heading", async () => {
  render(<QuoteForm services={services} minimumDate="2030-01-01" gateway={gateway} />);
  await completeContactStep();
  const user = userEvent.setup();

  await user.click(screen.getByRole("button", { name: /^back/i }));

  expect(screen.getByLabelText(/^name/i)).toHaveValue("Jordan Lee");
  expect(screen.getByRole("heading", { name: /contact and service/i })).toHaveFocus();
});

it("routes an invalid step to its first invalid field without initial heading autofocus", async () => {
  render(<QuoteForm services={services} minimumDate="2030-01-01" gateway={gateway} />);
  expect(screen.getByRole("heading", { name: /contact and service/i })).not.toHaveFocus();

  await userEvent.setup().click(screen.getByRole("button", { name: /^continue/i }));

  await waitFor(() => expect(screen.getByLabelText(/^name/i)).toHaveFocus());
  expect(screen.getByRole("alert")).toHaveTextContent(/check the highlighted fields/i);
});

it("focuses Email when it is the first invalid contact field", async () => {
  const user = userEvent.setup();
  render(<QuoteForm services={services} minimumDate="2030-01-01" gateway={gateway} />);
  await user.type(screen.getByLabelText(/^name/i), "Jordan Lee");

  await user.click(screen.getByRole("button", { name: /^continue/i }));

  await waitFor(() => expect(screen.getByLabelText(/^email/i)).toHaveFocus());
});

it("never falls back to a duplicate submission token when random UUID generation is unavailable", () => {
  vi.stubGlobal("crypto", { randomUUID: undefined });

  expect(() => createSubmissionToken()).toThrow(/random UUID/i);
  vi.unstubAllGlobals();
});

it("keeps entered values and files when the gateway is unavailable", async () => {
  const user = userEvent.setup();
  render(<QuoteForm services={services} minimumDate="2030-01-01" gateway={gateway} />);
  await completeContactStep();
  await user.type(screen.getByLabelText(/event date/i), "2030-06-12");
  await user.type(screen.getByLabelText(/start time/i), "18:00");
  await user.type(screen.getAllByLabelText(/end time/i)[0], "22:00");
  await user.clear(screen.getByLabelText(/estimated vehicles/i));
  await user.type(screen.getByLabelText(/estimated vehicles/i), "20");
  await user.clear(screen.getByLabelText(/estimated guests/i));
  await user.type(screen.getByLabelText(/estimated guests/i), "80");
  await user.click(screen.getByRole("button", { name: /^continue/i }));
  await user.selectOptions(screen.getByLabelText(/parking location/i), "onsite");
  await user.type(screen.getByLabelText(/vehicle parking description/i), "North curbside arrival lane");
  await user.click(screen.getByRole("button", { name: /^continue/i }));
  await user.click(screen.getByRole("button", { name: /submit quote request/i }));

  expect(await screen.findByRole("alert")).toHaveTextContent(/not connected/i);
  await user.click(screen.getByRole("button", { name: /edit schedule/i }));
  expect(screen.getByLabelText(/event date/i)).toHaveValue("2030-06-12");
});

it("shows all collected details at review and marks only an actual successful submission", async () => {
  const user = userEvent.setup();
  const navigate = vi.fn();
  const successGateway = { submit: vi.fn().mockResolvedValue({ status: "success", reference: "Q-2030-06-12" }) };
  render(<QuoteForm services={services} minimumDate="2030-01-01" gateway={successGateway} navigate={navigate} />);
  await completeContactStep("Venue Co.");
  await user.type(screen.getByLabelText(/event date/i), "2030-06-12");
  await user.type(screen.getByLabelText(/start time/i), "18:00");
  await user.type(screen.getAllByLabelText(/end time/i)[0], "22:00");
  await user.clear(screen.getByLabelText(/estimated vehicles/i));
  await user.type(screen.getByLabelText(/estimated vehicles/i), "20");
  await user.clear(screen.getByLabelText(/estimated guests/i));
  await user.type(screen.getByLabelText(/estimated guests/i), "80");
  await user.click(screen.getByRole("button", { name: /^continue/i }));
  await user.selectOptions(screen.getByLabelText(/parking location/i), "onsite");
  await user.type(screen.getByLabelText(/vehicle parking description/i), "North curbside arrival lane");
  await user.type(screen.getByLabelText(/special instructions/i), "Use the east entrance.");
  await user.click(screen.getByRole("button", { name: /^continue/i }));

  expect(screen.getByText("Jordan Lee")).toBeInTheDocument();
  expect(screen.getByText("Venue Co.")).toBeInTheDocument();
  expect(screen.getByText(/North curbside arrival lane/)).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: /submit quote request/i }));

  await waitFor(() => expect(navigate).toHaveBeenCalledWith("/request-a-quote/thank-you?reference=Q-2030-06-12"));
  expect(sessionStorage.getItem("quote-success:Q-2030-06-12")).toBe("1");
});
