import type { Metadata } from "next";
import { CallToAction } from "../../../components/marketing/CallToAction";
import { SectionHeading } from "../../../components/marketing/SectionHeading";
import { ServiceCard } from "../../../components/marketing/ServiceCard";
import { loadSiteContent } from "../../../content/load.server";
import { marketingMetadata } from "../../route-metadata";

export const metadata: Metadata = marketingMetadata("/services", "Services");

export default async function ServicesPage() {
  const content = await loadSiteContent();
  return (
    <>
      <section className="page-intro site-shell">
        <SectionHeading as="h1" eyebrow="Service types" title="Valet parking for events and local businesses">
          <p>{content.settings.servicesIntro}</p>
        </SectionHeading>
      </section>
      {content.services.length > 0 ? <section className="content-section site-shell" aria-label="Valet services">
        <div className="service-grid service-grid--all">
          {content.services.map((service) => <ServiceCard key={service.slug} service={service} headingLevel={2} />)}
        </div>
      </section> : null}
      <div className="site-shell"><CallToAction settings={content.settings} title="Request valet service for your event or venue" /></div>
    </>
  );
}
