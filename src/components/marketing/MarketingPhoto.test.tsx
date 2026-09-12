import { render, screen } from "@testing-library/react";

import { valetParkingPhoto } from "../../content/media";
import { MarketingPhoto } from "./MarketingPhoto";

it("renders a captioned static marketing photo", () => {
  render(<MarketingPhoto {...valetParkingPhoto} />);

  expect(screen.getByRole("img", { name: valetParkingPhoto.alt })).toHaveAttribute(
    "src",
    expect.stringContaining(encodeURIComponent(valetParkingPhoto.src)),
  );
  expect(screen.getByText(valetParkingPhoto.caption)).toBeInTheDocument();
});
