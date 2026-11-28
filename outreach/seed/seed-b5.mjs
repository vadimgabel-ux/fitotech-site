// Seeds batch-05: 8 LU/BE/DE/FR/NL prospects (broader mix: museum café, retail, catering, 2★ DE, etc.).
//   docker exec -i fitotech-crm-crm-1 node --input-type=module < /tmp/seed-b5.mjs
const BASE = process.env.SEED_BASE || 'http://localhost:3000';
const TOKEN = process.env.CRM_API_TOKEN;
if (!TOKEN) { console.error('CRM_API_TOKEN missing'); process.exit(1); }

const SIG = '\n\nVadim Gabel — Fitotech\ni@fitotech.lu · fitotech.lu';
const CTA_H_FR = 'Rappel, offre ou essai gratuit — en un clic : https://fitotech.lu/fr/m60-demo';
const CTA_R_FR = 'En un clic : https://fitotech.lu/fr/m60-demo';
const CTA_H_DE = 'Rückruf, Angebot oder kostenloser Test — in einem Klick: https://fitotech.lu/de/m60-demo';
const CTA_R_DE = 'In einem Klick: https://fitotech.lu/de/m60-demo';
const CTA_H_EN = 'Callback, offer or a free trial — one click: https://fitotech.lu/m60-demo';
const CTA_R_EN = 'One click: https://fitotech.lu/m60-demo';
const SRC = 'Outreach batch-05';
const H1='2026-08-11T09:30:00+02:00', H2='2026-08-18T09:30:00+02:00', H3='2026-08-25T09:30:00+02:00';
const R1='2026-08-12T15:30:00+02:00', R2='2026-08-19T15:30:00+02:00', R3='2026-08-26T15:30:00+02:00';

// Email templates
const e1HotelFR = (g, h) => `${g},\n\n${h} Nous faisons le Fitotech M60 : un petit module qui cultive des micropousses sur place, récoltées quelques minutes avant le dressage.\n\n- Fraîcheur introuvable en livraison — ~30 min de la coupe à l'assiette.\n- Une histoire de durabilité que vos clients voient pousser.\n- Sans investissement — 179 €/mois par module, annulable à tout moment.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Sans engagement.\n\n${CTA_H_FR}${SIG}`;
const e1FdFR = (g, h) => `${g},\n\n${h} Le Fitotech M60 est une réserve vivante de micropousses au passe : cycle de 7 à 14 jours, 12+ variétés depuis une cartouche universelle, sur 60 × 40 cm.\n\nUne fraîcheur que seule la culture sur place permet.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Vous cuisinez avec, je repasse avec les chiffres — sans engagement.\n\n${CTA_R_FR}${SIG}`;
const e1HotelDE = (g, h) => `${g},\n\n${h} Wir machen das Fitotech M60 — ein kompaktes Modul, das Microgreens in Restaurantqualität direkt in Ihrer Küche zieht, geerntet wenige Minuten vor dem Anrichten.\n\n- Eine belegbare Nachhaltigkeitsgeschichte — prüfbare Produktionsdaten vor Ort, die Gäste live wachsen sehen.\n- Keine Investition — 179 €/Monat pro Modul, jederzeit kündbar oder pausierbar.\n\nDarf ich eines für einen kostenlosen 30-Tage-Test in Ihre Küche stellen? Unverbindlich.\n\n${CTA_H_DE}${SIG}`;
const e1FdDE = (g, h) => `${g},\n\n${h} Das Fitotech M60 ist eine lebendige Microgreens-Reserve am Pass: Zyklus 7–14 Tage, 12+ Sorten aus einer universellen Kartusche, auf 60 × 40 cm.\n\nEine Frische, die nur die Kultur vor Ort ermöglicht.\n\nDarf ich eines für einen kostenlosen 30-Tage-Test bereitstellen? Sie kochen damit, ich komme mit den Zahlen vorbei — unverbindlich.\n\n${CTA_R_DE}${SIG}`;
const e1HotelEN = (g, h) => `${g},\n\n${h} The Fitotech M60 is a small module that grows restaurant-grade microgreens on-site, harvested minutes before plating.\n\n- A sustainability story you can prove — verifiable on-site production data, something guests watch grow.\n- No capex — €179/month per module, cancel or pause anytime.\n\nCould I drop one off for a free 30-day trial? No commitment.\n\n${CTA_H_EN}${SIG}`;
const e1FdEN = (g, h) => `${g},\n\n${h} The Fitotech M60 is a living microgreens reserve at the pass: 7–14 day cycle, 12+ varieties from a universal cartridge, on a 60 × 40 cm footprint.\n\nA freshness only on-site growing can deliver.\n\nCould I drop one off for a free 30-day trial? You cook with it, I come back with the numbers — no commitment.\n\n${CTA_R_EN}${SIG}`;

