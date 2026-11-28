// Seeds the venue Instagram handle + 2 Instagram DMs (IG_DM_1, IG_DM_2) onto existing leads.
// channel='instagram' → cron never auto-sends; Vadim sends by hand from /leads/instagram.
// Matched by email (or venue+source when no email). Idempotent per (lead, kind).
// Run inside the crm container:
//   docker exec -i fitotech-crm-crm-1 node --input-type=module < /tmp/seed-ig.mjs
const BASE = process.env.SEED_BASE || 'http://localhost:3000';
const TOKEN = process.env.CRM_API_TOKEN;
if (!TOKEN) { console.error('CRM_API_TOKEN missing'); process.exit(1); }

// Short, casual DMs — Instagram is informal; no link in DM #1 (IG throttles link DMs).
const dm1 = {
  fr: `Bonjour 👋 Vadim, de Fitotech (Luxembourg). On fait le M60 : des micropousses cultivées directement en cuisine, simple comme une capsule de café — on coupe à la minute, on change la cartouche. Zéro livraison, zéro gaspillage. Votre travail me parle beaucoup. Ouvert à un essai gratuit de 30 jours, sans engagement ? 🌱`,
  en: `Hi 👋 Vadim from Fitotech (Luxembourg). We make the M60 — microgreens grown right in your kitchen, simple as a coffee capsule: slot the cartridge, cut to the minute, swap it out. No deliveries, no waste. I really admire your work. Open to a free 30-day trial, no commitment? 🌱`,
  de: `Hallo 👋 Vadim von Fitotech (Luxemburg). Wir bauen den M60 — Microgreens direkt in Ihrer Küche, einfach wie eine Kaffeekapsel: Kartusche rein, minutenfrisch ernten, tauschen. Keine Lieferungen, kein Abfall. Ihre Arbeit begeistert mich. Offen für einen kostenlosen 30-Tage-Test, unverbindlich? 🌱`,
};
const dm2 = {
  fr: `Petit rappel 🙂 un M60 en test 30 jours dans votre cuisine, sans engagement — vos micropousses coupées à la minute, vous jugez sur pièce. Ça vous tenterait ? Tout est ici : https://fitotech.lu/fr/m60`,
  en: `Quick nudge 🙂 a 30-day M60 trial in your kitchen, no commitment — your microgreens cut to the minute, judge for yourself. Worth a look? Everything's at https://fitotech.lu/m60`,
  de: `Kurze Erinnerung 🙂 ein 30-Tage-M60-Test in Ihrer Küche, unverbindlich — Microgreens minutenfrisch geschnitten, urteilen Sie selbst. Interesse? Alles hier: https://fitotech.lu/de/m60`,
};

