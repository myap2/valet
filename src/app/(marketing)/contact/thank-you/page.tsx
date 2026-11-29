import type { Metadata } from "next";
import { getPublishedContact } from "../../../../components/site/contact";
import { loadSiteContent } from "../../../../content/load.server";
import { ContactConfirmation } from "./ContactConfirmation";
import { statusMetadata } from "../../../route-metadata";
export const metadata: Metadata = statusMetadata("Contact message status");
export default async function ContactThankYouPage({ searchParams }: { searchParams: Promise<{ reference?: string }> }) { if (process.env.NEXT_PUBLIC_CONTACT_MODE === "email") return <section className="page-intro site-shell reading-shell"><h1>Send your inquiry by email</h1><p>This website does not submit messages automatically. Please send your prepared inquiry from your email app.</p><a className="text-link" href="/contact/">Return to Contact</a></section>; const [{ reference }, { settings }] = await Promise.all([searchParams, loadSiteContent()]); const contact = getPublishedContact(settings); return <ContactConfirmation reference={reference} phone={contact?.phone} />; }
