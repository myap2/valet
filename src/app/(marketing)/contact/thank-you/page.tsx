import type { Metadata } from "next";
import { getPublishedContact } from "../../../../components/site/contact";
import { loadSiteContent } from "../../../../content/load.server";
import { ContactConfirmation } from "./ContactConfirmation";
import { statusMetadata } from "../../../route-metadata";
export const metadata: Metadata = statusMetadata("Contact message status");
export default async function ContactThankYouPage({ searchParams }: { searchParams: Promise<{ reference?: string }> }) { const [{ reference }, { settings }] = await Promise.all([searchParams, loadSiteContent()]); const contact = getPublishedContact(settings); return <ContactConfirmation reference={reference} phone={contact?.phone} />; }
