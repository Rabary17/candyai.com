"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AffiliateLink } from "./AffiliateLink";

type L = "en" | "fr" | "es" | "de" | "it";
const LS: L[] = ["en", "fr", "es", "de", "it"];
const HOME = (l: L) => (l === "en" ? "/" : `/${l}/`);
type Props = { lang: L; nav: readonly { href: string; label: string }[]; tagline: string; cta: string; guides?: string; alternates: Record<string, Partial<Record<L, string>>> };

export function SiteHeader({ lang, nav, tagline, cta, guides, alternates }: Props) {
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState(false);
  const path = usePathname() || "/";
  const alt = alternates[path] ?? {};
  return (
    <header className="header">
      <div className="wrap header__in">
        <Link className="logo" href={HOME(lang)} aria-label="AI Girlfriend Rated">
          <img src="/brand/favicon.svg" width={40} height={40} alt="AI Girlfriend Rated logo" />
          <span><span className="logo__name">AI Girlfriend <span className="logo__rated">Rated</span></span><span className="logo__tag">{tagline}</span></span>
        </Link>
        <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>☰</button>
        <nav className={`nav${open ? " is-open" : ""}`}>
          {(() => {
            const link = (n: { href: string; label: string }) => (
              <Link key={n.href} href={n.href} aria-current={(n.href === HOME(lang) ? path === n.href : path.startsWith(n.href)) ? "page" : undefined} onClick={() => { setOpen(false); setDrop(false); }}>{n.label}</Link>
            );
            if (nav.length < 5) return nav.map(link);
            const grouped = nav.slice(0, -2);
            const top = nav.slice(-2);
            const active = grouped.some((n) => path.startsWith(n.href));
            return (
              <>
                <div className={`nav__drop${drop ? " is-open" : ""}`}>
                  <button type="button" aria-expanded={drop} aria-haspopup="true" className={active ? "is-active" : undefined} onClick={() => setDrop(!drop)}>
                    {guides ?? "Guides"} <span className="nav__caret" aria-hidden>▾</span>
                  </button>
                  <div className="nav__menu">{grouped.map(link)}</div>
                </div>
                {top.map(link)}
              </>
            );
          })()}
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
