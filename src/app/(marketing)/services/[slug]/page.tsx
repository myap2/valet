import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CallToAction } from "../../../../components/marketing/CallToAction";
import { getServiceContent } from "../../../../content/services.server";
import { loadSiteContent } from "../../../../content/load.server";
import { servicePath } from "../../../../lib/seo/service-path";
import { marketingMetadata } from "../../../route-metadata";

export const revalidate = 300;

type ServicePageProps = { readonly params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const content = await loadSiteContent();
  return content.services.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const content = await getServiceContent(slug);
  if (!content) notFound();
  const { service } = content;
  return marketingMetadata(servicePath(service.slug), `${service.name} valet parking`, service.description);
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params;
  const content = await getServiceContent(slug);
  if (!content) notFound();
  const { service, settings } = content;

  return (
    <>
      <article className="page-intro site-shell reading-shell" aria-labelledby="service-title">
        <nav aria-label="Breadcrumb">
          <ol>
            <li><Link className="text-link" href="/">Home</Link></li>
            <li><Link className="text-link" href="/services">Services</Link></li>
            <li><span aria-current="page">{service.name}</span></li>
          </ol>
        </nav>
        <header>
          <p className="eyebrow">Valet parking services</p>
          <h1 id="service-title">{service.name} valet parking</h1>
        </header>
        <p>{service.description}</p>
        <section aria-labelledby="service-planning-title">
          <h2 id="service-planning-title">Request a quote for your location</h2>
          <p>We serve {settings.primaryServiceAreaSummary}. Include your date, venue or address, service hours, and estimated vehicle count in your request. If you know where vehicles can be parked, share that too.</p>
          <Link className="text-link" href="/how-it-works">How valet parking works</Link>
        </section>
      </article>
      <div className="site-shell"><CallToAction settings={settings} title="Request valet service for your event or venue" /></div>
    </>
  );
}