const f2FR = (v, t) => t === 'hotel'
  ? `Bonjour, une raison de plus pour ${v} : ~30 min de la coupe à l'assiette, une fraîcheur que la livraison n'atteint pas. 15 minutes pour en parler ?\n\n${CTA_H_FR}\n\nVadim`
  : `Bonjour, la micropousse cueillie à la minute au passe change la finition — toute l'année. Un essai gratuit de 30 jours ?\n\n${CTA_R_FR}\n\nVadim`;
const f3FR = (v, t) => `Bonjour, je m'arrête là. Si le sujet vous intéresse un jour pour ${v}, ${t === 'hotel' ? 'tout est sur fitotech.lu/m60-hotels' : 'je reste à un message'} — une réponse suffit. Merci pour votre temps.\n\nVadim`;
const f2DE = (v, t) => t === 'hotel'
  ? `Hallo, ein Grund mehr für ${v}: ~30 Min. vom Schnitt auf den Teller — eine Frische, die keine Lieferung erreicht. 15 Minuten für ein Gespräch?\n\n${CTA_H_DE}\n\nVadim`
  : `Hallo, die zur Minute geerntete Microgreen am Pass verändert die Finish-Arbeit — das ganze Jahr. Ein kostenloser 30-Tage-Test?\n\n${CTA_R_DE}\n\nVadim`;
const f3DE = (v, t) => `Hallo, ich höre hier auf. Falls das Thema für ${v} interessant wird, ${t === 'hotel' ? 'die Übersicht steht auf fitotech.lu/m60-hotels' : 'eine Antwort genügt'}. Danke für Ihre Zeit.\n\nVadim`;
const f2EN = (v, t) => t === 'hotel'
  ? `Hi, one more reason for ${v}: ~30 minutes from cut to plate, with verifiable local-sourcing data for your reporting. Worth a 15-minute call?\n\n${CTA_H_EN}\n\nVadim`
  : `Hi, microgreens picked to the minute at the pass change the finish — year-round. A free 30-day trial?\n\n${CTA_R_EN}\n\nVadim`;
const f3EN = (v, t) => `Hi, I'll leave it here. If on-site greens are ever worth exploring for ${v}, ${t === 'hotel' ? 'the overview is at fitotech.lu/m60-hotels' : "I'm a reply away"}. Thanks for your time.\n\nVadim`;

// LinkedIn
const liC_FR = (n, h) => `${n ? 'Bonjour ' + n + ',' : 'Bonjour,'} Vadim de Fitotech (Luxembourg). ${h} Nous faisons le M60 : un module qui cultive des micropousses sur place, cueillies à la minute. Ravi de me connecter !`;
const liD1_FR = (n, seg) => `Merci pour la connexion${n ? ', ' + n : ''} ! En deux mots : le M60 cultive des micropousses de qualité resto directement chez vous, cueillies quelques minutes avant le dressage${seg === 'WELLNESS' ? " (jusqu'à 40× la densité nutritionnelle)" : seg === 'FINE_DINING' ? " (une variété cueillie à la minute, toute l'année)" : " (et une histoire de durabilité visible pour vos clients)"}. Seriez-vous ouvert à un essai gratuit de 30 jours, sans engagement ? Page d'info : fitotech.lu/fr/m60`;
const liD2_FR = (n) => `${n ? n + ', ' : ''}je reviens brièvement : un M60 en test 30 jours sur place, sans engagement — vous jugez sur pièce. Un rappel ou une démo ? Tout est ici : fitotech.lu/fr/m60-demo`;

