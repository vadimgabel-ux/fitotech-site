// Seeds LinkedIn touches (connection request + 2 DMs) + the decision-maker's LinkedIn URL
// onto the 24 existing leads. channel='linkedin' → cron never auto-sends these (manual only).
// Run inside the crm container:
//   docker exec -i fitotech-crm-crm-1 node --input-type=module < /tmp/seed-li.mjs
const BASE = process.env.SEED_BASE || 'http://localhost:3000';
const TOKEN = process.env.CRM_API_TOKEN;
if (!TOKEN) { console.error('CRM_API_TOKEN missing'); process.exit(1); }

// ----- text builders -----
const hook2FR = (seg) => seg === 'WELLNESS' ? " (jusqu'à 40× la densité nutritionnelle des feuilles matures)"
  : seg === 'FINE_DINING' ? ' (une variété cueillie à la minute, toute l\'année)'
  : ' (et une histoire de durabilité visible pour vos clients)';
const hook2EN = (seg) => seg === 'WELLNESS' ? ' (up to 40× the nutrient density of mature leaves)'
  : seg === 'FINE_DINING' ? ' (a variety picked to the minute, year-round)'
  : ' (a visible sustainability story for your guests)';

const connectFR = (n, hook) => `${n ? 'Bonjour ' + n + ',' : 'Bonjour,'} Vadim de Fitotech (Luxembourg). ${hook} On fait le M60 : des micropousses cultivées sur place, simple comme une capsule de café — coupées à la minute. Ravi de me connecter !`;
const dm1FR = (n, seg) => `Merci pour la connexion${n ? ', ' + n : ''} ! En deux mots : le M60, c'est des micropousses de qualité resto cultivées chez vous, simple comme une capsule de café — on insère la cartouche, on coupe à la minute, on change. Zéro livraison, zéro sachet fané au frigo${hook2FR(seg)}. Ouvert à un essai gratuit de 30 jours, sans engagement ? Je peux aussi vous envoyer une page d'info : https://fitotech.lu/fr/m60`;
const dm2FR = (n) => `${n ? n + ', ' : ''}je reviens brièvement : un M60 en test 30 jours dans votre cuisine, sans engagement — vous coupez vos micropousses à la minute et vous jugez sur pièce. Un rappel ou une démo vous tenterait ? Tout est ici : https://fitotech.lu/fr/m60`;

const connectEN = (n, hook) => `${n ? 'Hi ' + n + ',' : 'Hi,'} I'm Vadim from Fitotech (Luxembourg). ${hook} We make the M60 — microgreens grown on-site, simple as a coffee capsule, cut to the minute. Would love to connect!`;
const dm1EN = (n, seg) => `Thanks for connecting${n ? ', ' + n : ''}! In short: the M60 grows restaurant-grade microgreens in your kitchen, simple as a coffee capsule — slot the cartridge, cut to the minute, swap it out. No deliveries, nothing wilting in the fridge${hook2EN(seg)}. Open to a free 30-day trial, no commitment? Happy to send a one-pager: https://fitotech.lu/m60`;
const dm2EN = (n) => `${n ? n + ', ' : ''}a quick nudge: a 30-day M60 trial in your kitchen, no commitment — cut your own microgreens to the minute and judge for yourself. Worth a callback or a demo? Everything's here: https://fitotech.lu/m60`;

