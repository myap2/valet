"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";

type QuoteThankYouProps = {
  readonly reference?: string;
  readonly contact?: { readonly phone: string };
};

const referencePattern = /^[A-Za-z0-9-]{4,64}$/;

export function QuoteThankYou({ reference, contact }: QuoteThankYouProps) {
  const validReference = reference && referencePattern.test(reference) ? reference : undefined;
  const key = validReference ? `quote-success:${validReference}` : undefined;
  const confirmed = useSyncExternalStore(
    () => () => undefined,
    () => key ? window.sessionStorage.getItem(key) === "1" : false,
    () => false,
  );

  useEffect(() => {
    if (key && confirmed) window.sessionStorage.removeItem(key);
  }, [confirmed, key]);

  return (
    <section className="quote-thank-you site-shell reading-shell" aria-live="polite">
      {confirmed ? (
        <>
          <p className="eyebrow">Request received</p>
          <h1>Thank you for your request.</h1>
          <p>Your reference is <strong>{validReference}</strong>. Keep it for your records; it is not an access code.</p>
        </>
      ) : (
        <>
          <p className="eyebrow">Submission status</p>
          <h1>We can’t confirm a quote request.</h1>
          <p>This page does not show a stored request. Return to the quote form to submit your details.</p>
        </>
      )}
      <div className="quote-thank-you__actions">
        <Link className="button button--solid button--brand" href={confirmed ? "/" : "/request-a-quote"}>{confirmed ? "Home" : "Return to quote form"}</Link>
        {contact ? <a className="button button--outline button--neutral" href={`tel:${contact.phone}`}>Call</a> : null}
        <Link className="button button--outline button--neutral" href="/contact">Contact</Link>
      </div>
    </section>
  );
}
