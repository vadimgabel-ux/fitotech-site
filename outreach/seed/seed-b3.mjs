// Seeds batch-03 leads + #1/#2/#3 touches into the CRM (idempotent per lead+kind).
// Run inside the crm container:
//   docker exec -i fitotech-crm-crm-1 node --input-type=module < /tmp/seed-b3.mjs
const BASE = process.env.SEED_BASE || 'http://localhost:3000';
const TOKEN = process.env.CRM_API_TOKEN;
if (!TOKEN) { console.error('CRM_API_TOKEN missing'); process.exit(1); }

const SIG = '\n\nVadim Gabel — Fitotech\ni@fitotech.lu · fitotech.lu';
const CTA_H = 'Rappel, offre ou essai gratuit — en un clic : https://fitotech.lu/fr/m60-demo';
const CTA_R = 'En un clic : https://fitotech.lu/fr/m60-demo';
const SRC = 'Outreach batch-03';
const H1 = '2026-06-30T09:30:00+02:00', H2 = '2026-07-07T09:30:00+02:00', H3 = '2026-07-14T09:30:00+02:00';
const R1 = '2026-07-01T15:30:00+02:00', R2 = '2026-07-08T15:30:00+02:00', R3 = '2026-07-15T15:30:00+02:00';
const buH = (v) => `Bonjour, je m'arrête là pour ne pas encombrer votre boîte. Si le sujet vous intéresse un jour pour ${v}, tout est sur fitotech.lu/m60-hotels — une réponse suffit. Merci pour votre temps.\n\nVadim`;
const buR = (s) => `${s} je n'insiste pas davantage. Si l'idée d'un potager vivant au passe vous parle un jour, une réponse suffit. Au plaisir d'échanger.\n\nVadim`;

