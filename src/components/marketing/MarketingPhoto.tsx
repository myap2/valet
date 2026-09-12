import Image from "next/image";

export function MarketingPhoto({
  src,
  alt,
  caption,
}: {
  readonly src: string;
  readonly alt: string;
  readonly caption?: string;
}) {
  return (
    <figure className="marketing-photo">
      <div className="marketing-photo__frame">
        <Image src={src} alt={alt} fill sizes="(min-width: 75rem) 75rem, calc(100vw - 2rem)" style={{ objectFit: "cover" }} />
      </div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
