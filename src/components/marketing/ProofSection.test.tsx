import { render, screen } from "@testing-library/react";
import { ProofSection } from "./ProofSection";

it("renders no claim when proof is hidden", () => {
  const { container } = render(<ProofSection proof={{ status: "hidden" }} />);

  expect(container).toBeEmptyDOMElement();
});

it("renders no shell when a published proof payload has no records", () => {
  const { container } = render(<ProofSection proof={{ status: "published", testimonials: [], trustItems: [] }} />);

  expect(container).toBeEmptyDOMElement();
});

it("renders only published proof records", () => {
  render(
    <ProofSection
      proof={{
        status: "published",
        testimonials: [{ quote: "The handoff was clear.", customerName: "A venue team", sortOrder: 10 }],
        trustItems: [{ kind: "procedure", title: "Key handling", description: "Keys are tracked during handoff.", sortOrder: 10 }],
      }}
    />,
  );

  expect(screen.getByRole("heading", { name: /published details/i })).toBeInTheDocument();
  expect(screen.getByText(/the handoff was clear/i)).toBeInTheDocument();
  expect(screen.getByText(/key handling/i)).toBeInTheDocument();
});

it("does not render an empty trust list for published proof with testimonials only", () => {
  render(
    <ProofSection
      proof={{ status: "published", testimonials: [{ quote: "The handoff was clear.", customerName: "A venue team", sortOrder: 10 }], trustItems: [] }}
    />,
  );

  expect(screen.queryByRole("list")).not.toBeInTheDocument();
});
