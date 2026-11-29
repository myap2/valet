import type { Metadata } from "next";

import { SectionHeading } from "../../../components/marketing/SectionHeading";
import { loadSiteContent } from "../../../content/load.server";
import { marketingMetadata } from "../../route-metadata";

export const metadata: Metadata = marketingMetadata("/privacy", "Privacy Policy");

export default async function PrivacyPage() {
  const { settings } = await loadSiteContent();
  const emailMode = process.env.NEXT_PUBLIC_CONTACT_MODE === "email";

  return (
    <article className="privacy-page site-shell reading-shell">
      {settings.isPlaceholderBranding ? (
        <aside className="privacy-notice" role="status">
          <strong>Draft privacy notice</strong>
          <span>This placeholder must be reviewed and replaced before a production launch.</span>
        </aside>
      ) : null}
      <SectionHeading as="h1" eyebrow="Privacy & Security" title="Privacy Policy" />

      <section>
        <h2>Information We Collect</h2>
        <p>
          When you contact {settings.companyName}, we collect the name, email address, phone number, and message you provide. {emailMode ? "The inquiry composer keeps your details in this browser. Opening an email draft hands those details to your chosen email application; you must send it yourself. GitHub Pages may retain website access logs." : "The website processes your IP address to limit repeated submissions and stores a hashed value for that purpose. Hosting providers may also retain access logs."}
        </p>
      </section>

      <section>
        <h2>How We Use Your Information</h2>
        <p>
          We use the collected information solely to:
        </p>
        <ul>
          <li>Prepare and communicate event service proposals and pricing quotes.</li>
          <li>Coordinate logistics, parking access, and attendant staffing for scheduled services.</li>
          <li>Respond to questions and customer service inquiries.</li>
        </ul>
      </section>

      <section>
        <h2>Information Sharing & Retention</h2>
        <p>
          {emailMode ? "Email inquiries are handled by your email provider and our Gmail inbox. The website does not store inquiries in a database or send automatic confirmation emails. GitHub Pages hosts the website." : "Requests are stored in our private database through Supabase. Resend processes request notifications and confirmation emails, and our team receives notifications in Gmail. Our website host also processes information needed to serve the site."} We use these providers to respond to requests and operate the service. Inquiries and related emails are retained for follow-up and service administration; contact us to ask about or request deletion of your information.
        </p>
      </section>

      <section>
        <h2>Data Security</h2>
        <p>
          {emailMode ? "The website uses HTTPS. Email delivery and security depend on the email services used. Please do not include payment details or other sensitive information in your inquiry. Details entered into the composer are not saved when you close or reload the page." : "The website uses HTTPS for information sent through the form, and request records are restricted to server-side access. The confirmation page uses a reference stored in your browser session; it does not display the message you submitted."}
        </p>
      </section>

      <section>
        <h2>Contact Us</h2>
        <p>
          If you have questions about this privacy policy or our handling of your information, please contact us at{" "}
          <a href={`mailto:${settings.email}`}>{settings.email}</a> or call{" "}
          <a href={`tel:${settings.phoneE164}`}>{settings.phoneDisplay}</a>.
        </p>
      </section>
    </article>
  );
}
