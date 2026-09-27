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
        // Escape '<' so user-authored content cannot close the script element.
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