const data = [
  // batch-01
  { venue: 'Sofitel Luxembourg Le Grand Ducal', source: 'Outreach batch-01', email: 'H5555@sofitel.com', lang: 'fr', seg: 'HOTEL', first: 'Yann', url: 'https://www.linkedin.com/in/yann-castano-31423390/', hook: "Votre cuisine au MU m'a marqué." },
  { venue: "Hôtel Le Place d'Armes", source: 'Outreach batch-01', email: 'reservations@hotel-leplacedarmes.com', lang: 'fr', seg: 'HOTEL', first: 'Mathieu', url: 'https://www.linkedin.com/in/mathieu-clausel-5405a159/', hook: "Votre maison Relais & Châteaux m'inspire." },
  { venue: 'MONDORF Domaine Thermal', source: 'Outreach batch-01', email: null, lang: 'fr', seg: 'WELLNESS', first: 'Loïc', url: 'https://www.linkedin.com/search/results/people/?keywords=Lo%C3%AFc%20Benatru%20Mondorf%20Domaine%20Thermal%20chef', hook: "Votre offre bien-être et vos menus de saison m'ont marqué." },
  { venue: 'The Hotel Brussels', source: 'Outreach batch-01', email: 'management@thehotel.be', lang: 'fr', seg: 'HOTEL', first: 'Alain', url: 'https://be.linkedin.com/in/alain-vermeir-7a7150100', hook: "Votre démarche durable (Green Key) m'a marqué." },
  { venue: 'Stanhope Hotel Brussels', source: 'Outreach batch-01', email: 'stanhope@thonhotels.be', lang: 'fr', seg: 'HOTEL', first: 'Gérard', url: 'https://www.linkedin.com/search/results/people/?keywords=G%C3%A9rard%20Souillet%20Stanhope%20Brussels%20chef', hook: "Le Brighton et votre démarche Green Key m'ont marqué." },
  { venue: 'La Butte aux Bois', source: 'Outreach batch-01', email: 'info@labutteauxbois.be', lang: 'en', seg: 'HOTEL', first: 'Ralph', url: 'https://nl.linkedin.com/in/ralph-hermans-99aa5b2b', hook: 'Your work at La Source on the estate caught my eye.' },
  { venue: 'Fields by René Mathieu', source: 'Outreach batch-01', email: 'welcome@airfield.lu', lang: 'fr', seg: 'FINE_DINING', first: 'René', url: 'https://lu.linkedin.com/in/ren%C3%A9-mathieu-416355a5', hook: 'Bravo pour votre Étoile Verte et votre cuisine végétale.' },
  { venue: "L'air du Temps", source: 'Outreach batch-01', email: 'resto@airdutemps.be', lang: 'fr', seg: 'FINE_DINING', first: 'Sang Hoon', url: 'https://be.linkedin.com/in/sang-hoon-degeimbre-78281227', hook: "Vos potagers et votre Étoile Verte m'ont marqué." },
  // batch-02
  { venue: 'Hôtel Le Royal Luxembourg', source: 'Outreach batch-02', email: 'REStauration-lux@leroyal.com', lang: 'fr', seg: 'HOTEL', first: 'Terry', url: 'https://www.linkedin.com/search/results/people/?keywords=Terry%20Chabeaux%20Am%C3%A9lys%20Le%20Royal%20Luxembourg%20chef', hook: "La cuisine de l'Amélys m'a marqué." },
  { venue: 'Sofitel Luxembourg Europe', source: 'Outreach batch-02', email: null, lang: 'fr', seg: 'HOTEL', first: 'Rodolfo', url: 'https://www.linkedin.com/search/results/people/?keywords=Rodolfo%20Serritelli%20Sofitel%20Radici%20Luxembourg', hook: "Radici et De Feierwon, votre concept terroir, m'ont marqué." },
  { venue: 'Manoir de Lébioles', source: 'Outreach batch-02', email: 'manoir@manoirdelebioles.com', lang: 'fr', seg: 'WELLNESS', first: 'Thomas', url: 'https://www.linkedin.com/search/results/people/?keywords=Thomas%20Ducroquet%20Manoir%20de%20L%C3%A9bioles%20chef', hook: "Votre cuisine au Manoir et son cadre m'ont marqué." },
  { venue: 'Château de Namur', source: 'Outreach batch-02', email: 'info@chateaudenamur.com', lang: 'fr', seg: 'HOTEL', first: 'Axel', url: 'https://be.linkedin.com/in/axel-devillers-085367a7', hook: "Votre table et l'esprit école du Château m'ont marqué." },
  { venue: 'Ma Langue Sourit', source: 'Outreach batch-02', email: 'mls@mls.lu', lang: 'fr', seg: 'FINE_DINING', first: 'Cyril', url: 'https://www.linkedin.com/search/results/people/?keywords=Cyril%20Molard%20Ma%20Langue%20Sourit%20Moutfort', hook: 'Bravo pour vos 2 étoiles et votre distinction Verte.' },
  { venue: 'Restaurant Louis Linster', source: 'Outreach batch-02', email: 'info@louis-linster.lu', lang: 'fr', seg: 'FINE_DINING', first: 'Louis', url: 'https://www.linkedin.com/in/louis-linster-368a9340/', hook: 'Bravo pour le titre Gault&Millau et vos 2 étoiles.' },
  { venue: 'Restaurant Fani', source: 'Outreach batch-02', email: 'roberto.fani@ristorantefani.lu', lang: 'fr', seg: 'FINE_DINING', first: 'Roberto', url: 'https://www.linkedin.com/search/results/people/?keywords=Roberto%20Fani%20Ristorante%20Fani%20Roeser', hook: "Votre cuisine italienne étoilée m'a marqué." },
  { venue: 'Van der Valk Hôtel Sélys Liège', source: 'Outreach batch-02', email: null, lang: 'fr', seg: 'HOTEL', first: 'Laurent', url: 'https://www.linkedin.com/search/results/people/?keywords=Laurent%20L%C3%A9veill%C3%A9%20chef%20S%C3%A9lys%20Li%C3%A8ge', hook: "Votre menu « L'Éveil des Saveurs » m'a marqué." },
  // batch-03
  { venue: 'DoubleTree by Hilton Luxembourg', source: 'Outreach batch-03', email: null, lang: 'en', seg: 'HOTEL', first: '', url: 'https://www.linkedin.com/search/results/people/?keywords=DoubleTree%20Hilton%20Luxembourg%20General%20Manager', hook: 'Your Green Restaurant and local-sourcing focus caught my eye.' },
  { venue: 'Cocoon Hotel La Rive', source: 'Outreach batch-03', email: 'rive@cocoonhotels.eu', lang: 'fr', seg: 'HOTEL', first: '', url: 'https://www.linkedin.com/search/results/people/?keywords=Cocoon%20Hotels%20Bourscheid%20director%20Theis', hook: "Votre hôtel au bord de l'eau et sa table régionale m'ont marqué." },
  { venue: 'Cocoon Hotel Belair', source: 'Outreach batch-03', email: 'belair@cocoonhotels.eu', lang: 'fr', seg: 'WELLNESS', first: '', url: 'https://www.linkedin.com/search/results/people/?keywords=Cocoon%20Hotel%20Belair%20Bourscheid%20director', hook: "Votre hôtel-spa et sa table m'ont marqué." },
  { venue: 'Hotel-Résidence Am Klouschter', source: 'Outreach batch-03', email: 'reception.amklouschter@goeres-group.com', lang: 'fr', seg: 'WELLNESS', first: '', url: 'https://www.linkedin.com/search/results/people/?keywords=Am%20Klouschter%20Mondorf%20Goeres%20Group%20F%26B%20manager', hook: "Votre cadre bien-être près du Domaine Thermal m'a marqué." },
  { venue: 'Hôtel A La Grande Cloche (KLOK)', source: 'Outreach batch-03', email: 'info@hotelgrandecloche.com', lang: 'fr', seg: 'FINE_DINING', first: 'Florent', url: 'https://fr.linkedin.com/in/florent-ladeyn-911a16355', hook: "Votre « terroirism » zéro-km à KLOK m'a marqué." },
  { venue: 'La Villa de Camille et Julien', source: 'Outreach batch-03', email: 'contact@lavilla.lu', lang: 'fr', seg: 'FINE_DINING', first: 'Julien', url: 'https://www.linkedin.com/in/julien-lucas-b14b5974/', hook: "Votre démarche zéro déchet et le produit local m'ont marqué." },
  { venue: 'Restaurant La Paix', source: 'Outreach batch-03', email: 'restaurant@lapaix.eu', lang: 'fr', seg: 'FINE_DINING', first: 'David', url: 'https://www.linkedin.com/in/david-martin-28992b5a/', hook: "Votre cuisine de saison aux accents japonais m'a marqué." },
  { venue: 'Restaurant Mosconi', source: 'Outreach batch-03', email: null, lang: 'fr', seg: 'FINE_DINING', first: 'Ilario', url: 'https://www.linkedin.com/in/ilario-mosconi-982790233/', hook: "Votre exigence sur le produit m'a marqué." },
];

