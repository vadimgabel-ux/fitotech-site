/**
 * Small-cartridge catalog (15 × 10 cm) — B2C direct sale, four languages.
 *
 * Prices are VAT-INCLUSIVE (LU 17%), in cents. PRICE_CENTS is the only place
 * the price lives: change that line and the page, the API and the Revolut
 * amount all follow.
 *
 * Yields: measured by Vadim on the 30 × 20 cartridge, then divided by four
 * (150 cm² vs 600 cm²) and rounded DOWN, because a small tray has a higher
 * share of edge, where the crop always grows worse. Four varieties are still
 * estimates — flagged `estimated` so the page can say so honestly.
 */

import type { Lang } from '../i18n/translations';

/** Gross (VAT-inclusive) price of one small cartridge, in cents. */
export const PRICE_CENTS = 382;

/** Minimum cartridges per order — one full load of an M30 (four slots). */
export const MIN_UNITS = 4;

/**
 * No commercial cap: the only ceiling is physical. POST's largest parcel band
 * is 30 kg, which at 80 g a cartridge plus packaging is about 370. Past that
 * the order needs splitting across parcels, which we do not quote for, so we
 * ask those buyers to write to us.
 */
export const MAX_UNITS = 370;

/** Per-variety ceiling, high enough not to be felt; keeps the stepper sane. */
export const MAX_PER_VARIETY = 99;

export interface Cartridge {
  sku: string;
  /** Days from sowing to cutting. */
  daysMin: number;
  daysMax: number;
  /** Approximate yield of the 15 × 10 cartridge, in grams. */
  yieldGrams: number;
  /** True when the yield is our estimate rather than a measured figure. */
  estimated: boolean;
  /** Tile tint — no photographs of the small cartridges exist yet. */
  accent: string;
  t: Record<Lang, { name: string; taste: string }>;
}

