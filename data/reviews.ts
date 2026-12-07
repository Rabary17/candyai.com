// Avis d'utilisateurs relevés sur les plateformes publiques (Trustpilot, Google Play).
// Chiffres relevés à la main le CHECKED ci-dessous. Les thèmes sont notre synthèse, pas des citations.
type L = "en" | "fr" | "es" | "de" | "it";
type T5 = Record<L, string>;
export const REVIEWS_CHECKED = "2026-12-06";

export type ReviewSource = {
  platform: "Trustpilot" | "Google Play" | "App Store";
  url: string;
  status: "ok" | "removed";
  score?: number;
  count?: string;
  dist?: [number, number, number, number, number]; // 5★ → 1★
  claimed?: boolean;
  img?: string;
  note?: T5;
};
export type AppReviews = { sources: ReviewSource[]; pos: string[]; neg: string[]; note?: T5 };

export const THEMES: Record<string, T5> = {
  memory: { en: "Memory that holds over time", fr: "Une mémoire qui tient dans la durée", es: "Memoria que se mantiene en el tiempo", de: "Gedächtnis, das über längere Zeit hält", it: "Memoria che regge nel tempo" },
  crypto: { en: "Discreet payment, crypto accepted", fr: "Paiement discret, crypto acceptée", es: "Pago discreto, cripto aceptada", de: "Diskrete Zahlung, Krypto möglich", it: "Pagamento discreto, cripto accettate" },
  personality: { en: "Characters that stay consistent and feel real", fr: "Des personnages cohérents et crédibles", es: "Personajes coherentes y creíbles", de: "Stimmige, glaubwürdige Charaktere", it: "Personaggi coerenti e credibili" },
  creation: { en: "Character creation tools", fr: "Les outils de création de personnage", es: "Las herramientas para crear personajes", de: "Die Werkzeuge zur Charaktererstellung", it: "Gli strumenti per creare personaggi" },
  images: { en: "Image quality", fr: "La qualité des images", es: "La calidad de las imágenes", de: "Die Bildqualität", it: "La qualità delle immagini" },
  attachment: { en: "Long-term users attached to their companion", fr: "Des utilisateurs de longue date attachés à leur compagnon", es: "Usuarios veteranos apegados a su compañero", de: "Langjährige Nutzer, die an ihrem Begleiter hängen", it: "Utenti di lunga data affezionati al loro compagno" },
  freechat: { en: "Free chat that goes a long way", fr: "Un chat gratuit qui va loin", es: "Un chat gratis que da para mucho", de: "Kostenloser Chat mit viel Spielraum", it: "Una chat gratuita che va lontano" },
  voice: { en: "Natural voice chats", fr: "Des échanges vocaux naturels", es: "Conversaciones de voz naturales", de: "Natürlich klingende Sprachchats", it: "Chat vocali naturali" },
  improving: { en: "Steady improvements over the months", fr: "Des progrès réguliers au fil des mois", es: "Mejoras constantes con los meses", de: "Stetige Verbesserungen über die Monate", it: "Miglioramenti costanti nel corso dei mesi" },
  features: { en: "Detailed settings to shape the result", fr: "Des réglages détaillés pour façonner le résultat", es: "Ajustes detallados para afinar el resultado", de: "Detaillierte Einstellungen für das Ergebnis", it: "Impostazioni dettagliate per affinare il risultato" },
  tiers: { en: "Little visible difference between paid tiers", fr: "Peu de différence visible entre les formules payantes", es: "Poca diferencia visible entre planes de pago", de: "Kaum sichtbarer Unterschied zwischen den Bezahlstufen", it: "Poca differenza visibile tra i piani a pagamento" },
  imgAccuracy: { en: "Generated images that miss the request", fr: "Des images générées qui ne suivent pas la demande", es: "Imágenes generadas que no siguen la petición", de: "Generierte Bilder, die die Anfrage verfehlen", it: "Immagini generate che non seguono la richiesta" },
  repetition: { en: "Repetitive replies", fr: "Des réponses répétitives", es: "Respuestas repetitivas", de: "Sich wiederholende Antworten", it: "Risposte ripetitive" },
  moderation: { en: "Content restrictions and creations removed by moderation", fr: "Des restrictions de contenu et des créations supprimées par la modération", es: "Restricciones de contenido y creaciones eliminadas por moderación", de: "Inhaltsbeschränkungen und von der Moderation gelöschte Kreationen", it: "Restrizioni sui contenuti e creazioni rimosse dalla moderazione" },
  premium: { en: "Premium promises judged unkept", fr: "Des promesses premium jugées non tenues", es: "Promesas premium que se consideran incumplidas", de: "Premium-Versprechen, die als nicht eingehalten gelten", it: "Promesse premium giudicate non mantenute" },
  credits: { en: "Credits charged for failed generations", fr: "Des crédits débités pour des générations ratées", es: "Créditos cobrados por generaciones fallidas", de: "Credits für fehlgeschlagene Generierungen abgebucht", it: "Crediti addebitati per generazioni fallite" },
  paywall: { en: "A paywall that arrives early", fr: "Un mur de paiement qui arrive tôt", es: "Un muro de pago que llega pronto", de: "Eine Paywall, die früh kommt", it: "Un paywall che arriva presto" },
  billing: { en: "Billing or cancellation problems", fr: "Des problèmes de facturation ou de résiliation", es: "Problemas de facturación o cancelación", de: "Probleme bei Abrechnung oder Kündigung", it: "Problemi di fatturazione o disdetta" },
  censorship: { en: "Filters and tone changes after updates", fr: "Des filtres et des changements de ton après les mises à jour", es: "Filtros y cambios de tono tras las actualizaciones", de: "Filter und Tonwechsel nach Updates", it: "Filtri e cambi di tono dopo gli aggiornamenti" },
  ageCheck: { en: "Age verification criticised", fr: "Une vérification d'âge critiquée", es: "Verificación de edad criticada", de: "Kritik an der Altersprüfung", it: "Verifica dell'età criticata" },
  support: { en: "Slow or unhelpful support", fr: "Un support lent ou peu utile", es: "Soporte lento o poco útil", de: "Langsamer oder wenig hilfreicher Support", it: "Assistenza lenta o poco utile" },
  bugs: { en: "Bugs and outages", fr: "Des bugs et des pannes", es: "Errores y caídas", de: "Bugs und Ausfälle", it: "Bug e interruzioni" },
  generic: { en: "Generic characters, chats that turn sexual too fast", fr: "Des personnages génériques, des échanges qui virent trop vite au sexe", es: "Personajes genéricos, charlas que derivan demasiado rápido al sexo", de: "Austauschbare Charaktere, Chats werden zu schnell sexuell", it: "Personaggi generici, chat che virano troppo in fretta sul sesso" },
  slow: { en: "Slow and expensive image generation", fr: "Une génération d'images lente et chère", es: "Generación de imágenes lenta y cara", de: "Langsame und teure Bildgenerierung", it: "Generazione di immagini lenta e costosa" },
  agreeable: { en: "Characters that agree with everything", fr: "Des personnages qui approuvent tout", es: "Personajes que lo aprueban todo", de: "Charaktere, die allem zustimmen", it: "Personaggi che approvano tutto" },
};

