import type { Metadata } from "next";
import { COMPANY_NAME } from "../content/defaults";

export const PUBLIC_SITE_DESCRIPTION = `${COMPANY_NAME} provides valet parking for weddings, events, and venues in Saint George, Utah. Request availability and a quote for your event or business.`;

const routeDescriptions: Record<string, string> = {
  "/": PUBLIC_SITE_DESCRIPTION,
  "/services": "Explore valet parking for restaurants, hotels, weddings, private events, and recurring venue service in Saint George, Utah.",
  "/how-it-works": "See how Red Rock Valet handles vehicle drop-off, parking, and return, and what details to include when requesting service.",
  "/about": "Meet Red Rock Valet, providing valet parking for events and venues around Saint George, Utah. See how we help hosts and businesses arrange guest parking.",
  "/contact": "Contact Red Rock Valet about your event or venue in Saint George, Utah. Request a quote with your date, location, service hours, and estimated vehicle count.",
  "/privacy": "Learn how Red Rock Valet handles contact information, service inquiries, and requests to delete your information.",
};

export const PUBLIC_ROUTES = Object.keys(routeDescriptions);

export const SOCIAL_IMAGE = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  alt: "Red Rock Valet — valet parking for weddings, events, and venues in Saint George, Utah.",
};

export function marketingMetadata(
  pathname: string,
  title: string,
  description = routeDescriptions[pathname] ?? PUBLIC_SITE_DESCRIPTION,
): Metadata {
  const socialTitle = title === COMPANY_NAME ? title : `${title} | ${COMPANY_NAME}`;
  return {
    title,
    description,
    alternates: { canonical: pathname },
    openGraph: {
      type: "website",
      siteName: COMPANY_NAME,
      locale: "en_US",
      url: pathname,
      title: socialTitle,
      description,
      images: [SOCIAL_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [SOCIAL_IMAGE],
    },
  };
}

export function statusMetadata(title: string): Metadata {
  return {
    title,
    alternates: { canonical: null },
    openGraph: null,
    twitter: null,
    robots: { index: false, follow: false },
  };
}
