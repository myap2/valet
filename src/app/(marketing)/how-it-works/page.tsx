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
        <SectionHeading as="h1" eyebrow="The guest experience" title="How our valet service works">
          <p>{content.settings.processIntro}</p>
        </SectionHeading>
      </section>
      <div className="site-shell photo-band">
        <MarketingPhoto {...valetParkingPhoto} />
      </div>
      {content.processSteps.length > 0 ? <section className="content-section site-shell"><ArrivalPath steps={content.processSteps} headingLevel={2} /></section> : null}
      <section className="content-section site-shell procedure-section">
        <SectionHeading eyebrow="Before your event" title="Choose the drop-off and parking locations">
          <p>Tell us where your event is taking place and what parking is available. We’ll review the drop-off point, parking area, and vehicle pickup location with you before confirming service.</p>
        </SectionHeading>
        <SectionHeading eyebrow="Service hours" title="Plan for both arrivals and departures">
          <p>Include the time guests are expected to arrive and when they are likely to leave. For recurring service, share the days and hours you need attendants at your venue.</p>
        </SectionHeading>
      </section>
      {content.faqs.length > 0 ? <section id="faq" className="content-section site-shell" aria-labelledby="faq-heading">
        <SectionHeading id="faq-heading" eyebrow="Questions" title="Common questions" />
        <FaqList faqs={content.faqs} />
      </section> : null}
      <div className="site-shell"><CallToAction settings={content.settings} title="Tell us where and when you need valet parking" /></div>
    </>
  );
}
