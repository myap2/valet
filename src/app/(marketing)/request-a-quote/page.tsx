import type { Metadata } from "next";

import { QuoteForm } from "../../../features/quotes/QuoteForm";
import { getPublishedContact } from "../../../components/site/contact";
import { loadSiteContent } from "../../../content/load.server";
import { marketingMetadata } from "../../route-metadata";

export const metadata: Metadata = marketingMetadata("/request-a-quote", "Request a quote");

function todayInTimezone(timezone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts();
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "01";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export default async function RequestQuotePage() {
  const content = await loadSiteContent();
  const published = getPublishedContact(content.settings);
  const contact = published ? { ...published, phoneDisplay: content.settings.phoneDisplay } : undefined;

  return <>
    <div className="quote-page-intro site-shell reading-shell">
      <p className="eyebrow">Quote request</p>
      <h1>Request a quote</h1>
      <p role="status">Form setup is in progress: online submission is not connected yet, so this form will not send or store your request.</p>
    </div>
    <QuoteForm services={content.services} minimumDate={todayInTimezone(content.settings.businessTimezone)} contact={contact} />
  </>;
}
