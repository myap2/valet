import { COMPANY_NAME } from "../../content/defaults";
import { PUBLIC_SITE_DESCRIPTION } from "../../app/route-metadata";

/** Deliberately narrow Schema.org contracts; extend with explicit fields as needed. */
export interface OrganizationSchema {
  readonly "@type": "Organization";
  readonly "@id": string;
  readonly name: string;
  readonly url: string;
  readonly description: string;
}

export interface WebSiteSchema {
  readonly "@type": "WebSite";
  readonly "@id": string;
  readonly name: string;
  readonly url: string;
  readonly inLanguage: "en-US";
  readonly publisher: { readonly "@id": string };
}

export type SchemaEntity = OrganizationSchema | WebSiteSchema;
export type JsonLdDocument =
  | (SchemaEntity & { readonly "@context": "https://schema.org" })
  | { readonly "@context": "https://schema.org"; readonly "@graph": readonly SchemaEntity[] };

export function siteStructuredData(base: URL): JsonLdDocument {
  const organizationId = new URL("/#organization", base).href;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: COMPANY_NAME,
        url: base.href,
        description: PUBLIC_SITE_DESCRIPTION,
      },
      {
        "@type": "WebSite",
        "@id": new URL("/#website", base).href,
        name: COMPANY_NAME,
        url: base.href,
        inLanguage: "en-US",
        publisher: { "@id": organizationId },
      },
    ],
  };
}
