// Seeds batch-04: 8 LU/BE/DE/FR prospects × 3 email + 3 LinkedIn touches.
//   docker exec -i fitotech-crm-crm-1 node --input-type=module < /tmp/seed-b4.mjs
const BASE = process.env.SEED_BASE || 'http://localhost:3000';
const TOKEN = process.env.CRM_API_TOKEN;
if (!TOKEN) { console.error('CRM_API_TOKEN missing'); process.exit(1); }

const SIG = '\n\nVadim Gabel — Fitotech\ni@fitotech.lu · fitotech.lu';
const CTA_H_FR = 'Rappel, offre ou essai gratuit — en un clic : https://fitotech.lu/fr/m60-demo';
const CTA_R_FR = 'En un clic : https://fitotech.lu/fr/m60-demo';
const CTA_H_DE = 'Rückruf, Angebot oder kostenloser Test — in einem Klick: https://fitotech.lu/de/m60-demo';
const CTA_R_DE = 'In einem Klick: https://fitotech.lu/de/m60-demo';
const SRC = 'Outreach batch-04';
const H1 = '2026-07-21T09:30:00+02:00', H2 = '2026-07-28T09:30:00+02:00', H3 = '2026-08-04T09:30:00+02:00';
const R1 = '2026-07-22T15:30:00+02:00', R2 = '2026-07-29T15:30:00+02:00', R3 = '2026-08-05T15:30:00+02:00';

const e1HotelFR = (g, h) => `${g},\n\n${h} Nous faisons le Fitotech M60 : un petit module qui cultive des micropousses sur place, récoltées quelques minutes avant le dressage.\n\n- Fraîcheur introuvable en livraison — ~30 min de la coupe à l'assiette.\n- Une histoire de durabilité que vos clients voient pousser.\n- Sans investissement — 179 €/mois par module, annulable à tout moment.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Sans engagement.\n\n${CTA_H_FR}${SIG}`;
const e1FdFR = (g, h) => `${g},\n\n${h} Le Fitotech M60 est une réserve vivante de micropousses au passe : cycle de 7 à 14 jours, 12+ variétés depuis une cartouche universelle, sur 60 × 40 cm.\n\nUne fraîcheur que seule la culture sur place permet.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Vous cuisinez avec, je repasse avec les chiffres — sans engagement.\n\n${CTA_R_FR}${SIG}`;
const f2FR = (v, t) => t === 'hotel'
  ? `Bonjour, une raison de plus pour ${v} : ~30 min de la coupe à l'assiette, une fraîcheur que la livraison n'atteint pas. 15 minutes pour en parler ?\n\n${CTA_H_FR}\n\nVadim`
  : `Bonjour, la micropousse cueillie à la minute au passe change la finition — toute l'année. Un essai gratuit de 30 jours ?\n\n${CTA_R_FR}\n\nVadim`;
const f3FR = (v, t) => `Bonjour, je m'arrête là. Si le sujet vous intéresse un jour pour ${v}, ${t === 'hotel' ? 'tout est sur fitotech.lu/m60-hotels' : 'je reste à un message'} — une réponse suffit. Merci pour votre temps.\n\nVadim`;

const e1HotelDE = (g, h) => `${g},\n\n${h} Wir machen das Fitotech M60 — ein kompaktes Modul, das Microgreens in Restaurantqualität direkt in Ihrer Küche zieht, geerntet wenige Minuten vor dem Anrichten.\n\n- Eine belegbare Nachhaltigkeitsgeschichte — prüfbare Produktionsdaten vor Ort, die Gäste live wachsen sehen.\n- Keine Investition — 179 €/Monat pro Modul, jederzeit kündbar oder pausierbar. Ein F&B-Posten, kein Projekt.\n\nDarf ich eines für einen kostenlosen 30-Tage-Test in Ihre Küche stellen? Unverbindlich.\n\n${CTA_H_DE}${SIG}`;
const e1FdDE = (g, h) => `${g},\n\n${h} Das Fitotech M60 ist eine lebendige Microgreens-Reserve am Pass: Zyklus 7–14 Tage, 12+ Sorten aus einer universellen Kartusche, auf 60 × 40 cm.\n\nEine Frische, die nur die Kultur vor Ort ermöglicht.\n\nDarf ich eines für einen kostenlosen 30-Tage-Test bereitstellen? Sie kochen damit, ich komme mit den Zahlen vorbei — unverbindlich.\n\n${CTA_R_DE}${SIG}`;
const f2DE = (v, t) => t === 'hotel'
  ? `Hallo, ein Grund mehr für ${v}: ~30 Min. vom Schnitt auf den Teller — eine Frische, die keine Lieferung erreicht. 15 Minuten für ein Gespräch?\n\n${CTA_H_DE}\n\nVadim`
  : `Hallo, die zur Minute geerntete Microgreen am Pass verändert die Finish-Arbeit — das ganze Jahr. Ein kostenloser 30-Tage-Test?\n\n${CTA_R_DE}\n\nVadim`;
