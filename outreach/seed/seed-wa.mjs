// Seeds WhatsApp touches (WA_MSG_1, WA_MSG_2) + the mobile number onto the few leads that
// publish a WhatsApp-capable mobile. channel='whatsapp' → manual send only from /leads/whatsapp.
// Cold WhatsApp to landlines is pointless, so this is intentionally a tiny, targeted list.
// Run inside the crm container:
//   docker exec -i fitotech-crm-crm-1 node --input-type=module < /tmp/seed-wa.mjs
const BASE = process.env.SEED_BASE || 'http://localhost:3000';
const TOKEN = process.env.CRM_API_TOKEN;
if (!TOKEN) { console.error('CRM_API_TOKEN missing'); process.exit(1); }

const wa1 = {
  fr: `Bonjour, Vadim de Fitotech (Luxembourg) — pardon pour le message direct. On fait le M60 : des micropousses cultivées directement en cuisine, simple comme une capsule de café — on coupe à la minute, on change la cartouche (en bref : https://fitotech.lu/fr/m60). Ouvert à un essai gratuit de 30 jours, sans engagement ? Si ce n'est pas le moment, dites-le moi et je n'insiste pas 🙂`,
  en: `Hi, this is Vadim from Fitotech (Luxembourg) — sorry for the direct message. We make the M60: microgreens grown right in your kitchen, simple as a coffee capsule — cut to the minute, swap the cartridge (quick overview: https://fitotech.lu/m60). Open to a free 30-day trial, no commitment? If now's not the time, just say so and I won't push 🙂`,
};
const wa2 = {
  fr: `Petit rappel rapide 🙂 un M60 en test 30 jours dans votre cuisine, sans engagement — vos micropousses coupées à la minute. Tout est ici : https://fitotech.lu/fr/m60. Bonne journée !`,
  en: `Quick nudge 🙂 a 30-day M60 trial in your kitchen, no commitment — your microgreens cut to the minute. Everything's here: https://fitotech.lu/m60. Have a great day!`,
};

// [venue, source, email, lang, phone(mobile, WhatsApp-capable)]
const rows = [
  ['Hôtel A La Grande Cloche (KLOK)', 'Outreach batch-03', 'info@hotelgrandecloche.com', 'fr', '+32 488 38 72 16'],
  ['Traiteur Julien Cliquet (Philharmonie LU)', 'Outreach batch-05', 'julien@julientraiteur.com', 'fr', '+352 621 257 881'],
];

const leads = rows.map(([venue, source, email, lang, phone]) => {
  const l = lang in wa1 ? lang : 'en';
  return {
    venue, source, email, language: l, phone,
    touches: [
      { kind: 'WA_MSG_1', channel: 'whatsapp', subject: 'WhatsApp — message #1', body: wa1[l] },
      { kind: 'WA_MSG_2', channel: 'whatsapp', subject: 'WhatsApp — message #2', body: wa2[l] },
    ],
  };
});

const res = await fetch(`${BASE}/api/external/outreach/import`, {
  method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${TOKEN}` },
  body: JSON.stringify({ leads }),
});
console.log(res.status, await res.text());