/** Ordered by yield: also the order a first-time buyer should read them in. */
export const CARTRIDGES: Cartridge[] = [
  {
    sku: 'C15-RADISH-RED', daysMin: 6, daysMax: 8, yieldGrams: 60, estimated: false, accent: '#e05263',
    t: {
      en: { name: 'Red Radish', taste: 'Bright, crisp, unmistakably radish' },
      de: { name: 'Roter Rettich', taste: 'Frisch, knackig, unverkennbar nach Rettich' },
      fr: { name: 'Radis rouge', taste: 'Vif, croquant, incontestablement radis' },
      nl: { name: 'Rode radijs', taste: 'Fris, knapperig, onmiskenbaar radijs' },
    },
  },
  {
    sku: 'C15-RADISH-GREEN', daysMin: 6, daysMax: 9, yieldGrams: 55, estimated: true, accent: '#b6e388',
    t: {
      en: { name: 'Green Radish (Daikon)', taste: 'Milder than red, clean and fresh' },
      de: { name: 'Grüner Rettich (Daikon)', taste: 'Milder als der rote, klar und frisch' },
      fr: { name: 'Radis vert (daïkon)', taste: 'Plus doux que le rouge, net et frais' },
      nl: { name: 'Groene radijs (daikon)', taste: 'Milder dan de rode, helder en fris' },
    },
  },
  {
    sku: 'C15-BROCCOLI', daysMin: 8, daysMax: 12, yieldGrams: 40, estimated: false, accent: '#5f9e6e',
    t: {
      en: { name: 'Broccoli', taste: 'Mild and neutral — children eat it' },
      de: { name: 'Brokkoli', taste: 'Mild und neutral — auch Kinder essen ihn' },
      fr: { name: 'Brocoli', taste: 'Doux et neutre — les enfants en mangent' },
      nl: { name: 'Broccoli', taste: 'Mild en neutraal — kinderen eten het' },
    },
  },
  {
    sku: 'C15-KOHLRABI', daysMin: 8, daysMax: 12, yieldGrams: 40, estimated: false, accent: '#8fb4d9',
    t: {
      en: { name: 'Kohlrabi', taste: 'Light brassica note, handsome stems' },
      de: { name: 'Kohlrabi', taste: 'Leichte Kohlnote, schöne Stiele' },
      fr: { name: 'Chou-rave', taste: 'Légère note de chou, belles tiges' },
      nl: { name: 'Koolrabi', taste: 'Lichte koolnoot, mooie steeltjes' },
    },
  },
  {
    sku: 'C15-SUNFLOWER', daysMin: 8, daysMax: 12, yieldGrams: 40, estimated: true, accent: '#e8b84b',
    t: {
      en: { name: 'Sunflower', taste: 'Nutty, substantial, the most filling' },
      de: { name: 'Sonnenblume', taste: 'Nussig, gehaltvoll, am sättigendsten' },
      fr: { name: 'Tournesol', taste: 'Goût de noisette, dense, la plus nourrissante' },
      nl: { name: 'Zonnebloem', taste: 'Nootachtig, stevig, het meest vullend' },
    },
  },
  {
    sku: 'C15-PEA', daysMin: 8, daysMax: 12, yieldGrams: 40, estimated: false, accent: '#7cc47f',
    t: {
      en: { name: 'Pea Shoots', taste: 'Sweet, juicy, crunchy' },
      de: { name: 'Erbsensprossen', taste: 'Süß, saftig, knackig' },
      fr: { name: 'Pousses de pois', taste: 'Sucrées, juteuses, croquantes' },
      nl: { name: 'Erwtenscheuten', taste: 'Zoet, sappig, knapperig' },
    },
  },
  {
    sku: 'C15-BEETROOT', daysMin: 10, daysMax: 16, yieldGrams: 35, estimated: true, accent: '#a33b5c',
    t: {
      en: { name: 'Beetroot', taste: 'Earthy and sweet, with crimson stems' },
      de: { name: 'Rote Bete', taste: 'Erdig und süß, mit karminroten Stielen' },
      fr: { name: 'Betterave', taste: 'Terreuse et sucrée, aux tiges carmin' },
      nl: { name: 'Rode biet', taste: 'Aards en zoet, met karmijnrode steeltjes' },
    },
  },
  {
    sku: 'C15-MUSTARD', daysMin: 6, daysMax: 9, yieldGrams: 35, estimated: false, accent: '#d9a93b',
    t: {
      en: { name: 'Mustard', taste: 'Warm and peppery, with a mustard bite' },
      de: { name: 'Senf', taste: 'Warm und pfeffrig, mit Senfschärfe' },
      fr: { name: 'Moutarde', taste: 'Chaude et poivrée, avec le mordant de la moutarde' },
      nl: { name: 'Mosterd', taste: 'Warm en peperig, met mosterdbite' },
    },
  },
  {
    sku: 'C15-BASIL', daysMin: 12, daysMax: 20, yieldGrams: 30, estimated: false, accent: '#4f8f5b',
    t: {
      en: { name: 'Basil', taste: 'Warm and aromatic' },
      de: { name: 'Basilikum', taste: 'Warm und aromatisch' },
      fr: { name: 'Basilic', taste: 'Chaud et aromatique' },
      nl: { name: 'Basilicum', taste: 'Warm en aromatisch' },
    },
  },
  {
    sku: 'C15-CRESS', daysMin: 5, daysMax: 8, yieldGrams: 30, estimated: false, accent: '#9ed36a',
    t: {
      en: { name: 'Garden Cress', taste: 'Sharp and peppery. The fastest of all' },
      de: { name: 'Gartenkresse', taste: 'Scharf und pfeffrig. Die schnellste von allen' },
      fr: { name: 'Cresson alénois', taste: 'Vif et poivré. Le plus rapide de tous' },
      nl: { name: 'Tuinkers', taste: 'Scherp en peperig. De snelste van allemaal' },
    },
  },
  {
    sku: 'C15-CORIANDER', daysMin: 16, daysMax: 25, yieldGrams: 25, estimated: false, accent: '#6fa86f',
    t: {
      en: { name: 'Coriander', taste: 'Full coriander, for those who love it' },
      de: { name: 'Koriander', taste: 'Voller Koriander, für alle, die ihn mögen' },
      fr: { name: 'Coriandre', taste: 'Coriandre franche, pour ceux qui l’aiment' },
      nl: { name: 'Koriander', taste: 'Volle koriander, voor wie ervan houdt' },
    },
  },
  {
    sku: 'C15-BORAGE', daysMin: 10, daysMax: 16, yieldGrams: 25, estimated: true, accent: '#7f9fd0',
    t: {
      en: { name: 'Borage', taste: 'Cucumber-fresh, an unexpected one' },
      de: { name: 'Borretsch', taste: 'Gurkenfrisch, eine Überraschung' },
      fr: { name: 'Bourrache', taste: 'Fraîche comme le concombre, une surprise' },
      nl: { name: 'Bernagie', taste: 'Komkommerfris, een verrassing' },
    },
  },
  {
    sku: 'C15-AMARANTH', daysMin: 10, daysMax: 16, yieldGrams: 20, estimated: false, accent: '#b5367a',
    t: {
      en: { name: 'Amaranth', taste: 'Mild and earthy. Deep magenta — the one you plate for colour' },
      de: { name: 'Amarant', taste: 'Mild und erdig. Tiefes Magenta — der für die Farbe auf dem Teller' },
      fr: { name: 'Amarante', taste: 'Douce et terreuse. Magenta profond — celle qu’on dresse pour la couleur' },
      nl: { name: 'Amarant', taste: 'Mild en aards. Diep magenta — die van de kleur op het bord' },
    },
  },
  {
    sku: 'C15-CHERVIL', daysMin: 18, daysMax: 25, yieldGrams: 20, estimated: true, accent: '#8dc3a7',
    t: {
      en: { name: 'Chervil', taste: 'Delicate, with a soft anise note' },
      de: { name: 'Kerbel', taste: 'Zart, mit sanfter Anisnote' },
      fr: { name: 'Cerfeuil', taste: 'Délicat, avec une douce note anisée' },
      nl: { name: 'Kervel', taste: 'Fijn, met een zachte anijstoon' },
    },
  },
];

