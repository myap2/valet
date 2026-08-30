import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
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

it("shows file details, deduplicates selections, and allows removal then reselection", async () => {
  const user = userEvent.setup({ applyAccept: false });
  const file = new File(["map"], "arrival-map.pdf", { type: "application/pdf" });
  function StatefulUpload() {
    const [files, setFiles] = useState<File[]>([]);
    return <FileUpload value={files} onChange={setFiles} />;
  }

  render(<StatefulUpload />);
  const input = screen.getByLabelText(/parking photos or map/i);
  await user.upload(input, file);
  expect(screen.getByText("arrival-map.pdf")).toBeInTheDocument();
  expect(screen.getByText(/application\/pdf/i)).toBeInTheDocument();
  await user.upload(input, file);
  expect(screen.getAllByText("arrival-map.pdf")).toHaveLength(1);
  await user.click(screen.getByRole("button", { name: /remove arrival-map.pdf/i }));
  expect(screen.queryByText("arrival-map.pdf")).not.toBeInTheDocument();
  await user.upload(input, file);
  expect(screen.getByText("arrival-map.pdf")).toBeInTheDocument();
});
