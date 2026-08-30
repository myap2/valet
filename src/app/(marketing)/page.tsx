import type { Metadata } from "next";
import Link from "next/link";
import { ArrivalPath } from "../../components/marketing/ArrivalPath";
import { ArrivalTicket } from "../../components/marketing/ArrivalTicket";
import { CallToAction } from "../../components/marketing/CallToAction";
import { FaqList } from "../../components/marketing/FaqList";
import { ProofSection } from "../../components/marketing/ProofSection";
import { SectionHeading } from "../../components/marketing/SectionHeading";
import { ServiceCard } from "../../components/marketing/ServiceCard";
import { getPublishedContact } from "../../components/site/contact";
import { loadSiteContent } from "../../content/load.server";

export const metadata: Metadata = { title: "Valet service for organized guest arrivals" };

export default async function HomePage() {
  const content = await loadSiteContent();
  const { settings } = content;
  const contact = getPublishedContact(settings);

  return (
    <>
      <section className="hero site-shell">
        <div className="hero__copy">
          <p className="eyebrow">Guest arrival operations</p>
          <h1>{settings.homepageHeadline}</h1>
          <p className="hero__body">{settings.homepageBody}</p>
          <div className="hero__actions">
            <Link className="button button--solid button--brand" href="/request-a-quote">Request a quote</Link>
            {contact ? <a className="button button--outline button--neutral" href={`tel:${contact.phone}`}>Call now</a> : <span className="setup-guidance">Call setup is needed before this action can be published.</span>}
          </div>
        </div>
        <ArrivalTicket settings={settings} steps={content.processSteps} />
      </section>

      <section className="content-section site-shell" aria-labelledby="service-preview-heading">
        <SectionHeading id="service-preview-heading" eyebrow="Service types" title="Services for arrival operations">
          <p>{settings.servicesIntro}</p>
        </SectionHeading>
        <div className="service-grid">
          {content.services.slice(0, 3).map((service) => <ServiceCard key={service.slug} service={service} />)}
        </div>
        <Link className="text-link" href="/services">See all services <span aria-hidden="true">→</span></Link>
      </section>

      <section className="content-section path-section site-shell" aria-labelledby="process-heading">
        <SectionHeading id="process-heading" eyebrow="Arrival path" title="How the arrival plan moves">
          <p>{settings.processIntro}</p>
        </SectionHeading>
        <ArrivalPath steps={content.processSteps} />
      </section>

      <section className="content-section site-shell procedure-section" aria-labelledby="procedure-heading">
        <SectionHeading id="procedure-heading" eyebrow="Operational notes" title="Keys and incident notes">
          <p>Use the quote request to share the handoff details your location already requires. Confirm key handling, retrieval instructions, and where incident notes should be directed before service begins.</p>
        </SectionHeading>
        <p className="procedure-note">For damage or an incident, document the condition and contact details promptly so the company can review the report with the venue.</p>
      </section>

      <section className="content-section service-area-section" aria-labelledby="area-heading">
        <div className="site-shell">
          <SectionHeading id="area-heading" eyebrow="Coverage" title="Service area">
            <p>{settings.primaryServiceAreaSummary}. Out-of-area requests are still welcome for review.</p>
          </SectionHeading>
          <ul className="service-area-list">
            {content.serviceAreas.map((area) => <li key={`${area.sortOrder}-${area.name}`}><strong>{area.name}</strong>{area.description ? <span>{area.description}</span> : null}</li>)}
          </ul>
        </div>
      </section>

      <section className="content-section site-shell" aria-labelledby="faq-heading">
        <SectionHeading id="faq-heading" eyebrow="Before you request" title="Common questions" />
        <FaqList faqs={content.faqs.slice(0, 4)} />
        <Link className="text-link" href="/how-it-works#faq">Read the full process <span aria-hidden="true">→</span></Link>
      </section>

      <div className="site-shell"><ProofSection proof={content.proof} /></div>
      <div className="site-shell"><CallToAction settings={settings} title="Plan the arrival handoff"><p>Tell us the location, timing, expected vehicle count, and parking details you know today.</p></CallToAction></div>
    </>
  );
}
