const DESTINATION = "https://t.vlmai-5.com/428338/10022/37967?aff_sub5=SF_006OG000004lmDN";
const HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "strict-origin-when-cross-origin"
};

export const dynamic = "force-dynamic";

// Une ligne JSON par appel, lisible dans Vercel > Logs (filtre : "redirect-log").
function log(request: Request) {
  const h = request.headers;
  const url = new URL(request.url);
  console.log(JSON.stringify({
    tag: "redirect-log",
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
  }));
}

export function GET(request: Request) {
  log(request);
  return new Response(null, {
    status: 302,
    headers: { Location: DESTINATION, ...HEADERS }
  });
}
export const HEAD = GET;
