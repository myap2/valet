import type { Metadata } from "next";

import { SectionHeading } from "../../../components/marketing/SectionHeading";
import { loadSiteContent } from "../../../content/load.server";
import { marketingMetadata } from "../../route-metadata";

export const metadata: Metadata = marketingMetadata("/privacy", "Privacy Policy");

export default async function PrivacyPage() {
  const { settings } = await loadSiteContent();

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
          When you request a quote or contact {settings.companyName}, we collect the personal information you voluntarily provide, including your name, email address, phone number, and details regarding your event or venue parking needs.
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
          {settings.companyName} does not sell, rent, or trade your personal information to third parties. We only share information with trusted service providers necessary to operate our business (such as transactional email providers and secure hosting infrastructure) or when required by applicable law. Inquiries and contact records are retained only as long as necessary to fulfill business operations and service agreements.
        </p>
      </section>

      <section>
        <h2>Data Security</h2>
        <p>
          We implement industry-standard administrative and technical security measures—including encrypted HTTPS communication, secure server infrastructure, and restricted database access—to protect your personal information from unauthorized access or disclosure.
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
