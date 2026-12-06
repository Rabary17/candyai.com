import Link from "next/link";
import type { ReactNode } from "react";
import { Bricolage_Grotesque, Geist, Geist_Mono, Lexend } from "next/font/google";
import { allDocs, translationsOf, isUnpublishedRoute } from "@/lib/content";
import { getAllPosts, postUrl } from "@/lib/posts";
import { SITE_URL, SITE_NAME, T, homeOf, type Lang } from "@/lib/site";
import { AgeGate } from "./AgeGate";
import { SiteHeader } from "./SiteHeader";
import { StickyCta } from "./StickyCta";
import { Analytics } from "./Analytics";
import { JsonLd } from "./JsonLd";

const display = Bricolage_Grotesque({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--font-display", display: "swap" });
const body = Geist({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-body", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });
const logoFont = Lexend({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-logo", display: "swap" });

function alternatesMap() {
  const m: Record<string, Partial<Record<Lang, string>>> = {};
  for (const d of allDocs()) m[d.route] = translationsOf(d.route);
  m["/blog/"] = { en: "/blog/", fr: "/fr/blog/" }; m["/fr/blog/"] = m["/blog/"];
  for (const lang of ["en", "fr"] as const) for (const p of getAllPosts(lang)) if (p.alternate) { const o = lang === "en" ? "fr" : "en"; m[postUrl(p)] = { [lang]: postUrl(p), [o]: postUrl({ lang: o, slug: p.alternate }) }; }
  return m;
}

const GUIDES_LABEL: Record<Lang, string> = { en: "Guides", fr: "Guides", es: "Guías", de: "Ratgeber", it: "Guide" };

export function Shell({ lang, children }: { lang: Lang; children: ReactNode }) {
  const t = T[lang];
  return (
    <html lang={lang} className={`${display.variable} ${body.variable} ${mono.variable} ${logoFont.variable}`}>
      <body>
        <JsonLd data={[{ "@context": "https://schema.org", "@type": "Organization", name: SITE_NAME, url: SITE_URL + "/", logo: SITE_URL + "/brand/logo.svg" }, { "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: SITE_URL + homeOf(lang), inLanguage: lang }]} />
        <AgeGate title={t.gateTitle} text={t.gateText} ok={t.gateOk} leave={t.gateLeave} />
        <SiteHeader lang={lang} nav={t.nav.filter((n) => !isUnpublishedRoute(n.href))} tagline={t.tagline} cta={t.cta} guides={GUIDES_LABEL[lang]} alternates={alternatesMap()} />
        {children}
        <footer className="footer"><div className="wrap">
          <div className="footer__cols">{t.footer.map((c) => (
            <div className="footer__col" key={c.title}><span className="footer__title">{c.title}</span>{c.links.filter(([h]) => !isUnpublishedRoute(h)).map(([h, l]) => <Link key={h} href={h}>{l}</Link>)}</div>
          ))}</div>
          <div className="footer__bottom"><span><span className="badge18">18+</span>{t.footerNote}</span><span>© {new Date().getFullYear()} {SITE_NAME}</span></div>
        </div></footer>
        <StickyCta text={t.sticky} cta={t.cta} />
        <Analytics lang={lang} />
      </body>
    </html>
  );
}
