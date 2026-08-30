import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";

import { QuoteThankYou } from "./QuoteThankYou";

beforeEach(() => window.sessionStorage.clear());

it("does not claim a direct thank-you visit was submitted", () => {
  render(<QuoteThankYou reference="Q-2030-06-12" />);

  expect(screen.getByRole("heading", { name: /can.t confirm a quote request/i })).toBeInTheDocument();
  expect(screen.queryByText(/request received/i)).not.toBeInTheDocument();
});

it("confirms only the same-tab marker created after gateway success", async () => {
  window.sessionStorage.setItem("quote-success:Q-2030-06-12", "1");
  render(<QuoteThankYou reference="Q-2030-06-12" />);

  await waitFor(() => expect(screen.getByRole("heading", { name: /thank you for your request/i })).toBeInTheDocument());
  expect(screen.getByText("Q-2030-06-12")).toBeInTheDocument();
  expect(window.sessionStorage.getItem("quote-success:Q-2030-06-12")).toBeNull();
});
