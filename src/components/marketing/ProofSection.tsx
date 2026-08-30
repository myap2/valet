import type { SiteProof } from "../../content/types";

export function ProofSection({ proof }: { readonly proof: SiteProof }) {
  if (proof.status === "hidden") return null;
  if (proof.testimonials.length === 0 && proof.trustItems.length === 0) return null;

  return (
    <section className="proof-section" aria-labelledby="proof-heading">
      <p className="eyebrow">Published information</p>
      <h2 id="proof-heading">Published details</h2>
      {proof.testimonials.map((testimonial) => (
        <figure key={`${testimonial.sortOrder}-${testimonial.customerName}`}>
          <blockquote>{testimonial.quote}</blockquote>
          <figcaption>{testimonial.customerName}{testimonial.customerContext ? ` — ${testimonial.customerContext}` : ""}</figcaption>
        </figure>
      ))}
      {proof.trustItems.length > 0 ? <ul>{proof.trustItems.map((item) => <li key={`${item.kind}-${item.sortOrder}`}><strong>{item.title}</strong><span>{item.description}</span></li>)}</ul> : null}
    </section>
  );
}
