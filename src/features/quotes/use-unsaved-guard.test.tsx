import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { useUnsavedGuard } from "../../components/forms/use-unsaved-guard";

function GuardHarness({ leave }: { leave: (href: string) => void }) {
  const guard = useUnsavedGuard(true, leave);
  return <>
    <a href="/next?from=quote#overview" onClick={(event) => event.preventDefault()}>Internal route</a>
    <a href="#errors" onClick={(event) => event.preventDefault()}>Error summary</a>
    <a href="/new-tab" target="_blank" onClick={(event) => event.preventDefault()}>New tab</a>
    <output>{guard.guardOpen ? "guard open" : "guard closed"}</output>
    <button type="button" onClick={guard.discard}>Discard</button>
  </>;
}

it("guards internal route changes while allowing same-document and new-tab links", () => {
  const leave = vi.fn();
  window.history.replaceState({}, "", "/request-a-quote?source=ad#form");
  render(<GuardHarness leave={leave} />);

  fireEvent.click(screen.getByRole("link", { name: /error summary/i }));
  fireEvent.click(screen.getByRole("link", { name: /new tab/i }));
  expect(screen.getByText("guard closed")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("link", { name: /internal route/i }));
  expect(screen.getByText("guard open")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /discard/i }));
  expect(leave).toHaveBeenCalledWith("/next?from=quote#overview");
});
