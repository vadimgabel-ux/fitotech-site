// Seeds outreach leads + planned touches into the CRM (idempotent).
// Run INSIDE the crm container (has CRM_API_TOKEN + reaches the app on localhost:3000):
//   docker cp seed-outreach.mjs fitotech-crm-crm-1:/tmp/seed-outreach.mjs
//   docker exec fitotech-crm-crm-1 node /tmp/seed-outreach.mjs
// Re-running is safe: leads are matched by email (or venue+source) and touches are only
// created if the lead has none yet.

const BASE = process.env.SEED_BASE || 'http://localhost:3000';
const TOKEN = process.env.CRM_API_TOKEN;
if (!TOKEN) { console.error('CRM_API_TOKEN missing'); process.exit(1); }

const SIG = '\n\nVadim Gabel — Fitotech\ni@fitotech.lu · fitotech.lu';
const CTA_H = 'Rappel, offre ou essai gratuit — en un clic : https://fitotech.lu/fr/m60-demo';
const CTA_R = 'En un clic : https://fitotech.lu/fr/m60-demo';

// schedule (CET, +02:00 in June)
const H1 = '2026-06-02T09:30:00+02:00', H2 = '2026-06-09T09:30:00+02:00', H3 = '2026-06-16T09:30:00+02:00';
const R1 = '2026-06-03T15:30:00+02:00', R2 = '2026-06-10T15:30:00+02:00', R3 = '2026-06-17T15:30:00+02:00';
const B2H = '2026-06-11T09:30:00+02:00', B2R = '2026-06-11T15:30:00+02:00';

