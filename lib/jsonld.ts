// Données structurées (JSON-LD). Une seule entité éditrice : Anmira Studio (Organization).
// Aucune personne n'est déclarée : auteur et éditeur renvoient à l'organisation.
// Types par page : BlogPosting (blog), Review (fiches d'appli notées), Article + ItemList (classements),
// Article (guides), WebPage / AboutPage / ContactPage (accueil et pages de service).
import { SITE_URL, SITE_NAME, type Lang } from "@/lib/site";
import { APPS } from "@/data/apps";
import { PROGRAMS, type ProgramId } from "@/lib/affiliates";
import { isUnpublishedRoute } from "@/lib/content";

const CTX = "https://schema.org";
export const ORG_ID = SITE_URL + "/#organization";
export const SITE_ID = SITE_URL + "/#website";
export const orgRef = { "@id": ORG_ID };

export function organizationLd() {
  return {
    "@context": CTX, "@type": "Organization", "@id": ORG_ID, name: "Anmira Studio", url: SITE_URL + "/",
    logo: { "@type": "ImageObject", url: SITE_URL + "/icon-192.png", width: 192, height: 192 },
    address: { "@type": "PostalAddress", streetAddress: "Andranomanalina", addressLocality: "Antananarivo", postalCode: "101", addressCountry: "MG" },
    brand: { "@type": "Brand", name: SITE_NAME, url: SITE_URL + "/", logo: SITE_URL + "/brand/logo.svg" },
  };
}
export function websiteLd(lang: Lang, home: string) {
  return { "@context": CTX, "@type": "WebSite", "@id": SITE_ID, name: SITE_NAME, url: SITE_URL + home, inLanguage: lang, publisher: orgRef };
}

type Doc = { route: string; body: string; front: { h1: string; title: string; description: string; template: string; image?: string | null; schema?: string[]; updated?: string; date?: string } };

export function pageLd(d: Doc, lang: Lang): object[] {
  const f = d.front;
  const url = SITE_URL + d.route;
  const hints = f.schema ?? [];
  const base = {
    "@context": CTX, "@id": url + "#main", url, inLanguage: lang, isPartOf: { "@id": SITE_ID },
    image: f.image ? SITE_URL + f.image : undefined,
    datePublished: f.date ?? f.updated, dateModified: f.updated,
  };
  const out: object[] = [];
  if (f.template === "home") {
    out.push({ ...base, "@type": "WebPage", name: f.title, description: f.description, publisher: orgRef });
  } else if (f.template === "page") {
    const type = /\/(about|a-propos)\/$/.test(d.route) ? "AboutPage" : /\/contact\/$/.test(d.route) ? "ContactPage" : "WebPage";
    out.push({ ...base, "@type": type, name: f.title, description: f.description, publisher: orgRef });
  } else {
    const m = d.body.match(/<VerdictBox[\s\S]*?program="([a-z0-9-]+)"[\s\S]*?score=\{([0-9.]+)\}/);
    if (hints.includes("Review") && m && m[1] in PROGRAMS) {
      const name = PROGRAMS[m[1] as ProgramId].name;
      out.push({
        ...base, "@type": "Review", name: f.h1, headline: f.h1, description: f.description, mainEntityOfPage: url,
        itemReviewed: { "@type": "SoftwareApplication", name, applicationCategory: "AI companion app", operatingSystem: "Web" },
        reviewRating: { "@type": "Rating", ratingValue: Number(m[2]), bestRating: 10, worstRating: 0 },
        author: orgRef, publisher: orgRef,
      });
    } else {
      out.push({ ...base, "@type": "Article", headline: f.h1, description: f.description, mainEntityOfPage: url, articleSection: f.template === "pillar" ? "Rankings" : "Guides", author: orgRef, publisher: orgRef });
    }
  }
  if (hints.includes("ItemList")) {
    const ids = [...new Set([...d.body.matchAll(/<AppReview id="([a-z0-9-]+)"/g)].map((x) => x[1]))].filter((id) => APPS[id]);
    if (ids.length >= 2) {
      out.push({
        "@context": CTX, "@type": "ItemList", "@id": url + "#list", name: f.h1, numberOfItems: ids.length,
        itemListElement: ids.map((id, i) => {
          const r0 = APPS[id].review?.[lang] ?? APPS[id].review?.en;
          const r = r0 && !isUnpublishedRoute(r0) ? SITE_URL + r0 : undefined;
          return { "@type": "ListItem", position: i + 1, name: APPS[id].name, url: r };
        }),
      });
    }
  }
  return out;
}
