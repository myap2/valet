import type { ProcessStep } from "../../content/types";

export function ArrivalPath({ steps }: { readonly steps: readonly ProcessStep[] }) {
  return (
    <ol className="arrival-path" aria-label="Arrival process">
      {steps.map((step, index) => (
        <li key={`${step.sortOrder}-${step.title}`}>
          <span className="arrival-path__number" aria-hidden="true">{index + 1}</span>
          <div>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
