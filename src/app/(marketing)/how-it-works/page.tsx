import type { Metadata } from "next";
import { ArrivalPath } from "../../../components/marketing/ArrivalPath";
import { CallToAction } from "../../../components/marketing/CallToAction";
import { FaqList } from "../../../components/marketing/FaqList";
import { MarketingPhoto } from "../../../components/marketing/MarketingPhoto";
import { SectionHeading } from "../../../components/marketing/SectionHeading";
import { loadSiteContent } from "../../../content/load.server";
import { valetParkingPhoto } from "../../../content/media";
import { marketingMetadata } from "../../route-metadata";

export const metadata: Metadata = marketingMetadata("/how-it-works", "How it works");

export default async function HowItWorksPage() {
  const content = await loadSiteContent();
  return (
    <>
      <section className="page-intro site-shell">
        <SectionHeading as="h1" eyebrow="Arrival path" title="A shared plan for arrival, handoff, and return">
          <p>{content.settings.processIntro}</p>
        </SectionHeading>
      </section>
      <div className="site-shell photo-band">
        <MarketingPhoto {...valetParkingPhoto} />
      </div>
      {content.processSteps.length > 0 ? <section className="content-section site-shell"><ArrivalPath steps={content.processSteps} headingLevel={2} /></section> : null}
      <section className="content-section site-shell procedure-section">
        <SectionHeading eyebrow="Key handling" title="Confirm the handoff details before service">
          <p>When you call or send a message, describe the parking arrangement, retrieval flow, and contacts available at the location. The service plan can then reflect the details you provide.</p>
        </SectionHeading>
        <SectionHeading eyebrow="Incident reporting" title="Record details promptly">
          <p>If an incident occurs, document the known condition and contact details promptly. {content.settings.companyName} can review the report and determine the next conversation with the venue.</p>
        </SectionHeading>
      </section>
      {content.faqs.length > 0 ? <section id="faq" className="content-section site-shell" aria-labelledby="faq-heading">
        <SectionHeading id="faq-heading" eyebrow="Questions" title="Common questions" />
        <FaqList faqs={content.faqs} />
      </section> : null}
      <div className="site-shell"><CallToAction settings={content.settings} title="Start with the arrival details" /></div>
    </>
  );
}
