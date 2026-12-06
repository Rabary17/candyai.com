import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { LANGS, prefix, type Lang } from "./site";

const ROOT = path.join(process.cwd(), "content");

export type Front = {
  title: string;
  description: string;
  h1: string;
  lede?: string;
  template: "home" | "pillar" | "money" | "support" | "page";
  alternate?: string | null;
  image?: string | null;
  imageAlt?: string;
  schema?: string[];
  updated?: string;
  readNext?: string[];
  publishAt?: string; // publication programmée : la page n'existe qu'à partir de cette date (UTC)
};

export type Doc = { lang: Lang; route: string; slug: string[]; file: string; front: Front; body: string; hasTodo: boolean };

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith(".mdx") ? [path.join(dir, e.name)] : []
  );
}

function toSlug(lang: Lang, file: string): string[] {
  const rel = path.relative(path.join(ROOT, lang), file).replace(/\.mdx$/, "");
  const parts = rel.split(path.sep);
  if (parts[parts.length - 1] === "index") parts.pop();
  return parts;
}

export function routeOf(lang: Lang, slug: string[]) {
  const p = slug.length ? `/${slug.join("/")}/` : "/";
  return lang === "en" ? p : `${prefix(lang)}${p}`;
}

const TODAY = process.env.FAKE_TODAY ?? new Date().toISOString().slice(0, 10);
export function isLive(front: Front) {
  return !front.publishAt || front.publishAt <= TODAY;
}

let cacheFull: Doc[] | null = null;
/** Toutes les pages, y compris celles dont la publication est programmée plus tard. */
export function allDocsFull(): Doc[] {
  if (cacheFull) return cacheFull;
  const docs: Doc[] = [];
  for (const lang of LANGS as readonly Lang[]) {
    if (!fs.existsSync(path.join(ROOT, lang))) continue;
    for (const file of walk(path.join(ROOT, lang))) {
      const raw = fs.readFileSync(file, "utf8");
      const { data, content } = matter(raw);
      const slug = toSlug(lang, file);
      docs.push({ lang, slug, file, route: routeOf(lang, slug), front: data as Front, body: content, hasTodo: content.includes("<Todo") });
    }
  }
  cacheFull = docs;
  return docs;
}

let cache: Doc[] | null = null;
/** Pages publiées à la date du build (sitemap, llms.txt, hreflang, routes, maillage). */
export function allDocs(): Doc[] {
  if (cache) return cache;
  cache = allDocsFull().filter((d) => isLive(d.front));
  return cache;
}

/** true si la route existe dans le contenu mais n'est pas encore publiée (lien interne à neutraliser). */
export function isUnpublishedRoute(href: string): boolean {
  const route = (href.split(/[#?]/)[0].endsWith("/") ? href : href + "/").split(/[#?]/)[0];
  const full = allDocsFull().some((d) => d.route === route);
  if (!full) return false;
  return !allDocs().some((d) => d.route === route);
}

export function getDoc(lang: Lang, slug: string[] = []) {
  const route = routeOf(lang, slug);
  return allDocs().find((d) => d.route === route) ?? null;
}

export function byRoute(route: string) {
  return allDocs().find((d) => d.route === route) ?? null;
}

/** Groupes de traduction : composantes connexes des liens `alternate`. Renvoie { langue: route }. */
let groups: Map<string, Partial<Record<Lang, string>>> | null = null;
export function translationsOf(route: string): Partial<Record<Lang, string>> {
  if (!groups) {
    const docs = allDocs();
    const parent = new Map<string, string>();
    const find = (x: string): string => { while (parent.get(x) && parent.get(x) !== x) x = parent.get(x)!; return x; };
    for (const d of docs) parent.set(d.route, d.route);
    for (const d of docs) if (d.front.alternate && parent.has(d.front.alternate)) parent.set(find(d.route), find(d.front.alternate));
    const byRoot = new Map<string, Partial<Record<Lang, string>>>();
    for (const d of docs) { const r = find(d.route); const g = byRoot.get(r) ?? {}; if (!g[d.lang]) g[d.lang] = d.route; byRoot.set(r, g); }
    groups = new Map();
    for (const d of docs) groups.set(d.route, byRoot.get(find(d.route))!);
  }
  return groups.get(route) ?? {};
}
