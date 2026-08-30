import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "./Button";

it("exposes a stable, disabled busy state", async () => {
  const onClick = vi.fn();

  render(<Button busy onClick={onClick}>Request a quote</Button>);

  const button = screen.getByRole("button", { name: /request a quote/i });
  expect(button).toBeDisabled();
  expect(button).toHaveAttribute("aria-busy", "true");

  await userEvent.click(button);

  expect(onClick).not.toHaveBeenCalled();
});
