"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { SiteSettings } from "../../content/types";

const links = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/about", label: "About" },
  { href: "/request-a-quote", label: "Request a quote" },
  { href: "/contact", label: "Contact" },
];

export function MobileNav({ settings }: { readonly settings: SiteSettings }) {
  const pathname = usePathname();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia?.("(min-width: 48rem)");
    if (!mediaQuery) return;

    const update = () => setIsDesktop(mediaQuery.matches);
    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        requestAnimationFrame(() => toggleRef.current?.focus());
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const showMenu = menuOpen || isDesktop;

  return (
    <div className="site-nav">
      <Link className="site-wordmark" href="/" aria-label={`${settings.shortName} home`}>
        <span className="site-wordmark__mark" aria-hidden="true">V</span>
        <span>{settings.shortName}</span>
      </Link>
      <button
        ref={toggleRef}
        className="site-nav__toggle"
        type="button"
        aria-controls="site-navigation"
        aria-expanded={menuOpen}
        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span aria-hidden="true">{menuOpen ? "Close" : "Menu"}</span>
      </button>
      <nav id="site-navigation" className="site-nav__menu" aria-label="Primary navigation" hidden={!showMenu}>
        <ul>
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} aria-current={pathname === link.href ? "page" : undefined} onClick={() => setMenuOpen(false)}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
