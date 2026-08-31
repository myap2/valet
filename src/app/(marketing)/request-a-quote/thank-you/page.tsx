import type { Metadata } from "next";

import { getPublishedContact } from "../../../../components/site/contact";
import { loadSiteContent } from "../../../../content/load.server";
import { QuoteThankYou } from "../../../../features/quotes/QuoteThankYou";
import { statusMetadata } from "../../../route-metadata";

export const metadata: Metadata = statusMetadata("Quote request status");

export default async function QuoteThankYouPage({ searchParams }: { searchParams: Promise<{ reference?: string }> }) {
  const [{ reference }, { settings }] = await Promise.all([searchParams, loadSiteContent()]);
  const contact = getPublishedContact(settings);
  return <QuoteThankYou reference={reference} contact={contact ? { phone: contact.phone } : undefined} />;
}
