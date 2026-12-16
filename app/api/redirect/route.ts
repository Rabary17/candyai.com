import { after } from "next/server";
import { buildEntry, saveEntry, blobConfigured } from "@/lib/redirect-log";

// const DESTINATION = "https://t.vlmai-5.com/428338/9022/34379?aff_sub5=SF_006OG000004lmDN";
const DESTINATION = "https://promptchan.com/m/4MbSJEAgAAMSnxW7qgEjRyw717h2/renaud?landing=/nsfw-ai-chat";
const HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "strict-origin-when-cross-origin"
};

export const dynamic = "force-dynamic";

// Chaque appel : une ligne dans Vercel Logs + un enregistrement permanent dans Vercel Blob.
function log(request: Request) {
  const e = buildEntry(request);
  console.log(JSON.stringify({ tag: "redirect-log", ...e }));
  if (blobConfigured()) after(() => saveEntry(e));
}

export function GET(request: Request) {
  log(request);
  return new Response(null, { status: 302, headers: { Location: DESTINATION, ...HEADERS } });
}
export const HEAD = GET;
