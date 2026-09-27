import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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

  expect(await screen.findByRole("alert")).toHaveTextContent(/could not confirm/i);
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
  expect(await screen.findByRole("alert")).toHaveTextContent(/could not confirm/i);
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

it("keeps keyboard focus in the field as validation errors clear", async () => {
  const user = userEvent.setup();
  render(<ContactForm />);
  await user.click(screen.getByRole("button", { name: /send message/i }));
  await waitFor(() => expect(screen.getByLabelText(/^name/i)).toHaveFocus());
  await user.keyboard("Jordan Lee");
  expect(screen.getByLabelText(/^name/i)).toHaveValue("Jordan Lee");
  expect(screen.getByLabelText(/^name/i)).toHaveFocus();
  await user.tab();
  expect(screen.getByLabelText(/^email/i)).toHaveFocus();
});

it("rejects malformed success references without navigating or marking success", async () => {
  const navigate = vi.fn();
  render(<ContactForm gateway={{ submit: vi.fn().mockResolvedValue({ status: "success", reference: "CM-2030/AB" }) }} navigate={navigate} />);
  const user = await completeForm();
  await user.click(screen.getByRole("button", { name: /send message/i }));

  expect(await screen.findByRole("alert")).toHaveTextContent(/could not confirm/i);
  expect(screen.getByRole("alert")).not.toHaveTextContent(/not sent or stored/i);
  expect(navigate).not.toHaveBeenCalled();
  expect(sessionStorage.getItem("contact-success:CM-2030/AB")).toBeNull();
  expect(screen.getByLabelText(/^message/i)).toHaveValue("Please call about weekly service.");
});

it("keeps server-confirmed success visible when browser storage is blocked", async () => {
  const navigate = vi.fn();
  render(<ContactForm gateway={{ submit: vi.fn().mockResolvedValue({ status: "success", reference: "VC-20300612-A1B2C3D4" }) }} navigate={navigate} />);
  const user = await completeForm();
  vi.stubGlobal("sessionStorage", { setItem: () => { throw new Error("Storage blocked"); } });
  try {
    await user.click(screen.getByRole("button", { name: /send message/i }));
    expect(await screen.findByRole("status")).toHaveTextContent(/message was received.*VC-20300612-A1B2C3D4/i);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(navigate).not.toHaveBeenCalled();
  } finally { vi.unstubAllGlobals(); }
});

it("prevents simultaneous submissions and reuses the token on an uncertain retry", async () => {
  let rejectFirst!: (error: Error) => void;
  const submit = vi.fn()
    .mockImplementationOnce(() => new Promise((_, reject) => { rejectFirst = reject; }))
    .mockResolvedValueOnce({ status: "success", reference: "VC-20300612-A1B2C3D4" });
  const navigate = vi.fn();
  render(<ContactForm gateway={{ submit }} navigate={navigate} />);
  await completeForm();
  const form = screen.getByRole("button", { name: /send message/i }).closest("form")!;
  fireEvent.submit(form);
  fireEvent.submit(form);
  await waitFor(() => expect(submit).toHaveBeenCalledTimes(1));
  expect(screen.getByRole("button", { name: /sending message/i })).toBeDisabled();
  rejectFirst(new Error("Network disconnected"));
  expect(await screen.findByRole("alert")).toHaveTextContent(/could not confirm/i);
  fireEvent.submit(form);
  await waitFor(() => expect(navigate).toHaveBeenCalled());
  expect(submit).toHaveBeenCalledTimes(2);
  expect(submit.mock.calls[1][0].submissionToken).toBe(submit.mock.calls[0][0].submissionToken);
});

async function completeFormAfterRender() {
  render(<ContactForm gateway={unavailableContactGateway} />);
  return completeForm();
}

it("preserves an uncertain request unchanged until retry recovers its receipt", async () => {
  const submit = vi.fn()
    .mockResolvedValueOnce({ status: "unavailable", message: "We could not confirm receipt." })
    .mockResolvedValueOnce({ status: "success", reference: "VC-20300612-A1B2C3D4" });
  const navigate = vi.fn();
  render(<ContactForm gateway={{ submit }} navigate={navigate} />);
  const user = await completeForm();
  await user.click(screen.getByRole("button", { name: /send message/i }));
  expect(await screen.findByRole("alert")).toHaveTextContent(/could not confirm/i);
  expect(screen.getByLabelText(/^message/i)).toHaveAttribute("readonly");
  expect(screen.getByRole("status")).toHaveTextContent(/original details/i);
  await user.type(screen.getByLabelText(/^message/i), " Changed plans.");
  expect(screen.getByLabelText(/^message/i)).toHaveValue("Please call about weekly service.");
  await user.click(screen.getByRole("button", { name: /send message/i }));
  await waitFor(() => expect(navigate).toHaveBeenCalledWith("/contact/thank-you?reference=VC-20300612-A1B2C3D4"));
  expect(submit).toHaveBeenCalledTimes(2);
  expect(submit.mock.calls[1][0]).toEqual(submit.mock.calls[0][0]);
});

it("allows corrections after a definitive server validation rejection", async () => {
  const submit = vi.fn()
    .mockResolvedValueOnce({ status: "validation_error", fieldErrors: { email: "Check this email address." }, message: "Please review your email." })
    .mockResolvedValueOnce({ status: "success", reference: "VC-20300612-A1B2C3D4" });
  const navigate = vi.fn();
  render(<ContactForm gateway={{ submit }} navigate={navigate} />);
  const user = await completeForm();
  await user.click(screen.getByRole("button", { name: /send message/i }));
  await screen.findByText("Check this email address.", { selector: "p" });
  expect(screen.getByLabelText(/^email/i)).not.toHaveAttribute("readonly");
  await user.clear(screen.getByLabelText(/^email/i));
  await user.type(screen.getByLabelText(/^email/i), "corrected@example.com");
  await user.click(screen.getByRole("button", { name: /send message/i }));
  await waitFor(() => expect(navigate).toHaveBeenCalled());
  expect(submit.mock.calls[1][0].email).toBe("corrected@example.com");
});
