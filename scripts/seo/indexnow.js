// IndexNow (Bing, Yandex, Seznam, Naver…) : signale les pages nouvelles ou modifiées.
// Lit les sitemaps EN LIGNE, garde les URL dont lastmod date d'aujourd'hui ou d'hier (UTC),
// et les envoie à api.indexnow.org. INDEXNOW_ALL=1 envoie tout le sitemap (premier envoi).
// La clé est publique par conception : elle est servie par le site à /<clé>.txt.
const HOST = process.env.INDEXNOW_HOST || "www.aigirlfriendrated.com";
const KEY = process.env.INDEXNOW_KEY || "2a36c1caa5d55471688d0e2c7db858cf";
const ALL = process.env.INDEXNOW_ALL === "1" || process.env.INDEXNOW_ALL === "true";
const base = "https://" + HOST;

async function entries(path) {
  const r = await fetch(base + path, { headers: { "User-Agent": "indexnow-submit" } });
  if (!r.ok) throw new Error(path + " -> HTTP " + r.status);
  const xml = await r.text();
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
    loc: (m[1].match(/<loc>([^<]+)<\/loc>/) || [])[1],
    lastmod: (m[1].match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1] || "",
  })).filter((e) => e.loc);
}

(async () => {
  const k = await fetch(base + "/" + KEY + ".txt");
  if (!k.ok || (await k.text()).trim() !== KEY) throw new Error("Fichier de clé introuvable en ligne : " + base + "/" + KEY + ".txt");
  const all = [...(await entries("/page-sitemap.xml")), ...(await entries("/post-sitemap.xml"))];
  const since = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  const urls = [...new Set((ALL ? all : all.filter((e) => e.lastmod.slice(0, 10) >= since)).map((e) => e.loc))];
  console.log(all.length + " URL dans les sitemaps, " + urls.length + " à signaler" + (ALL ? " (envoi complet)" : " (lastmod >= " + since + ")"));
  if (urls.length === 0) return;
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: base + "/" + KEY + ".txt", urlList: urls }),
  });
  console.log("IndexNow -> HTTP " + res.status + " " + res.statusText);
  urls.forEach((u) => console.log(" - " + u));
  if (res.status !== 200 && res.status !== 202) { console.log(await res.text()); process.exit(1); }
})().catch((e) => { console.error(String(e)); process.exit(1); });
