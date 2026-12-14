import { after } from "next/server";
import { put } from "@vercel/blob";

const DESTINATION = "https://t.vlmai-5.com/428338/9022/34379?aff_sub5=SF_006OG000004lmDN";
const HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "strict-origin-when-cross-origin"
};

export const dynamic = "force-dynamic";

function entry(request: Request) {
  const h = request.headers;
  const url = new URL(request.url);
  return {
    date: new Date().toISOString(),
    method: request.method,
    ip: (h.get("x-forwarded-for") || "").split(",")[0].trim() || h.get("x-real-ip") || "",
    pays: h.get("x-vercel-ip-country") || "",
    region: h.get("x-vercel-ip-country-region") || "",
    ville: decodeURIComponent(h.get("x-vercel-ip-city") || ""),
    referer: h.get("referer") || "",
    userAgent: h.get("user-agent") || "",
    langue: h.get("accept-language") || "",
    query: url.search,
  };
}

// Journal permanent : un petit fichier JSON par appel dans Vercel Blob (redirect-log/AAAA-MM-JJ/...).
// Lecture en .txt via /api/redirect-log?key=REDIRECT_LOG_KEY
function log(request: Request) {
  const e = entry(request);
  console.log(JSON.stringify({ tag: "redirect-log", ...e }));
  if (!process.env.BLOB_READ_WRITE_TOKEN) return;
  after(async () => {
    try {
      const path = `redirect-log/${e.date.slice(0, 10)}/${e.date.replace(/[:.]/g, "-")}.json`;
      const opts = { addRandomSuffix: true, contentType: "application/json" };
      // Store public ou privé selon la configuration choisie dans Vercel
      try {
        await put(path, JSON.stringify(e), { ...opts, access: "public" });
      } catch {
        await put(path, JSON.stringify(e), { ...opts, access: "private" });
      }
    } catch (err) {
      console.error("redirect-log blob", err);
    }
  });
}

export function GET(request: Request) {
  log(request);
  return new Response(null, {
    status: 302,
    headers: { Location: DESTINATION, ...HEADERS }
  });
}
export const HEAD = GET;
