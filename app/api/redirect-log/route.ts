import { readEntries, blobConfigured } from "@/lib/redirect-log";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const COLS = ["date", "ip", "pays", "region", "ville", "fuseau", "referer", "origin", "url", "utm_source", "utm_medium", "utm_campaign", "method", "plateforme", "mobile", "langue", "fetchSite", "fetchMode", "fetchDest", "userAgent", "navigateur", "ipChain", "latitude", "longitude", "dnt", "requestId"];

function txt(body: string, filename?: string) {
  const headers: Record<string, string> = { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };
  if (filename) headers["Content-Disposition"] = `attachment; filename="${filename}"`;
  return new Response(body, { headers });
}

// GET /api/redirect-log?key=...                 -> tout le journal (.txt, tabulations)
// GET /api/redirect-log?key=...&jour=AAAA-MM-JJ -> un seul jour
// GET /api/redirect-log?key=...&voir=1          -> affichage dans le navigateur au lieu du téléchargement
export async function GET(request: Request) {
  const url = new URL(request.url);
  const key = process.env.REDIRECT_LOG_KEY;
  if (!key || url.searchParams.get("key") !== key) return new Response("Not found", { status: 404 });
  if (!blobConfigured()) return txt("# Journal indisponible : aucun store Blob relié au projet.\n");

  const jour = url.searchParams.get("jour");
  const prefix = "redirect-log/" + (jour && /^\d{4}-\d{2}-\d{2}$/.test(jour) ? jour + "/" : "");
  let rows;
  try {
    rows = await readEntries(prefix);
  } catch (err) {
    return txt(`# Erreur de lecture du store Blob : ${err instanceof Error ? err.message : String(err)}\n`);
  }
  const clean = (s: string | undefined) => (s || "-").replace(/[\t\r\n]+/g, " ");
  const body = `# Journal /api/redirect - ${rows.length} appels (dates en UTC)\n${COLS.join("\t")}\n${rows.map((r) => COLS.map((c) => clean(r[c])).join("\t")).join("\n")}\n`;
  return txt(body, url.searchParams.get("voir") ? undefined : `redirect-log${jour ? "-" + jour : ""}.txt`);
}
