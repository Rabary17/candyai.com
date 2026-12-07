// Sitemaps au format « Yoast » : un index (/sitemap.xml) et deux sous-sitemaps
// (/page-sitemap.xml, /post-sitemap.xml), affichés en tableau grâce à /sitemap.css (Chrome a retiré XSLT).
import { allDocs, translationsOf } from "@/lib/content";
import { getAllPosts, postUrl } from "@/lib/posts";
import { SITE_URL, TODO_POLICY, LOCALE, type Lang } from "@/lib/site";

export type Entry = { url: string; lastmod?: string; alternates?: Record<string, string> };
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const day = (d?: string | Date) => (d ? new Date(d).toISOString().slice(0, 10) : undefined);
const HEAD = '<?xml version="1.0" encoding="UTF-8"?>\n<?xml-stylesheet type="text/css" href="/sitemap.css"?>\n';

export function pageEntries(): Entry[] {
  return allDocs()
    .filter((d) => !(d.hasTodo && TODO_POLICY === "noindex"))
    .map((d) => {
      const g = translationsOf(d.route);
      const langs: Record<string, string> = {};
      for (const [l, r] of Object.entries(g)) langs[LOCALE[l as Lang]] = SITE_URL + r;
      return { url: SITE_URL + d.route, lastmod: day(d.front.updated), alternates: Object.keys(langs).length > 1 ? langs : undefined };
    });
}

export function postEntries(): Entry[] {
  const out: Entry[] = [];
  for (const l of ["en", "fr"] as const) {
    const posts = getAllPosts(l);
    if (posts.length === 0) continue;
    const last = posts.map((p) => day(p.updated || p.date) ?? "").sort().pop();
    out.push({ url: SITE_URL + (l === "en" ? "/blog/" : `/${l}/blog/`), lastmod: last });
    for (const p of posts) out.push({ url: SITE_URL + postUrl(p), lastmod: day(p.updated || p.date) });
  }
  return out;
}

export function urlsetXml(entries: Entry[]) {
  const body = entries
    .map((e) => {
      const alt = e.alternates ? Object.entries(e.alternates).map(([l, u]) => `\n    <xhtml:link rel="alternate" hreflang="${esc(l)}" href="${esc(u)}" />`).join("") : "";
      return `  <url>\n    <loc>${esc(e.url)}</loc>${e.lastmod ? `\n    <lastmod>${e.lastmod}</lastmod>` : ""}${alt}\n  </url>`;
    })
    .join("\n");
  return `${HEAD}<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body}\n</urlset>\n`;
}

export function indexXml() {
  const last = (es: Entry[]) => es.map((e) => e.lastmod ?? "").sort().pop();
  const parts = [
    { loc: SITE_URL + "/page-sitemap.xml", lastmod: last(pageEntries()) },
    { loc: SITE_URL + "/post-sitemap.xml", lastmod: last(postEntries()) },
  ];
  const body = parts.map((p) => `  <sitemap>\n    <loc>${esc(p.loc)}</loc>${p.lastmod ? `\n    <lastmod>${p.lastmod}</lastmod>` : ""}\n  </sitemap>`).join("\n");
  return `${HEAD}<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>\n`;
}

export const xmlResponse = (xml: string) => new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "X-Robots-Tag": "noindex, follow" } });
