// Marks the top chefs as Chef Ambassadors (isAmbassador=true) and seeds a bespoke,
// premium invitation email (kind AMBASSADOR, channel email, NO schedule → manual send only,
// cron never auto-sends it). Matched to existing leads by email. Idempotent per (lead, kind).
// Run inside the crm container:
//   docker exec -i fitotech-crm-crm-1 node --input-type=module < /tmp/seed-ambassadors.mjs
const BASE = process.env.SEED_BASE || 'http://localhost:3000';
const TOKEN = process.env.CRM_API_TOKEN;
if (!TOKEN) { console.error('CRM_API_TOKEN missing'); process.exit(1); }

const body = (first, recognition) => `Bonjour ${first},

${recognition}

Je me permets de vous écrire personnellement. Chez Fitotech (Luxembourg), nous avons conçu le M60 : des micropousses cultivées directement en cuisine, simple comme une capsule de café — on insère la cartouche, on coupe à la minute, on change. Fraîcheur maximale, zéro livraison, traçabilité totale.

Nous ouvrons un cercle restreint de « Chefs Ambassadeurs » : quelques chefs dont le travail incarne le produit vivant et la durabilité. Concrètement, je vous propose :

• un M60 installé gratuitement dans votre cuisine pour un pilote de quelques semaines, sans engagement ;
• la co-création d'un mélange de micropousses « signature » selon votre goût ;
• et, uniquement si le résultat vous convainc, votre retour et votre nom comme référence.

Aucune obligation d'achat, aucun argumentaire : je souhaite simplement mettre l'outil entre les mains de chefs que je respecte, et apprendre de vous.

Seriez-vous ouvert à un échange de 15 minutes — ou à ce que je passe installer un module à l'essai ?

Bien à vous,
Vadim Gabel
Fitotech — fitotech.lu/fr/m60`;

const chefs = [
  {
    venue: 'Fields by René Mathieu', email: 'welcome@airfield.lu', source: 'Outreach batch-01', first: 'René',
    recognition: "Votre cuisine végétale à Fields et votre Étoile Verte forcent l'admiration — peu de chefs portent le végétal aussi haut, et c'est exactement l'univers dans lequel le M60 prend tout son sens.",
  },
  {
    venue: "L'air du Temps", email: 'resto@airdutemps.be', source: 'Outreach batch-01', first: 'Sang Hoon',
    recognition: "Vos potagers et votre Étoile Verte à L'air du Temps incarnent précisément la cuisine que nous admirons : le produit vivant, cueilli au plus près du dressage.",
  },
  {
    venue: 'Ma Langue Sourit', email: 'mls@mls.lu', source: 'Outreach batch-02', first: 'Cyril',
    recognition: "Vos deux étoiles et votre distinction Verte à Ma Langue Sourit témoignent d'une exigence rare sur le produit — celle qui nous a poussés à concevoir le M60.",
  },
  {
    venue: 'Restaurant Louis Linster', email: 'info@louis-linster.lu', source: 'Outreach batch-02', first: 'Louis',
    recognition: "Votre titre Gault&Millau et vos deux étoiles sont impressionnants, et votre rapport au produit local résonne pleinement avec ce que nous construisons.",
  },
  {
    venue: 'Hôtel A La Grande Cloche (KLOK)', email: 'info@hotelgrandecloche.com', source: 'Outreach batch-03', first: 'Florent',
    recognition: "Votre « terroirism » zéro-kilomètre à KLOK est exactement la philosophie que sert le M60 : le plus local possible, cueilli sur place, à la minute.",
  },
];

const leads = chefs.map((c) => ({
  venue: c.venue,
  email: c.email,
  source: c.source,
  language: 'fr',
  isAmbassador: true,
  touches: [
    { kind: 'AMBASSADOR', channel: 'email', subject: `Invitation — Chef Ambassadeur Fitotech`, body: body(c.first, c.recognition) },
  ],
}));

const res = await fetch(`${BASE}/api/external/outreach/import`, {
  method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${TOKEN}` },
  body: JSON.stringify({ leads }),
});
console.log(res.status, await res.text());
