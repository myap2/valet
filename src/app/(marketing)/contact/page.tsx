import type { Metadata } from "next";

import { ContactForm } from "../../../features/contact/ContactForm";
import { getPublishedContact } from "../../../components/site/contact";
import { loadSiteContent } from "../../../content/load.server";
import { marketingMetadata } from "../../route-metadata";

export const metadata: Metadata = marketingMetadata("/contact", "Contact");

export default async function ContactPage() {
  const { settings } = await loadSiteContent();
  const contact = getPublishedContact(settings);

  return (
    <section className="contact-page site-shell">
      <header className="contact-page__intro">
        <p className="eyebrow">Arrival desk / contact</p>
        <h1>Contact</h1>
        <p>Tell us what you’re planning. We’ll follow up with next steps and quote details for your event or venue.</p>
        {contact ? (
          <div className="contact-page__actions">
            <a className="button button--outline button--neutral" href={`tel:${contact.phone}`}>Call</a>
            <a className="button button--outline button--neutral" href={`mailto:${contact.email}`}>Email</a>
          </div>
        ) : (
          <p className="contact-page__setup" role="status">Contact setup is needed before phone and email options can be published.</p>
        )}
      </header>
      <ContactForm />
    </section>
  );
}
