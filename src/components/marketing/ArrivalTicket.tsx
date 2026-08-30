import type { ProcessStep, SiteSettings } from "../../content/types";

export function ArrivalTicket({ settings, steps }: { readonly settings: SiteSettings; readonly steps: readonly ProcessStep[] }) {
  const first = steps.at(0)?.title;
  const last = steps.at(-1)?.title;

  return (
    <article className="arrival-ticket" aria-label="Arrival ticket">
      <div className="arrival-ticket__topline">
        <span>Claim ticket</span>
        <strong>001</strong>
      </div>
      <div className="arrival-ticket__body">
        <p className="eyebrow">Guest arrival</p>
        <h2>One clear handoff, from curb to return.</h2>
        <dl>
          <div><dt>Service area</dt><dd>{settings.primaryServiceAreaSummary}</dd></div>
          {first && last ? <div><dt>Route</dt><dd>{first} → {last}</dd></div> : null}
          <div><dt>Next step</dt><dd>Request a quote</dd></div>
        </dl>
      </div>
      <div className="arrival-ticket__route" aria-hidden="true"><span /><span /><span /></div>
      <p className="arrival-ticket__stub">KEEP THIS CLAIM WITH YOUR ARRIVAL PLAN</p>
    </article>
  );
}
