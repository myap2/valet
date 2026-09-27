import type { Metadata } from "next";
import { CallToAction } from "../../../components/marketing/CallToAction";
import { MarketingPhoto } from "../../../components/marketing/MarketingPhoto";
import { ProofSection } from "../../../components/marketing/ProofSection";
import { SectionHeading } from "../../../components/marketing/SectionHeading";
import { loadSiteContent } from "../../../content/load.server";
import { saintGeorgeRedRockPhoto } from "../../../content/media";
import { marketingMetadata } from "../../route-metadata";

export const metadata: Metadata = marketingMetadata("/about", "About");

export default async function AboutPage() {
  const content = await loadSiteContent();
  return (
    <>
      <section className="page-intro site-shell">
        <SectionHeading as="h1" eyebrow={`About ${content.settings.companyName}`} title="Built around a clear guest handoff">
          <p>{content.settings.aboutIntro}</p>
        </SectionHeading>
      </section>
      <div className="site-shell photo-band">
        <MarketingPhoto {...saintGeorgeRedRockPhoto} />
      </div>
      <section className="content-section site-shell principles" aria-labelledby="principles-heading">
        <h2 id="principles-heading">Operating principles</h2>
        <ul>
          <li>Start with the venue details that affect arrival and retrieval.</li>
          <li>Keep the guest handoff and parking plan understandable for the people on site.</li>
          <li>Confirm availability, pricing, and service arrangements with you before an event is booked.</li>
        </ul>
      </section>
      <div className="site-shell"><ProofSection proof={content.proof} /></div>
      <div className="site-shell"><CallToAction settings={content.settings} title="Discuss your arrival plan" /></div>
    </>
  );
}
