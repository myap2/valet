import { render, screen } from "@testing-library/react";

import { fallbackContent } from "../../content/defaults";
import { ArrivalTicket } from "./ArrivalTicket";

it("uses the valet handoff photograph as the claim-ticket visual", () => {
  render(<ArrivalTicket settings={fallbackContent.settings} />);

  const photo = screen.getByRole("img", { name: /valet attendant exchanging car keys and a claim ticket beside a sedan/i });
  expect(photo).toHaveAttribute("src", expect.stringContaining("valet-handoff.png"));
  expect(screen.getByText(/car drop-off/i)).toBeInTheDocument();
  expect(screen.getByText(/key handoff/i)).toBeInTheDocument();
  expect(screen.getByText(/vehicle return/i)).toBeInTheDocument();
});
