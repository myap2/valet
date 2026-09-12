"use client";

import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/source-sans-3";
import "@fontsource/ibm-plex-mono";
import "../styles/tokens.css";
import "./globals.css";
import { COMPANY_NAME } from "../content/defaults";
import { StatusPage } from "./status-page";

export default function GlobalError({ reset }: Readonly<{ error: Error & { digest?: string }; reset: () => void }>) {
  return (
    <html lang="en-US">
      <head>
        <title>{`Temporary page issue | ${COMPANY_NAME}`}</title>
      </head>
      <body>
        <StatusPage eyebrow="Temporary route issue" title="We could not load this page." retry={reset}>
          <p>Try again, or return home and continue from there.</p>
        </StatusPage>
      </body>
    </html>
  );
}
