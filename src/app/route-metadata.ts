import type { Metadata } from "next";
import { COMPANY_NAME } from "../content/defaults";

export const PUBLIC_SITE_DESCRIPTION = `${COMPANY_NAME} provides professional valet parking information for venues, events, and hospitality teams.`;

export function marketingMetadata(pathname: string, title: string): Metadata {
  return {
    title,
    alternates: { canonical: pathname },
    openGraph: {
      type: "website",
      url: pathname,
      title,
      description: PUBLIC_SITE_DESCRIPTION,
    },
  };
}

export function statusMetadata(title: string): Metadata {
  return {
    title,
    robots: { index: false, follow: false },
  };
}
