// lib/affiliates.ts
// Source unique de vérité pour tous les liens affiliés.
// Les URL viennent des variables d'environnement (Vercel) ; à défaut, des liens CrakRevenue ci-dessous.

export type ProgramId = "candy-ai" | "ourdream-ai" | "kupid-ai" | "nectar-ai" | "replika" | "crushon-ai" | "nomi-ai" | "secrets-ai" | "joi-ai" | "spicychat" | "promptchan" | "dreamgf" | "dittin-ai" | "seduced-ai" | "soulfun" | "romantic-ai" | "girlfriendgpt" | "lovescape" | "darlink-ai" | "xotic-ai";

type Program = {
  name: string;
  /** URL de base : lien direct (option A) ou lien réseau complet (option B). */
  url?: string;
  /** Option A : nom du paramètre d'identifiant affilié (ref, via, aff…) et sa valeur. */
  idParam?: string;
  idValue?: string;
  /** Nom du paramètre de sous-ID (aff_sub chez CrakRevenue, sub1 / subid ailleurs). */
  subParam?: string;
  /** Chemins de deep links pour un lien direct (ignorés pour un lien réseau). */
  deepLinks?: Record<string, string>;
  /** Code promo actif, affiché par <OffersBox>. */
  promoCode?: string;
  /** Page interne de repli si le programme n'est pas configuré. */
  fallback: { en: string; fr: string };
};

const env = (key: string) => {
  const v = process.env[key]?.trim();
  return v ? v : undefined;
};

