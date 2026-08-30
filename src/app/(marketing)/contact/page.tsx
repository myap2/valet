import type { Metadata } from "next";
import { getPublishedContact } from "../../../components/site/contact";
import { loadSiteContent } from "../../../content/load.server";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  const { settings } = await loadSiteContent();
  const contact = getPublishedContact(settings);

  return (
    <article className="interim-page site-shell reading-shell">
      <p className="eyebrow">Contact</p>
      <h1>Contact</h1>
      <p className="interim-page__status" role="status">Form setup is in progress. This page does not collect or send information yet.</p>
      <h2>What the form will ask for</h2>
      <ul>
        <li>Your name and the best email or phone number to use.</li>
        <li>The question or arrival detail you want the company to review.</li>
      </ul>
      {contact ? <p>For current contact options, call <a href={`tel:${contact.phone}`}>{settings.phoneDisplay}</a> or email <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p> : <p>Contact setup is needed before phone and email links can be published.</p>}
    </article>
  );
}
