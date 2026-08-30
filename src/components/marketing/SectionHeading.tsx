import type { ReactNode } from "react";

export function SectionHeading({ as: Heading = "h2", id, eyebrow, title, children }: { readonly as?: "h1" | "h2"; readonly id?: string; readonly eyebrow?: string; readonly title: string; readonly children?: ReactNode }) {
  return (
    <div className="section-heading">
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <Heading id={id}>{title}</Heading>
      {children ? <div className="section-heading__body">{children}</div> : null}
    </div>
  );
}
