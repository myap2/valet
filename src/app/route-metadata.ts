import type { Metadata } from "next";
import { COMPANY_NAME } from "../content/defaults";

export const PUBLIC_SITE_DESCRIPTION = `${COMPANY_NAME} provides valet parking for weddings, events, and venues in Saint George, Utah. Contact us to discuss availability and request a quote.`;

const routeDescriptions: Record<string, string> = {
  "/services": "Explore valet parking for restaurants, hotels, weddings, private events, and recurring venue service in Saint George, Utah.",
  "/how-it-works": "Learn about valet drop-off, key handoff, and vehicle return, plus what to discuss when arranging service with Red Rock Valet.",
  "/about": "Meet Red Rock Valet, providing valet parking for events and venues around Saint George, Utah. Learn how we approach arrival planning.",
  "/contact": "Contact Red Rock Valet about your event or venue in Saint George, Utah. Share your location, date, and parking needs to discuss a quote.",
  "/privacy": "Learn how Red Rock Valet handles contact information, service inquiries, and requests to delete your information.",
};

export function marketingMetadata(pathname: string, title: string): Metadata {
  const description = routeDescriptions[pathname] ?? PUBLIC_SITE_DESCRIPTION;
  return {
    title,
    description,
    alternates: { canonical: pathname },
    openGraph: {
      type: "website",
      url: pathname,
      title,
      description,
      images: [{
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "Red Rock Valet — valet parking for weddings, events, and venues in Saint George, Utah.",
      }],
    },
  };
}

export function statusMetadata(title: string): Metadata {
  return {
    title,
    robots: { index: false, follow: false },
  };
}
