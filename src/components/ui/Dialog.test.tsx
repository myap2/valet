import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { Dialog } from "./Dialog";

it("opens modally, focuses its initial action, and restores the initiating control", () => {
  const trigger = document.createElement("button");
  trigger.textContent = "Open dialog";
  document.body.append(trigger);
  trigger.focus();
  const showModal = vi.fn(function (this: HTMLDialogElement) { this.setAttribute("open", ""); });
  const close = vi.fn(function (this: HTMLDialogElement) { this.removeAttribute("open"); });
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value: showModal });
  Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value: close });

  const { rerender } = render(<Dialog open title="Discard changes?" onClose={vi.fn()}><button data-dialog-initial-focus type="button" onClick={() => undefined}>Keep editing</button></Dialog>);
  expect(showModal).toHaveBeenCalled();
  expect(screen.getByRole("button", { name: /keep editing/i })).toHaveFocus();

  rerender(<Dialog open={false} title="Discard changes?" onClose={vi.fn()}><button data-dialog-initial-focus type="button" onClick={() => undefined}>Keep editing</button></Dialog>);
  expect(close).toHaveBeenCalled();
  expect(trigger).toHaveFocus();
  trigger.remove();
});
