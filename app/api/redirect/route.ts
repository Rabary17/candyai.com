import { after } from "next/server";
import { buildEntry, saveEntry, blobConfigured } from "@/lib/redirect-log";

const DESTINATION = "https://promptchan.com/m/4MbSJEAgAAMSnxW7qgEjRyw717h2/renaud?landing=/nsfw-ai-chat";

const HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  // La page relais envoie uniquement son origine (https://www.aigirlfriendrated.com/) comme Referer
  "Referrer-Policy": "origin",
};

export const dynamic = "force-dynamic";

// Page relais plutôt qu'une 302 : avec une 302, le navigateur garde le Referer de la page cliquée
// (par ex. dev.monsite.com). Ici, c'est cette page, servie depuis www.aigirlfriendrated.com, qui
// déclenche la navigation : la destination reçoit donc https://www.aigirlfriendrated.com/ comme Referer.
const escAttr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const DEST_ATTR = escAttr(DESTINATION);
const DEST_JS = JSON.stringify(DESTINATION).replace(/</g, "\\u003c");

const HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="referrer" content="origin">
<meta name="robots" content="noindex, nofollow">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Redirecting…</title>
<script>location.replace(${DEST_JS});</script>
<noscript><meta http-equiv="refresh" content="0;url=${DEST_ATTR}"></noscript>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#140F2D;color:#fff;font:16px/1.5 system-ui,sans-serif}a{color:#FF2D78}</style>
</head>
<body>
<p>Redirecting… <a href="${DEST_ATTR}" referrerpolicy="origin">Continue</a></p>
</body>
</html>`;

function log(request: Request) {
  const e = buildEntry(request);
  console.log(JSON.stringify({ tag: "redirect-log", ...e }));
  if (blobConfigured()) after(() => saveEntry(e));
}

export function GET(request: Request) {
  log(request);
  return new Response(HTML, { status: 200, headers: HEADERS });
}

export function HEAD(request: Request) {
  log(request);
  return new Response(null, { status: 200, headers: HEADERS });
}
