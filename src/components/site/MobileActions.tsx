import Link from "next/link";
import type { SiteSettings } from "../../content/types";
import { getPublishedContact } from "./contact";

export function MobileActions({ settings }: { readonly settings: SiteSettings }) {
  const contact = getPublishedContact(settings);

  return (
    <aside className="mobile-actions" aria-label="Quick actions">
      <Link href="/request-a-quote">Quote</Link>
      {contact ? <a href={`tel:${contact.phone}`}>Call</a> : <div className="mobile-actions__unavailable"><span aria-disabled="true">Call</span><span className="visually-hidden" role="status">Contact setup is needed before calling can be published.</span></div>}
    </aside>
  );
}
