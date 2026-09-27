# Technical SEO

Implemented against the installed Next.js 16.3.3 App Router documentation. The project uses its existing CSS tokens and components; SEO does not depend on Tailwind.

## File map

| File | Responsibility |
| --- | --- |
| `src/app/layout.tsx` | Metadata base, title template, indexing policy, head JSON-LD |
| `src/app/route-metadata.ts` | Public route registry, descriptions, canonical/OG/Twitter factory, status metadata |
| `src/app/site-url.ts` | Canonical origin resolution and production indexing gate |
| `src/app/(marketing)/services/[slug]/page.tsx` | Live dynamic metadata and semantic service detail page |
| `src/content/services.server.ts` | Request-memoized public service lookup |
| `src/lib/seo/service-path.ts` | Shared dynamic URL builder |
| `src/app/sitemap.ts` | Static and published service URLs, refreshed every five minutes |
| `src/app/robots.ts` | Production and preview crawler policies |
| `src/lib/seo/structured-data.ts` | Strict Organization/WebSite contracts and linked entity graph |
| `src/components/seo/JsonLd.tsx` | Safe reusable JSON-LD script renderer |
| `src/app/opengraph-image.png` | Existing 1200 × 630 social asset |
| `e2e/seo.spec.ts` | Rendered metadata, crawler HTML, keyboard navigation, and accessibility checks |

## Root metadata and social defaults

`src/app/layout.tsx` composes the shared factory with the application-wide policy:

```tsx
export const metadata: Metadata = {
  ...marketingMetadata("/", COMPANY_NAME),
  metadataBase: siteUrl,
  applicationName: COMPANY_NAME,
  title: { default: COMPANY_NAME, template: `%s | ${COMPANY_NAME}` },
  alternates: { canonical: null },
  robots: launchReady
    ? { index: true, follow: true }
    : { index: false, follow: false },
};
```

Every public page owns its canonical; the root deliberately does not assign `/` to unknown or confirmation routes. The homepage explicitly sets its own canonical through `marketingMetadata`.

For a static page, use the existing factory and add the pathname/description to the registry in `src/app/route-metadata.ts`:

```tsx
import type { Metadata } from "next";
import { marketingMetadata } from "../../route-metadata";

export const metadata: Metadata = marketingMetadata("/services", "Services");
```

The factory always supplies complete `openGraph` and `twitter` objects, including the route-specific description, branded title, image, and alt text. Next.js replaces nested metadata objects rather than deep-merging them. Both use the existing image; no unverified social handles are published.

## Dynamic metadata and Supabase

The runnable example is `src/app/(marketing)/services/[slug]/page.tsx`:

```tsx
type ServicePageProps = { readonly params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const content = await getServiceContent(slug);
  if (!content) notFound();
  const { service } = content;
  return marketingMetadata(
    servicePath(service.slug),
    `${service.name} valet parking`,
    service.description,
  );
}
```

The page awaits the same `params` and uses the same cached lookup. Unknown/unpublished slugs call `notFound()` instead of creating generic indexed pages. `generateStaticParams` pre-renders existing services, and `revalidate = 300` refreshes page output. New services can render on demand. The marketing layout uses the same interval so service listings also refresh. Its scoped `not-found.tsx` reuses the status presentation within the existing main landmark.

The existing loader uses the public Supabase client and normalizes only visible service rows. React `cache` deduplicates the non-fetch lookup during a server render; the existing Supabase content cache supplies five-minute cross-request caching. The private request database and service-role client are never involved.

This launch currently uses `src/content/defaults.ts`; optional public Supabase credentials activate the existing CMS. The loader intentionally falls back to those defaults when the CMS is unavailable. That same behavior applies to pages and sitemap. If the CMS becomes the sole publication authority, replace fallback-on-error with an error/stale-content policy before relying on it for urgent unpublishing. Deploy when changing code-owned fallback content.

## Sitemap and robots

`src/app/sitemap.ts`:

