import Link from "next/link";
import type { SiteSettings } from "../../content/types";
import { getPublishedContact } from "./contact";

export function SiteFooter({ settings }: { readonly settings: SiteSettings }) {
  const contact = getPublishedContact(settings);

  return (
    <footer className="site-footer">
      <div className="site-shell site-footer__content">
        <div>
          <p className="eyebrow">Arrival operations</p>
          <p>{settings.companyName}</p>
          <p>{settings.primaryServiceAreaSummary}</p>
        </div>
        <div className="site-footer__contact" aria-label="Contact details">
          {contact ? (
            <>
              <a href={`tel:${contact.phone}`}>{settings.phoneDisplay}</a>
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
            </>
          ) : (
            <p>Contact setup is needed before phone and email details can be published.</p>
          )}
          <Link href="/privacy">Privacy</Link>
        </div>
      </div>
    </footer>
  );
}
