import type { SiteSettings } from "../../content/types";
import { MobileNav } from "./MobileNav";

export function SiteHeader({ settings }: { readonly settings: SiteSettings }) {
  return (
    <header className="site-header">
      <div className="site-shell">
        <MobileNav settings={settings} />
      </div>
    </header>
  );
}
