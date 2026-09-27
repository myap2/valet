import type { Metadata } from "next";
import { CallToAction } from "../../../components/marketing/CallToAction";
import { ProofSection } from "../../../components/marketing/ProofSection";
import { SectionHeading } from "../../../components/marketing/SectionHeading";
import { loadSiteContent } from "../../../content/load.server";
import { marketingMetadata } from "../../route-metadata";

export const metadata: Metadata = marketingMetadata("/about", "About");

export default async function AboutPage() {
  const content = await loadSiteContent();
  return (
    <>
      <section className="page-intro site-shell">
        <SectionHeading as="h1" eyebrow={`About ${content.settings.companyName}`} title="We handle the parking. You welcome your guests.">
          <p>{content.settings.aboutIntro}</p>
        </SectionHeading>
      </section>
      <section className="content-section site-shell principles" aria-labelledby="principles-heading">
        <h2 id="principles-heading">What we plan with you</h2>
        <ul>
          <li>Where guests will drop off their vehicles and where attendants will park them.</li>
          <li>When attendants are needed, how many vehicles to expect, and where guests will collect them.</li>
          <li>Availability, pricing, and service arrangements before your event is booked.</li>
        </ul>
      </section>
      <div className="site-shell"><ProofSection proof={content.proof} /></div>
      <div className="site-shell"><CallToAction settings={content.settings} title="Request valet service for your event or venue" /></div>
    </>
  );
}
