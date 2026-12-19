import { readEntries, blobConfigured, type LogEntry } from "@/lib/redirect-log";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const COLS = ["date", "ip", "pays", "region", "ville", "fuseau", "referer", "origin", "url", "utm_source", "utm_medium", "utm_campaign", "method", "plateforme", "mobile", "langue", "fetchSite", "fetchMode", "fetchDest", "userAgent", "navigateur", "ipChain", "latitude", "longitude", "dnt", "requestId"];

const TZ = "Indian/Antananarivo"; // heure de Tana (UTC+3)
const NO_INDEX = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };

function txt(body: string, filename?: string) {
  const headers: Record<string, string> = { "Content-Type": "text/plain; charset=utf-8", ...NO_INDEX };
  if (filename) headers["Content-Disposition"] = `attachment; filename="${filename}"`;
  return new Response(body, { headers });
}

const esc = (s: string | undefined) =>
  (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const jourTana = (iso: string) => new Date(iso).toLocaleDateString("fr-CA", { timeZone: TZ }); // AAAA-MM-JJ
const heureTana = (iso: string) =>
  new Date(iso).toLocaleTimeString("fr-FR", { timeZone: TZ, hour: "2-digit", minute: "2-digit", second: "2-digit" });
const jourLisible = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" });

// Navigateur et OS lisibles à partir du User-Agent (approximatif, pour la lecture seulement).
function appareil(ua: string) {
  if (!ua) return "-";
  if (/bot|crawl|spider|slurp|facebookexternalhit|preview|curl|wget|python|headless/i.test(ua)) return "Robot / outil";
  const os = /iPhone|iPad/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS X/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "?";
  const nav = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /SamsungBrowser/.test(ua) ? "Samsung" : /FBAN|FBAV|Instagram/.test(ua) ? "Appli FB/IG" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "?";
  return `${nav} · ${os}`;
}

function html(rows: LogEntry[], jour: string | null) {
  const parJour = new Map<string, LogEntry[]>();
  for (const r of rows) {
    const j = jourTana(r.date);
    if (!parJour.has(j)) parJour.set(j, []);
    parJour.get(j)!.push(r);
  }

  const lignes = [...parJour.values()].map((liste) => {
    const j = jourLisible(liste[0].date);
    const titre = `<tr class="jour"><td colspan="10">${esc(j.charAt(0).toUpperCase() + j.slice(1))} — ${liste.length} appel${liste.length > 1 ? "s" : ""}</td></tr>`;
    const corps = liste.map((r) => {
      const ua = r.userAgent || "";
      const robot = r.method === "HEAD" || appareil(ua) === "Robot / outil";
      const lieu = [r.ville, r.region, r.pays].filter(Boolean).join(", ") || "-";
      const ref = r.referer || "";
      return `<tr class="${robot ? "robot" : ""}">
<td class="nowrap" title="${esc(r.date)} (UTC)">${esc(heureTana(r.date))}</td>
<td>${esc(r.method)}</td>
<td>${esc(lieu)}</td>
<td class="mono">${esc(r.ip) || "-"}</td>
<td class="ref">${ref ? `<span title="${esc(ref)}">${esc(ref)}</span>` : '<span class="vide">aucun</span>'}</td>
<td class="mono">${esc(r.url) || "-"}</td>
<td>${esc([r.utm_source, r.utm_medium, r.utm_campaign].filter(Boolean).join(" / ")) || "-"}</td>
<td class="nowrap" title="${esc(ua)}">${esc(appareil(ua))}${r.mobile === "?1" ? " 📱" : ""}</td>
<td>${esc((r.langue || "").split(",")[0]) || "-"}</td>
<td>${esc(r.fetchSite) || "-"}</td>
</tr>`;
    }).join("\n");
    return titre + "\n" + corps;
  }).join("\n");

  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Journal /api/redirect${jour ? " – " + esc(jour) : ""}</title>
<style>
*{box-sizing:border-box}
body{margin:0;padding:24px;font:14px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;color:#140F2D;background:#f6f5fb}
h1{margin:0 0 4px;font-size:20px}
.meta{color:#5b5775;margin-bottom:16px}
.barre{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin-bottom:12px}
input[type=search]{padding:8px 10px;border:1px solid #cfcbe3;border-radius:8px;min-width:280px;font:inherit}
label{color:#5b5775}
.cadre{overflow:auto;background:#fff;border:1px solid #e3e0f0;border-radius:10px;max-height:calc(100vh - 150px)}
table{border-collapse:collapse;width:100%}
th,td{padding:7px 10px;border-bottom:1px solid #eeecf6;text-align:left;vertical-align:top}
th{position:sticky;top:0;background:#140F2D;color:#fff;font-weight:600;white-space:nowrap;z-index:1}
tr.jour td{position:sticky;top:34px;background:#ece6ff;color:#7B2FF7;font-weight:700}
tbody tr:not(.jour):hover td{background:#fff4f8}
tr.robot td{color:#9a97ad}
.nowrap{white-space:nowrap}
.mono{font-family:ui-monospace,Consolas,monospace;font-size:12.5px}
.ref span{display:inline-block;max-width:340px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:bottom}
.vide{color:#b4b1c6;font-style:italic}
a{color:#FF2D78}
</style></head><body>
<h1>Journal /api/redirect${jour ? " – " + esc(jour) : ""}</h1>
<div class="meta">${rows.length} appel${rows.length > 1 ? "s" : ""} · du plus récent au plus ancien · heures de Tana (UTC+3), survoler l'heure pour l'UTC · lignes grisées : requêtes HEAD ou robots</div>
<div class="barre">
<input type="search" id="filtre" placeholder="Filtrer (pays, referer, IP, appareil…)" autofocus>
<label><input type="checkbox" id="robots"> masquer robots / HEAD</label>
<span id="compte"></span>
</div>
<div class="cadre"><table>
<thead><tr><th>Heure</th><th>Méthode</th><th>Lieu</th><th>IP</th><th>Referer</th><th>URL appelée</th><th>UTM</th><th>Appareil</th><th>Langue</th><th>Sec-Fetch-Site</th></tr></thead>
<tbody>
${lignes || '<tr><td colspan="10">Aucun appel enregistré.</td></tr>'}
</tbody></table></div>
<script>
(function(){
  var f=document.getElementById('filtre'),rb=document.getElementById('robots'),c=document.getElementById('compte');
  var rows=[].slice.call(document.querySelectorAll('tbody tr'));
  function maj(){
    var q=f.value.trim().toLowerCase(),n=0,jour=null,vus=0;
    rows.forEach(function(tr){
      if(tr.className==='jour'){ if(jour) jour.style.display=vus?'':'none'; jour=tr; vus=0; return; }
      var ok=(!q||tr.textContent.toLowerCase().indexOf(q)>-1||(tr.innerHTML.toLowerCase().indexOf(q)>-1))&&!(rb.checked&&tr.className==='robot');
      tr.style.display=ok?'':'none'; if(ok){n++;vus++;}
    });
    if(jour) jour.style.display=vus?'':'none';
    c.textContent=(q||rb.checked)?n+' ligne(s) affichée(s)':'';
  }
  f.addEventListener('input',maj); rb.addEventListener('change',maj);
})();
</script>
</body></html>`;
}

// GET /api/redirect-log?key=...                 -> tout le journal (.txt, tabulations)
// GET /api/redirect-log?key=...&jour=AAAA-MM-JJ -> un seul jour (UTC)
// GET /api/redirect-log?key=...&voir=1          -> tableau lisible dans le navigateur, du plus récent au plus ancien
export async function GET(request: Request) {
  const url = new URL(request.url);
  const key = process.env.REDIRECT_LOG_KEY;
  if (!key || url.searchParams.get("key") !== key) return new Response("Not found", { status: 404 });
  if (!blobConfigured()) return txt("# Journal indisponible : aucun store Blob relié au projet.\n");

  const jourParam = url.searchParams.get("jour");
  const jour = jourParam && /^\d{4}-\d{2}-\d{2}$/.test(jourParam) ? jourParam : null;
  const prefix = "redirect-log/" + (jour ? jour + "/" : "");
  let rows: LogEntry[];
  try {
    rows = await readEntries(prefix);
  } catch (err) {
    return txt(`# Erreur de lecture du store Blob : ${err instanceof Error ? err.message : String(err)}\n`);
  }

  if (url.searchParams.get("voir")) {
    const recents = [...rows].sort((a, b) => b.date.localeCompare(a.date));
    return new Response(html(recents, jour), { headers: { "Content-Type": "text/html; charset=utf-8", ...NO_INDEX } });
  }

  const clean = (s: string | undefined) => (s || "-").replace(/[\t\r\n]+/g, " ");
  const body = `# Journal /api/redirect - ${rows.length} appels (dates en UTC)\n${COLS.join("\t")}\n${rows.map((r) => COLS.map((c) => clean(r[c])).join("\t")).join("\n")}\n`;
  return txt(body, `redirect-log${jour ? "-" + jour : ""}.txt`);
}
