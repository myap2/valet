import Link from "next/link";
import type { ReactNode } from "react";
import type { SiteSettings } from "../../content/types";
import { getPublishedContact } from "../site/contact";

export function CallToAction({ settings, title, children }: { readonly settings: SiteSettings; readonly title: string; readonly children?: ReactNode }) {
  const contact = getPublishedContact(settings);

  return (
    <section className="call-to-action" aria-labelledby="cta-heading">
      <div>
        <p className="eyebrow">Start with the event details</p>
        <h2 id="cta-heading">{title}</h2>
        {children ? <div>{children}</div> : null}
      </div>
      <div className="call-to-action__actions">
        <Link className="button button--solid button--brand" href="/request-a-quote">Request a quote</Link>
        {contact ? (
          <>
            <a className="button button--outline button--neutral" href={`tel:${contact.phone}`}>Call</a>
            <a className="button button--outline button--neutral" href={`mailto:${contact.email}`}>Email</a>
          </>
        ) : (
          <>
            <span className="button button--outline button--neutral" aria-disabled="true">Call</span>
            <span className="button button--outline button--neutral" aria-disabled="true">Email</span>
            <p className="setup-guidance" role="status">Contact setup is needed before Call or Email links can be published.</p>
          </>
        )}
      </div>
    </section>
  );
}