const leads = [
  // ---------- BATCH 01 ----------
  {
    venue: 'Sofitel Luxembourg Le Grand Ducal', email: 'H5555@sofitel.com', segment: 'HOTEL',
    city: 'Luxembourg', country: 'Luxembourg', language: 'fr', source: 'Outreach batch-01',
    notes: 'Generic Accor mailbox — low reach. Better: GM/F&B via LinkedIn, or Chef Yann Castano.',
    touches: [
      { kind: 'COLD_1', scheduledFor: H1, subject: 'Une ferme que vos clients voient au Grand Ducal',
        body: `Bonjour,\n\nLe Grand Ducal porte la certification Green Key et s'inscrit dans la démarche durable d'Accor — votre restaurant panoramique au dernier étage pourrait en devenir la vitrine. Nous fabriquons le Fitotech M60 : un petit module qui cultive des micropousses de niveau gastronomique directement en cuisine ou en salle, récoltées quelques minutes avant le dressage. Deux choses qui comptent pour un hôtel :\n\n- Une histoire de durabilité que vous pouvez prouver — données de production sur site vérifiables pour votre reporting, et que les clients voient pousser.\n- Aucun investissement — 179 €/mois par module, annulable ou suspendable à tout moment. Une ligne F&B, pas un projet.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Sans engagement — nous l'installons, formons votre équipe et laissons un brief fraîcheur & durabilité pour le Grand Ducal.\n\n${CTA_H}${SIG}` },
      { kind: 'FOLLOWUP_2', scheduledFor: H2, subject: 'Re: Une ferme que vos clients voient au Grand Ducal',
        body: `Bonjour, une raison de plus pour le Grand Ducal : à l'échelle d'Accor, une production locale visible et mesurable s'inscrit directement dans votre reporting durable — et les pousses passent de la coupe à l'assiette en ~30 minutes. Ouvert à 15 minutes d'échange ?\n\n${CTA_H}\n\nVadim` },
      { kind: 'FOLLOWUP_3', scheduledFor: H3, subject: 'Re: Une ferme que vos clients voient au Grand Ducal',
        body: `Bonjour, je m'arrête là pour ne pas encombrer votre boîte. Si la culture sur place devient un jour pertinente pour le Grand Ducal, tout est ici : fitotech.lu/m60-hotels (ou un rappel en un clic : fitotech.lu/fr/m60-demo). Merci pour votre temps.\n\nVadim` },
    ],
  },
  {
    venue: "Hôtel Le Place d'Armes", email: 'reservations@hotel-leplacedarmes.com', segment: 'HOTEL',
    city: 'Luxembourg', country: 'Luxembourg', language: 'fr', source: 'Outreach batch-01',
    notes: 'GM Mathieu Clausel (ex-F&B). Restaurant La Cristallerie.',
    touches: [
      { kind: 'COLD_1', scheduledFor: H1, subject: "Une ferme que vos clients voient au Place d'Armes",
        body: `Bonjour Monsieur Clausel,\n\nMaison Relais & Châteaux, avec La Cristallerie étoilée, le Place d'Armes met le produit au cœur de l'assiette — c'est exactement là que le Fitotech M60 trouve sa place. C'est un petit module qui cultive des micropousses de niveau gastronomique sur place, récoltées quelques minutes avant le dressage. Pour une maison comme la vôtre :\n\n- Une fraîcheur introuvable en livraison — de la coupe à l'assiette en ~30 minutes, zéro kilomètre alimentaire.\n- Une histoire de provenance que les clients voient pousser, et des données vérifiables pour votre reporting durable.\n- Sans investissement — 179 €/mois par module, annulable à tout moment.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours en cuisine ? Sans engagement — installation, formation de l'équipe et brief sur mesure.\n\n${CTA_H}${SIG}` },
      { kind: 'FOLLOWUP_2', scheduledFor: H2, subject: "Re: Une ferme que vos clients voient au Place d'Armes",
        body: `Bonjour Monsieur Clausel, pour une maison Relais & Châteaux, c'est la provenance que le client voit pousser — un supplément d'âme qu'aucune livraison ne donne, et une fraîcheur de ~30 min de la coupe à l'assiette. Un essai gratuit de 30 jours en cuisine vous tenterait-il ?\n\n${CTA_H}\n\nVadim` },
      { kind: 'FOLLOWUP_3', scheduledFor: H3, subject: "Re: Une ferme que vos clients voient au Place d'Armes",
        body: `Bonjour Monsieur Clausel, je n'insiste pas davantage. Si le sujet revient à l'ordre du jour pour La Cristallerie ou le petit-déjeuner, la présentation est sur fitotech.lu/m60-hotels et une réponse suffit. Merci pour votre temps.\n\nVadim` },
    ],
  },
  {
    venue: 'MONDORF Domaine Thermal', email: null, segment: 'WELLNESS',
    city: 'Mondorf-les-Bains', country: 'Luxembourg', language: 'fr', source: 'Outreach batch-01',
    notes: 'No public email — send via website form or phone +352 23 666 555. Outlets: De Jangeli, Maus Kätti.',
    touches: [
      { kind: 'COLD_1', scheduledFor: H1, subject: 'Des micropousses vivantes pour le bien-être à Mondorf',
        body: `Bonjour,\n\nAvec vos menus saisonniers et diététiques et votre vocation bien-être, une production de micropousses sur place s'inscrit naturellement dans votre offre — les micropousses concentrent jusqu'à 40× la densité nutritionnelle des feuilles matures. Le Fitotech M60 les cultive directement chez vous, récoltées à la minute.\n\n- Fraîcheur de niveau clinique — récoltées quelques minutes avant le service, sans chaîne du froid.\n- Un atout bien-être visible que les clients voient pousser, et des données locales pour votre reporting durable.\n- Sans investissement — 179 €/mois par module, suspendable hors saison.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Installation, formation, brief fraîcheur & nutrition pour Mondorf — sans engagement.\n\n${CTA_H}${SIG}` },
      { kind: 'FOLLOWUP_2', scheduledFor: H2, subject: 'Re: Des micropousses vivantes pour le bien-être à Mondorf',
        body: `Bonjour, côté bien-être, des micropousses cueillies à la minute — jusqu'à 40× la densité nutritionnelle des feuilles matures — prolongent naturellement vos menus diététiques, sans chaîne du froid. Puis-je déposer un module 30 jours, sans engagement ?\n\n${CTA_H}\n\nVadim` },
      { kind: 'FOLLOWUP_3', scheduledFor: H3, subject: 'Re: Des micropousses vivantes pour le bien-être à Mondorf',
        body: `Bonjour, je m'arrête là. Si vous souhaitez explorer une production sur place pour le De Jangeli ou l'offre bien-être, fitotech.lu/m60-hotels résume tout, et je reste à un message. Merci !\n\nVadim` },
    ],
  },
  {
    venue: 'The Hotel Brussels', email: 'management@thehotel.be', segment: 'HOTEL',
    city: 'Brussels', country: 'Belgium', language: 'fr', source: 'Outreach batch-01',
    notes: 'Verify email on live page. F&B Jean-Charles Opsommer. Restaurant The Iris.',
    touches: [
      { kind: 'COLD_1', scheduledFor: H1, subject: 'Rendre votre durabilité visible dans l\'assiette',
        body: `Bonjour,\n\nVotre certification Green Key et l'électricité 100 % verte montrent que, chez The Hotel, la durabilité est concrète — le Fitotech M60 la rend visible jusque dans l'assiette. C'est un petit module qui cultive des micropousses sur place, récoltées quelques minutes avant le dressage, du petit-déjeuner au skybar.\n\n- Des données de production sur site vérifiables pour votre reporting durable, et que les clients voient pousser.\n- Fraîcheur introuvable en livraison — ~30 min de la coupe à l'assiette, zéro kilomètre.\n- Sans investissement — 179 €/mois par module, annulable à tout moment.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Sans engagement — installation, formation, brief sur mesure.\n\n${CTA_H}${SIG}` },
      { kind: 'FOLLOWUP_2', scheduledFor: H2, subject: 'Re: Rendre votre durabilité visible dans l\'assiette',
        body: `Bonjour, au-delà de l'électricité 100 % verte, le M60 donne une preuve de durabilité que vos clients voient dans l'assiette — données de production sur site à l'appui de votre reporting. 15 minutes pour en parler ?\n\n${CTA_H}\n\nVadim` },
      { kind: 'FOLLOWUP_3', scheduledFor: H3, subject: 'Re: Rendre votre durabilité visible dans l\'assiette',
        body: `Bonjour, je n'encombre pas davantage votre boîte. Si le sujet vous intéresse un jour, tout est sur fitotech.lu/m60-hotels — une réponse suffit. Merci pour votre temps.\n\nVadim` },
    ],
  },
  {
    venue: 'Stanhope Hotel Brussels', email: 'stanhope@thonhotels.be', segment: 'HOTEL',
    city: 'Brussels', country: 'Belgium', language: 'fr', source: 'Outreach batch-01',
    notes: 'Verify email on live page. Chef Gérard Souillet (Brighton). Brighton closed weekends.',
    touches: [
      { kind: 'COLD_1', scheduledFor: H1, subject: 'Une ferme que vos clients voient au Stanhope',
        body: `Bonjour,\n\nMaison 5 étoiles certifiée Green Key, avec le restaurant Brighton, le Stanhope a déjà le souci du détail et de la durabilité — le Fitotech M60 y ajoute une production locale visible. C'est un petit module qui cultive des micropousses sur place, récoltées quelques minutes avant le dressage.\n\n- Une histoire de durabilité que vous pouvez prouver — données sur site vérifiables, visibles par vos clients.\n- Fraîcheur introuvable en livraison — ~30 min de la coupe à l'assiette.\n- Sans investissement — 179 €/mois par module, annulable à tout moment.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Sans engagement — installation, formation, brief sur mesure.\n\n${CTA_H}${SIG}` },
      { kind: 'FOLLOWUP_2', scheduledFor: H2, subject: 'Re: Une ferme que vos clients voient au Stanhope',
        body: `Bonjour, une production locale visible viendrait compléter concrètement votre démarche Green Key — et offrir au Brighton une fraîcheur que la livraison n'atteint pas. Un essai gratuit de 30 jours vous tenterait-il ?\n\n${CTA_H}\n\nVadim` },
      { kind: 'FOLLOWUP_3', scheduledFor: H3, subject: 'Re: Une ferme que vos clients voient au Stanhope',
        body: `Bonjour, je m'arrête là pour ne pas insister. Si vous souhaitez y revenir, fitotech.lu/m60-hotels résume l'essentiel et je reste à votre disposition. Merci !\n\nVadim` },
    ],
  },
  {
    venue: 'La Butte aux Bois', email: 'info@labutteauxbois.be', segment: 'HOTEL',
    city: 'Lanaken', country: 'Belgium', language: 'en', source: 'Outreach batch-01',
    notes: 'Chef Ralph Hermans (La Source) — verify before naming. 5-star SLH estate.',
    touches: [
      { kind: 'COLD_1', scheduledFor: H1, subject: 'A farm your guests can see at La Butte aux Bois',
        body: `Hello,\n\nSet in its own estate, with a Michelin-starred kitchen and the Shiseido spa, La Butte aux Bois already lives on a sense of place — the Fitotech M60 brings that onto the plate, grown on-site. It's a small module that grows restaurant-grade microgreens in your kitchen, harvested minutes before plating.\n\n- A sustainability story you can prove — verifiable on-site production data, and something guests watch grow.\n- Freshness no delivery matches — ~30 minutes from cut to plate, zero food miles.\n- No capex — €179/month per module, cancel or pause anytime.\n\nCould I drop one off for a free 30-day trial in your kitchen? No commitment — we install it, train your team and leave a freshness & sustainability brief for the estate.\n\nCallback, offer or a free trial — one click: https://fitotech.lu/m60-demo\n\nVadim Gabel — Fitotech\ni@fitotech.lu · fitotech.lu` },
      { kind: 'FOLLOWUP_2', scheduledFor: H2, subject: 'Re: A farm your guests can see at La Butte aux Bois',
        body: `Hi, on an estate built around a sense of place, greens grown on-site fit the story your guests already come for — harvested ~30 minutes before plating, with verifiable local-sourcing data. Worth a 15-minute call?\n\nCallback, offer or a free trial: https://fitotech.lu/m60-demo\n\nVadim` },
      { kind: 'FOLLOWUP_3', scheduledFor: H3, subject: 'Re: A farm your guests can see at La Butte aux Bois',
        body: `Hi, I'll leave it here so I'm not cluttering your inbox. If on-site greens are ever worth exploring, the overview is at fitotech.lu/m60-hotels and I'm a reply away. Thank you for your time.\n\nVadim` },
    ],
  },
  {
    venue: 'Fields by René Mathieu', email: 'welcome@airfield.lu', segment: 'FINE_DINING',
    city: 'Findel', country: 'Luxembourg', language: 'fr', source: 'Outreach batch-01',
    notes: 'Chef-owner René Mathieu. Closed Mon & Tue → send Wed–Fri.',
    touches: [
      { kind: 'COLD_1', scheduledFor: R1, subject: '30 minutes de la cueillette à l\'assiette — sur place',
        body: `Bonjour Chef Mathieu,\n\nVotre cuisine 100 % végétale, nourrie par la cueillette et les producteurs locaux et distinguée d'une Étoile Verte, est sans doute le terrain idéal pour le Fitotech M60 : une réserve vivante de micropousses, cueillies à la minute, directement au passe. Cycle de 7 à 14 jours, 12+ variétés depuis une cartouche universelle, sur 60 × 40 cm.\n\nC'est la fraîcheur que seule la culture sur place permet — et un prolongement naturel de votre démarche locavore, toute l'année.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Vous cuisinez avec, je repasse avec un point sur les variétés et les coûts — sans engagement.\n\n${CTA_R}${SIG}` },
      { kind: 'FOLLOWUP_2', scheduledFor: R2, subject: 'Re: 30 minutes de la cueillette à l\'assiette — sur place',
        body: `Bonjour Chef Mathieu, pour une cuisine végétale et locavore, le M60 est une réserve vivante au passe : la variété cueillie à la minute, toute l'année, sans rupture de saison. Je peux en déposer un 30 jours — vous cuisinez avec, je repasse avec les chiffres.\n\n${CTA_R}\n\nVadim` },
      { kind: 'FOLLOWUP_3', scheduledFor: R3, subject: 'Re: 30 minutes de la cueillette à l\'assiette — sur place',
        body: `Bonjour Chef Mathieu, je n'insiste pas davantage. Si l'idée d'un potager vivant au passe vous parle un jour, une réponse suffit. Au plaisir d'échanger — et bravo pour l'Étoile Verte.\n\nVadim` },
    ],
  },
  {
    venue: "L'air du Temps", email: 'resto@airdutemps.be', segment: 'FINE_DINING',
    city: 'Liernu (Eghezée)', country: 'Belgium', language: 'fr', source: 'Outreach batch-01',
    notes: 'Chef-owner Sang Hoon Degeimbre. Closed Sun & Mon → send Tue–Thu.',
    touches: [
      { kind: 'COLD_1', scheduledFor: R1, subject: 'Prolonger votre potager jusqu\'au passe — toute l\'année',
        body: `Bonjour Chef Degeimbre,\n\nVotre Étoile Verte et le potager qui nourrit la cuisine de Sang Hoon Degeimbre disent l'essentiel : le local d'abord. Le Fitotech M60 prolonge ce potager jusqu'au passe, toute l'année — des micropousses cueillies à la minute, juste avant le dressage. Cycle de 7 à 14 jours, 12+ variétés depuis une cartouche universelle, sur 60 × 40 cm.\n\nUne fraîcheur que même la meilleure livraison n'atteint pas, dans le prolongement direct de votre philosophie.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Vous cuisinez avec, je repasse avec un point sur les variétés et les coûts — sans engagement.\n\n${CTA_R}${SIG}` },
      { kind: 'FOLLOWUP_2', scheduledFor: R2, subject: 'Re: Prolonger votre potager jusqu\'au passe — toute l\'année',
        body: `Bonjour Chef Degeimbre, le M60 prolonge la logique de votre potager — mais en cuisine, et hors saison aussi : micropousses cueillies à la minute, juste avant le dressage. Un essai gratuit de 30 jours, sans engagement ?\n\n${CTA_R}\n\nVadim` },
      { kind: 'FOLLOWUP_3', scheduledFor: R3, subject: 'Re: Prolonger votre potager jusqu\'au passe — toute l\'année',
        body: `Bonjour Chef Degeimbre, je m'arrête là. Si vous souhaitez prolonger le potager jusqu'au passe un jour, je reste à un message. Merci pour votre temps, et bravo pour votre démarche.\n\nVadim` },
    ],
  },

  // ---------- BATCH 02 (cold #1 only) ----------
  {
    venue: 'Hôtel Le Royal Luxembourg', email: 'REStauration-lux@leroyal.com', segment: 'HOTEL',
    city: 'Luxembourg', country: 'Luxembourg', language: 'fr', source: 'Outreach batch-02',
    notes: 'Dining mailbox. Exec Chef Paul Fourier; Amélys: Terry Chabeaux.',
    touches: [
      { kind: 'COLD_1', scheduledFor: B2H, subject: 'Une production locale visible pour Le Royal',
        body: `Bonjour,\n\nMaison 5 étoiles des Leading Hotels of the World, Le Royal soigne le produit — l'Amélys travaille déjà des saveurs de marché, et un nouveau restaurant gastronomique se prépare. Le Fitotech M60 y ajoute une production de micropousses sur place, récoltées quelques minutes avant le dressage.\n\n- Fraîcheur que la livraison n'atteint pas — ~30 min de la coupe à l'assiette.\n- Une histoire de durabilité visible, données de production sur site à l'appui.\n- Sans investissement — 179 €/mois par module, annulable à tout moment.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours en cuisine ? Sans engagement.\n\n${CTA_H}${SIG}` },
    ],
  },
  {
    venue: 'Sofitel Luxembourg Europe', email: null, segment: 'HOTEL',
    city: 'Luxembourg', country: 'Luxembourg', language: 'fr', source: 'Outreach batch-02',
    notes: 'Email PATTERN-GUESS (H1314@sofitel.com) — verify, or via radici.lu form. Radici + De Feierwon relaunched 2025.',
    touches: [
      { kind: 'COLD_1', scheduledFor: B2H, subject: 'Une ferme sur place pour Radici & De Feierwon',
        body: `Bonjour,\n\nLe Sofitel Europe vient de relancer Radici et De Feierwon, avec une vraie attention au produit et à la cuisine de terroir luxembourgeoise — un cadre idéal pour le Fitotech M60, qui cultive des micropousses sur place, récoltées quelques minutes avant le dressage.\n\n- Fraîcheur introuvable en livraison — ~30 min de la coupe à l'assiette.\n- Production locale visible et mesurable pour votre reporting durable (Accor/CSRD).\n- Sans investissement — 179 €/mois par module, annulable à tout moment.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Sans engagement.\n\n${CTA_H}${SIG}` },
    ],
  },
  {
    venue: 'Manoir de Lébioles', email: 'manoir@manoirdelebioles.com', segment: 'WELLNESS',
    city: 'Spa', country: 'Belgium', language: 'fr', source: 'Outreach batch-02',
    notes: 'Head Chef Thomas Ducroquet. Restaurant Wed–Sun → send Tue–Thu.',
    touches: [
      { kind: 'COLD_1', scheduledFor: B2H, subject: 'Des micropousses vivantes au Manoir de Lébioles',
        body: `Bonjour,\n\nManoir de charme avec spa, le Lébioles met en avant l'authenticité et la durabilité — le Fitotech M60 prolonge naturellement cette démarche : des micropousses cultivées sur place, récoltées quelques minutes avant le dressage, jusqu'à 40× la densité nutritionnelle des feuilles matures.\n\n- Fraîcheur de niveau gastronomique, sans chaîne du froid.\n- Une histoire de durabilité que vos clients voient pousser.\n- Sans investissement — 179 €/mois par module, suspendable hors saison.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Sans engagement.\n\n${CTA_H}${SIG}` },
    ],
  },
  {
    venue: 'Château de Namur', email: 'info@chateaudenamur.com', segment: 'HOTEL',
    city: 'Namur', country: 'Belgium', language: 'fr', source: 'Outreach batch-02',
    notes: 'Head Chef Axel Devillers. Also the provincial hotel school (EHPN).',
    touches: [
      { kind: 'COLD_1', scheduledFor: B2H, subject: 'La culture sur place, à montrer au Château de Namur',
        body: `Bonjour,\n\nÀ la fois table gastronomique et restaurant-école, le Château de Namur forme la relève de l'hôtellerie wallonne — un lieu idéal pour montrer la culture sur place. Le Fitotech M60 cultive des micropousses directement en cuisine, récoltées quelques minutes avant le dressage.\n\n- Fraîcheur introuvable en livraison — ~30 min de la coupe à l'assiette.\n- Un support pédagogique et une histoire de durabilité concrète.\n- Sans investissement — 179 €/mois par module, annulable à tout moment.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Sans engagement.\n\n${CTA_H}${SIG}` },
    ],
  },
  {
    venue: 'Ma Langue Sourit', email: 'mls@mls.lu', segment: 'FINE_DINING',
    city: 'Moutfort', country: 'Luxembourg', language: 'fr', source: 'Outreach batch-02',
    notes: 'Chef-owner Cyril Molard. Closed Sun & Mon → send Tue–Thu.',
    touches: [
      { kind: 'COLD_1', scheduledFor: B2R, subject: 'Une réserve vivante de micropousses au passe',
        body: `Bonjour Chef Molard,\n\nDeux étoiles, une distinction Verte Michelin : Ma Langue Sourit conjugue le plus haut niveau et un vrai engagement durable — sans doute le terrain idéal pour le Fitotech M60. C'est une réserve vivante de micropousses au passe : cycle de 7 à 14 jours, 12+ variétés depuis une cartouche universelle, sur 60 × 40 cm.\n\nUne fraîcheur que seule la culture sur place permet, dans le prolongement de votre démarche.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Vous cuisinez avec, je repasse avec un point sur les variétés et les coûts — sans engagement.\n\n${CTA_R}${SIG}` },
    ],
  },
  {
    venue: 'Restaurant Louis Linster', email: 'info@louis-linster.lu', segment: 'FINE_DINING',
    city: 'Frisange', country: 'Luxembourg', language: 'fr', source: 'Outreach batch-02',
    notes: 'Chef-owner Louis Linster. Closed Mon & Tue → send Wed–Fri.',
    touches: [
      { kind: 'COLD_1', scheduledFor: B2R, subject: 'Des micropousses cueillies à la minute, au passe',
        body: `Bonjour Chef Linster,\n\nDeux étoiles et Restaurant de l'Année Gault&Millau 2024, votre cuisine met l'essence du produit au premier plan — exactement ce que sert le Fitotech M60 : des micropousses cueillies à la minute, au passe. Cycle de 7 à 14 jours, 12+ variétés depuis une cartouche universelle, sur 60 × 40 cm.\n\nLa fraîcheur que la livraison ne permet pas, toute l'année.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Vous cuisinez avec, je repasse avec les chiffres — sans engagement.\n\n${CTA_R}${SIG}` },
    ],
  },
  {
    venue: 'Restaurant Fani', email: 'roberto.fani@ristorantefani.lu', segment: 'FINE_DINING',
    city: 'Roeser', country: 'Luxembourg', language: 'fr', source: 'Outreach batch-02',
    notes: 'Chef-owner Roberto Fani. Closed Sun & Mon → send Tue–Thu.',
    touches: [
      { kind: 'COLD_1', scheduledFor: B2R, subject: 'Des micropousses au passe pour Fani',
        body: `Bonjour Chef Fani,\n\nVotre cuisine italienne étoilée vit de produits précis et de finitions nettes — les micropousses cueillies à la minute y trouvent une place naturelle. Le Fitotech M60 les cultive au passe : cycle de 7 à 14 jours, 12+ variétés depuis une cartouche universelle, sur 60 × 40 cm.\n\nUne fraîcheur que seule la culture sur place permet.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Vous cuisinez avec, je repasse avec les chiffres — sans engagement.\n\n${CTA_R}${SIG}` },
    ],
  },
  {
    venue: 'Van der Valk Hôtel Sélys Liège', email: null, segment: 'HOTEL',
    city: 'Liège', country: 'Belgium', language: 'fr', source: 'Outreach batch-02',
    notes: 'Email PATTERN-GUESS (info@hotelselys.be) — verify. Green Key. Chef Laurent Leveillé.',
    touches: [
      { kind: 'COLD_1', scheduledFor: B2H, subject: 'Une production locale visible à l\'Hôtel Sélys',
        body: `Bonjour,\n\nCertifié Green Key et fort de plusieurs restaurants (dont L'Atelier du Sélys), l'Hôtel Sélys conjugue durabilité et diversité de cuisines — autant d'usages pour le Fitotech M60, qui cultive des micropousses sur place, récoltées quelques minutes avant le dressage.\n\n- Production locale visible qui complète votre démarche Green Key.\n- Fraîcheur introuvable en livraison — ~30 min de la coupe à l'assiette.\n- Sans investissement — 179 €/mois par module, annulable à tout moment.\n\nPuis-je en déposer un pour un essai gratuit de 30 jours ? Sans engagement.\n\n${CTA_H}${SIG}` },
    ],
  },
];

const res = await fetch(`${BASE}/api/external/outreach/import`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${TOKEN}` },
  body: JSON.stringify({ leads }),
});
console.log(res.status, await res.text());
