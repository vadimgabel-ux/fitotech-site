// Adds batch-02 follow-ups (#2, #3) to the existing batch-02 leads in the CRM.
// Idempotent (import dedups per lead+kind). Run inside the crm container:
//   docker exec -i fitotech-crm-crm-1 node --input-type=module < /tmp/seed-b2-followups.mjs
const BASE = process.env.SEED_BASE || 'http://localhost:3000';
const TOKEN = process.env.CRM_API_TOKEN;
if (!TOKEN) { console.error('CRM_API_TOKEN missing'); process.exit(1); }

const CTA_H = 'Rappel, offre ou essai gratuit — en un clic : https://fitotech.lu/fr/m60-demo';
const CTA_R = 'En un clic : https://fitotech.lu/fr/m60-demo';
const SRC = 'Outreach batch-02';
const H2 = '2026-06-18T09:30:00+02:00', H3 = '2026-06-25T09:30:00+02:00';
const R2 = '2026-06-18T15:30:00+02:00', R3 = '2026-06-25T15:30:00+02:00';
const breakupHotel = (v) => `Bonjour, je m'arrête là pour ne pas encombrer votre boîte. Si le sujet vous intéresse un jour pour ${v}, tout est sur fitotech.lu/m60-hotels — une réponse suffit. Merci pour votre temps.\n\nVadim`;

