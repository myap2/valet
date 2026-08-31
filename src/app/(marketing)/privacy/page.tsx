import type { Metadata } from "next";
import { SectionHeading } from "../../../components/marketing/SectionHeading";
import { loadSiteContent } from "../../../content/load.server";
import { marketingMetadata } from "../../route-metadata";

export const metadata: Metadata = marketingMetadata("/privacy", "Privacy");

export default async function PrivacyPage() {
  const { settings } = await loadSiteContent();
  return (
    <article className="privacy-page site-shell reading-shell">
      {settings.isPlaceholderBranding ? <aside className="privacy-notice" role="status"><strong>Draft privacy notice</strong><span>This placeholder must be reviewed and replaced before a production launch.</span></aside> : null}
      <SectionHeading as="h1" eyebrow="Privacy" title="Privacy information" />
      <p>This page will describe how the company handles website and inquiry information after the business owner provides reviewed policy text.</p>
      <p>Do not rely on this draft as a published privacy policy.</p>
    </article>
  );
}
