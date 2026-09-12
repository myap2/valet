import type { SiteSettings } from "../../content/types";

export function ArrivalTicket({ settings }: { readonly settings: SiteSettings }) {
  return (
    <article className="arrival-ticket" aria-label="Valet claim ticket">
      <div className="arrival-ticket__topline">
        <span>Valet claim</span>
        <strong>001</strong>
      </div>
      <div className="arrival-ticket__body">
        <p className="eyebrow">{settings.shortName}</p>
        <h2>Car valet, from curb to return.</h2>
        <dl>
          <div><dt>Route</dt><dd>Car drop-off <span aria-hidden="true">→</span> key handoff <span aria-hidden="true">→</span> vehicle return</dd></div>
          <div><dt>Service area</dt><dd>{settings.primaryServiceAreaSummary}</dd></div>
          <div><dt>Next step</dt><dd>Call or send a message</dd></div>
        </dl>
      </div>
      <div className="arrival-ticket__route" aria-hidden="true"><span /><span /><span /></div>
      <p className="arrival-ticket__stub">KEEP THIS VALET CLAIM WITH YOUR PARKING PLAN</p>
    </article>
  );
}