const f3DE = (v, t) => `Hallo, ich höre hier auf, um Ihr Postfach nicht zu belasten. Falls das Thema für ${v} interessant wird, ${t === 'hotel' ? 'die Übersicht steht auf fitotech.lu/m60-hotels' : 'eine Antwort genügt'}. Danke für Ihre Zeit.\n\nVadim`;

const liC_FR = (n, h) => `${n ? 'Bonjour ' + n + ',' : 'Bonjour,'} Vadim de Fitotech (Luxembourg). ${h} Nous faisons le M60 : un module qui cultive des micropousses sur place, cueillies à la minute. Ravi de me connecter !`;
const liD1_FR = (n, seg) => `Merci pour la connexion${n ? ', ' + n : ''} ! En deux mots : le M60 cultive des micropousses de qualité resto directement chez vous, cueillies quelques minutes avant le dressage${seg === 'WELLNESS' ? " (jusqu'à 40× la densité nutritionnelle)" : seg === 'FINE_DINING' ? " (une variété cueillie à la minute, toute l'année)" : " (et une histoire de durabilité visible pour vos clients)"}. Seriez-vous ouvert à un essai gratuit de 30 jours, sans engagement ? Je peux aussi simplement vous envoyer une page d'info : fitotech.lu/fr/m60`;
const liD2_FR = (n) => `${n ? n + ', ' : ''}je reviens brièvement : un M60 en test 30 jours dans votre cuisine, sans engagement — vous jugez sur pièce. Un rappel ou une démo vous tenterait ? Tout est ici : fitotech.lu/fr/m60-demo`;

const liC_DE = (n, h) => `${n ? 'Hallo ' + n + ',' : 'Hallo,'} Vadim von Fitotech (Luxembourg). ${h} Wir machen das M60: ein Modul, das Microgreens vor Ort zieht, in Minuten geerntet. Freue mich auf die Verbindung!`;
const liD1_DE = (n, seg) => `Danke für die Verbindung${n ? ', ' + n : ''}! Kurz: Das M60 zieht Microgreens in Restaurantqualität in Ihrer Küche, in Minuten geerntet${seg === 'WELLNESS' ? ' (bis zu 40× die Nährstoffdichte ausgewachsener Blätter)' : seg === 'FINE_DINING' ? ' (eine Sorte zur Minute geerntet, ganzjährig)' : ' (eine sichtbare Nachhaltigkeitsgeschichte für Ihre Gäste)'}. Offen für einen kostenlosen 30-Tage-Test, unverbindlich? Ich kann auch einfach eine Info-Seite schicken: fitotech.lu/de/m60`;
const liD2_DE = (n) => `${n ? n + ', ' : ''}kurzer Nachfasser: Ein M60-Test 30 Tage in Ihrer Küche, unverbindlich — Sie urteilen selbst. Ein Rückruf oder eine Demo? Alles hier: fitotech.lu/de/m60-demo`;

