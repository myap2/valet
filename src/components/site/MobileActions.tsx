import Link from "next/link";
import type { SiteSettings } from "../../content/types";
import { getPublishedContact } from "./contact";

export function MobileActions({ settings }: { readonly settings: SiteSettings }) {
  const contact = getPublishedContact(settings);

  return (
    <aside className="mobile-actions" aria-label="Quick actions">
      <Link href="/contact">Request a quote</Link>
      {contact ? <a href={`tel:${contact.phone}`}>Call</a> : <div className="mobile-actions__unavailable"><span aria-disabled="true">Call</span><small className="mobile-actions__guidance" role="status">Contact setup needed</small></div>}
    </aside>
  );
}
