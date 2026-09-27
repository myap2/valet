import { render, screen } from "@testing-library/react";

import { fallbackContent } from "../../content/defaults";
import { ArrivalTicket } from "./ArrivalTicket";

it("uses the claim ticket as the valet handoff visual", () => {
  render(<ArrivalTicket settings={fallbackContent.settings} />);

  const ticket = screen.getByRole("article", { name: /valet claim ticket/i });
  expect(ticket.querySelector("img")).toBeNull();
  expect(ticket).toHaveTextContent("Red Rock Valet");
  expect(ticket).toHaveTextContent(/car drop-off/i);
  expect(ticket).toHaveTextContent(/key handoff/i);
  expect(ticket).toHaveTextContent(/vehicle return/i);
});
