import { after } from "next/server";
import { buildEntry, saveEntry, blobConfigured } from "@/lib/redirect-log";

const DESTINATION = "https://candyai.gg/home2?via=jwi72m";

const HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "strict-origin-when-cross-origin",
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