export const PROGRAMS: Record<ProgramId, Program> = {
  "candy-ai": {
    name: "Candy AI",
    url: env("AFF_CANDY_AI_URL") ?? "https://t.vlmai-5.com/428338/6646?aff_sub5=SF_006OG000004lmDN", // CrakRevenue PPS
    idParam: env("AFF_CANDY_AI_ID_PARAM"),
    idValue: env("AFF_CANDY_AI_ID"),
    subParam: env("AFF_CANDY_AI_SUB_PARAM") ?? "aff_sub",
    deepLinks: { pricing: "/pricing", signup: "/signup", create: "/create" }, // à vérifier sur le site officiel
    promoCode: env("AFF_CANDY_AI_PROMO"),
    fallback: { en: "/", fr: "/fr/" },
  },
  "ourdream-ai": {
    name: "OurDream AI",
    url: env("AFF_OURDREAM_AI_URL") ?? "https://t.vlmai-5.com/428338/7709?aff_sub5=SF_006OG000004lmDN", // CrakRevenue PPS
    subParam: env("AFF_OURDREAM_AI_SUB_PARAM") ?? "aff_sub",
    fallback: { en: "/ourdream-ai/", fr: "/fr/ourdream-ai/" },
  },
  "kupid-ai": {
    name: "Kupid AI",
    url: env("AFF_KUPID_AI_URL") ?? "https://t.vlmai-5.com/428338/10469/0?aff_sub5=SF_006OG000004lmDN", // CrakRevenue PPS
    subParam: env("AFF_KUPID_AI_SUB_PARAM") ?? "aff_sub",
    fallback: { en: "/alternatives/", fr: "/fr/alternatives/" },
  },
  "nectar-ai": {
    name: "Nectar AI",
    url: env("AFF_NECTAR_AI_URL"),
    subParam: env("AFF_NECTAR_AI_SUB_PARAM") ?? "sub1",
    fallback: { en: "/alternatives/", fr: "/fr/alternatives/" },
  },
  "crushon-ai": {
    name: "CrushOn AI",
    url: env("AFF_CRUSHON_AI_URL"),
    subParam: env("AFF_CRUSHON_AI_SUB_PARAM") ?? "sub1",
    fallback: { en: "/crushon-ai/", fr: "/fr/crushon-ai/" },
  },
  "nomi-ai": {
    name: "Nomi AI",
    url: env("AFF_NOMI_AI_URL"),
    subParam: env("AFF_NOMI_AI_SUB_PARAM") ?? "sub1",
    fallback: { en: "/nomi-ai/", fr: "/fr/compagnon-ia/" },
  },
  "secrets-ai": {
    name: "Secrets AI",
    url: env("AFF_SECRETS_AI_URL") ?? "https://t.vlmai-5.com/428338/10381/0?aff_sub5=SF_006OG000004lmDN", // CrakRevenue PPS
    subParam: env("AFF_SECRETS_AI_SUB_PARAM") ?? "aff_sub",
    fallback: { en: "/ai-girlfriend/", fr: "/fr/petite-amie-ia/" },
  },
  "joi-ai": {
    name: "Joi AI",
    url: env("AFF_JOI_AI_URL") ?? "https://t.vlmai-5.com/428338/8203?aff_sub5=SF_006OG000004lmDN", // CrakRevenue PPS
    subParam: env("AFF_JOI_AI_SUB_PARAM") ?? "aff_sub",
    fallback: { en: "/ai-roleplay/", fr: "/fr/ia-roleplay/" },
  },
  "spicychat": {
    name: "SpicyChat",
    url: env("AFF_SPICYCHAT_URL") ?? "https://t.vlmai-5.com/428338/8372?aff_sub5=SF_006OG000004lmDN", // CrakRevenue PPS
    subParam: env("AFF_SPICYCHAT_SUB_PARAM") ?? "aff_sub",
    fallback: { en: "/alternatives/", fr: "/fr/alternatives/" },
  },
  "promptchan": {
    name: "PromptChan",
    url: env("AFF_PROMPTCHAN_URL") ?? "https://promptchan.com/m/4MbSJEAgAAMSnxW7qgEjRyw717h2", // Lien affilié direct PromptChan (ancien CrakRevenue PPS : https://t.vlmai-5.com/428338/10338/0?aff_sub5=SF_006OG000004lmDN)
    subParam: env("AFF_PROMPTCHAN_SUB_PARAM"), // pas de sous-ID connu sur le lien direct PromptChan
    fallback: { en: "/ai-girlfriend/generator/", fr: "/fr/petite-amie-ia/creer/" },
  },
  "dreamgf": {
    name: "DreamGF",
    url: env("AFF_DREAMGF_URL"), // Offre CrakRevenue 9057 : le lien https://t.vlmai-5.com/428338/9057 renvoie une page blanche (test du 7 déc. 2026). À renseigner dans AFF_DREAMGF_URL une fois l'offre approuvée.
    subParam: env("AFF_DREAMGF_SUB_PARAM") ?? "aff_sub",
    fallback: { en: "/ai-girlfriend/", fr: "/fr/petite-amie-ia/" },
  },
  "dittin-ai": {
    name: "Dittin AI",
    url: env("AFF_DITTIN_AI_URL"),
    subParam: env("AFF_DITTIN_AI_SUB_PARAM"),
    fallback: { en: "/ai-roleplay/", fr: "/fr/ia-roleplay/" },
  },
  "seduced-ai": {
    name: "Seduced AI",
    url: env("AFF_SEDUCED_AI_URL"),
    subParam: env("AFF_SEDUCED_AI_SUB_PARAM"),
    fallback: { en: "/ai-girlfriend/generator/", fr: "/fr/petite-amie-ia/creer/" },
  },
  "soulfun": {
    name: "SoulFun",
    url: env("AFF_SOULFUN_URL"),
    subParam: env("AFF_SOULFUN_SUB_PARAM"),
    fallback: { en: "/ai-girlfriend/", fr: "/fr/petite-amie-ia/" },
  },
  "romantic-ai": {
    name: "Romantic AI",
    url: env("AFF_ROMANTIC_AI_URL"),
    subParam: env("AFF_ROMANTIC_AI_SUB_PARAM"),
    fallback: { en: "/ai-companion/", fr: "/fr/compagnon-ia/" },
  },
  "girlfriendgpt": {
    name: "GirlfriendGPT",
    url: env("AFF_GIRLFRIENDGPT_URL") ?? "https://t.vlmai-5.com/428338/7477?aff_sub5=SF_006OG000004lmDN", // CrakRevenue PPS
    subParam: env("AFF_GIRLFRIENDGPT_SUB_PARAM") ?? "aff_sub",
    fallback: { en: "/ai-girlfriend/", fr: "/fr/petite-amie-ia/" },
  },
  lovescape: {
    name: "Lovescape",
    url: env("AFF_LOVESCAPE_URL") ?? "https://t.vlmai-5.com/428338/7886?aff_sub5=SF_006OG000004lmDN", // CrakRevenue PPS
    subParam: env("AFF_LOVESCAPE_SUB_PARAM") ?? "aff_sub",
    fallback: { en: "/ai-girlfriend/", fr: "/fr/lovescape/" },
  },
  "darlink-ai": {
    name: "DarLink AI",
    url: env("AFF_DARLINK_AI_URL") ?? "https://t.vlmai-5.com/428338/10345/0?aff_sub5=SF_006OG000004lmDN", // CrakRevenue PPS
    subParam: env("AFF_DARLINK_AI_SUB_PARAM") ?? "aff_sub",
    fallback: { en: "/ai-girlfriend/", fr: "/fr/darlink-ai/" },
  },
  "xotic-ai": {
    name: "Xotic AI",
    url: env("AFF_XOTIC_AI_URL"),
    subParam: env("AFF_XOTIC_AI_SUB_PARAM"),
    fallback: { en: "/ai-girlfriend/", fr: "/fr/petite-amie-ia/" },
  },
  replika: {
    name: "Replika",
    url: env("AFF_REPLIKA_URL"),
    fallback: { en: "/ai-companion/replika-review/", fr: "/fr/compagnon-ia/replika-avis/" },
  },
};

export function isProgramId(v: string): v is ProgramId {
  return v in PROGRAMS;
}

/** Sous-ID lisible et court : en_candy-ai-pricing_price-cards (max 64 car., caractères sûrs). */
export function buildSubId(parts: { lang?: string; page?: string; placement?: string }) {
  return [parts.lang, parts.page, parts.placement]
    .filter(Boolean)
    .join("_")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "-")
    .slice(0, 64);
}

/**
 * Construit l'URL de destination finale.
 * Renvoie null si le programme n'est pas configuré (→ la route redirige vers la page de repli).
 */
export function buildAffiliateUrl(
  program: ProgramId,
  opts: { target?: string; subId?: string } = {}
): string | null {
  const p = PROGRAMS[program];
  if (!p.url) return null;

  const url = new URL(p.url);
  const isDirect = Boolean(p.idParam && p.idValue);

  // Deep link : seulement pour un lien direct (un lien réseau haché ne se modifie pas).
  if (isDirect && opts.target && p.deepLinks?.[opts.target]) {
    url.pathname = p.deepLinks[opts.target];
  }
  if (isDirect) url.searchParams.set(p.idParam!, p.idValue!);
  if (p.subParam && opts.subId) url.searchParams.set(p.subParam, opts.subId);

  return url.toString();
}