const data = [
  { venue: "Château d'Urspelt", email: 'info@chateau-urspelt.lu', segment: 'HOTEL', city: 'Urspelt', country: 'Luxembourg', language: 'fr',
    notes: "EcoLabel Gold; Chef Yves Van Dorpe. Restaurant evenings only.", url: 'https://www.linkedin.com/search/results/people/?keywords=Yves%20Van%20Dorpe%20Urspelt', first: 'Yves', greet: 'Bonjour Chef Van Dorpe',
    emailHook: "Premier domaine historique au Luxembourg avec EcoLabel Gold, votre restaurant valorise le produit luxembourgeois — le M60 le prolonge naturellement sur place.",
    liHook: "Votre démarche EcoLabel Gold à Urspelt m'a marqué.", subj1: 'Une production locale visible à Urspelt' },
  { venue: 'Hostellerie Stafelter', email: 'info@hostellerie-stafelter.lu', segment: 'FINE_DINING', city: 'Walferdange', country: 'Luxembourg', language: 'fr',
    notes: 'Closed Mon+Sun. Chef Yannick Nosbusch.', url: 'https://www.linkedin.com/search/results/people/?keywords=Yannick%20Nosbusch%20Stafelter', first: 'Yannick', greet: 'Bonjour Chef Nosbusch',
    emailHook: "Vos menus mensuels au produit de marché et l'orientation locavore de la maison m'ont marqué.",
    liHook: "Votre cuisine de marché à Stafelter m'a marqué.", subj1: 'Des micropousses au passe pour Stafelter' },
  { venue: 'Hôtel Parc Beaux-Arts (Goeres)', email: 'reservation@goereshotels.com', segment: 'HOTEL', city: 'Luxembourg', country: 'Luxembourg', language: 'fr',
    notes: "Group pitch: 4 Goeres maisons (Place d'Armes + Am Klouschter déjà dans le CRM).", url: 'https://www.linkedin.com/company/goereshotels/people/', first: '', greet: 'Bonjour',
    emailHook: "Le groupe Goeres porte une démarche cohérente sur ses 4 maisons — un même dispositif M60 peut servir plusieurs sites (Place d'Armes, Parc Beaux-Arts, Le Châtelet, Am Klouschter).",
    liHook: "Une approche groupe avec 4 maisons Goeres m'a marqué.", subj1: 'Une production locale visible pour le groupe Goeres' },
  { venue: 'Restaurant Esplanade Saarbrücken', email: 'kueche@esplanade-sb.de', segment: 'FINE_DINING', city: 'Saarbrücken', country: 'Germany', language: 'de',
    notes: '2★ Michelin; Demeter/Bioland-Versorgung. Chef Silio Del Fabro.', url: 'https://www.linkedin.com/search/results/people/?keywords=Silio%20Del%20Fabro', first: 'Silio', greet: 'Hallo Chef Del Fabro',
    emailHook: 'Ihre Demeter-Versorgung über die Bioland-Gemeinschaft macht das Esplanade zum natürlichen Heim für eine lebendige Microgreen-Reserve am Pass.',
    liHook: 'Ihre Demeter-Versorgung im Esplanade hat mich beeindruckt.', subj1: 'Microgreens am Pass für das Esplanade' },
  { venue: 'Restaurant Yozora (Metz)', email: 'contact@restaurant-yozora.com', segment: 'FINE_DINING', city: 'Metz', country: 'France', language: 'fr',
    notes: '1★ Pudlo Chef 2026. Omakase Wed-Sun evenings.', url: 'https://www.linkedin.com/search/results/people/?keywords=Charles%20Coulombeau%20Yozora', first: 'Charles', greet: 'Bonjour Chef Coulombeau',
    emailHook: "Votre omakase japonais-français au Centre Pompidou-Metz et l'attention à l'esthétique de l'assiette m'ont marqué.",
    liHook: "Votre omakase au Pompidou-Metz m'a marqué.", subj1: 'Une réserve vivante de micropousses au passe — Yozora' },
  { venue: 'Hotel Villa Hügel Trier', email: 'info@hotel-villa-huegel.de', segment: 'HOTEL', city: 'Trier', country: 'Germany', language: 'de',
    notes: 'Email PATTERN-GUESS, verify. Restaurant Gastraum.', url: 'https://www.linkedin.com/search/results/people/?keywords=Villa%20H%C3%BCgel%20Trier', first: '', greet: 'Hallo',
    emailHook: 'Ihr Restaurant Gastraum mit Fokus auf saisonale Produkte aus Hochwald und Eifel passt natürlich zu einer Microgreen-Kultur vor Ort.',
    liHook: 'Ihr regionaler Fokus am Gastraum hat mich beeindruckt.', subj1: 'Microgreens vor Ort für die Villa Hügel' },
  { venue: 'The Royal Snail Hotel (Namur)', email: 'reception@theroyalsnail.com', segment: 'HOTEL', city: 'Namur', country: 'Belgium', language: 'fr',
    notes: 'Design boutique + spa; Chef Carl Gillain (ex-Top Chef).', url: 'https://www.linkedin.com/search/results/people/?keywords=Carl%20Gillain%20Royal%20Snail', first: 'Carl', greet: 'Bonjour',
    emailHook: 'Votre démarche bas-carbone et la table de Carl Gillain font du Royal Snail un terrain idéal pour une production locale visible.',
    liHook: 'Votre table au Royal Snail m\'a marqué.', subj1: 'Une production locale visible au Royal Snail' },
  { venue: 'La Bécasse Aachen', email: 'info@labecasse.de', segment: 'FINE_DINING', city: 'Aachen', country: 'Germany', language: 'de',
    notes: 'Email PATTERN-GUESS, verify. Closed Sun+Mon. Chef Christof Lang since 1981.', url: 'https://www.linkedin.com/search/results/people/?keywords=Christof%20Lang%20La%20Becasse', first: 'Christof', greet: 'Hallo Chef Lang',
    emailHook: 'Ihr Michelin-Stern seit den 80ern und die klassische französische Küche bieten der zur Minute geernteten Microgreen einen natürlichen Platz.',
    liHook: 'Ihre klassische Küche an der Bécasse hat mich beeindruckt.', subj1: 'Microgreens am Pass — La Bécasse' },
];

