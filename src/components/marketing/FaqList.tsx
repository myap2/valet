import type { Faq } from "../../content/types";

export function FaqList({ faqs }: { readonly faqs: readonly Faq[] }) {
  return (
    <div className="faq-list">
      {faqs.map((faq) => (
        <details key={`${faq.sortOrder}-${faq.question}`}>
          <summary>{faq.question}</summary>
          <p>{faq.answer}</p>
        </details>
      ))}
    </div>
  );
}
