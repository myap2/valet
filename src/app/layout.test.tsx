import { render, screen } from "@testing-library/react";
import RootLayout from "./layout";

it("leaves page landmarks to route layouts while preserving the skip target", () => {
  render(<RootLayout><div>Route content</div></RootLayout>);

  expect(screen.getByRole("link", { name: /skip to content/i })).toHaveAttribute("href", "#main-content");
  expect(screen.queryByRole("main")).not.toBeInTheDocument();
});
