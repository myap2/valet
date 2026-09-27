import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { COMPANY_NAME } from "../content/defaults";
import GlobalError from "./global-error";

describe("GlobalError", () => {
  it("renders a titled recovery document without exposing the error", () => {
    const reset = vi.fn();
    render(<GlobalError error={new Error("private backend detail")} reset={reset} />);

    expect(document.title).toBe(`Temporary page issue | ${COMPANY_NAME}`);
    expect(screen.getByRole("heading", { name: /could not load this page/i })).toBeVisible();
    const eyebrow = screen.getByText("Temporary route issue");
    expect(getComputedStyle(eyebrow).textTransform).toBe("uppercase");
    expect(screen.queryByText(/private backend detail/i)).not.toBeInTheDocument();
  });
});
