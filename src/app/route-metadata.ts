import type { Metadata } from "next";

export function marketingMetadata(pathname: string, title: string): Metadata {
  return {
    title,
    alternates: { canonical: pathname },
    openGraph: {
      type: "website",
      url: pathname,
      title,
    },
  };
}

export function statusMetadata(title: string): Metadata {
  return {
    title,
    robots: { index: false, follow: false },
  };
}
