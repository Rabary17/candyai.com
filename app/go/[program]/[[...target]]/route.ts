// app/go/[program]/[[...target]]/route.ts
// /go/candy-ai/            → lien affilié principal
// /go/candy-ai/pricing/    → deep link "pricing" si le programme le permet
// Query : ?p=<page>&pl=<emplacement>&l=<en|fr>  → transformés en sous-ID

import { NextRequest, NextResponse } from "next/server";
import { PROGRAMS, buildAffiliateUrl, buildSubId, isProgramId } from "@/lib/affiliates";

export const dynamic = "force-dynamic"; // les variables d'env sont lues à chaque requête

const OFFICIAL: Record<string, string> = {
  "crushon-ai": "https://crushon.ai/",
  "nomi-ai": "https://nomi.ai/",
  dreamgf: "https://dreamgf.ai/",
  replika: "https://replika.com/",
  soulfun: "https://soulfun.ai/",
  "nectar-ai": "https://nectar.ai/",
  "dittin-ai": "https://dittin.ai/",
  "seduced-ai": "https://seduced.ai/",
  "romantic-ai": "https://romanticai.com/",
  "xotic-ai": "https://xotic.ai/",
};

const HEADERS = {
  "X-Robots-Tag": "noindex, nofollow",
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer-when-downgrade",
};

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ program: string; target?: string[] }> }
) {
  const { program, target } = await params;
  const sp = req.nextUrl.searchParams;
  const l = sp.get("l") ?? "en";
  const lang = (["fr", "es", "de", "it"].includes(l) ? l : "en") as "en" | "fr" | "es" | "de" | "it";

  if (!isProgramId(program)) {
    return NextResponse.redirect(new URL(lang === "en" ? "/" : `/${lang}/`, req.url), { status: 302, headers: HEADERS });
  }

  const subId = buildSubId({ lang, page: sp.get("p") ?? undefined, placement: sp.get("pl") ?? undefined });
  const dest = buildAffiliateUrl(program, { target: target?.[0], subId });

  // Journal de clic minimal (visible dans les logs Vercel). Remplaçable par Vercel Analytics / une base.
  console.log(JSON.stringify({ evt: "aff_click", program, target: target?.[0] ?? null, subId, ok: Boolean(dest) }));

  if (!dest && OFFICIAL[program]) {
    // Pas de lien affilié configuré : site officiel, pour que le bouton « Essayer » mène bien à l'appli.
    return NextResponse.redirect(OFFICIAL[program], { status: 302, headers: HEADERS });
  }
  if (!dest) {
    // Programme non configuré : on renvoie vers notre page d'avis plutôt qu'un lien cassé.
    return NextResponse.redirect(new URL((lang === "en" || lang === "fr" ? PROGRAMS[program].fallback[lang] : `/${lang}/`), req.url), { status: 302, headers: HEADERS });
  }
  return NextResponse.redirect(dest, { status: 302, headers: HEADERS });
}
