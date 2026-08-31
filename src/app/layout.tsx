import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/source-sans-3";
import "@fontsource/ibm-plex-mono";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../styles/tokens.css";
import "./globals.css";
import { getSafeSiteUrl, isLaunchReady } from "./site-url";

const siteUrl = getSafeSiteUrl();
const launchReady = isLaunchReady();

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "Valet parking",
    template: "%s | Valet parking",
  },
  description: "Professional valet parking information for venues, events, and hospitality teams.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title: "Valet parking",
    description: "Professional valet parking information for venues, events, and hospitality teams.",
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
