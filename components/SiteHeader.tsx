"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AffiliateLink } from "./AffiliateLink";

type L = "en" | "fr" | "es" | "de" | "it";
const LS: L[] = ["en", "fr", "es", "de", "it"];
const HOME = (l: L) => (l === "en" ? "/" : `/${l}/`);
type Props = { lang: L; nav: readonly { href: string; label: string }[]; tagline: string; cta: string; alternates: Record<string, Partial<Record<L, string>>> };

export function SiteHeader({ lang, nav, tagline, cta, alternates }: Props) {
  const [open, setOpen] = useState(false);
  const path = usePathname() || "/";
  const alt = alternates[path] ?? {};
  return (
    <header className="header">
      <div className="wrap header__in">
        <Link className="logo" href={HOME(lang)} aria-label="AI Girlfriend Rated">
          <img src="/brand/favicon.svg" width={40} height={40} alt="" />
          <span><span className="logo__name">AI Girlfriend <span className="logo__rated">Rated</span></span><span className="logo__tag">{tagline}</span></span>
        </Link>
        <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>☰</button>
        <nav className={`nav${open ? " is-open" : ""}`}>
          {nav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={(n.href === HOME(lang) ? path === n.href : path.startsWith(n.href)) ? "page" : undefined} onClick={() => setOpen(false)}>{n.label}</Link>
          ))}
        </nav>
        <div className="header__right">
          <div className="lang">
            {LS.map((l) => (l === lang ? <span key={l}>{l.toUpperCase()}</span> : <Link key={l} href={alt[l] ?? HOME(l)} hrefLang={l}>{l.toUpperCase()}</Link>))}
          </div>
          <AffiliateLink placement="header" className="btn btn--primary header__cta">{cta}</AffiliateLink>
        </div>
      </div>
    </header>
  );
}
