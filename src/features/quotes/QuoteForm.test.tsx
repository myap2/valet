import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn(), push: vi.fn() }) }));

import { QuoteForm } from "./QuoteForm";

const services = [
  { slug: "weddings", name: "Weddings", description: "Arrival support.", sortOrder: 1 },
];

const gateway = { submit: vi.fn().mockResolvedValue({ status: "unavailable", message: "Online submission is not connected yet." }) };

async function completeContactStep() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/^name/i), "Jordan Lee");
  await user.type(screen.getByLabelText(/^email/i), "jordan@example.com");
  await user.type(screen.getByLabelText(/^phone/i), "555-0100");
  await user.type(screen.getByLabelText(/event or business address/i), "100 Main Street");
  await user.selectOptions(screen.getByLabelText(/service type/i), "weddings");
  await user.click(screen.getByRole("button", { name: /^continue/i }));
}

it("keeps values while moving backward and focuses the new step heading", async () => {
  render(<QuoteForm services={services} gateway={gateway} />);
  await completeContactStep();
  const user = userEvent.setup();

  await user.click(screen.getByRole("button", { name: /^back/i }));

  expect(screen.getByLabelText(/^name/i)).toHaveValue("Jordan Lee");
  expect(screen.getByRole("heading", { name: /contact and service/i })).toHaveFocus();
});

it("keeps entered values and files when the gateway is unavailable", async () => {
  const user = userEvent.setup();
  render(<QuoteForm services={services} gateway={gateway} />);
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
  await user.click(screen.getByRole("button", { name: /^continue/i }));
  await user.click(screen.getByRole("button", { name: /submit quote request/i }));

  expect(await screen.findByRole("alert")).toHaveTextContent(/not connected/i);
  await user.click(screen.getByRole("button", { name: /edit schedule/i }));
  expect(screen.getByLabelText(/event date/i)).toHaveValue("2030-06-12");
});
