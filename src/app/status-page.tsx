import Link from "next/link";
import type { ReactNode } from "react";

type StatusPageProps = {
  readonly eyebrow: string;
  readonly title: string;
  readonly children: ReactNode;
  readonly retry?: () => void;
  readonly withinMain?: boolean;
};

export function StatusPage({ eyebrow, title, children, retry, withinMain = false }: StatusPageProps) {
  const Container = withinMain ? "div" : "main";
  return (
    <Container id={withinMain ? undefined : "main-content"} tabIndex={withinMain ? undefined : -1} className="status-page site-shell reading-shell">
      <section className="status-page__ticket" aria-labelledby="status-page-title">
        <p className="eyebrow">{eyebrow}</p>
        <h1 id="status-page-title">{title}</h1>
        <div className="status-page__copy">{children}</div>
        <div className="status-page__actions">
          {retry ? <button type="button" className="button button--solid button--brand" onClick={retry}>Try again</button> : null}
          <Link className="button button--solid button--brand" href="/">Home</Link>
          <Link className="button button--outline button--neutral" href="/contact">Contact</Link>
        </div>
      </section>
    </Container>
  );
}
