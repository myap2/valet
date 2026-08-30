import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/source-sans-3";
import "@fontsource/ibm-plex-mono";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../styles/tokens.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Valet",
    template: "%s | Valet",
  },
  description: "Organized valet service for venues, events, and hospitality teams.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en-US">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <main id="main-content">{children}</main>
      </body>
    </html>
  );
}
