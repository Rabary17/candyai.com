// Traduction française des cellules de data/tables.ts (les données restent saisies une seule fois, en anglais).
const FR: Record<string, string> = {
  "Chat": "Chat", "Images": "Images", "Voice": "Voix", "Voice calls": "Appels vocaux", "Video": "Vidéo", "Live Action video": "Vidéo Live Action",
  "Monthly credits": "Crédits mensuels", "Monthly tokens": "Jetons mensuels", "Text chat": "Chat texte", "Replika (friend mode)": "Replika (mode ami)",
  "1 image": "1 image", "1,000 (Deluxe 5,000)": "1 000 (Deluxe : 5 000)", "100–300 coins/clip": "100 à 300 pièces par clip",
  "5 a day": "5 par jour", "5 a day + 5–10 coins each": "5 par jour, puis 5 à 10 pièces chacune", "5 in total": "5 au total", "5 messages in total": "5 messages au total",
  "50 a day": "50 par jour", "50 messages a day": "50 messages par jour", "50 msgs/day": "50 messages/jour", "55 once": "55, une seule fois",
  "Basic model, filtered": "Modèle de base, filtré", "Best long-term memory": "Meilleure mémoire à long terme", "Can change after updates": "Peut changer après une mise à jour",
  "Community library, NSFW toggle": "Bibliothèque communautaire, option NSFW", "Curated + custom": "Sélection + sur mesure", "Custom characters + images": "Personnages sur mesure + images",
  "Email": "E-mail", "Fewer filters, huge library": "Moins de filtres, immense bibliothèque", "Fluid, warm": "Fluide, chaleureux", "Free": "Gratuit", "Free role-play": "Roleplay gratuit",
  "Free tier": "Offre gratuite", "Friendship": "Amitié", "Good": "Bonne", "Huge, community-made": "Immense, créée par la communauté", "Huge, user-made": "Immense, créée par les utilisateurs",
  "Images & customisation": "Images et personnalisation", "Large + custom": "Large + sur mesure", "Large, community-made": "Large, créée par la communauté", "Large, user-made": "Large, créée par les utilisateurs",
  "Limited": "Limité", "Limited (changed in 2026)": "Limité (modifié en 2026)", "Limited daily": "Limité par jour", "Memory & long chats": "Mémoire et longues conversations",
  "Memory & role-play": "Mémoire et roleplay", "Memory + images & video": "Mémoire, images et vidéo", "Memory, role-play & video": "Mémoire, roleplay et vidéo", "No": "Non", "No romance": "Pas de romance",
  "One companion, no role-play": "Un seul compagnon, pas de roleplay", "Optional": "En option", "Optional (18+)": "En option (18+)", "Role-play": "Roleplay", "Romance & images": "Romance et images",
  "Slips after ~50 msgs": "Décroche après ~50 messages", "Slips reported": "Oublis signalés", "Slower replies": "Réponses plus lentes", "Stable": "Stable", "Strict": "Strict", "Strict filter": "Filtre strict",
  "Strong": "Solide", "Text role-play": "Roleplay texte", "Unlimited": "Illimité", "Unlimited (friend)": "Illimité (mode ami)", "Up to 100 saved memories": "Jusqu'à 100 souvenirs enregistrés",
  "Very short trial": "Essai très court", "Warm, supportive": "Chaleureux, bienveillant", "~15–20 tokens": "~15 à 20 jetons", "~3 tokens/min": "~3 jetons/min", "~4 tokens": "~4 jetons", "~50 coins/min": "~50 pièces/min",
  "✅ (any gender)": "✅ (tous genres)", "✅ (boyfriend mode)": "✅ (mode petit ami)", "✅ coins": "✅ pièces", "✅ community-made": "✅ créés par la communauté", "✅ tokens": "✅ jetons", "✅ user-made": "✅ créés par les utilisateurs",
};
export function cellFr(s: string): string {
  if (FR[s]) return FR[s];
  return s
    .replace(/^\$(\d+)\.(\d\d) \(yearly\)$/, "$1,$2 $ (en annuel)")
    .replace(/^\$(\d+)\.(\d\d)\/yr \(Pro\)$/, "$1,$2 $/an (Pro)")
    .replace(/^(\d)\.(\d)\/10$/, "$1,$2/10");
}
