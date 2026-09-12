import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { ContactForm } from "./ContactForm";
import { unavailableContactGateway } from "./contact-gateway.client";
import { ContactConfirmation } from "../../app/(marketing)/contact/thank-you/ContactConfirmation";


async function completeForm() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/^name/i), "Jordan Lee");
  await user.type(screen.getByLabelText(/^email/i), "jordan@example.com");
  await user.type(screen.getByLabelText(/^phone/i), "555-0100");
  await user.type(screen.getByLabelText(/^message/i), "Please call about weekly service.");
  return user;
}

it("keeps entered values when the production gateway is unavailable", async () => {
  const user = await completeFormAfterRender();
  await user.click(screen.getByRole("button", { name: /send message/i }));

  expect(await screen.findByRole("alert")).toHaveTextContent(/not sent or stored/i);
  expect(screen.getByLabelText(/^message/i)).toHaveValue("Please call about weekly service.");
});

it("focuses the first invalid field and preserves an entered message", async () => {
  render(<ContactForm />);
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/^message/i), "Please call about weekly service.");
  await user.click(screen.getByRole("button", { name: /send message/i }));

  await waitFor(() => expect(screen.getByLabelText(/^name/i)).toHaveFocus());
  expect(screen.getByLabelText(/^message/i)).toHaveValue("Please call about weekly service.");
  expect(screen.getByLabelText(/^name/i)).toHaveAttribute("required");
  expect(screen.getByLabelText(/^message/i)).toHaveAttribute("aria-describedby", expect.stringContaining("error"));
  expect(screen.getByLabelText(/leave this field empty/i)).toHaveAttribute("tabindex", "-1");
});

it("keeps values after a rejected gateway and records same-tab success before encoded navigation", async () => {
  const user = userEvent.setup();
  const navigate = vi.fn();
  const rejected = { submit: vi.fn().mockRejectedValue(new Error("offline")) };
  render(<ContactForm gateway={rejected} navigate={navigate} />);
  await completeForm();
  await user.click(screen.getByRole("button", { name: /send message/i }));
  expect(await screen.findByRole("alert")).toHaveTextContent(/not sent or stored/i);
  expect(screen.getByLabelText(/^message/i)).toHaveValue("Please call about weekly service.");
});

it("writes a valid same-tab marker before encoded success navigation", async () => {
  const navigate = vi.fn();
  render(<ContactForm gateway={{ submit: vi.fn().mockResolvedValue({ status: "success", reference: "VC-20300612-A1B2C3D4" }) }} navigate={navigate} />);
  const user = await completeForm();
  await user.click(screen.getByRole("button", { name: /send message/i }));

  await waitFor(() => expect(navigate).toHaveBeenCalledWith("/contact/thank-you?reference=VC-20300612-A1B2C3D4"));
  expect(sessionStorage.getItem("contact-success:VC-20300612-A1B2C3D4")).toBe("1");
  render(<ContactConfirmation reference="VC-20300612-A1B2C3D4" />);
  expect(await screen.findByRole("heading", { name: /thank you for contacting us/i })).toBeInTheDocument();
});

it("rejects malformed success references without navigating or marking success", async () => {
  const navigate = vi.fn();
  render(<ContactForm gateway={{ submit: vi.fn().mockResolvedValue({ status: "success", reference: "CM-2030/AB" }) }} navigate={navigate} />);
  const user = await completeForm();
  await user.click(screen.getByRole("button", { name: /send message/i }));

  expect(await screen.findByRole("alert")).toHaveTextContent(/could not confirm/i);
  expect(navigate).not.toHaveBeenCalled();
  expect(sessionStorage.getItem("contact-success:CM-2030/AB")).toBeNull();
  expect(screen.getByLabelText(/^message/i)).toHaveValue("Please call about weekly service.");
});

async function completeFormAfterRender() {
  render(<ContactForm gateway={unavailableContactGateway} />);
  return completeForm();
}