const BY_SKU = new Map(CARTRIDGES.map((c) => [c.sku, c]));

export function findCartridge(sku: string): Cartridge | undefined {
  return BY_SKU.get(sku);
}

/** Name in the buyer's language, for emails and the CRM. */
export function cartridgeName(sku: string, lang: Lang): string {
  const c = BY_SKU.get(sku);
  return c ? (c.t[lang] ?? c.t.en).name : sku;
}

export const LOCALE: Record<Lang, string> = {
  en: 'en-IE',
  de: 'de-DE',
  fr: 'fr-FR',
  nl: 'nl-NL',
};

// ─────────────────────────────────────────────────────────────
// Hardware
// ─────────────────────────────────────────────────────────────

/**
 * The module itself. €300 VAT-inclusive, matching the M30 landing page.
 *
 * Weight: 4.5 kg, as weighed. With packaging that is 4.65 kg, which puts a
 * module in POST's ≤10 kg band — and the customer is charged for it, so this
 * figure has to stay right.
 */
export const M30_SKU = 'M30-HOME';
export const M30_PRICE_CENTS = 30000;
export const M30_WEIGHT_GRAMS = 4500;

export const M30_T: Record<Lang, { name: string; tagline: string; desc: string; includes: string[] }> = {
  en: {
    name: 'Fitotech M30 Home',
    tagline: 'The module itself — 40 × 30 cm of living garden.',
    desc: 'Four slots, full-spectrum LED, pump irrigation. Plug it in, drop in a cartridge, and the seeds wake up on their own.',
    includes: ['Four cartridge slots', '40 × 30 cm on the counter', 'Full-spectrum LED', '24-month warranty'],
  },
  de: {
    name: 'Fitotech M30 Home',
    tagline: 'Das Modul selbst — 40 × 30 cm lebendiger Garten.',
    desc: 'Vier Plätze, Vollspektrum-LED, Pumpenbewässerung. Einstecken, Kartusche einsetzen — die Samen erwachen von selbst.',
    includes: ['Vier Kartuschenplätze', '40 × 30 cm auf der Arbeitsplatte', 'Vollspektrum-LED', '24 Monate Garantie'],
  },
  fr: {
    name: 'Fitotech M30 Home',
    tagline: 'Le module lui-même — 40 × 30 cm de jardin vivant.',
    desc: 'Quatre emplacements, LED plein spectre, irrigation par pompe. Branchez, glissez une cartouche, et les graines se réveillent seules.',
    includes: ['Quatre emplacements', '40 × 30 cm sur le plan de travail', 'LED plein spectre', 'Garantie 24 mois'],
  },
  nl: {
    name: 'Fitotech M30 Home',
    tagline: 'De module zelf — 40 × 30 cm levende tuin.',
    desc: 'Vier plaatsen, volspectrum-led, pompirrigatie. Insteken, cartridge erin, en de zaden ontwaken vanzelf.',
    includes: ['Vier cartridgeplaatsen', '40 × 30 cm op het aanrecht', 'Volspectrum-led', '24 maanden garantie'],
  },
};