const liC_DE = (n, h) => `${n ? 'Hallo ' + n + ',' : 'Hallo,'} Vadim von Fitotech (Luxembourg). ${h} Wir machen das M60: ein Modul, das Microgreens vor Ort zieht, in Minuten geerntet. Freue mich auf die Verbindung!`;
const liD1_DE = (n, seg) => `Danke für die Verbindung${n ? ', ' + n : ''}! Kurz: Das M60 zieht Microgreens in Restaurantqualität in Ihrer Küche, in Minuten geerntet${seg === 'WELLNESS' ? ' (bis zu 40× die Nährstoffdichte)' : seg === 'FINE_DINING' ? ' (eine Sorte zur Minute geerntet, ganzjährig)' : ' (sichtbare Nachhaltigkeit für Ihre Gäste)'}. Offen für einen kostenlosen 30-Tage-Test? Info-Seite: fitotech.lu/de/m60`;
const liD2_DE = (n) => `${n ? n + ', ' : ''}kurzer Nachfasser: Ein M60-Test 30 Tage vor Ort, unverbindlich — Sie urteilen selbst. Ein Rückruf oder eine Demo? Alles hier: fitotech.lu/de/m60-demo`;

const liC_EN = (n, h) => `${n ? 'Hi ' + n + ',' : 'Hi,'} I'm Vadim from Fitotech (Luxembourg). ${h} We make the M60 — a module that grows microgreens on-site, cut minutes before plating. Would love to connect!`;
const liD1_EN = (n, seg) => `Thanks for connecting${n ? ', ' + n : ''}! In short: the M60 grows restaurant-grade microgreens in your kitchen, harvested minutes before plating${seg === 'WELLNESS' ? ' (up to 40× the nutrient density)' : seg === 'FINE_DINING' ? ' (a variety picked to the minute, year-round)' : ' (a visible sustainability story for your guests)'}. Open to a free 30-day trial, no commitment? Info page: fitotech.lu/m60`;
const liD2_EN = (n) => `${n ? n + ', ' : ''}a quick nudge: a 30-day M60 trial on-site, no commitment — you judge for yourself. Worth a callback or a demo? Everything's here: fitotech.lu/m60-demo`;

