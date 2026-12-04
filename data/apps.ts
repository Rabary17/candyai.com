// Fiches courtes utilisées par <AppReview id="..." /> (note, prix d'entrée, lien vers l'avis).
type App = { name: string; score?: string; price: { en: string; fr: string }; review?: { en?: string; fr?: string }; program?: string };
export const APPS: Record<string, App> = {
  "candy-ai": { name: "Candy AI", score: "7.4", price: { en: "$13.99/mo · ~$3.99/mo yearly", fr: "13,99 $/mois · ~3,99 $/mois en annuel" }, review: { en: "/candy-ai/", fr: "/fr/candy-ai/" }, program: "candy-ai" },
  "ourdream-ai": { name: "OurDream AI", score: "7.6", price: { en: "Free plan · $9.99/mo yearly", fr: "Gratuit · 9,99 $/mois en annuel" }, review: { en: "/ourdream-ai/", fr: "/fr/ourdream-ai/" }, program: "ourdream-ai" },
  "crushon-ai": { name: "CrushOn AI", score: "7.8", price: { en: "from $5.99/mo", fr: "dès 5,99 $/mois" }, review: { en: "/crushon-ai/", fr: "/fr/crushon-ai/" }, program: "crushon-ai" },
  "nomi-ai": { name: "Nomi AI", score: "8.1", price: { en: "$15.99/mo · $99.99/yr", fr: "15,99 $/mois · 99,99 $/an" }, review: { en: "/nomi-ai/", fr: "/fr/nomi-ai/" }, program: "nomi-ai" },
  "secrets-ai": { name: "Secrets AI", score: "7.3", price: { en: "Free plan · from $5.99/mo", fr: "Gratuit · dès 5,99 $/mois" }, review: { en: "/secrets-ai/", fr: "/fr/secrets-ai/" }, program: "secrets-ai" },
  replika: { name: "Replika", score: "7.0", price: { en: "Free · Pro ~$69.99/yr", fr: "Gratuit · Pro ~69,99 $/an" }, review: { en: "/ai-companion/replika-review/", fr: "/fr/compagnon-ia/replika-avis/" }, program: "replika" },
  "joi-ai": { name: "Joi AI", score: "7.0", price: { en: "Credits and subscription", fr: "Crédits et abonnement" }, review: { fr: "/fr/joi-ai/" }, program: "joi-ai" },
  spicychat: { name: "SpicyChat", score: "7.4", price: { en: "Free · paid tiers", fr: "Gratuit · offres payantes" }, review: { fr: "/fr/spicychat/" }, program: "spicychat" },
  "character-ai": { name: "Character AI", price: { en: "Free · c.ai+ ~$9.99/mo", fr: "Gratuit · c.ai+ ~9,99 $/mois" } },
};
