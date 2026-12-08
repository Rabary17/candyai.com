// Redirection affiliée : même réponse pour tous les visiteurs (pas de filtrage par user-agent).
const DESTINATION = "https://t.vlmai-5.com/428338/10022/37967?aff_sub5=SF_006OG000004lmDN";
const HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };

export const dynamic = "force-dynamic";

export function GET() {
  return new Response(null, { status: 302, headers: { Location: DESTINATION, ...HEADERS } });
}
export const HEAD = GET;
