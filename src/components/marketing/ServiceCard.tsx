import Image from "next/image";
import type { Service } from "../../content/types";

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
      <Heading>{service.name}</Heading>
      <p>{service.description}</p>
    </article>
  );
}
