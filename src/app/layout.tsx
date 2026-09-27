import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/source-sans-3";
import "@fontsource/ibm-plex-mono";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../styles/tokens.css";
import "./globals.css";
import { COMPANY_NAME } from "../content/defaults";
import { marketingMetadata } from "./route-metadata";
import { canIndexSite, getSafeSiteUrl } from "./site-url";
import { JsonLd } from "../components/seo/JsonLd";
import { siteStructuredData } from "../lib/seo/structured-data";

const siteUrl = getSafeSiteUrl();
const launchReady = canIndexSite();

export const metadata: Metadata = {
  ...marketingMetadata("/", COMPANY_NAME),
  metadataBase: siteUrl,
  applicationName: COMPANY_NAME,
  title: {
    default: COMPANY_NAME,
    template: `%s | ${COMPANY_NAME}`,
  },
  // Canonicals belong to individual pages; never inherit '/' on unknown routes.
  alternates: { canonical: null },
  robots: launchReady ? { index: true, follow: true } : { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en-US">
      <head><JsonLd id="site-structured-data" data={siteStructuredData(siteUrl)} /></head>
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
