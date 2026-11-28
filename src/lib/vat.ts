/**
 * VAT calculation for the Fitotech shop.
 *
 * MVP policy: charge Luxembourg VAT (17%) on all EU B2C sales.
 * When we cross the €10,000/year cross-border threshold we register with OSS
 * (One Stop Shop) and switch to the destination country's VAT rate — that
 * change is one function away from here.
 */

/** EU destination country codes we ship to. */
export const EU_COUNTRIES: Record<string, string> = {
  LU: 'Luxembourg',
  BE: 'Belgium',
  FR: 'France',
  DE: 'Germany',
  NL: 'Netherlands',
  AT: 'Austria',
  IT: 'Italy',
  ES: 'Spain',
  PT: 'Portugal',
  IE: 'Ireland',
  DK: 'Denmark',
  SE: 'Sweden',
  FI: 'Finland',
  PL: 'Poland',
  CZ: 'Czech Republic',
  SK: 'Slovakia',
  HU: 'Hungary',
  RO: 'Romania',
  BG: 'Bulgaria',
  GR: 'Greece',
  HR: 'Croatia',
  SI: 'Slovenia',
  EE: 'Estonia',
  LV: 'Latvia',
  LT: 'Lithuania',
  MT: 'Malta',
  CY: 'Cyprus',
};

const LU_VAT_RATE = 0.17;

/**
 * Given a gross (VAT-inclusive) price in cents, split into net + VAT for LU.
 * We display prices VAT-inclusive on the site; this splits them for accounting.
 */
export function splitGrossForLU(grossCents: number): {
  netCents: number;
  vatCents: number;
  ratePct: number;
} {
  const netCents = Math.round(grossCents / (1 + LU_VAT_RATE));
  const vatCents = grossCents - netCents;
  return { netCents, vatCents, ratePct: LU_VAT_RATE * 100 };
}

export function isEUCountry(code: string): boolean {
  return code.toUpperCase() in EU_COUNTRIES;
}

/** Format cents → "€ 1,234.56". */
export function formatEUR(cents: number): string {
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
  }).format(cents / 100);
}
