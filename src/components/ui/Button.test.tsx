import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ActionLink, Button } from "./Button";

it("exposes a stable, disabled busy state", async () => {
  const onClick = vi.fn();

  render(<Button busy onClick={onClick}>Request a quote</Button>);

  const button = screen.getByRole("button", { name: /request a quote/i });
  expect(button).toBeDisabled();
  expect(button).toHaveAttribute("aria-busy", "true");

  await userEvent.click(button);

  expect(onClick).not.toHaveBeenCalled();
});

it("keeps an enabled action link operable", async () => {
  const onClick = vi.fn();
  const user = userEvent.setup();

  render(<ActionLink href="#quote" onClick={onClick}>Request a quote</ActionLink>);

  const link = screen.getByRole("link", { name: /request a quote/i });
  expect(link).toHaveAttribute("href", "#quote");
  expect(link).not.toHaveAttribute("data-disabled");

  await user.click(link);

  expect(onClick).toHaveBeenCalledTimes(1);
});

it("makes a disabled action link non-interactive", async () => {
  const onClick = vi.fn();
  const user = userEvent.setup();

  render(<ActionLink href="#quote" disabled onClick={onClick}>Request a quote</ActionLink>);

  const link = screen.getByText(/request a quote/i);
  expect(link).toHaveAttribute("aria-disabled", "true");
  expect(link).toHaveAttribute("data-disabled");
  expect(link).not.toHaveAttribute("href");
  expect(link).toHaveAttribute("tabindex", "-1");

  await user.click(link);

  expect(onClick).not.toHaveBeenCalled();
});

it("makes a busy action link non-interactive and exposes its state", async () => {
  const onClick = vi.fn();
  const user = userEvent.setup();

  render(<ActionLink href="#quote" busy onClick={onClick}>Request a quote</ActionLink>);

  const link = screen.getByText(/request a quote/i);
  expect(link).toHaveAttribute("aria-disabled", "true");
  expect(link).toHaveAttribute("aria-busy", "true");
  expect(link).toHaveAttribute("data-disabled");
  expect(link).not.toHaveAttribute("href");

  await user.click(link);

  expect(onClick).not.toHaveBeenCalled();
});
