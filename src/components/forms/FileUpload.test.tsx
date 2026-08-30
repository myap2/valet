import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { FileUpload } from "./FileUpload";

it("rejects a fourth attachment before upload", async () => {
  const user = userEvent.setup({ applyAccept: false });
  const files = ["one.pdf", "two.pdf", "three.pdf", "four.pdf"].map(
    (name) => new File(["map"], name, { type: "application/pdf" }),
  );

  render(<FileUpload value={[]} onChange={vi.fn()} />);
  await user.upload(screen.getByLabelText(/parking photos or map/i), files);

  expect(screen.getByRole("alert")).toHaveTextContent(/up to 3 files/i);
});

it("keeps valid files when a selected file has an unsupported type", async () => {
  const user = userEvent.setup({ applyAccept: false });
  const onChange = vi.fn();
  render(<FileUpload value={[]} onChange={onChange} />);

  await user.upload(screen.getByLabelText(/parking photos or map/i), [
    new File(["map"], "parking.pdf", { type: "application/pdf" }),
    new File(["archive"], "parking.zip", { type: "application/zip" }),
  ]);

  expect(onChange).toHaveBeenCalledWith([expect.objectContaining({ name: "parking.pdf" })]);
  expect(screen.getByRole("alert")).toHaveTextContent(/JPG, PNG, WebP, or PDF/i);
});
