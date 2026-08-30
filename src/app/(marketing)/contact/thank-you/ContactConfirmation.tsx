"use client";
import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { parseContactReference } from "../../../../features/contact/reference";
export function ContactConfirmation({ reference, phone }: { reference?: string; phone?: string }) {
  const valid = parseContactReference(reference); const key = valid ? `contact-success:${valid}` : undefined;
  const confirmed = useSyncExternalStore(() => () => undefined, () => key ? sessionStorage.getItem(key) === "1" : false, () => false);
  useEffect(() => { if (key && confirmed) sessionStorage.removeItem(key); }, [key, confirmed]);
  return <section className="contact-confirmation site-shell reading-shell">{confirmed ? <><p className="eyebrow">Message received</p><h1>Thank you for contacting us.</h1><p>Your reference is <strong>{valid}</strong>. It is for display only.</p></> : <><p className="eyebrow">Message status</p><h1>We can’t confirm a message.</h1><p>This page does not show a sent or stored message. Return to the contact form to submit your details.</p></>}<div className="contact-confirmation__actions"><Link className="button button--solid button--brand" href={confirmed ? "/" : "/contact"}>{confirmed ? "Home" : "Return to contact form"}</Link>{phone ? <a className="button button--outline button--neutral" href={`tel:${phone}`}>Call</a> : null}<Link className="button button--outline button--neutral" href="/contact">Contact</Link></div></section>;
}
