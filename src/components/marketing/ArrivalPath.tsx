import type { ProcessStep } from "../../content/types";

export function ArrivalPath({ steps, headingLevel = 3 }: { readonly steps: readonly ProcessStep[]; readonly headingLevel?: 2 | 3 }) {
  const Heading = `h${headingLevel}` as const;
  return (
    <ol className="arrival-path" aria-label="Arrival process">
      {steps.map((step, index) => (
        <li key={`${step.sortOrder}-${step.title}`}>
          <span className="arrival-path__number" aria-hidden="true">{index + 1}</span>
          <div>
            <Heading>{step.title}</Heading>
            <p>{step.description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
