import type { MetadataRoute } from "next";
import { allDocs, translationsOf } from "@/lib/content";
import { getAllPosts, postUrl } from "@/lib/posts";
import { SITE_URL, TODO_POLICY, LOCALE, type Lang } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = (["en", "fr"] as const).flatMap((l) => getAllPosts(l)).map((p) => ({ url: SITE_URL + postUrl(p), lastModified: p.updated || p.date }));
  return [...pages(), ...posts];
}

function pages(): MetadataRoute.Sitemap {
  return allDocs()
    .filter((d) => !(d.hasTodo && TODO_POLICY === "noindex"))
    .map((d) => {
      const g = translationsOf(d.route);
      const langs: Record<string, string> = {};
      for (const [l, r] of Object.entries(g)) langs[LOCALE[l as Lang]] = SITE_URL + r;
      return { url: SITE_URL + d.route, lastModified: d.front.updated, alternates: Object.keys(langs).length > 1 ? { languages: langs } : undefined };
    });
}