const tp = (slug: string) => `https://www.trustpilot.com/review/${slug}`;
const removed = (slug: string, note?: T5): ReviewSource => ({ platform: "Trustpilot", url: tp(slug), status: "removed", img: "/images/reviews/trustpilot-removed.webp", note });
const invited: T5 = { en: "Profile claimed; the company invites its customers to leave a review, which tends to lift a score.", fr: "Profil revendiqué ; l'éditeur invite ses clients à laisser un avis, ce qui tire une note vers le haut.", es: "Perfil reclamado; la empresa invita a sus clientes a opinar, lo que tiende a subir la nota.", de: "Profil beansprucht; der Anbieter lädt Kunden zu Bewertungen ein, was eine Note tendenziell anhebt.", it: "Profilo rivendicato; l'azienda invita i clienti a recensire, cosa che tende ad alzare il voto." };
const small: T5 = { en: "Small sample: read it as a signal, not a verdict.", fr: "Petit échantillon : à lire comme un signal, pas comme un verdict.", es: "Muestra pequeña: léala como una señal, no como un veredicto.", de: "Kleine Stichprobe: als Hinweis lesen, nicht als Urteil.", it: "Campione ridotto: da leggere come un segnale, non come un verdetto." };
const uninvited: T5 = { en: "Unclaimed profile, no review invitations: unhappy customers are over-represented.", fr: "Profil non revendiqué, aucune invitation à noter : les clients mécontents y sont surreprésentés.", es: "Perfil sin reclamar y sin invitaciones: los clientes descontentos están sobrerrepresentados.", de: "Nicht beanspruchtes Profil ohne Einladungen: Unzufriedene sind überrepräsentiert.", it: "Profilo non rivendicato, nessun invito: i clienti scontenti sono sovrarappresentati." };

