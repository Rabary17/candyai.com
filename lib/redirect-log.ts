import { put, list, get } from "@vercel/blob";

// Le store Blob est relié au projet soit par jeton (BLOB_READ_WRITE_TOKEN), soit par OIDC (BLOB_STORE_ID).
export const blobConfigured = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

export type LogEntry = Record<string, string>;

export function buildEntry(request: Request): LogEntry {
  const h = request.headers;
  const url = new URL(request.url);
  const g = (k: string) => h.get(k) || "";
  const dec = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };
  return {
    date: new Date().toISOString(),
    method: request.method,
    ip: g("x-forwarded-for").split(",")[0].trim() || g("x-real-ip"),
    ipChain: g("x-forwarded-for"),
    pays: g("x-vercel-ip-country"),
    region: g("x-vercel-ip-country-region"),
    ville: dec(g("x-vercel-ip-city")),
    latitude: g("x-vercel-ip-latitude"),
    longitude: g("x-vercel-ip-longitude"),
    fuseau: g("x-vercel-ip-timezone"),
    referer: g("referer"),
    origin: g("origin"),
    url: url.pathname + url.search,
    query: url.search,
    utm_source: url.searchParams.get("utm_source") || url.searchParams.get("src") || "",
    utm_medium: url.searchParams.get("utm_medium") || "",
    utm_campaign: url.searchParams.get("utm_campaign") || "",
    userAgent: g("user-agent"),
    plateforme: g("sec-ch-ua-platform").replace(/"/g, ""),
    mobile: g("sec-ch-ua-mobile"),
    navigateur: g("sec-ch-ua"),
    langue: g("accept-language"),
    fetchSite: g("sec-fetch-site"),
    fetchMode: g("sec-fetch-mode"),
    fetchDest: g("sec-fetch-dest"),
    dnt: g("dnt"),
    requestId: g("x-vercel-id"),
  };
}

async function putJson(path: string, body: string) {
  const opts = { addRandomSuffix: true, contentType: "application/json" } as const;
  try {
    await put(path, body, { ...opts, access: "private" });
  } catch {
    await put(path, body, { ...opts, access: "public" });
  }
}

export async function saveEntry(e: LogEntry) {
  const path = `redirect-log/${e.date.slice(0, 10)}/${e.date.replace(/[:.]/g, "-")}.json`;
  const body = JSON.stringify(e);
  for (let i = 0; i < 3; i++) {
    try { await putJson(path, body); return; } catch (err) {
      if (i === 2) console.error("redirect-log blob", err);
      await new Promise((r) => setTimeout(r, 300 * (i + 1)));
    }
  }
}

async function readOne(url: string): Promise<LogEntry | null> {
  for (const access of ["private", "public"] as const) {
    try {
      const r = await get(url, { access, useCache: false });
      if (r && r.statusCode === 200) return await new Response(r.stream).json();
    } catch { /* essai suivant */ }
  }
  return null;
}

export async function readEntries(prefix: string): Promise<LogEntry[]> {
  const urls: string[] = [];
  let cursor: string | undefined;
  do {
    const r = await list({ prefix, cursor, limit: 1000 });
    urls.push(...r.blobs.map((b) => b.url));
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  const rows: LogEntry[] = [];
  for (let i = 0; i < urls.length; i += 25) {
    const part = await Promise.all(urls.slice(i, i + 25).map(readOne));
    rows.push(...(part.filter(Boolean) as LogEntry[]));
  }
  return rows.sort((a, b) => a.date.localeCompare(b.date));
}
