import Link from "next/link";
import type { Metadata } from "next";

import { getPublishedContact } from "../../../../components/site/contact";
import { loadSiteContent } from "../../../../content/load.server";

export const metadata: Metadata = { title: "Quote request received" };

export default async function QuoteThankYouPage({ searchParams }: { searchParams: Promise<{ reference?: string }> }) {
  const [{ reference }, { settings }] = await Promise.all([searchParams, loadSiteContent()]);
  const contact = getPublishedContact(settings);
  return <main className="quote-thank-you site-shell reading-shell"><p className="eyebrow">Request received</p><h1>Thank you for your request.</h1><p>Your reference is <strong>{reference || "Unavailable"}</strong>. Keep it for your records; it is not an access code.</p><div className="quote-thank-you__actions"><Link className="button button--solid button--brand" href="/">Home</Link>{contact ? <a className="button button--outline button--neutral" href={`tel:${contact.phone}`}>Call</a> : null}<Link className="button button--outline button--neutral" href="/contact">Contact</Link></div></main>;
}