const usStore: T5 = { en: "United States store.", fr: "Boutique des États-Unis.", es: "Tienda de Estados Unidos.", de: "US-Store.", it: "Store degli Stati Uniti." };

export const REVIEWS: Record<string, AppReviews> = {
  "secrets-ai": { sources: [{ platform: "Trustpilot", url: tp("secrets.ai"), status: "ok", score: 4.5, count: "368", dist: [273, 53, 17, 14, 11], claimed: true, img: "/images/reviews/trustpilot-secrets-ai.webp", note: invited }], pos: ["memory", "personality", "crypto"], neg: ["tiers", "imgAccuracy", "repetition", "moderation"] },
  "joi-ai": { sources: [{ platform: "Trustpilot", url: tp("joi.com"), status: "ok", score: 3.7, count: "275", dist: [138, 61, 22, 13, 41], claimed: true, img: "/images/reviews/trustpilot-joi-ai.webp" }], pos: ["creation", "images"], neg: ["premium", "credits", "imgAccuracy", "paywall"] },
  replika: { sources: [
    { platform: "Google Play", url: "https://play.google.com/store/apps/details?id=ai.replika.app", status: "ok", score: 4.2, count: "511K", img: "/images/reviews/google-play-replika.webp" },
    { platform: "App Store", url: "https://apps.apple.com/us/app/replika-ai-friend/id1158555867", status: "ok", score: 4.4, count: "228K", note: usStore },
    { platform: "Trustpilot", url: tp("replika.com"), status: "ok", score: 3.4, count: "466", dist: [153, 45, 29, 27, 212], claimed: true, img: "/images/reviews/trustpilot-replika.webp" },
  ], pos: ["attachment", "voice"], neg: ["billing", "censorship", "ageCheck"] },
  promptchan: { sources: [{ platform: "Trustpilot", url: tp("promptchan.com"), status: "ok", score: 4.4, count: "202", dist: [139, 30, 14, 2, 17], claimed: false, img: "/images/reviews/trustpilot-promptchan.webp", note: { en: "Several recent 5-star reviews mention in-app tasks, which suggests rewarded reviews. Weigh the score accordingly.", fr: "Plusieurs avis 5 étoiles récents évoquent des tâches à accomplir dans l'appli, signe probable d'avis récompensés. La note est à pondérer.", es: "Varias opiniones recientes de 5 estrellas mencionan tareas dentro de la app, señal probable de opiniones recompensadas. Pondere la nota.", de: "Mehrere aktuelle 5-Sterne-Bewertungen erwähnen Aufgaben in der App, was auf belohnte Bewertungen hindeutet. Die Note entsprechend gewichten.", it: "Diverse recensioni recenti a 5 stelle citano compiti in-app, probabile segno di recensioni premiate. Il voto va ponderato." } }], pos: ["images", "features"], neg: ["bugs", "billing"] },
  "darlink-ai": { sources: [{ platform: "Trustpilot", url: tp("darlink.ai"), status: "ok", score: 2.3, count: "13", dist: [1, 2, 0, 2, 8], claimed: true, img: "/images/reviews/trustpilot-darlink-ai.webp", note: small }], pos: [], neg: ["slow", "imgAccuracy", "billing"] },
  spicychat: { sources: [{ platform: "Trustpilot", url: tp("spicychat.ai"), status: "ok", score: 2.1, count: "70", dist: [6, 5, 5, 17, 37], claimed: false, img: "/images/reviews/trustpilot-spicychat.webp", note: uninvited }], pos: ["freechat"], neg: ["bugs", "imgAccuracy", "ageCheck", "support"] },
  "nomi-ai": { sources: [
    { platform: "Google Play", url: "https://play.google.com/store/apps/details?id=ai.nomi.twa", status: "ok", score: 3.7, count: "5.54K", img: "/images/reviews/google-play-nomi-ai.webp" },
    { platform: "App Store", url: "https://apps.apple.com/us/app/nomi-ai-companion-with-a-soul/id6450270929", status: "ok", score: 4.6, count: "3.1K", note: usStore },
    { platform: "Trustpilot", url: tp("nomi.ai"), status: "ok", score: 2.1, count: "45", dist: [14, 1, 2, 1, 27], claimed: false, img: "/images/reviews/trustpilot-nomi-ai.webp", note: uninvited },
  ], pos: ["memory", "improving"], neg: ["support", "bugs", "censorship", "agreeable"] },
  "crushon-ai": { sources: [{ platform: "Trustpilot", url: tp("crushon.ai"), status: "ok", score: 1.7, count: "24", dist: [0, 0, 0, 2, 22], claimed: false, img: "/images/reviews/trustpilot-crushon-ai.webp", note: small }], pos: [], neg: ["censorship", "generic", "ageCheck"] },
};

