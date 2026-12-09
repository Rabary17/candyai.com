import { NextResponse, type NextRequest } from "next/server";

// Redirection de la homepage selon la source du visiteur.
// 1) Paramètre ?src=<clé> (fiable)   2) Referer = domaine listé (si le navigateur l'envoie).
// Sans paramètre ni referer listé, la homepage s'affiche normalement, pour tout le monde.
// Les moteurs de recherche ne sont jamais redirigés.

const OFFRES: Record<string, string> = {
  candy: "https://t.vlmai-5.com/428338/10022/37967?aff_sub5=SF_006OG000004lmDN",
};

// clé de source -> offre ; ajouter une ligne par source
const SOURCES: Record<string, keyof typeof OFFRES> = {
  tiktok: "candy",
};

// domaine du referer -> clé de source (sous-domaines inclus)
const REFERERS: Record<string, string> = {
  "tiktok.com": "tiktok",
};

const MOTEURS = /(^|\.)(google|bing|yahoo|duckduckgo|yandex|baidu|ecosia|qwant|brave|startpage)\./i;

function sourceDuReferer(ref: string | null): string | undefined {
  if (!ref) return;
  let host: string;
  try { host = new URL(ref).hostname.toLowerCase(); } catch { return; }
  if (MOTEURS.test(host) || host.endsWith("aigirlfriendrated.com")) return;
  for (const [dom, src] of Object.entries(REFERERS)) {
    if (host === dom || host.endsWith("." + dom)) return src;
  }
}

export function proxy(req: NextRequest) {
  const src = req.nextUrl.searchParams.get("src")?.toLowerCase() || sourceDuReferer(req.headers.get("referer"));
  const offre = src && SOURCES[src] ? OFFRES[SOURCES[src]] : undefined;
  if (!offre) return NextResponse.next();
  const res = NextResponse.redirect(offre, 302);
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = { matcher: ["/"] };
