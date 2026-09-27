import type { Metadata } from "next";
import Link from "next/link";
import { ArrivalPath } from "../../components/marketing/ArrivalPath";
import { ArrivalTicket } from "../../components/marketing/ArrivalTicket";
import { CallToAction } from "../../components/marketing/CallToAction";
import { FaqList } from "../../components/marketing/FaqList";
import { MarketingPhoto } from "../../components/marketing/MarketingPhoto";
import { ProofSection } from "../../components/marketing/ProofSection";
import { SectionHeading } from "../../components/marketing/SectionHeading";
import { ServiceCard } from "../../components/marketing/ServiceCard";
import { getPublishedContact } from "../../components/site/contact";
import { fallbackContent } from "../../content/defaults";
import { loadSiteContent } from "../../content/load.server";
import { saintGeorgeRedRockPhoto, valetParkingPhoto } from "../../content/media";
import { marketingMetadata } from "../route-metadata";

export const metadata: Metadata = marketingMetadata("/", "Professional valet parking for events and venues");

export default async function HomePage() {
  const content = await loadSiteContent();
  const { settings } = content;
  const contact = getPublishedContact(settings);
  const headline = settings.homepageHeadline?.trim() || fallbackContent.settings.homepageHeadline;
  const homepageBody = settings.homepageBody?.trim();
  const servicePreview = content.services.slice(0, 3);
  const faqPreview = content.faqs.slice(0, 4);

  return (
    <>
      <section className="hero site-shell">
        <div className="hero__copy">
          <p className="eyebrow">Professional valet parking</p>
          <h1>{headline}</h1>
          {homepageBody ? <p className="hero__body">{homepageBody}</p> : null}
          <div className="hero__actions">
            <Link className="button button--solid button--brand" href="/contact">Contact us</Link>
            {contact ? <a className="button button--outline button--neutral" href={`tel:${contact.phone}`}>Call now</a> : <span className="setup-guidance">Call setup is needed before this action can be published.</span>}
          </div>
        </div>
        <ArrivalTicket settings={settings} />
      </section>

      <div className="site-shell photo-band">
        <MarketingPhoto {...valetParkingPhoto} />
      </div>

      {servicePreview.length > 0 ? <section className="content-section site-shell" aria-labelledby="service-preview-heading">
        <SectionHeading id="service-preview-heading" eyebrow="Service types" title="Valet parking services">
          {settings.servicesIntro?.trim() ? <p>{settings.servicesIntro}</p> : null}
        </SectionHeading>
        <div className="service-grid">
          {servicePreview.map((service) => <ServiceCard key={service.slug} service={service} />)}
        </div>
        <Link className="text-link" href="/services">See all services <span aria-hidden="true">→</span></Link>
      </section> : null}

      {content.processSteps.length > 0 ? <section className="content-section path-section site-shell" aria-labelledby="process-heading">
        <SectionHeading id="process-heading" eyebrow="Valet parking process" title="How valet parking works">
          {settings.processIntro?.trim() ? <p>{settings.processIntro}</p> : null}
        </SectionHeading>
        <ArrivalPath steps={content.processSteps} />
      </section> : null}

      <section className="content-section site-shell procedure-section" aria-labelledby="procedure-heading">
        <SectionHeading id="procedure-heading" eyebrow="Operational notes" title="Keys and incident notes">
          <p>Share the handoff details your location already requires when you call or send a message. Confirm key handling, retrieval instructions, and where incident notes should be directed before service begins.</p>
        </SectionHeading>
        <p className="procedure-note">For damage or an incident, document the condition and contact details promptly so {settings.companyName} can review the report with the venue.</p>
      </section>

      {content.serviceAreas.length > 0 ? <section className="content-section service-area-section" aria-labelledby="area-heading">
        <div className="site-shell">
          <SectionHeading id="area-heading" eyebrow="Coverage" title="Service area">
            <p>{settings.primaryServiceAreaSummary}. Out-of-area requests are still welcome for review.</p>
          </SectionHeading>
          <MarketingPhoto {...saintGeorgeRedRockPhoto} />
          <ul className="service-area-list">
            {content.serviceAreas.map((area) => <li key={`${area.sortOrder}-${area.name}`}><strong>{area.name}</strong>{area.description ? <span>{area.description}</span> : null}</li>)}
          </ul>
        </div>
      </section> : null}

      {faqPreview.length > 0 ? <section className="content-section site-shell" aria-labelledby="faq-heading">
        <SectionHeading id="faq-heading" eyebrow="Before you request" title="Common questions" />
        <FaqList faqs={faqPreview} />
        <Link className="text-link" href="/how-it-works#faq">Read the full process <span aria-hidden="true">→</span></Link>
      </section> : null}

      {content.proof.status === "published" && (content.proof.testimonials.length > 0 || content.proof.trustItems.length > 0) ? <div className="site-shell"><ProofSection proof={content.proof} /></div> : null}
      <div className="site-shell"><CallToAction settings={settings} title="Plan the arrival handoff"><p>Call or send a message with the location, timing, and parking details you know today.</p></CallToAction></div>
    </>
  );
}
