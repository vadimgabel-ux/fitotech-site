/**
 * Postage for cartridge orders — POST Luxembourg parcel rates.
 *
 * Source: https://www.post.lu/en/particuliers/colis-courrier/prix (read 2026-11-27).
 * POST states tracking, proof of delivery and insurance are included in the
 * parcel formats. The page does not say whether the figures include VAT; we
 * treat them as the gross amount the customer pays and let the usual LU 17%
 * split apply to the order total, postage included — postage follows the VAT
 * treatment of the goods it carries.
 *
 * ── WHY EVERY ORDER GOES AS A PARCEL ──────────────────────────────────────
 * THICKNESS decides the format, not weight. POST's cheap formats cap at:
 *     Letter S        ≤ 20 mm, ≤ 500 g   — €2.40 domestic
 *     Letter M        ≤ 30 mm, ≤ 2 kg    — €4.80 domestic
 *     Small parcel    ≤ 30 mm, ≤ 2 kg    — €6.00 domestic
 * One cartridge is 10 mm thick, so the 4-cartridge minimum is already 40 mm
 * before any padding. Everything therefore ships as a standard parcel, and
 * these rates are what we quote. If a one- or two-cartridge order is ever
 * allowed, add a Letter M band here — it would roughly halve the postage.
 *
 * Weight is never the binding constraint in practice: the 2 kg band holds
 * about 23 cartridges.
 */

export const GRAMS_PER_CARTRIDGE = 80;
/** Box, padding and paperwork. Deliberately generous. */
export const PACKAGING_GRAMS = 150;

type Zone = 'LU' | 'Z1' | 'Z2' | 'Z3';

/**
 * POST's own zoning. Zone 1 is the neighbours plus Portugal; zone 3 is the
 * islands and enclaves.
 */
const ZONE_OF: Record<string, Zone> = {
  LU: 'LU',
  // Zone 1
  DE: 'Z1', BE: 'Z1', FR: 'Z1', NL: 'Z1', PT: 'Z1',
  // Zone 2
  AT: 'Z2', BG: 'Z2', HR: 'Z2', DK: 'Z2', ES: 'Z2', EE: 'Z2', FI: 'Z2',
  GR: 'Z2', HU: 'Z2', IE: 'Z2', IT: 'Z2', LV: 'Z2', LT: 'Z2', PL: 'Z2',
  CZ: 'Z2', RO: 'Z2', SK: 'Z2', SI: 'Z2', SE: 'Z2',
  // Zone 3
  CY: 'Z3', MT: 'Z3',
};

/** Parcel price in cents by zone, for POST's three parcel bands. */
const PARCEL_CENTS: Record<Zone, { upTo2kg: number; upTo10kg: number; upTo30kg: number }> = {
  LU: { upTo2kg: 700,  upTo10kg: 900,  upTo30kg: 2200 },
  Z1: { upTo2kg: 1200, upTo10kg: 2000, upTo30kg: 4000 },
  Z2: { upTo2kg: 1600, upTo10kg: 4500, upTo30kg: 7500 },
  Z3: { upTo2kg: 2500, upTo10kg: 9000, upTo30kg: 11000 },
};

/**
 * Territories a plain country code gets wrong.
 *
 * Two different problems wearing the same disguise:
 *
 *  BLOCKED — the Canary Islands, Ceuta and Melilla sit outside the EU customs
 *  and VAT territory. Posting there is an export: customs declaration, no EU
 *  VAT charged, and the recipient pays local IGIC/IPSI on arrival. We do not
 *  handle that automatically, so we stop the order and invite an email.
 *
 *  ZONE 3 — the Azores, Madeira and the Balearics are fully inside the EU.
 *  Nothing special about the VAT; POST simply charges its island rate. Pricing
 *  them as mainland would cost us €9 a parcel.
 *
 * Spanish postcodes are 5 digits whose first two are the province. Portuguese
 * postcodes beginning with 9 are the Azores and Madeira; the mainland runs
 * 1000–8999.
 */
const TERRITORY_RULES: Record<string, { prefixes: string[]; effect: 'blocked' | 'zone3'; label: string }[]> = {
  ES: [
    { prefixes: ['35', '38'], effect: 'blocked', label: 'the Canary Islands' },
    { prefixes: ['51'],       effect: 'blocked', label: 'Ceuta' },
    { prefixes: ['52'],       effect: 'blocked', label: 'Melilla' },
    { prefixes: ['07'],       effect: 'zone3',   label: 'the Balearic Islands' },
  ],
  PT: [
    { prefixes: ['9'], effect: 'zone3', label: 'the Azores and Madeira' },
  ],
};

export interface TerritoryMatch {
  effect: 'blocked' | 'zone3';
  label: string;
}