const leads = [
  { venue: 'Hôtel Le Royal Luxembourg', email: 'REStauration-lux@leroyal.com', source: SRC, touches: [
    { kind: 'FOLLOWUP_2', scheduledFor: H2, subject: 'Re: Une production locale visible pour Le Royal',
      body: `Bonjour, une raison de plus pour Le Royal : ~30 min de la coupe à l'assiette, une fraîcheur que la livraison n'atteint pas — idéale pour l'Amélys comme pour votre futur restaurant gastronomique. 15 minutes pour en parler ?\n\n${CTA_H}\n\nVadim` },
    { kind: 'FOLLOWUP_3', scheduledFor: H3, subject: 'Re: Une production locale visible pour Le Royal', body: breakupHotel('Le Royal') },
  ] },
  { venue: 'Sofitel Luxembourg Europe', source: SRC, touches: [
    { kind: 'FOLLOWUP_2', scheduledFor: H2, subject: 'Re: Une ferme sur place pour Radici & De Feierwon',
      body: `Bonjour, au moment où vous relancez Radici et De Feierwon, une production locale visible renforce le récit terroir — et donne des données concrètes pour le reporting Accor/CSRD. Ouvert à 15 minutes ?\n\n${CTA_H}\n\nVadim` },
    { kind: 'FOLLOWUP_3', scheduledFor: H3, subject: 'Re: Une ferme sur place pour Radici & De Feierwon', body: breakupHotel('le Sofitel Europe') },
  ] },
  { venue: 'Manoir de Lébioles', email: 'manoir@manoirdelebioles.com', source: SRC, touches: [
    { kind: 'FOLLOWUP_2', scheduledFor: H2, subject: 'Re: Des micropousses vivantes au Manoir de Lébioles',
      body: `Bonjour, côté spa et table, des micropousses cueillies à la minute (jusqu'à 40× la densité nutritionnelle) prolongent votre promesse d'authenticité — sans chaîne du froid. Un essai gratuit de 30 jours ?\n\n${CTA_H}\n\nVadim` },
    { kind: 'FOLLOWUP_3', scheduledFor: H3, subject: 'Re: Des micropousses vivantes au Manoir de Lébioles', body: breakupHotel('le Manoir de Lébioles') },
  ] },
  { venue: 'Château de Namur', email: 'info@chateaudenamur.com', source: SRC, touches: [
    { kind: 'FOLLOWUP_2', scheduledFor: H2, subject: 'Re: La culture sur place, à montrer au Château de Namur',
      body: `Bonjour, pour une table-école, le M60 est aussi un support pédagogique : la relève voit la culture sur place, et vos clients la goûtent à ~30 min de la cueillette. 15 minutes ?\n\n${CTA_H}\n\nVadim` },
    { kind: 'FOLLOWUP_3', scheduledFor: H3, subject: 'Re: La culture sur place, à montrer au Château de Namur', body: breakupHotel('le Château de Namur') },
  ] },
  { venue: 'Ma Langue Sourit', email: 'mls@mls.lu', source: SRC, touches: [
    { kind: 'FOLLOWUP_2', scheduledFor: R2, subject: 'Re: Une réserve vivante de micropousses au passe',
      body: `Bonjour Chef Molard, pour une table doublement étoilée et distinguée d'une Étoile Verte, le M60 est une réserve vivante au passe — la variété cueillie à la minute, toute l'année. Je peux en déposer un 30 jours, sans engagement.\n\n${CTA_R}\n\nVadim` },
    { kind: 'FOLLOWUP_3', scheduledFor: R3, subject: 'Re: Une réserve vivante de micropousses au passe',
      body: `Bonjour Chef Molard, je n'insiste pas davantage. Si l'idée d'un potager vivant au passe vous parle un jour, une réponse suffit. Au plaisir — et bravo pour l'Étoile Verte.\n\nVadim` },
  ] },
  { venue: 'Restaurant Louis Linster', email: 'info@louis-linster.lu', source: SRC, touches: [
    { kind: 'FOLLOWUP_2', scheduledFor: R2, subject: 'Re: Des micropousses cueillies à la minute, au passe',
      body: `Bonjour Chef Linster, dans une cuisine qui met l'essence du produit au premier plan, des micropousses cueillies à la minute au passe changent la donne — toute l'année, sans rupture de saison. Un essai gratuit de 30 jours ?\n\n${CTA_R}\n\nVadim` },
    { kind: 'FOLLOWUP_3', scheduledFor: R3, subject: 'Re: Des micropousses cueillies à la minute, au passe',
      body: `Bonjour Chef Linster, je n'insiste pas davantage. Si le sujet vous parle un jour, une réponse suffit. Au plaisir d'échanger — et bravo pour le titre Gault&Millau.\n\nVadim` },
  ] },
  { venue: 'Restaurant Fani', email: 'roberto.fani@ristorantefani.lu', source: SRC, touches: [
    { kind: 'FOLLOWUP_2', scheduledFor: R2, subject: 'Re: Des micropousses au passe pour Fani',
      body: `Bonjour Chef Fani, pour des finitions précises, la micropousse cueillie à la minute fait la différence — et le M60 la met au passe, toute l'année. Je peux en déposer un 30 jours, vous jugez sur pièce.\n\n${CTA_R}\n\nVadim` },
    { kind: 'FOLLOWUP_3', scheduledFor: R3, subject: 'Re: Des micropousses au passe pour Fani',
      body: `Bonjour Chef Fani, je m'arrête là. Si vous souhaitez tester un potager vivant au passe, je reste à un message. Merci pour votre temps.\n\nVadim` },
  ] },
  { venue: 'Van der Valk Hôtel Sélys Liège', source: SRC, touches: [
    { kind: 'FOLLOWUP_2', scheduledFor: H2, subject: "Re: Une production locale visible à l'Hôtel Sélys",
      body: `Bonjour, une production locale visible compléterait votre certification Green Key — et alimenterait vos différents restaurants en fraîcheur introuvable en livraison. 15 minutes pour en parler ?\n\n${CTA_H}\n\nVadim` },
    { kind: 'FOLLOWUP_3', scheduledFor: H3, subject: "Re: Une production locale visible à l'Hôtel Sélys", body: breakupHotel("l'Hôtel Sélys") },
  ] },
];

const res = await fetch(`${BASE}/api/external/outreach/import`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${TOKEN}` },
  body: JSON.stringify({ leads }),
});
console.log(res.status, await res.text());
