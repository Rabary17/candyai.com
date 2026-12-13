import { list } from "@vercel/blob";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type E = { date: string; method: string; ip: string; pays: string; region: string; ville: string; referer: string; userAgent: string; langue: string; query: string };

// GET /api/redirect-log?key=...            -> tout le journal en .txt
// GET /api/redirect-log?key=...&jour=2026-12-13 -> un seul jour
export async function GET(request: Request) {
  const url = new URL(request.url);
  const key = process.env.REDIRECT_LOG_KEY;
  if (!key || url.searchParams.get("key") !== key) return new Response("Not found", { status: 404 });

  const jour = url.searchParams.get("jour");
  const prefix = "redirect-log/" + (jour && /^\d{4}-\d{2}-\d{2}$/.test(jour) ? jour + "/" : "");
  const urls: string[] = [];
  let cursor: string | undefined;
  do {
    const r = await list({ prefix, cursor, limit: 1000 });
    urls.push(...r.blobs.map((b) => b.url));
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);

  const rows: E[] = [];
  for (let i = 0; i < urls.length; i += 20) {
    const part = await Promise.all(urls.slice(i, i + 20).map((u) => fetch(u, { cache: "no-store" }).then((r) => r.json()).catch(() => null)));
    rows.push(...(part.filter(Boolean) as E[]));
  }
  rows.sort((a, b) => a.date.localeCompare(b.date));

  const clean = (s: string) => (s || "-").replace(/[\t\r\n]+/g, " ");
  const head = ["date (UTC)", "ip", "pays", "region", "ville", "referer", "query", "methode", "langue", "user-agent"].join("\t");
  const lines = rows.map((r) => [r.date, r.ip, r.pays, r.region, r.ville, r.referer, r.query, r.method, r.langue, r.userAgent].map(clean).join("\t"));
  const body = `# Journal /api/redirect - ${rows.length} appels\n${head}\n${lines.join("\n")}\n`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="redirect-log${jour ? "-" + jour : ""}.txt"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
