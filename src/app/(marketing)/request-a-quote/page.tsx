import type { Metadata } from "next";
import { getPublishedContact } from "../../../components/site/contact";
import { loadSiteContent } from "../../../content/load.server";

export const metadata: Metadata = { title: "Request a quote" };

export default async function RequestQuotePage() {
  const { settings } = await loadSiteContent();
  const contact = getPublishedContact(settings);

  return (
    <article className="interim-page site-shell reading-shell">
      <p className="eyebrow">Quote request</p>
      <h1>Request a quote</h1>
      <p className="interim-page__status" role="status">Form setup is in progress. This page does not collect or send information yet.</p>
      <h2>What the form will ask for</h2>
      <ul>
        <li>Your contact details and event or venue address.</li>
        <li>Service type, date, timing, and expected guest or vehicle count.</li>
        <li>Parking information and any details that shape the arrival handoff.</li>
      </ul>
      {contact ? <p>For current contact options, call <a href={`tel:${contact.phone}`}>{settings.phoneDisplay}</a> or email <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p> : <p>Contact setup is needed before phone and email links can be published.</p>}
    </article>
  );
}