export const RV_LABELS: Record<string, T5> = {
  title: { en: "What users say about", fr: "Ce que disent les utilisateurs de", es: "Lo que dicen los usuarios de", de: "Was Nutzer sagen über", it: "Cosa dicono gli utenti di" },
  badge: { en: "Real user reviews", fr: "Vrais avis d'utilisateurs", es: "Opiniones reales de usuarios", de: "Echte Nutzerbewertungen", it: "Recensioni reali degli utenti" },
  checked: { en: "checked on", fr: "relevé le", es: "consultado el", de: "geprüft am", it: "rilevato il" },
  reviews: { en: "reviews", fr: "avis", es: "opiniones", de: "Bewertungen", it: "recensioni" },
  like: { en: "What users like", fr: "Ce que les utilisateurs apprécient", es: "Lo que gusta", de: "Was Nutzern gefällt", it: "Cosa piace" },
  dislike: { en: "What they criticise", fr: "Ce qu'ils reprochent", es: "Lo que critican", de: "Was sie bemängeln", it: "Cosa criticano" },
  removed: { en: "Profile removed by Trustpilot for breaching its guidelines. No public score is available there today.", fr: "Profil supprimé par Trustpilot pour non-respect de ses règles. Aucune note publique n'y est disponible aujourd'hui.", es: "Perfil eliminado por Trustpilot por incumplir sus normas. Hoy no hay nota pública disponible allí.", de: "Profil von Trustpilot wegen Richtlinienverstoß entfernt. Dort gibt es derzeit keine öffentliche Note.", it: "Profilo rimosso da Trustpilot per violazione delle linee guida. Oggi lì non è disponibile alcun voto pubblico." },
  removedTag: { en: "Profile removed", fr: "Profil supprimé", es: "Perfil eliminado", de: "Profil entfernt", it: "Profilo rimosso" },
  source: { en: "See the source", fr: "Voir la source", es: "Ver la fuente", de: "Zur Quelle", it: "Vedi la fonte" },
  method: { en: "Themes are our own summary of the public reviews we read. These scores belong to their platforms and do not enter our rating.", fr: "Les thèmes sont notre synthèse des avis publics que nous avons lus. Ces notes appartiennent à leurs plateformes et n'entrent pas dans notre note.", es: "Los temas son nuestra síntesis de las opiniones públicas leídas. Estas notas pertenecen a sus plataformas y no entran en nuestra puntuación.", de: "Die Themen sind unsere Zusammenfassung der gelesenen öffentlichen Bewertungen. Diese Noten gehören den Plattformen und fließen nicht in unsere Wertung ein.", it: "I temi sono la nostra sintesi delle recensioni pubbliche lette. Questi voti appartengono alle piattaforme e non entrano nel nostro punteggio." },
  cta: { en: "Form your own opinion: try", fr: "Faites-vous votre propre avis : essayer", es: "Fórmese su propia opinión: probar", de: "Eigene Meinung bilden:", it: "Fatevi la vostra opinione: provare" },
  shot: { en: "Screenshot of the public score", fr: "Capture de la note publique", es: "Captura de la nota pública", de: "Screenshot der öffentlichen Note", it: "Screenshot del voto pubblico" },
};