const leads = [
  { venue: 'DoubleTree by Hilton Luxembourg', email: null, segment: 'HOTEL', city: 'Luxembourg', country: 'Luxembourg', language: 'en', source: SRC,
    notes: 'No verified email — via website form / phone +352 43 78 1. Eco-certified (DEKRA); Green Restaurant & Bar.',
    touches: [
      { kind: 'COLD_1', scheduledFor: H1, subject: 'A farm your guests can see at DoubleTree Luxembourg',
        body: `Hello,\n\nDoubleTree Luxembourg is eco-certified and your Green Restaurant & Bar already champions local, fresh ingredients — the Fitotech M60 takes that one step further: restaurant-grade microgreens grown on-site, harvested minutes before plating.\n\n- A sustainability story you can prove — verifiable on-site production data, and something guests watch grow.\n- Freshness no delivery matches — ~30 minutes from cut to plate, zero food miles.\n- No capex — €179/month per module, cancel or pause anytime.\n\nCould I drop one off for a free 30-day trial in the kitchen? No commitment.\n\nCallback, offer or a free trial — one click: https://fitotech.lu/m60-demo\n\nVadim Gabel — Fitotech\ni@fitotech.lu · fitotech.lu` },
      { kind: 'FOLLOWUP_2', scheduledFor: H2, subject: 'Re: A farm your guests can see at DoubleTree Luxembourg',
        body: `Hi, one more reason for the Green Restaurant: greens go from cut to plate in ~30 minutes, with verifiable local-sourcing data for your eco reporting. Worth a 15-minute call?\n\nCallback, offer or a free trial: https://fitotech.lu/m60-demo\n\nVadim` },
      { kind: 'FOLLOWUP_3', scheduledFor: H3, subject: 'Re: A farm your guests can see at DoubleTree Luxembourg',
        body: `Hi, I'll leave it here. If on-site greens are ever worth exploring for DoubleTree, the overview is at fitotech.lu/m60-hotels and I'm a reply away. Thank you for your time.\n\nVadim` },
    ] },

  { venue: 'Cocoon Hotel La Rive', email: 'rive@cocoonhotels.eu', segment: 'HOTEL', city: 'Bourscheid', country: 'Luxembourg', language: 'fr', source: SRC,
    notes: 'Restaurant Theis. Group play with Belair.',
    touches: [
      { kind: 'COLD_1', scheduledFor: H1, subject: 'Une ferme que vos clients voient à La Rive',
        body: `Bonjour,\n\nHôtel au bord de l'eau dans les Ardennes, avec le restaurant Theis et une cuisine régionale, La Rive a déjà le goût du produit local — le Fitotech M60 le prolonge : des micropousses cultivées sur place, récoltées quelques minutes avant le dressage.\n\n- Fraîcheur introuvable en livraison — ~30 min de la coupe à l'assiette.\n- Une histoire de durabilité que vos clients voient pousser.\n- Sans investissement — 179 €/mois par module, suspendable hors saison.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Sans engagement. (Un même dispositif peut servir La Rive et le Belair.)\n\n${CTA_H}${SIG}` },
      { kind: 'FOLLOWUP_2', scheduledFor: H2, subject: 'Re: Une ferme que vos clients voient à La Rive',
        body: `Bonjour, une raison de plus : un seul dispositif peut alimenter La Rive comme le Belair en micropousses cueillies à la minute. 15 minutes pour en parler ?\n\n${CTA_H}\n\nVadim` },
      { kind: 'FOLLOWUP_3', scheduledFor: H3, subject: 'Re: Une ferme que vos clients voient à La Rive', body: buH('La Rive') },
    ] },

  { venue: 'Cocoon Hotel Belair', email: 'belair@cocoonhotels.eu', segment: 'WELLNESS', city: 'Bourscheid', country: 'Luxembourg', language: 'fr', source: SRC,
    notes: 'Email per group convention — verify. Spa + à la carte restaurant. Sister of La Rive.',
    touches: [
      { kind: 'COLD_1', scheduledFor: H1, subject: 'Des micropousses sur place pour le Belair',
        body: `Bonjour,\n\nAvec votre spa et votre restaurant à la carte, le Belair conjugue bien-être et table — un terrain idéal pour le Fitotech M60 : micropousses cultivées sur place (jusqu'à 40× la densité nutritionnelle des feuilles matures), récoltées quelques minutes avant le dressage.\n\n- Fraîcheur de niveau gastronomique, sans chaîne du froid.\n- Une histoire de durabilité visible pour vos clients.\n- Sans investissement — 179 €/mois par module. Un même dispositif peut servir La Rive et le Belair.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Sans engagement.\n\n${CTA_H}${SIG}` },
      { kind: 'FOLLOWUP_2', scheduledFor: H2, subject: 'Re: Des micropousses sur place pour le Belair',
        body: `Bonjour, côté spa et table, des micropousses cueillies à la minute prolongent votre offre bien-être, sans chaîne du froid. Un essai gratuit de 30 jours, sans engagement ?\n\n${CTA_H}\n\nVadim` },
      { kind: 'FOLLOWUP_3', scheduledFor: H3, subject: 'Re: Des micropousses sur place pour le Belair', body: buH('le Belair') },
    ] },

  { venue: 'Hotel-Résidence Am Klouschter', email: 'reception.amklouschter@goeres-group.com', segment: 'WELLNESS', city: 'Mondorf-les-Bains', country: 'Luxembourg', language: 'fr', source: SRC,
    notes: 'Goeres Group. Verify exact alias. Near Mondorf Thermal; Brasserie Maus Kätti.',
    touches: [
      { kind: 'COLD_1', scheduledFor: H1, subject: 'Des micropousses vivantes à Am Klouschter',
        body: `Bonjour,\n\nMonastère restauré à deux pas du Domaine Thermal, avec votre espace bien-être et la Brasserie Maus Kätti, Am Klouschter a une vraie vocation bien-être — le Fitotech M60 y ajoute des micropousses cultivées sur place, récoltées à la minute (jusqu'à 40× la densité nutritionnelle des feuilles matures).\n\n- Fraîcheur de niveau clinique, sans chaîne du froid.\n- Un atout bien-être visible que les clients voient pousser.\n- Sans investissement — 179 €/mois par module, suspendable hors saison.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Sans engagement.\n\n${CTA_H}${SIG}` },
      { kind: 'FOLLOWUP_2', scheduledFor: H2, subject: 'Re: Des micropousses vivantes à Am Klouschter',
        body: `Bonjour, des micropousses cueillies à la minute (jusqu'à 40× la densité nutritionnelle) prolongent naturellement votre offre bien-être. Puis-je déposer un module 30 jours, sans engagement ?\n\n${CTA_H}\n\nVadim` },
      { kind: 'FOLLOWUP_3', scheduledFor: H3, subject: 'Re: Des micropousses vivantes à Am Klouschter', body: buH('Am Klouschter') },
    ] },

  { venue: 'Hôtel A La Grande Cloche (KLOK)', email: 'info@hotelgrandecloche.com', segment: 'HOTEL', city: 'Brussels', country: 'Belgium', language: 'fr', source: SRC,
    notes: 'Eco/paperless hotel; KLOK by Florent Ladeyn — terroirism, zero-km. Strongest fit. Also try klokbrussel.be for the chef side.',
    touches: [
      { kind: 'COLD_1', scheduledFor: H1, subject: 'Le M60 : le « terroirism » de KLOK, au passe',
        body: `Bonjour,\n\nKLOK et la philosophie « terroirism » de Florent Ladeyn — 100 % local, zéro kilomètre — sont sans doute le terrain idéal pour le Fitotech M60 : une réserve vivante de micropousses, cueillies à la minute, directement au passe. Dans un hôtel éco-conçu comme A La Grande Cloche, c'est une cohérence totale.\n\n- La fraîcheur que seule la culture sur place permet.\n- Zéro kilomètre, dans le prolongement direct de votre démarche.\n- Sans investissement — 179 €/mois par module.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours en cuisine ? Sans engagement.\n\n${CTA_H}${SIG}` },
      { kind: 'FOLLOWUP_2', scheduledFor: H2, subject: 'Re: Le M60 : le « terroirism » de KLOK, au passe',
        body: `Bonjour, pour une cuisine 100 % locale et zéro kilomètre, le M60 est littéralement le potager au passe — la variété cueillie à la minute, toute l'année. Un essai gratuit de 30 jours ?\n\n${CTA_H}\n\nVadim` },
      { kind: 'FOLLOWUP_3', scheduledFor: H3, subject: 'Re: Le M60 : le « terroirism » de KLOK, au passe', body: buH('KLOK / A La Grande Cloche') },
    ] },

  { venue: 'La Villa de Camille et Julien', email: 'contact@lavilla.lu', segment: 'FINE_DINING', city: 'Luxembourg', country: 'Luxembourg', language: 'fr', source: SRC,
    notes: 'Chef-owner Julien Lucas. FLAG: reported for sale — verify still under current owners before pitching.',
    touches: [
      { kind: 'COLD_1', scheduledFor: R1, subject: 'Une réserve vivante de micropousses au passe',
        body: `Bonjour Chef Lucas,\n\nUne Étoile, une démarche zéro déchet, le poisson de rivière et les herbes du jardin : La Villa met le local au cœur de l'assiette — exactement ce que sert le Fitotech M60, une réserve vivante de micropousses au passe. Cycle de 7 à 14 jours, 12+ variétés depuis une cartouche universelle, sur 60 × 40 cm.\n\nLa fraîcheur que seule la culture sur place permet, dans le prolongement de votre démarche.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Vous cuisinez avec, je repasse avec les chiffres — sans engagement.\n\n${CTA_R}${SIG}` },
      { kind: 'FOLLOWUP_2', scheduledFor: R2, subject: 'Re: Une réserve vivante de micropousses au passe',
        body: `Bonjour Chef Lucas, pour une cuisine locale et zéro déchet, le M60 est une réserve vivante au passe — la variété cueillie à la minute, toute l'année. Je peux en déposer un 30 jours, sans engagement.\n\n${CTA_R}\n\nVadim` },
      { kind: 'FOLLOWUP_3', scheduledFor: R3, subject: 'Re: Une réserve vivante de micropousses au passe', body: buR('Bonjour Chef Lucas,') },
    ] },

  { venue: 'Restaurant La Paix', email: 'restaurant@lapaix.eu', segment: 'FINE_DINING', city: 'Brussels', country: 'Belgium', language: 'fr', source: SRC,
    notes: 'Chef-owner David Martin (2★). Closed Sat/Sun/Mon (verify).',
    touches: [
      { kind: 'COLD_1', scheduledFor: R1, subject: 'Une réserve vivante de micropousses au passe',
        body: `Bonjour Chef Martin,\n\nDeux étoiles, une cuisine saisonnière et locale aux accents japonais : La Paix vit du produit précis — et la micropousse cueillie à la minute y trouve une place naturelle. Le Fitotech M60 la cultive au passe : cycle de 7 à 14 jours, 12+ variétés depuis une cartouche universelle, sur 60 × 40 cm.\n\nUne fraîcheur que seule la culture sur place permet.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Vous cuisinez avec, je repasse avec les chiffres — sans engagement.\n\n${CTA_R}${SIG}` },
      { kind: 'FOLLOWUP_2', scheduledFor: R2, subject: 'Re: Une réserve vivante de micropousses au passe',
        body: `Bonjour Chef Martin, la micropousse cueillie à la minute, au passe, change la finition — toute l'année, sans rupture de saison. Un essai gratuit de 30 jours ?\n\n${CTA_R}\n\nVadim` },
      { kind: 'FOLLOWUP_3', scheduledFor: R3, subject: 'Re: Une réserve vivante de micropousses au passe', body: buR('Bonjour Chef Martin,') },
    ] },

  { venue: 'Restaurant Mosconi', email: null, segment: 'FINE_DINING', city: 'Luxembourg', country: 'Luxembourg', language: 'fr', source: SRC,
    notes: 'No published email — via website form / phone +352 54 69 94. Chef-owner Ilario Mosconi (1★ Italian).',
    touches: [
      { kind: 'COLD_1', scheduledFor: R1, subject: 'Des micropousses au passe pour Mosconi',
        body: `Bonjour,\n\nLa table italienne la plus prestigieuse du Luxembourg vit d'un produit de premier ordre et du fait-maison — la micropousse cueillie à la minute y trouve une place naturelle. Le Fitotech M60 la cultive au passe : cycle de 7 à 14 jours, 12+ variétés depuis une cartouche universelle, sur 60 × 40 cm.\n\nUne fraîcheur que seule la culture sur place permet.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Vous cuisinez avec, je repasse avec les chiffres — sans engagement.\n\n${CTA_R}${SIG}` },
      { kind: 'FOLLOWUP_2', scheduledFor: R2, subject: 'Re: Des micropousses au passe pour Mosconi',
        body: `Bonjour, la micropousse cueillie à la minute, au passe, fait la différence sur des finitions précises. Je peux en déposer un 30 jours, vous jugez sur pièce — sans engagement.\n\n${CTA_R}\n\nVadim` },
      { kind: 'FOLLOWUP_3', scheduledFor: R3, subject: 'Re: Des micropousses au passe pour Mosconi', body: buR('Bonjour,') },
    ] },
];

const res = await fetch(`${BASE}/api/external/outreach/import`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${TOKEN}` },
  body: JSON.stringify({ leads }),
});
console.log(res.status, await res.text());