// [venue, source, email|null, lang, instagramHandle]
const rows = [
  ['Sofitel Luxembourg Le Grand Ducal', 'Outreach batch-01', 'H5555@sofitel.com', 'fr', '@sofitelgrandducal'],
  ["Hôtel Le Place d'Armes", 'Outreach batch-01', 'reservations@hotel-leplacedarmes.com', 'fr', '@leplacedarmes'],
  ['MONDORF Domaine Thermal', 'Outreach batch-01', null, 'fr', '@mondorf_domaine_thermal'],
  ['The Hotel Brussels', 'Outreach batch-01', 'management@thehotel.be', 'fr', '@thehotel.brussels'],
  ['Stanhope Hotel Brussels', 'Outreach batch-01', 'stanhope@thonhotels.be', 'fr', '@stanhopebrussels'],
  ['La Butte aux Bois', 'Outreach batch-01', 'info@labutteauxbois.be', 'en', '@labutteauxbois'],
  ['Fields by René Mathieu', 'Outreach batch-01', 'welcome@airfield.lu', 'fr', '@fieldsrestaurant'],
  ["L'air du Temps", 'Outreach batch-01', 'resto@airdutemps.be', 'fr', '@airdutemps_belgium'],
  ['Hôtel Le Royal Luxembourg', 'Outreach batch-02', 'REStauration-lux@leroyal.com', 'fr', '@leroyalluxembourg'],
  ['Sofitel Luxembourg Europe', 'Outreach batch-02', null, 'fr', '@sofitelluxeurope'],
  ['Manoir de Lébioles', 'Outreach batch-02', 'manoir@manoirdelebioles.com', 'fr', '@manoirdelebioles'],
  ['Château de Namur', 'Outreach batch-02', 'info@chateaudenamur.com', 'fr', '@chateaudenamur'],
  ['Ma Langue Sourit', 'Outreach batch-02', 'mls@mls.lu', 'fr', '@malanguesourit.cyril_molard'],
  ['Restaurant Louis Linster', 'Outreach batch-02', 'info@louis-linster.lu', 'fr', '@restaurantlealinster'],
  ['Restaurant Fani', 'Outreach batch-02', 'roberto.fani@ristorantefani.lu', 'fr', '@ristorante_fani'],
  ['Van der Valk Hôtel Sélys Liège', 'Outreach batch-02', null, 'fr', '@vandervalk_selys_liege'],
  ['DoubleTree by Hilton Luxembourg', 'Outreach batch-03', null, 'en', '@doubletreebyhiltonluxembourg'],
  ['Cocoon Hotel La Rive', 'Outreach batch-03', 'rive@cocoonhotels.eu', 'fr', '@cocoonhotellarivebelair'],
  ['Hotel-Résidence Am Klouschter', 'Outreach batch-03', 'reception.amklouschter@goeres-group.com', 'fr', '@hotel_amklouschter'],
  ['Hôtel A La Grande Cloche (KLOK)', 'Outreach batch-03', 'info@hotelgrandecloche.com', 'fr', '@klok.brussel'],
  ['La Villa de Camille et Julien', 'Outreach batch-03', 'contact@lavilla.lu', 'fr', '@lavilladecamilleetjulien'],
  ['Restaurant La Paix', 'Outreach batch-03', 'restaurant@lapaix.eu', 'fr', '@restaurantlapaix'],
  ['Restaurant Mosconi', 'Outreach batch-03', null, 'fr', '@ristorantemosconi'],
  ['Hostellerie Stafelter', 'Outreach batch-04', 'info@hostellerie-stafelter.lu', 'fr', '@hostellerie.stafelter'],
  ['Hôtel Parc Beaux-Arts (Goeres)', 'Outreach batch-04', 'reservation@goereshotels.com', 'fr', '@goeresgroupluxembourg'],
  ['Restaurant Esplanade Saarbrücken', 'Outreach batch-04', 'kueche@esplanade-sb.de', 'de', '@esplanade.sb'],
  ['Restaurant Yozora (Metz)', 'Outreach batch-04', 'contact@restaurant-yozora.com', 'fr', '@restaurant_yozora'],
  ['Hotel Villa Hügel Trier', 'Outreach batch-04', 'info@hotel-villa-huegel.de', 'de', '@hotelvillahuegel'],
  ['The Royal Snail Hotel (Namur)', 'Outreach batch-04', 'reception@theroyalsnail.com', 'fr', '@theroyalsnail'],
  ['La Bécasse Aachen', 'Outreach batch-04', 'info@labecasse.de', 'de', '@labecasseaachen'],
  ['Mudam Café (Chiche!)', 'Outreach batch-05', 'contact@chiche.lu', 'fr', '@chiche.luxembourg'],
  ['Restaurant Timilìa (Metz)', 'Outreach batch-05', 'contact@ristorante-timilia.com', 'fr', '@ristorante.timilia'],
  ['Tout à Fait (Maastricht)', 'Outreach batch-05', 'info@toutafait.nl', 'en', '@tout_a_fait_maastricht'],
  ['Beluga Loves You (Maastricht)', 'Outreach batch-05', 'info@belugalovesyou.com', 'en', '@beluga_loves_you'],
  ['Kaempff-Kohler', 'Outreach batch-05', 'contact@kaempff-kohler.lu', 'fr', '@kaempffkohler'],
  ['Traiteur Julien Cliquet (Philharmonie LU)', 'Outreach batch-05', 'julien@julientraiteur.com', 'fr', '@traiteurjuliencliquet'],
];

const leads = rows.map(([venue, source, email, lang, ig]) => {
  const l = lang in dm1 ? lang : 'en';
  const lead = { venue, source, language: l, instagramHandle: ig,
    touches: [
      { kind: 'IG_DM_1', channel: 'instagram', subject: 'Instagram — message #1', body: dm1[l] },
      { kind: 'IG_DM_2', channel: 'instagram', subject: 'Instagram — message #2', body: dm2[l] },
    ],
  };
  if (email) lead.email = email;
  return lead;
});

const res = await fetch(`${BASE}/api/external/outreach/import`, {
  method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${TOKEN}` },
  body: JSON.stringify({ leads }),
});
console.log(res.status, await res.text());