const data = [
  { venue: 'Mudam Café (Chiche!)', email: 'contact@chiche.lu', segment: 'INSTITUTIONAL', city: 'Luxembourg', country: 'Luxembourg', language: 'fr',
    notes: "Mudam museum café operated by Chiche! social enterprise. Co-founder Marianne Donven.", url: 'https://www.linkedin.com/search/results/people/?keywords=marianne%20donven%20chiche', first: 'Marianne', greet: 'Bonjour Madame Donven',
    emailHook: "Café d'art contemporain au cœur du Kirchberg, votre ADN durabilité et inclusion fait du Mudam Café un terrain idéal pour une production sur place visible par les visiteurs.",
    liHook: "Votre engagement social et durable à Chiche! m'a marqué.", subj1: 'Une production locale visible au Mudam Café', tone: 'institutional' },
  { venue: 'Restaurant Timilìa (Metz)', email: 'contact@ristorante-timilia.com', segment: 'FINE_DINING', city: 'Metz', country: 'France', language: 'fr',
    notes: "Email PATTERN-GUESS, verify. 1★ Michelin (Mars 2026). Chef Olivier Parise + Giorgia Tartaglione (ex-Mosconi).", url: 'https://www.linkedin.com/search/results/people/?keywords=olivier%20parise%20timilia', first: 'Olivier', greet: 'Bonjour Chef Parise',
    emailHook: "Bravo pour l'étoile décrochée à Timilìa — votre narratif autour des pâtes siciliennes et l'exigence produit appellent une réserve vivante de micropousses au passe.",
    liHook: "Bravo pour l'étoile fraîchement décrochée à Timilìa.", subj1: 'Une réserve vivante de micropousses au passe — Timilìa', tone: 'fd' },
  { venue: 'Tout à Fait (Maastricht)', email: 'info@toutafait.nl', segment: 'FINE_DINING', city: 'Maastricht', country: 'Netherlands', language: 'en',
    notes: "1★ Michelin since 2001. Patron-cuisinier Bart Ausems. Closed Mon/Tue/Wed.", url: 'https://www.linkedin.com/search/results/people/?keywords=bart%20ausems%20tout%20a%20fait', first: 'Bart', greet: 'Hi Chef Ausems',
    emailHook: "1 Michelin since 2001, patron-cuisinier model with a ground-floor rotisserie and open kitchen — microgreens picked at the pass fit your show-cooking ethos.",
    liHook: "Your patron-cuisinier model at Tout à Fait caught my eye.", subj1: 'A living microgreens reserve at the pass — Tout à Fait', tone: 'fd' },
  { venue: 'Beluga Loves You (Maastricht)', email: 'info@belugalovesyou.com', segment: 'FINE_DINING', city: 'Maastricht', country: 'Netherlands', language: 'en',
    notes: "Email PATTERN-GUESS, verify. 1★ Michelin. Chef-owner Servais Tielman; also runs Kombu downstairs (two kitchens, one location).", url: 'https://www.linkedin.com/search/results/people/?keywords=servais%20tielman%20beluga', first: 'Servais', greet: 'Hi Chef Tielman',
    emailHook: "1 Michelin and two kitchens at one location (Beluga + Kombu) — a single M60 column can serve both, with microgreens picked to the minute.",
    liHook: "Your two-kitchen setup at Beluga caught my eye.", subj1: 'One M60, two kitchens — Beluga & Kombu', tone: 'fd' },
  { venue: 'Kaempff-Kohler', email: 'contact@kaempff-kohler.lu', segment: 'RETAIL', city: 'Luxembourg', country: 'Luxembourg', language: 'fr',
    notes: "Email PATTERN-GUESS, verify. New DG Charlotte Pellissier Tanon (2026). Pastry + fromagerie 180 + traiteur + 2 restaurants.", url: 'https://www.linkedin.com/in/charlotte-pellissier-tanon-269363147/', first: 'Charlotte', greet: 'Bonjour Madame Pellissier Tanon',
    emailHook: "Maison gastronomique luxembourgeoise depuis 100 ans, votre traiteur et vos 180 fromages ouvrent un usage naturel pour des micropousses cueillies à la minute (plateaux fromages, ready-to-eat, événementiel).",
    liHook: "Votre arrivée à la direction de Kaempff-Kohler m'a marqué.", subj1: 'Des micropousses sur place pour Kaempff-Kohler', tone: 'institutional' },
  { venue: 'Traiteur Julien Cliquet (Philharmonie LU)', email: 'julien@julientraiteur.com', segment: 'OTHER', city: 'Niederkorn', country: 'Luxembourg', language: 'fr',
    notes: "Catering opérant la Philharmonie LU + événementiel premium. Julien Cliquet + Nina Muller.", url: 'https://www.linkedin.com/search/results/people/?keywords=julien%20cliquet%20traiteur', first: 'Julien', greet: 'Bonjour Julien',
    emailHook: "Vous opérez la Philharmonie LU et de l'événementiel premium — le M60 fait des stations live cooking remarquables (cueillette à la minute devant le client).",
    liHook: "Votre dispositif autour de la Philharmonie et l'événementiel m'a marqué.", subj1: 'Stations live cooking — micropousses cueillies à la minute', tone: 'institutional' },
  { venue: "Becker's Hotel & Restaurant (Trier)", email: 'info@beckers-trier.de', segment: 'FINE_DINING', city: 'Trier', country: 'Germany', language: 'de',
    notes: "2★ Michelin + 4★ Designhotel + Familienweingut. Wolfgang Becker.", url: 'https://www.linkedin.com/in/wolfgang-becker-5b0b59127/', first: 'Wolfgang', greet: 'Hallo Herr Becker',
    emailHook: "Familienbetrieb mit Weingut und 2-Sterne-Gourmet — eine Microgreen-Kultur vor Ort verlängert Ihre Terroir-Geschichte direkt am Pass.",
    liHook: "Ihre Chef-Winemaker-Philosophie bei Becker's hat mich beeindruckt.", subj1: "Eine Microgreen-Kultur vor Ort für Becker's", tone: 'fd' },
  { venue: "Grünewald Chef's Table", email: 'info@gct.lu', segment: 'FINE_DINING', city: 'Luxembourg', country: 'Luxembourg', language: 'fr',
    notes: "Email PATTERN-GUESS, verify (réservations system). Clovis Degrave — G&M Chef of the Year 2026. Chef's-table format.", url: 'https://www.linkedin.com/search/results/people/?keywords=clovis%20degrave', first: 'Clovis', greet: 'Bonjour Chef Degrave',
    emailHook: "Bravo pour le Gault&Millau Chef de l'Année 2026 — au Chef's Table, des micropousses cueillies à la minute au comptoir font office d'atout visuel et gustatif.",
    liHook: "Bravo pour le Gault&Millau Chef of the Year 2026.", subj1: "Micropousses au comptoir — Grünewald Chef's Table", tone: 'fd' },
];

