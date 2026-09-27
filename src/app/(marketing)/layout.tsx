import type { ReactNode } from "react";
import { loadSiteContent } from "../../content/load.server";
import { MobileActions } from "../../components/site/MobileActions";
import { SiteFooter } from "../../components/site/SiteFooter";
import { SiteHeader } from "../../components/site/SiteHeader";
import "./marketing.css";

export const revalidate = 300;

export default async function MarketingLayout({ children }: Readonly<{ children: ReactNode }>) {
  const content = await loadSiteContent();

  return (
    <div className="marketing-page">
      <SiteHeader settings={content.settings} />
      <main id="main-content" tabIndex={-1}>{children}</main>
      <SiteFooter settings={content.settings} />
      <MobileActions settings={content.settings} />
    </div>
  );
}
