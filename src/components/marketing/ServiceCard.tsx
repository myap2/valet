import Image from "next/image";
import Link from "next/link";
import type { Service } from "../../content/types";
import { servicePath } from "../../lib/seo/service-path";

export function resolveMarketingImagePath(imagePath: string | undefined) {
  if (!imagePath || (!imagePath.startsWith("/marketing-media/") && !imagePath.startsWith("/images/"))) return undefined;
  if (imagePath.includes("..") || imagePath.includes("//") || /[?#]/.test(imagePath)) return undefined;
  return imagePath;
}

export function ServiceCard({ service, headingLevel = 3 }: { readonly service: Service; readonly headingLevel?: 2 | 3 }) {
  const imagePath = resolveMarketingImagePath(service.imagePath);
  const Heading = `h${headingLevel}` as const;

  return (
    <article className="service-card">
      {imagePath ? <Image src={imagePath} alt="" width={720} height={480} /> : null}
      <span className="service-card__cue" aria-hidden="true"><svg viewBox="0 0 48 32" focusable="false"><path d="M4 23v-5l4-8h22l7 8v5m-29 0h28m-26 0v4m22-4v4M11 15h16m-14 8a3 3 0 1 0 0 .01M31 23a3 3 0 1 0 0 .01M40 5a3 3 0 1 0 0 .01m-2 2-5 5m3-1 3 3" /></svg></span>
      <Heading><Link className="text-link" href={servicePath(service.slug)}>{service.name}</Link></Heading>
      <p>{service.description}</p>
    </article>
  );
}
