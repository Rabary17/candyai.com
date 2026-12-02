// Contrôle bloquant des liens d'affiliation avant chaque build (prebuild).
// 1. Chaque AFF_*_URL défini dans l'environnement doit être une URL https propre
//    (pas de "u0026", "&amp;", "&&", espace, paramètre vide).
// 2. Chaque program="…" / program: "…" utilisé dans le contenu doit exister dans lib/affiliates.ts.
// Les programmes sans URL ne bloquent pas : la route /go/ renvoie vers la page de repli.
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const erreurs = [];
const avert = [];

for (const [k, v] of Object.entries(process.env)) {
  if (!/^AFF_.*_URL$/.test(k) || !v || !v.trim()) continue;
  const u = v.trim();
  if (/u0026|&amp;|&&|\s/.test(u)) erreurs.push(`${k} : caractère parasite (u0026, &amp;, && ou espace) dans « ${u} »`);
  let url;
  try { url = new URL(u); } catch { erreurs.push(`${k} : URL invalide « ${u} »`); continue; }
  if (url.protocol !== "https:") erreurs.push(`${k} : doit commencer par https://`);
  for (const [p, val] of url.searchParams) if (!val) avert.push(`${k} : paramètre « ${p} » vide`);
  if (url.search === "" && !/[A-Za-z0-9]{8,}/.test(url.pathname)) avert.push(`${k} : aucun identifiant affilié visible dans l'URL`);
}

const aff = fs.readFileSync(path.join(ROOT, "lib", "affiliates.ts"), "utf8");
const connus = new Set([...aff.matchAll(/^\s{2}"?([a-z0-9-]+)"?: \{\s*$/gm)].map((m) => m[1]));
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : /\.mdx?$/.test(e.name) ? [path.join(d, e.name)] : []));
for (const f of walk(path.join(ROOT, "content"))) {
  const s = fs.readFileSync(f, "utf8");
  for (const m of s.matchAll(/program(?:=|: )"([a-z0-9-]+)"/g)) {
    if (!connus.has(m[1])) erreurs.push(`${path.relative(ROOT, f)} : programme inconnu « ${m[1]} »`);
  }
}
for (const m of fs.readFileSync(path.join(ROOT, "data", "tables.ts"), "utf8").matchAll(/program: "([a-z0-9-]+)"/g)) {
  if (!connus.has(m[1])) erreurs.push(`data/tables.ts : programme inconnu « ${m[1]} »`);
}

avert.forEach((a) => console.warn("⚠ " + a));
if (erreurs.length) {
  console.error("✗ Liens d'affiliation :\n  " + [...new Set(erreurs)].join("\n  "));
  process.exit(1);
}
console.log(`✓ Liens d'affiliation : ${connus.size} programmes connus, aucune erreur.`);