const leads = data.map((d) => {
  const en = d.lang === 'en';
  const connect = en ? connectEN(d.first, d.hook) : connectFR(d.first, d.hook);
  const dm1 = en ? dm1EN(d.first, d.seg) : dm1FR(d.first, d.seg);
  const dm2 = en ? dm2EN(d.first) : dm2FR(d.first);
  return {
    venue: d.venue, email: d.email, source: d.source, linkedinUrl: d.url, language: d.lang,
    touches: [
      { kind: 'LI_CONNECT', channel: 'linkedin', subject: 'LinkedIn — connection request', body: connect },
      { kind: 'LI_DM_1', channel: 'linkedin', subject: 'LinkedIn — message #1 (after accept)', body: dm1 },
      { kind: 'LI_DM_2', channel: 'linkedin', subject: 'LinkedIn — message #2', body: dm2 },
    ],
  };
});

const res = await fetch(`${BASE}/api/external/outreach/import`, {
  method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${TOKEN}` },
  body: JSON.stringify({ leads }),
});
console.log(res.status, await res.text());
// quick length check for connection notes (LinkedIn limit ~300)
for (const d of data) {
  const c = d.lang === 'en' ? connectEN(d.first, d.hook) : connectFR(d.first, d.hook);
  if (c.length > 300) console.log('OVER 300:', d.venue, c.length);
}