```ts
import type { MetadataRoute } from "next";
import { getSafeSiteUrl } from "./site-url";
import { PUBLIC_ROUTES } from "./route-metadata";
import { loadSiteContent } from "../content/load.server";
import { servicePath } from "../lib/seo/service-path";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSafeSiteUrl();
  const content = await loadSiteContent();
  const routes = new Set([
    ...PUBLIC_ROUTES,
    ...content.services.map((service) => servicePath(service.slug)),
  ]);
  return [...routes].map((route) => ({ url: new URL(route, base).toString() }));
}
```

Only public pages are enumerated. Redirects, APIs, and confirmation pages are excluded. `lastModified` is omitted because the content model has no trustworthy modification date; do not substitute the request time. Split with `generateSitemaps` before reaching the protocol's 50,000-URL/50-MB uncompressed limit.

`src/app/robots.ts`:

```ts
import type { MetadataRoute } from "next";
import { canIndexSite, getSafeSiteUrl } from "./site-url";

export default function robots(): MetadataRoute.Robots {
  const base = getSafeSiteUrl();
  return {
    rules: canIndexSite()
      ? { userAgent: "*", allow: "/", disallow: ["/api/"] }
      : { userAgent: "*", disallow: "/" },
    sitemap: new URL("/sitemap.xml", base).toString(),
  };
}
```

Production confirmation routes remain crawlable so their `noindex` metadata can be read. Robots directives are not access control. Previews remain blocked and emit page-level `noindex`; use hosting authentication for private previews or data. A sitemap remains available on previews to support inspection, but uses the configured canonical origin.

## Strict JSON-LD in the head

`src/components/seo/JsonLd.tsx` accepts only the explicit Schema.org contracts in `src/lib/seo/structured-data.ts`, with no `any` or arbitrary index signature:

```tsx
import type { JsonLdDocument } from "../../lib/seo/structured-data";

interface JsonLdProps {
  readonly id: string;
  readonly data: JsonLdDocument;
  readonly nonce?: string;
}

export function JsonLd({ id, data, nonce }: JsonLdProps) {
  return (
    <script
      id={id}
      type="application/ld+json"
      nonce={nonce}
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
```

Root layout usage:

```tsx
<head>
  <JsonLd id="site-structured-data" data={siteStructuredData(siteUrl)} />
</head>
```

The graph contains Organization and WebSite entities connected by stable absolute `@id` values. It uses the established code-owned business identity, with no invented reviews, address, prices, or search action. Extend the discriminated union when adding schema types, or adopt `schema-dts` if broad schema coverage is needed. The optional nonce can be supplied by a future CSP implementation.

## Semantic and accessibility contract

Service detail pages reuse the marketing layout's single `<main id="main-content" tabIndex={-1}>`. The skip link moves keyboard focus there. Each detail contains one h1 (`service-title`), an article named by that h1, a planning section named by its h2, and a breadcrumb `<nav aria-label="Breadcrumb">` with an ordered list and `aria-current="page"`. Service-card headings use real links, making details discoverable without client-only event handlers.

Prefer role/name selectors in automated tests. Use stable IDs for label relationships, fragment targets, and focus; do not add redundant roles to native HTML. Preserve the existing shared form label/error associations and keyboard behavior.

## Deployment and verification

Keep `NEXT_PUBLIC_SITE_URL=https://redrockvalet.com` configured on builds so previews cannot become canonical origins. `SITE_LAUNCH_READY=true` enables indexing only with `NODE_ENV=production`, an explicit HTTPS origin, and either no `VERCEL_ENV` or `VERCEL_ENV=production`. Self-hosted staging must keep the launch flag false. Existing release-readiness checks still apply; redeploy after changing these build-time settings.

Run `npm run verify` and `npm run test:e2e`. Inspect `/robots.txt`, `/sitemap.xml`, a service detail's source, a 404, and `/contact/thank-you` after deployment. Submit the canonical sitemap to Search Console and validate the graph with Schema.org's validator. The service detail template uses the current short service descriptions; enrich them with approved service-specific content as it becomes available.

References: [Next.js Metadata API](https://nextjs.org/docs/app/api-reference/functions/generate-metadata), [Next.js JSON-LD](https://nextjs.org/docs/app/guides/json-ld), [Google noindex guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing), [Schema.org Organization](https://schema.org/Organization).
