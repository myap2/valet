import { render, screen } from "@testing-library/react";
import { ServiceCard, resolveMarketingImagePath } from "./ServiceCard";

it("allows only known-safe app image paths", () => {
  expect(resolveMarketingImagePath("/marketing-media/arrival.webp")).toBe("/marketing-media/arrival.webp");
  expect(resolveMarketingImagePath("https://bucket.example/arrival.webp")).toBeUndefined();
  expect(resolveMarketingImagePath("/marketing-media/../private.webp")).toBeUndefined();
});

it("omits unsafe optional media without leaving an image shell", () => {
  const { container } = render(<ServiceCard headingLevel={2} service={{ id: "00000000-0000-4000-8000-000000000010", slug: "restaurants", name: "Restaurants", description: "Arrival support.", imagePath: "https://bucket.example/arrival.webp", sortOrder: 10 }} />);

  expect(screen.queryByRole("img")).not.toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 2, name: /restaurants/i })).toBeInTheDocument();
  expect(container.querySelector(".service-card__cue[aria-hidden='true'] svg")).toBeInTheDocument();
});
