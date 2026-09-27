import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/source-sans-3";
import "@fontsource/ibm-plex-mono";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../styles/tokens.css";
import "./globals.css";
import { COMPANY_NAME } from "../content/defaults";
import { PUBLIC_SITE_DESCRIPTION } from "./route-metadata";
import { getSafeSiteUrl, isLaunchReady } from "./site-url";

const siteUrl = getSafeSiteUrl();
const launchReady = isLaunchReady();

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: COMPANY_NAME,
    template: `%s | ${COMPANY_NAME}`,
  },
  description: PUBLIC_SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title: COMPANY_NAME,
    description: PUBLIC_SITE_DESCRIPTION,
  },
  robots: launchReady ? { index: true, follow: true } : { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en-US">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