const leads = data.map((d) => {
  const isHotel = d.segment === 'HOTEL' || d.segment === 'WELLNESS';
  const isDe = d.language === 'de';
  const e1 = isHotel ? (isDe ? e1HotelDE : e1HotelFR) : (isDe ? e1FdDE : e1FdFR);
  const f2 = (isDe ? f2DE : f2FR)(d.venue, isHotel ? 'hotel' : 'fd');
  const f3 = (isDe ? f3DE : f3FR)(d.venue, isHotel ? 'hotel' : 'fd');
  const liC = (isDe ? liC_DE : liC_FR)(d.first, d.liHook);
  const liD1 = (isDe ? liD1_DE : liD1_FR)(d.first, d.segment);
  const liD2 = (isDe ? liD2_DE : liD2_FR)(d.first);
  const subj1 = d.subj1;
  return {
    venue: d.venue, email: d.email, source: SRC, segment: d.segment, city: d.city, country: d.country, language: d.language, notes: d.notes, linkedinUrl: d.url,
    touches: [
      { kind: 'COLD_1', channel: 'email', scheduledFor: isHotel ? H1 : R1, subject: subj1, body: e1(d.greet, d.emailHook) },
      { kind: 'FOLLOWUP_2', channel: 'email', scheduledFor: isHotel ? H2 : R2, subject: 'Re: ' + subj1, body: f2 },
      { kind: 'FOLLOWUP_3', channel: 'email', scheduledFor: isHotel ? H3 : R3, subject: 'Re: ' + subj1, body: f3 },
      { kind: 'LI_CONNECT', channel: 'linkedin', subject: 'LinkedIn — connection request', body: liC },
      { kind: 'LI_DM_1', channel: 'linkedin', subject: 'LinkedIn — message #1 (after accept)', body: liD1 },
      { kind: 'LI_DM_2', channel: 'linkedin', subject: 'LinkedIn — message #2', body: liD2 },
    ],
  };
});

const res = await fetch(`${BASE}/api/external/outreach/import`, {
  method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${TOKEN}` },
  body: JSON.stringify({ leads }),
});
console.log(res.status, await res.text());
for (const d of data) {
  const c = (d.language === 'de' ? liC_DE : liC_FR)(d.first, d.liHook);
  if (c.length > 300) console.log('OVER 300:', d.venue, c.length);
}
