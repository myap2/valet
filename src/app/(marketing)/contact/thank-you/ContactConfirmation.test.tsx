import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";

import { ContactConfirmation } from "./ContactConfirmation";

beforeEach(() => sessionStorage.clear());

it("does not claim a direct thank-you visit sent a message", () => {
  render(<ContactConfirmation reference="VC-20300612-A1B2C3D4" />);
  expect(screen.getByRole("heading", { name: /can.t confirm a message/i })).toBeInTheDocument();
  expect(screen.queryByText(/message received/i)).not.toBeInTheDocument();
});

it("confirms only a same-tab marker and consumes it", async () => {
  sessionStorage.setItem("contact-success:VC-20300612-A1B2C3D4", "1");
  render(<ContactConfirmation reference="VC-20300612-A1B2C3D4" phone="+13035550123" />);
  await waitFor(() => expect(screen.getByRole("heading", { name: /thank you for contacting us/i })).toBeInTheDocument());
  expect(screen.getByRole("link", { name: /call/i })).toHaveAttribute("href", "tel:+13035550123");
  expect(sessionStorage.getItem("contact-success:VC-20300612-A1B2C3D4")).toBeNull();
});
