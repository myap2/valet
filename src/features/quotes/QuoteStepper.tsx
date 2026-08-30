"use client";

import type { QuoteStep } from "./types";

const stepLabels: Record<QuoteStep, string> = { contact: "Contact and service", schedule: "Schedule and scale", parking: "Parking and details", review: "Review request" };
export const quoteSteps: QuoteStep[] = ["contact", "schedule", "parking", "review"];

export function QuoteStepper({ step, onStep }: { step: QuoteStep; onStep(step: QuoteStep): void }) {
  const index = quoteSteps.indexOf(step);
  return <ol className="quote-stepper" aria-label="Quote request steps">{quoteSteps.map((item, candidate) => <li key={item} data-complete={candidate < index || undefined}>{candidate < index ? <button type="button" onClick={() => onStep(item)}>Step {candidate + 1}: {stepLabels[item]}</button> : <span aria-current={item === step ? "step" : undefined}>Step {candidate + 1}: {stepLabels[item]}</span>}</li>)}</ol>;
}

export function quoteStepLabel(step: QuoteStep) { return stepLabels[step]; }
