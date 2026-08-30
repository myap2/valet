import type { Metadata } from "next";

import { QuoteForm } from "../../../features/quotes/QuoteForm";
import { getPublishedContact } from "../../../components/site/contact";
import { loadSiteContent } from "../../../content/load.server";

export const metadata: Metadata = { title: "Request a quote" };

export default async function RequestQuotePage() {
  const content = await loadSiteContent();
  const published = getPublishedContact(content.settings);
  const contact = published ? { ...published, phoneDisplay: content.settings.phoneDisplay } : undefined;

  return <main>
    <div className="quote-page-intro site-shell reading-shell">
      <p className="eyebrow">Quote request</p>
      <h1>Request a quote</h1>
      <p role="status">Form setup is in progress: online submission is not connected yet, so this form will not send or store your request.</p>
    </div>
    <QuoteForm services={content.services} contact={contact} />
  </main>;
}
