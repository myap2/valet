"use client";

import { StatusPage } from "./status-page";

export default function GlobalError({ reset }: Readonly<{ error: Error & { digest?: string }; reset: () => void }>) {
  return (
    <html lang="en-US">
      <body>
        <StatusPage eyebrow="Temporary route issue" title="We could not load this page." retry={reset}>
          <p>Try again, or return home and continue from there.</p>
        </StatusPage>
      </body>
    </html>
  );
}