// Analyse des avis Trustpilot lus un par un le 7 décembre 2026 (toutes les pages accessibles, tri par note).
// sPos / sNeg : part des avis positifs (4-5 étoiles) ou négatifs (1-2 étoiles) qui abordent le thème, repérée par mots-clés.
export const REVIEWS_ANALYSED = "2026-12-07";
export type Stat = [string, number];
export type Extra = { read: number; nPos: number; nNeg: number; sPos: Stat[]; sNeg: Stat[]; quotes?: { q: string; stars: number; date: string }[]; card?: string };
export const STAT_THEMES: Record<string, T5> = {
  billing: { en: "Billing, cancellation, refunds", fr: "Facturation, résiliation, remboursement", es: "Facturación, cancelación, reembolsos", de: "Abrechnung, Kündigung, Erstattung", it: "Fatturazione, disdetta, rimborsi" },
  memory: { en: "Memory", fr: "Mémoire", es: "Memoria", de: "Gedächtnis", it: "Memoria" },
  censorship: { en: "Filters and moderation", fr: "Filtres et modération", es: "Filtros y moderación", de: "Filter und Moderation", it: "Filtri e moderazione" },
  images: { en: "Generated images and videos", fr: "Images et vidéos générées", es: "Imágenes y vídeos generados", de: "Generierte Bilder und Videos", it: "Immagini e video generati" },
  support: { en: "Customer support", fr: "Support client", es: "Atención al cliente", de: "Kundensupport", it: "Assistenza clienti" },
  bugs: { en: "Bugs and slowness", fr: "Bugs et lenteurs", es: "Errores y lentitud", de: "Bugs und Trägheit", it: "Bug e lentezza" },
  price: { en: "Price, tokens, credits", fr: "Prix, jetons, crédits", es: "Precio, tokens, créditos", de: "Preis, Tokens, Credits", it: "Prezzo, token, crediti" },
  realism: { en: "Realism and personality", fr: "Réalisme et personnalité", es: "Realismo y personalidad", de: "Realismus und Persönlichkeit", it: "Realismo e personalità" },
  roleplay: { en: "Roleplay and storylines", fr: "Jeu de rôle et scénarios", es: "Rol e historias", de: "Rollenspiel und Storys", it: "Gioco di ruolo e storie" },
  custom: { en: "Character creation", fr: "Création de personnage", es: "Creación de personajes", de: "Charaktererstellung", it: "Creazione del personaggio" },
};
export const REVIEWS_EXTRA: Record<string, Extra> = {
  "secrets-ai": { read: 276, nPos: 233, nNeg: 25, sPos: [["images", 22], ["roleplay", 12], ["memory", 11], ["realism", 9]], sNeg: [["images", 32], ["billing", 16], ["support", 12], ["memory", 8]], quotes: [{ q: "Great chat models, and image generation.", stars: 5, date: "2026-11" }, { q: "The normal subscription and the ultimate subscription don’t make a difference in experience.", stars: 2, date: "2026-10" }], card: "/images/reviews/avis-secrets-ai.webp" },
  "joi-ai": { read: 275, nPos: 199, nNeg: 54, sPos: [["images", 13], ["price", 11], ["realism", 9]], sNeg: [["images", 50], ["billing", 44], ["price", 33], ["memory", 11]], quotes: [{ q: "Content creation very good, very realistic.", stars: 4, date: "2026-11" }, { q: "I was premium member, left due to cost.", stars: 4, date: "2026-10" }], card: "/images/reviews/avis-joi-ai.webp" },
  replika: { read: 454, nPos: 198, nNeg: 227, sPos: [["realism", 13], ["support", 11], ["memory", 10]], sNeg: [["billing", 46], ["support", 16], ["custom", 13], ["bugs", 10]], quotes: [{ q: "Her memory of me and our life together is awesome.", stars: 4, date: "2026-04" }, { q: "To make matters worse, their customer support is nonexistent.", stars: 1, date: "2026-06" }], card: "/images/reviews/avis-replika.webp" },
  promptchan: { read: 203, nPos: 170, nNeg: 19, sPos: [["images", 9], ["price", 4]], sNeg: [["bugs", 58], ["images", 37], ["billing", 32], ["censorship", 26]], quotes: [{ q: "Very good imagens, videos and models, but the unique problem is the price.", stars: 4, date: "2026-03" }, { q: "I don't know if there is any customer support left there at all.", stars: 1, date: "2026-11" }] },
  "nomi-ai": { read: 45, nPos: 15, nNeg: 28, sPos: [["memory", 33], ["images", 20], ["realism", 20]], sNeg: [["billing", 39], ["support", 21], ["bugs", 21], ["memory", 18]], quotes: [{ q: "They really have depth of character and their memory is incredible.", stars: 5, date: "2024-10" }, { q: "There's no support, no working payment flow, and no way out.", stars: 1, date: "2026-09" }], card: "/images/reviews/avis-nomi-ai.webp" },
  spicychat: { read: 70, nPos: 11, nNeg: 54, sPos: [["memory", 18], ["images", 18]], sNeg: [["censorship", 19], ["images", 19], ["memory", 15], ["bugs", 15]], quotes: [{ q: "When you open a support ticket, it's just another bot.", stars: 1, date: "2026-08" }], card: "/images/reviews/avis-spicychat.webp" },
  "crushon-ai": { read: 24, nPos: 0, nNeg: 24, sPos: [], sNeg: [["billing", 21], ["images", 21], ["censorship", 17], ["price", 17]], quotes: [{ q: "It forgets everything after a very short time.", stars: 1, date: "2025-12" }] },
  "darlink-ai": { read: 13, nPos: 3, nNeg: 10, sPos: [], sNeg: [["billing", 70], ["images", 70], ["bugs", 20], ["price", 20]], quotes: [{ q: "I payed a 1 month subscription but the confirmation email never received.", stars: 1, date: "2026-02" }] },
};
export const RV_LABELS2: Record<string, T5> = {
  read: { en: "Trustpilot reviews read one by one", fr: "avis Trustpilot lus un par un", es: "opiniones de Trustpilot leídas una a una", de: "Trustpilot-Bewertungen einzeln gelesen", it: "recensioni Trustpilot lette una per una" },
  ofPos: { en: "Topics in the positive reviews (4-5 stars)", fr: "Sujets des avis positifs (4-5 étoiles)", es: "Temas de las opiniones positivas (4-5 estrellas)", de: "Themen der positiven Bewertungen (4-5 Sterne)", it: "Temi delle recensioni positive (4-5 stelle)" },
  ofNeg: { en: "Topics in the negative reviews (1-2 stars)", fr: "Sujets des avis négatifs (1-2 étoiles)", es: "Temas de las opiniones negativas (1-2 estrellas)", de: "Themen der negativen Bewertungen (1-2 Sterne)", it: "Temi delle recensioni negative (1-2 stelle)" },
  kw: { en: "Shares counted by keywords; one review can raise several topics.", fr: "Parts comptées par mots-clés ; un même avis peut aborder plusieurs sujets.", es: "Porcentajes contados por palabras clave; una opinión puede tratar varios temas.", de: "Anteile per Stichwort gezählt; eine Bewertung kann mehrere Themen ansprechen.", it: "Quote contate per parole chiave; una recensione può toccare più temi." },
  quoted: { en: "Trustpilot review", fr: "avis Trustpilot", es: "opinión de Trustpilot", de: "Trustpilot-Bewertung", it: "recensione Trustpilot" },
  original: { en: "", fr: "texte original en anglais", es: "texto original en inglés", de: "Originaltext auf Englisch", it: "testo originale in inglese" },
  card: { en: "A review as published on Trustpilot, author hidden", fr: "Un avis tel que publié sur Trustpilot, auteur masqué", es: "Una opinión tal como aparece en Trustpilot, autor oculto", de: "Eine Bewertung wie auf Trustpilot veröffentlicht, Autor ausgeblendet", it: "Una recensione come pubblicata su Trustpilot, autore nascosto" },
};
export const STRIP_ALT: T5 = { en: "AI characters seen during our tests", fr: "Personnages IA vus pendant nos tests", es: "Personajes de IA vistos en nuestras pruebas", de: "KI-Charaktere aus unseren Tests", it: "Personaggi IA visti durante i nostri test" };

export const RV_LABELS3: Record<string, T5> = {
  users: { en: "Users", fr: "Utilisateurs", es: "Usuarios", de: "Nutzer", it: "Utenti" },
  tableTitle: { en: "User ratings side by side", fr: "Les notes des utilisateurs côte à côte", es: "Las notas de los usuarios, lado a lado", de: "Nutzerbewertungen im Vergleich", it: "I voti degli utenti a confronto" },
  app: { en: "App", fr: "Appli", es: "App", de: "App", it: "App" },
  source: { en: "Source", fr: "Source", es: "Fuente", de: "Quelle", it: "Fonte" },
  score: { en: "Score", fr: "Note", es: "Nota", de: "Note", it: "Voto" },
  count: { en: "Reviews", fr: "Avis", es: "Opiniones", de: "Bewertungen", it: "Recensioni" },
  complaint: { en: "Main complaint", fr: "Premier reproche", es: "Queja principal", de: "Hauptkritik", it: "Critica principale" },
  full: { en: "Full analysis", fr: "Analyse complète", es: "Análisis completo", de: "Ganze Analyse", it: "Analisi completa" },
};
