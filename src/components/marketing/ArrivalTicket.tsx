import type { ProcessStep, SiteSettings } from "../../content/types";

export function ArrivalTicket({ settings, steps }: { readonly settings: SiteSettings; readonly steps: readonly ProcessStep[] }) {
  const first = steps.at(0)?.title;
  const last = steps.at(-1)?.title;

  return (
    <article className="arrival-ticket" aria-label="Valet claim ticket">
      <div className="arrival-ticket__topline">
        <span>Valet claim</span>
        <strong>001</strong>
      </div>
      <div className="arrival-ticket__body">
        <p className="eyebrow">Valet parking</p>
        <h2>Vehicle drop-off, key handoff, and vehicle return.</h2>
        <dl>
          <div><dt>Service area</dt><dd>{settings.primaryServiceAreaSummary}</dd></div>
          <div><dt>Vehicle drop-off</dt><dd>Guest vehicles arrive at the event or venue.</dd></div>
          <div><dt>Key handoff</dt><dd>Confirm the handoff details for the location.</dd></div>
          <div><dt>Vehicle return</dt><dd>Plan a clear return path for departing guests.</dd></div>
          {first && last ? <div><dt>Route</dt><dd>{first} → {last}</dd></div> : null}
          <div><dt>Next step</dt><dd>Request a valet quote</dd></div>
        </dl>
      </div>
      <div className="arrival-ticket__route" aria-hidden="true"><span /><span /><span /></div>
      <p className="arrival-ticket__stub">KEEP THIS VALET CLAIM WITH YOUR PARKING PLAN</p>
    </article>
  );
}
