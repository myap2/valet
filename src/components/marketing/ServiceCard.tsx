import Image from "next/image";
import type { Service } from "../../content/types";

export function ServiceCard({ service }: { readonly service: Service }) {
  return (
    <article className="service-card">
      {service.imagePath ? <Image src={service.imagePath} alt="" width={720} height={480} /> : null}
      <h3>{service.name}</h3>
      <p>{service.description}</p>
    </article>
  );
}