const leads = data.map((d) => {
  const isAm = d.tone !== 'fd';
  const isEn = d.language === 'en';
  const isDe = d.language === 'de';
  const e1 = isAm
    ? (isDe ? e1HotelDE : isEn ? e1HotelEN : e1HotelFR)
    : (isDe ? e1FdDE : isEn ? e1FdEN : e1FdFR);
  const f2 = (isDe ? f2DE : isEn ? f2EN : f2FR)(d.venue, isAm ? 'hotel' : 'fd');
  const f3 = (isDe ? f3DE : isEn ? f3EN : f3FR)(d.venue, isAm ? 'hotel' : 'fd');
  const liC = (isDe ? liC_DE : isEn ? liC_EN : liC_FR)(d.first, d.liHook);
  const liD1 = (isDe ? liD1_DE : isEn ? liD1_EN : liD1_FR)(d.first, d.segment);
  const liD2 = (isDe ? liD2_DE : isEn ? liD2_EN : liD2_FR)(d.first);
  return {
    venue: d.venue, email: d.email, source: SRC, segment: d.segment, city: d.city, country: d.country, language: d.language, notes: d.notes, linkedinUrl: d.url,
    touches: [
      { kind: 'COLD_1', channel: 'email', scheduledFor: isAm ? H1 : R1, subject: d.subj1, body: e1(d.greet, d.emailHook) },
      { kind: 'FOLLOWUP_2', channel: 'email', scheduledFor: isAm ? H2 : R2, subject: 'Re: ' + d.subj1, body: f2 },
      { kind: 'FOLLOWUP_3', channel: 'email', scheduledFor: isAm ? H3 : R3, subject: 'Re: ' + d.subj1, body: f3 },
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
  const c = (d.language === 'de' ? liC_DE : d.language === 'en' ? liC_EN : liC_FR)(d.first, d.liHook);
  if (c.length > 300) console.log('OVER 300:', d.venue, c.length);
}