/** Normalise a postcode to digits only: "L-1111", "35 001", "9000-100" all work. */
function digits(postcode: string): string {
  return postcode.replace(/\D/g, '');
}

/**
 * Identify a special territory from country + postcode.
 * Returns null when the postcode is empty or ordinary.
 */
export function territoryFor(countryCode: string, postcode: string): TerritoryMatch | null {
  const rules = TERRITORY_RULES[countryCode.toUpperCase()];
  if (!rules) return null;
  const d = digits(postcode);
  if (!d) return null;
  for (const r of rules) {
    if (r.prefixes.some((pre) => d.startsWith(pre))) {
      return { effect: r.effect, label: r.label };
    }
  }
  return null;
}

/**
 * Free postage from a number of CARTRIDGES, not a sum of money.
 *
 * Counted in cartridges because that is how the buyer thinks: an M30 has four
 * slots, so baskets come in fours and a threshold of 20 is five clean loads.
 * A euro threshold would land mid-load and read as an odd number on the page.
 *
 * POST charges the same for 4 cartridges as for 23, so the threshold costs us
 * one parcel and buys a much larger basket.
 *
 * A module is charged postage like anything else: at 4.5 kg it lands in the
 * ≤10 kg band, which is real money in the further zones. It does still lift
 * the four-cartridge minimum — that rule is about a parcel being worth
 * posting, and a module is worth posting on its own.
 */
export const FREE_FROM_UNITS = {
  /** Luxembourg — five full loads of a four-slot M30 */
  LU: 20,
  /** Everywhere else we post, islands included */
  EU: 40,
} as const;

export function freeFromFor(countryCode: string): number {
  return countryCode.toUpperCase() === 'LU' ? FREE_FROM_UNITS.LU : FREE_FROM_UNITS.EU;
}

export interface ShippingQuote {
  /** Gross postage in cents. */
  cents: number;
  /** Total parcel weight we based it on. */
  grams: number;
  zone: Zone;
  /** Which POST band applied. */
  band: '2kg' | '10kg' | '30kg';
  /** Set when the postcode moved the parcel to the island rate. */
  territory?: string;
  /** True when the basket cleared the threshold, or holds a module. */
  free: boolean;
  /** Cartridges needed for free postage here, so the page can count down. */
  freeFromUnits: number;
  /** What the parcel would have cost — kept for the books when free. */
  listCents: number;
}

/** Returned instead of a quote when we will not post to that address. */
export interface ShippingBlocked {
  blocked: true;
  label: string;
}

/** The M30 module, weighed: 4.5 kg. */
export const MODULE_GRAMS = 4500;

export function parcelGrams(units: number, modules = 0): number {
  return units * GRAMS_PER_CARTRIDGE + modules * MODULE_GRAMS + PACKAGING_GRAMS;
}

/**
 * Quote postage for `units` cartridges to `countryCode`.
 * Returns null for a country we do not post to.
 */
export function shippingQuote(
  countryCode: string,
  units: number,
  postcode = '',
  modules = 0,
): ShippingQuote | ShippingBlocked | null {
  let zone = ZONE_OF[countryCode.toUpperCase()];
  if (!zone || (units <= 0 && modules <= 0)) return null;

  let territory: string | undefined;
  const match = territoryFor(countryCode, postcode);
  if (match) {
    if (match.effect === 'blocked') return { blocked: true, label: match.label };
    zone = 'Z3';
    territory = match.label;
  }

  const grams = parcelGrams(units, modules);
  const band: '2kg' | '10kg' | '30kg' =
    grams <= 2000 ? '2kg' : grams <= 10000 ? '10kg' : '30kg';
  const row = PARCEL_CENTS[zone];
  const listCents =
    band === '2kg' ? row.upTo2kg : band === '10kg' ? row.upTo10kg : row.upTo30kg;

  const freeFromUnits = freeFromFor(countryCode);
  const free = units >= freeFromUnits;

  return {
    cents: free ? 0 : listCents,
    listCents,
    free,
    freeFromUnits,
    grams,
    zone,
    band,
    territory,
  };
}

export function isBlocked(q: ShippingQuote | ShippingBlocked | null): q is ShippingBlocked {
  return q !== null && 'blocked' in q;
}

/**
 * The whole rate card, for handing to the browser so the figure updates as
 * the customer picks varieties, without a round trip. The server recomputes
 * it at checkout regardless — this copy is only for display.
 */
export function rateCard() {
  return {
    ZONE_OF,
    PARCEL_CENTS,
    GRAMS_PER_CARTRIDGE,
    PACKAGING_GRAMS,
    TERRITORY_RULES,
    FREE_FROM_UNITS,
    MODULE_GRAMS,
  };
}
