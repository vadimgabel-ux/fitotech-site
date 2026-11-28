/**
 * Fitotech shop catalog — B2C direct sale.
 *
 * Prices are VAT-INCLUSIVE (LU 17%). Cents to avoid float rounding.
 *
 * Three categories:
 *   hardware   — the M60 module (€899, single price aligned with the M60 landing)
 *   mix        — curated 12-cartridge packs with a story (€120 each)
 *   cartridge  — 11 individual pre-seeded cartridges (€10 each, mix any quantity)
 */

import type { Lang } from './translations';

export type ShopCategory = 'hardware' | 'mix' | 'cartridge';

export interface ShopProduct {
  sku: string;
  category: ShopCategory;
  /** Gross price in cents (VAT-inclusive). */
  priceCents: number;
  /** Optional shipping weight in grams — used later when we integrate a carrier API. */
  weightGrams: number;
  /** Max units per order to keep manual fulfilment sane. */
  maxQuantity: number;
  image?: string;
  /** Hex color used to tint cartridge tiles that don't have a photo. */
  accent?: string;
  /** Optional highlight badge (e.g. "Bestseller"). */
  badge?: string;
  translations: Record<Lang, {
    name: string;
    tagline: string;
    description: string;
    includes: string[];
  }>;
}

// ─────────────────────────────────────────────────────────────
// Hardware
// ─────────────────────────────────────────────────────────────
const M60_HOME: ShopProduct = {
  sku: 'M60-HOME',
  category: 'hardware',
  priceCents: 89900,
  weightGrams: 8500,
  maxQuantity: 3,
  image: '/images/m60-1.png',
  badge: 'Best seller',
  translations: {
    en: {
      name: 'Fitotech M60',
      tagline: 'Your own microgreens farm — countertop-ready.',
      description:
        'The professional M60 growing module. Powder-coated aluminium frame, walnut-finish base, full-spectrum LED, Venturi irrigation system. Managed from the Fitotech app with AI growth analytics. Ships plug-and-grow.',
      includes: [
        '1 × M60 module (60 × 40 × 40 cm)',
        '2 × starter cartridges',
        'Fitotech app — cycles, alerts, remote monitoring',
        'AI growth analytics from day one',
        '24-month hardware warranty',
        'Delivery across the EU',
      ],
    },
    de: {
      name: 'Fitotech M60',
      tagline: 'Ihre eigene Microgreens-Farm — direkt auf der Arbeitsplatte.',
      description:
        'Das professionelle M60-Wachstumsmodul. Pulverbeschichteter Aluminiumrahmen, Nussbaum-Sockel, Vollspektrum-LED, Venturi-Bewässerungssystem. Steuerung über die Fitotech-App mit KI-Wachstumsanalytik. Plug-and-grow.',
      includes: [
        '1 × M60-Modul (60 × 40 × 40 cm)',
        '2 × Starter-Kartuschen',
        'Fitotech-App — Zyklen, Benachrichtigungen, Fernüberwachung',
        'KI-gestützte Wachstumsanalyse ab Tag eins',
        '24 Monate Hardware-Garantie',
        'Lieferung in die gesamte EU',
      ],
    },
    fr: {
      name: 'Fitotech M60',
      tagline: 'Votre propre ferme de micropousses — prête pour le plan de travail.',
      description:
        'Le module de culture M60 professionnel. Cadre en aluminium poudré, socle finition noyer, LED plein spectre, système d\'irrigation Venturi. Piloté depuis l\'application Fitotech avec analyse de croissance par IA. Plug-and-grow.',
      includes: [
        '1 × module M60 (60 × 40 × 40 cm)',
        '2 × cartouches de démarrage',
        'Application Fitotech — cycles, alertes, supervision à distance',
        'Analyse de croissance par IA dès le premier jour',
        'Garantie matérielle de 24 mois',
        'Livraison dans toute l\'UE',
      ],
    },
  },
};

// ─────────────────────────────────────────────────────────────
// Curated mixes — same €120 as a 12-pack; the value is the curation + story.
// ─────────────────────────────────────────────────────────────
const MIX_COCKTAIL: ShopProduct = {
  sku: 'MIX-COCKTAIL',
  category: 'mix',
  priceCents: 4000,
  weightGrams: 400,
  maxQuantity: 20,
  image: '/images/microgreens/radisred1.jpg',
  accent: '#a21caf',
  badge: 'Chef\'s pick',
  translations: {
    en: {
      name: 'Cocktail Mix — 4 cartridges',
      tagline: 'The bar\'s secret weapon.',
      description:
        'Four cartridges engineered for garnish and finish: red radish for the colour, borage for the elegance, cress for the peppery bite, basil for the aroma. Every plate leaves the pass with a signature. Every negroni gets a story.',
      includes: [
        '1 × Red Radish (purple stem, sharp)',
        '1 × Borage (cool cucumber notes)',
        '1 × Cress (peppery)',
        '1 × Basil (classic aroma)',
      ],
    },
    de: {
      name: 'Cocktail-Mix — 4 Kartuschen',
      tagline: 'Die Geheimwaffe der Bar.',
      description:
        'Vier Kartuschen für Garnitur und Finish: roter Rettich für die Farbe, Borretsch für die Eleganz, Kresse für die pfeffrige Note, Basilikum für das Aroma. Jeder Teller verlässt den Pass mit Handschrift. Jeder Negroni bekommt eine Geschichte.',
      includes: [
        '1 × Roter Rettich (violetter Stiel, scharf)',
        '1 × Borretsch (kühle Gurkennote)',
        '1 × Kresse (pfeffrig)',
        '1 × Basilikum (klassisches Aroma)',
      ],
    },
    fr: {
      name: 'Mix Cocktail — 4 cartouches',
      tagline: 'L\'arme secrète du bar.',
      description:
        'Quatre cartouches pensées pour la garniture et la finition : radis rouge pour la couleur, bourrache pour l\'élégance, cresson pour le piquant, basilic pour l\'arôme. Chaque assiette quitte le pass avec une signature. Chaque negroni gagne une histoire.',
      includes: [
        '1 × Radis rouge (tige violette, piquant)',
        '1 × Bourrache (fraîcheur concombre)',
        '1 × Cresson (piquant poivré)',
        '1 × Basilic (arôme classique)',
      ],
    },
  },
};

const MIX_SALAD: ShopProduct = {
  sku: 'MIX-SALAD',
  category: 'mix',
  priceCents: 4000,
  weightGrams: 400,
  maxQuantity: 20,
  image: '/images/microgreens/pois1.jpg',
  accent: '#22c55e',
  translations: {
    en: {
      name: 'Salad Mix — 4 cartridges',
      tagline: 'Your new base salad — grown, not bought.',
      description:
        'Sweet pea shoots, nutty sunflower, mild broccoli and a hit of red radish. One box, four crops of salads that make supermarket bags look sad. Toss with olive oil and lemon — the greens do the rest.',
      includes: [
        '1 × Pea Shoots (sweet, crunchy)',
        '1 × Sunflower (nutty, hearty)',
        '1 × Broccoli (mild, sulforaphane)',
        '1 × Red Radish (a pop of colour)',
      ],
    },
    de: {
      name: 'Salat-Mix — 4 Kartuschen',
      tagline: 'Ihr neuer Basissalat — selbst gezogen.',
      description:
        'Süße Erbsensprossen, nussige Sonnenblume, milder Brokkoli und ein Farbkick roter Rettich. Eine Box, vier Ernten, die jede Supermarkttüte alt aussehen lassen. Mit Olivenöl und Zitrone anmachen — das Grün macht den Rest.',
      includes: [
        '1 × Erbsensprossen (süß, knackig)',
        '1 × Sonnenblume (nussig, sättigend)',
        '1 × Brokkoli (mild, Sulforaphan)',
        '1 × Roter Rettich (Farbtupfer)',
      ],
    },
    fr: {
      name: 'Mix Salade — 4 cartouches',
      tagline: 'Votre nouvelle base salade — cultivée, pas achetée.',
      description:
        'Pousses de pois sucrées, tournesol aux notes de noisette, brocoli doux et une touche de radis rouge. Une boîte, quatre récoltes qui font passer les sachets du supermarché pour de la triste préparation. Un filet d\'huile d\'olive, un trait de citron — le vert fait le reste.',
      includes: [
        '1 × Pousses de pois (sucrées, croquantes)',
        '1 × Tournesol (noisette, généreux)',
        '1 × Brocoli (doux, sulforaphane)',
        '1 × Radis rouge (touche de couleur)',
      ],
    },
  },
};

const MIX_DISCOVERY: ShopProduct = {
  sku: 'MIX-DISCOVERY',
  category: 'mix',
  priceCents: 4000,
  weightGrams: 400,
  maxQuantity: 20,
  image: '/images/microgreens/all.jpg',
  accent: '#0d9488',
  translations: {
    en: {
      name: 'Discovery Mix — 4 cartridges',
      tagline: 'Four flavours. Four experiments.',
      description:
        'A taste-tour in one box. Four wildly different flavours across four seven-day cycles — the citrus lift of coriander, the wasabi heat of mustard, the sweetness of kohlrabi, the daikon freshness of green radish. The fastest way to find your palate\'s favourite.',
      includes: [
        '1 × Coriander (citrus lift)',
        '1 × Mustard (wasabi heat)',
        '1 × Kohlrabi (sweet cabbage)',
        '1 × Green Radish (fresh, mild)',
      ],
    },
    de: {
      name: 'Discovery-Mix — 4 Kartuschen',
      tagline: 'Vier Aromen. Vier Experimente.',
      description:
        'Eine Geschmacksreise in einer Box. Vier völlig unterschiedliche Aromen über vier sieben-Tage-Zyklen — der Zitrus-Kick des Korianders, die Wasabi-Schärfe des Senfs, die Süße des Kohlrabis, die Daikon-Frische des grünen Rettichs. Der schnellste Weg zum eigenen Lieblingsgeschmack.',
      includes: [
        '1 × Koriander (Zitrus-Kick)',
        '1 × Senf (Wasabi-Schärfe)',
        '1 × Kohlrabi (süße Kohl-Note)',
        '1 × Grüner Rettich (frisch, mild)',
      ],
    },
    fr: {
      name: 'Mix Découverte — 4 cartouches',
      tagline: 'Quatre saveurs. Quatre expériences.',
      description:
        'Un tour de saveurs en une seule boîte. Quatre profils totalement différents sur quatre cycles de sept jours — le relief agrume de la coriandre, le piquant wasabi de la moutarde, la douceur du chou-rave, la fraîcheur daikon du radis vert. Le moyen le plus rapide de trouver votre variété favorite.',
      includes: [
        '1 × Coriandre (relief agrume)',
        '1 × Moutarde (piquant wasabi)',
        '1 × Chou-rave (chou sucré)',
        '1 × Radis vert (frais, doux)',
      ],
    },
  },
};

// ─────────────────────────────────────────────────────────────
// Individual cartridges (€10 each, min 1)
// ─────────────────────────────────────────────────────────────
function cartridge(sku: string, image: string | undefined, accent: string, tr: {
  [K in Lang]: { name: string; tagline: string; description: string };
}): ShopProduct {
  return {
    sku,
    category: 'cartridge',
    priceCents: 1000,
    weightGrams: 90,
    maxQuantity: 50,
    image,
    accent,
    translations: {
      en: { ...tr.en, includes: [] },
      de: { ...tr.de, includes: [] },
      fr: { ...tr.fr, includes: [] },
    },
  };
}

const CARTRIDGES: ShopProduct[] = [
  cartridge('C-RADISH-RED', '/images/microgreens/singles/red-radish.jpg', '#a21caf', {
    en: { name: 'Red Radish', tagline: 'Peppery. Purple stems.', description: 'Bold radish bite with striking purple stems. The chef\'s go-to for colour and heat.' },
    de: { name: 'Roter Rettich', tagline: 'Pfeffrig. Violette Stiele.', description: 'Kräftiger Rettich-Biss mit auffällig violetten Stielen. Der Klassiker der Küche für Farbe und Schärfe.' },
    fr: { name: 'Radis rouge', tagline: 'Piquant. Tiges violettes.', description: 'Un piquant radis affirmé et des tiges violettes saisissantes. Le réflexe du chef pour la couleur et le mordant.' },
  }),
  cartridge('C-RADISH-GREEN', undefined, '#84cc16', {
    en: { name: 'Green Radish', tagline: 'Fresh. Crunchy. Mild.', description: 'Milder than red radish, with clean daikon freshness. Perfect for wraps and sushi.' },
    de: { name: 'Grüner Rettich', tagline: 'Frisch. Knackig. Mild.', description: 'Milder als der rote Rettich, mit klarer Daikon-Frische. Perfekt für Wraps und Sushi.' },
    fr: { name: 'Radis vert', tagline: 'Frais. Croquant. Doux.', description: 'Plus doux que le radis rouge, avec la fraîcheur nette du daikon. Idéal pour wraps et sushis.' },
  }),
  cartridge('C-BROCCOLI', undefined, '#166534', {
    en: { name: 'Broccoli', tagline: 'Mild. Sulforaphane-rich.', description: 'Gentle brassica flavour with concentrated sulforaphane — the wellness cartridge.' },
    de: { name: 'Brokkoli', tagline: 'Mild. Sulforaphan-reich.', description: 'Sanfte Brassica-Note mit konzentriertem Sulforaphan — die Wellness-Kartusche.' },
    fr: { name: 'Brocoli', tagline: 'Doux. Riche en sulforaphane.', description: 'Note brassica délicate avec du sulforaphane concentré — la cartouche bien-être.' },
  }),
  cartridge('C-KOHLRABI', undefined, '#0d9488', {
    en: { name: 'Kohlrabi', tagline: 'Sweet cabbage bite.', description: 'Refined, slightly sweet brassica. Delicate purple-green stems, elegant on any plate.' },
    de: { name: 'Kohlrabi', tagline: 'Süßer Kohl-Biss.', description: 'Feiner, leicht süßer Brassica. Zarte violett-grüne Stiele, elegant auf jedem Teller.' },
    fr: { name: 'Chou-rave', tagline: 'Chou sucré.', description: 'Brassica raffiné, légèrement sucré. Tiges vert-violet délicates, élégant partout.' },
  }),
  cartridge('C-PEA', '/images/microgreens/singles/pea.jpg', '#22c55e', {
    en: { name: 'Pea Shoots', tagline: 'Sweet. Crunchy. Green.', description: 'Tender shoots with natural pea sweetness. Excellent raw or lightly wilted.' },
    de: { name: 'Erbsensprossen', tagline: 'Süß. Knackig. Grün.', description: 'Zarte Sprossen mit natürlicher Erbsen-Süße. Ausgezeichnet roh oder leicht angedünstet.' },
    fr: { name: 'Pousses de pois', tagline: 'Sucrées. Croquantes. Vertes.', description: 'Pousses tendres au goût naturellement sucré de petit pois. Excellentes crues ou légèrement saisies.' },
  }),
  cartridge('C-SUNFLOWER', '/images/microgreens/singles/sunflower.jpg', '#f5b800', {
    en: { name: 'Sunflower', tagline: 'Nutty. Hearty. Crunchy.', description: 'The biggest, meatiest microgreen we grow. Nutty, satisfying, salad-defining.' },
    de: { name: 'Sonnenblume', tagline: 'Nussig. Sättigend. Knackig.', description: 'Das größte, fleischigste Microgreen unseres Sortiments. Nussig, sättigend, salat-definierend.' },
    fr: { name: 'Tournesol', tagline: 'Noisette. Généreux. Croquant.', description: 'La micropousse la plus généreuse et charnue de notre gamme. Noisette, satisfaisante, elle définit une salade.' },
  }),
  cartridge('C-MUSTARD', undefined, '#e8a02c', {
    en: { name: 'Mustard', tagline: 'Wasabi heat. Zero fuss.', description: 'A gentle wasabi kick that wakes up any dish. Steak, egg, tartare — done.' },
    de: { name: 'Senf', tagline: 'Wasabi-Schärfe. Ohne Aufwand.', description: 'Ein sanfter Wasabi-Kick, der jedes Gericht weckt. Steak, Ei, Tatar — fertig.' },
    fr: { name: 'Moutarde', tagline: 'Piquant wasabi. Aucun effort.', description: 'Un coup de wasabi tout en délicatesse qui réveille tout un plat. Steak, œuf, tartare — voilà.' },
  }),
  cartridge('C-BASIL', '/images/microgreens/singles/basil.jpg', '#4fb848', {
    en: { name: 'Basil', tagline: 'The aroma you already love.', description: 'Classic sweet basil, concentrated in miniature. Pizza, caprese, cocktails.' },
    de: { name: 'Basilikum', tagline: 'Das Aroma, das Sie schon lieben.', description: 'Klassisches süßes Basilikum, konzentriert in Miniatur. Pizza, Caprese, Cocktails.' },
    fr: { name: 'Basilic', tagline: 'L\'arôme que vous aimez déjà.', description: 'Le basilic doux classique, concentré en miniature. Pizza, caprese, cocktails.' },
  }),
  cartridge('C-CORIANDER', '/images/microgreens/singles/coriander.jpg', '#a3d977', {
    en: { name: 'Coriander', tagline: 'Citrus lift. Herbal aroma.', description: 'Fresh, citrusy, unmistakable. Essential for Asian, Mexican and Middle-Eastern dishes.' },
    de: { name: 'Koriander', tagline: 'Zitrus-Kick. Kräuter-Aroma.', description: 'Frisch, zitronig, unverkennbar. Essenziell für asiatische, mexikanische und nahöstliche Küche.' },
    fr: { name: 'Coriandre', tagline: 'Relief agrume. Arôme herbacé.', description: 'Frais, agrume, reconnaissable entre tous. Essentiel pour les cuisines asiatique, mexicaine et moyen-orientale.' },
  }),
  cartridge('C-CRESS', '/images/microgreens/singles/cress.jpg', '#ea580c', {
    en: { name: 'Garden Cress', tagline: 'Peppery. Delicate.', description: 'The classic. Aromatic peppery bite that lifts eggs, open sandwiches and creamy cheeses.' },
    de: { name: 'Gartenkresse', tagline: 'Pfeffrig. Zart.', description: 'Der Klassiker. Aromatisch pfeffriger Biss, der Eier, belegte Brote und cremige Käsesorten hebt.' },
    fr: { name: 'Cresson', tagline: 'Poivré. Délicat.', description: 'Le classique. Piquant poivré aromatique qui rehausse œufs, tartines et fromages crémeux.' },
  }),
  cartridge('C-BORAGE', undefined, '#6a5acd', {
    en: { name: 'Borage', tagline: 'Cool cucumber. Elegant.', description: 'Cool, cucumber-like freshness with tiny star-shaped leaves. A cocktail garnish that speaks for itself.' },
    de: { name: 'Borretsch', tagline: 'Kühl wie Gurke. Elegant.', description: 'Kühle, gurkenartige Frische mit winzigen sternförmigen Blättern. Eine Cocktail-Garnitur, die für sich spricht.' },
    fr: { name: 'Bourrache', tagline: 'Fraîcheur concombre. Élégant.', description: 'Fraîcheur nette de concombre et petites feuilles étoilées. Une garniture cocktail qui parle d\'elle-même.' },
  }),
];

export const CATALOG: ShopProduct[] = [M60_HOME, MIX_COCKTAIL, MIX_SALAD, MIX_DISCOVERY, ...CARTRIDGES];

export function findProduct(sku: string): ShopProduct | undefined {
  return CATALOG.find((p) => p.sku === sku);
}

export function productsByCategory(cat: ShopCategory): ShopProduct[] {
  return CATALOG.filter((p) => p.category === cat);
}

/** Shop UI strings, per language. */
export const SHOP_STRINGS: Record<Lang, {
  navLabel: string;
  pageTitle: string;
  pageSubtitle: string;
  pageIntro: string;
  vatBadge: string;
  vatIncluded: string;
  addToCart: string;
  inCart: string;
  cartTitle: string;
  cartEmpty: string;
  cartContinue: string;
  cartCheckout: string;
  cartRemove: string;
  cartSubtotal: string;
  quantity: string;
  proceedCheckout: string;
  sectionHardware: string;
  sectionMixes: string;
  sectionMixesSubtitle: string;
  sectionCartridges: string;
  sectionCartridgesSubtitle: string;
  perUnit: string;
  appBadge: string;
  appTitle: string;
  appSubtitle: string;
  appTagline: string;
  appIntro: string;
  appFeatures: { title: string; text: string }[];
  appFree: string;
  /** Small mock app UI strings that appear inside the phone frame */
  appMockGreeting: string;
  appMockModuleName: string;
  appMockCycleLabel: string;
  appMockCycleValue: string;
  appMockHarvestLabel: string;
  appMockHarvestValue: string;
  appMockAlertTitle: string;
  appMockAlertBody: string;
  checkoutTitle: string;
  checkoutSubtitle: string;
  fieldName: string;
  fieldEmail: string;
  fieldPhone: string;
  fieldAddress: string;
  fieldAddress2: string;
  fieldCity: string;
  fieldPostcode: string;
  fieldCountry: string;
  fieldNote: string;
  fieldNotePlaceholder: string;
  summaryTitle: string;
  summarySubtotal: string;
  summaryShipping: string;
  summaryVat: string;
  summaryTotal: string;
  shippingFree: string;
  payButton: string;
  paySecurely: string;
  paying: string;
  errorGeneric: string;
  orderPageTitle: string;
  orderPaid: string;
  orderPending: string;
  orderFailed: string;
  orderStatusLabel: string;
  orderNumberLabel: string;
  orderItems: string;
  orderNextSteps: string;
  orderContactHint: string;
  backToShop: string;
}> = {
  en: {
    navLabel: 'Shop',
    pageTitle: 'Grow your own — at home',
    pageSubtitle: 'The M60 and every cartridge, direct. Delivered across the EU. VAT included.',
    pageIntro:
      'Buy the M60 module once, then feed it with individual cartridges (€10 each) or one of our curated 4-cartridge sets. Every cartridge grows a full crop in 7–14 days.',
    vatBadge: 'VAT included · Ships EU-wide',
    vatIncluded: 'incl. 17% VAT',
    addToCart: 'Add to cart',
    inCart: 'In cart',
    cartTitle: 'Your cart',
    cartEmpty: 'Your cart is empty.',
    cartContinue: 'Continue shopping',
    cartCheckout: 'Checkout',
    cartRemove: 'Remove',
    cartSubtotal: 'Subtotal',
    quantity: 'Quantity',
    proceedCheckout: 'Proceed to checkout',
    sectionHardware: 'The module',
    sectionMixes: 'Ready-made mixes',
    sectionMixesSubtitle: 'Twelve cartridges, one story. Curated by the Fitotech team.',
    sectionCartridges: 'Build your own mix',
    sectionCartridgesSubtitle: 'Eleven varieties. Add any quantity — one at a time or by the dozen.',
    perUnit: 'per cartridge',
    appBadge: 'Free with every M60',
    appTitle: 'In your pocket. In real time.',
    appSubtitle: 'The Fitotech app',
    appTagline: 'Every M60 is a connected device — schedules, alerts, growth analytics, cartridge tracking. All in one app, free forever.',
    appIntro: 'Set it up in three taps. Watch it grow from anywhere.',
    appFeatures: [
      { title: 'Cycles & schedules', text: 'Set watering and light cycles per cartridge. The app remembers what worked and suggests the rest.' },
      { title: 'Real-time alerts', text: 'Push notifications when water is low, harvest is ready, or a batch is behaving oddly.' },
      { title: 'AI growth analytics', text: 'Computer-vision + sensor AI predict the exact harvest day and flag issues early.' },
      { title: 'Cartridge auto-tracking', text: 'Every cartridge logged when inserted. One tap to reorder before you run out.' },
    ],
    appFree: 'Included with every M60. No subscription.',
    appMockGreeting: 'Good morning',
    appMockModuleName: 'Kitchen M60',
    appMockCycleLabel: 'Current cycle',
    appMockCycleValue: 'Radish · day 5 of 7',
    appMockHarvestLabel: 'Next harvest',
    appMockHarvestValue: 'Tomorrow · 08:30',
    appMockAlertTitle: 'Water level low',
    appMockAlertBody: 'Refill in the next 24 hours',
    checkoutTitle: 'Checkout',
    checkoutSubtitle: 'Delivery details, then payment via Revolut.',
    fieldName: 'Full name',
    fieldEmail: 'Email',
    fieldPhone: 'Phone (for delivery)',
    fieldAddress: 'Street and number',
    fieldAddress2: 'Apartment / floor (optional)',
    fieldCity: 'City',
    fieldPostcode: 'Postcode',
    fieldCountry: 'Country',
    fieldNote: 'Order note (optional)',
    fieldNotePlaceholder: 'e.g. delivery instructions',
    summaryTitle: 'Order summary',
    summarySubtotal: 'Subtotal (net)',
    summaryShipping: 'Shipping',
    summaryVat: 'VAT (17%)',
    summaryTotal: 'Total to pay',
    shippingFree: 'Free',
    payButton: 'Pay with Revolut',
    paySecurely: 'Secure payment via Revolut. You will be redirected.',
    paying: 'Redirecting to secure payment…',
    errorGeneric: 'Something went wrong. Please try again in a moment.',
    orderPageTitle: 'Order',
    orderPaid: 'Payment received.',
    orderPending: 'Waiting for payment confirmation.',
    orderFailed: 'Payment was not completed.',
    orderStatusLabel: 'Status',
    orderNumberLabel: 'Order number',
    orderItems: 'Items',
    orderNextSteps: 'What happens next',
    orderContactHint: 'A confirmation has been emailed to you. Reply to that email if you have questions.',
    backToShop: 'Back to shop',
  },
  de: {
    navLabel: 'Shop',
    pageTitle: 'Zuhause selbst anbauen',
    pageSubtitle: 'Das M60 und jede Kartusche, direkt. Lieferung EU-weit. MwSt. inklusive.',
    pageIntro:
      'M60-Modul einmal kaufen, danach mit einzelnen Kartuschen (€10 pro Stück) oder einem unserer kuratierten 4er-Sets auffüllen. Jede Kartusche liefert eine volle Ernte in 7–14 Tagen.',
    vatBadge: 'MwSt. inklusive · EU-weiter Versand',
    vatIncluded: 'inkl. 17 % MwSt.',
    addToCart: 'In den Warenkorb',
    inCart: 'Im Warenkorb',
    cartTitle: 'Ihr Warenkorb',
    cartEmpty: 'Ihr Warenkorb ist leer.',
    cartContinue: 'Weiter einkaufen',
    cartCheckout: 'Zur Kasse',
    cartRemove: 'Entfernen',
    cartSubtotal: 'Zwischensumme',
    quantity: 'Menge',
    proceedCheckout: 'Zur Kasse gehen',
    sectionHardware: 'Das Modul',
    sectionMixes: 'Fertige Mischungen',
    sectionMixesSubtitle: 'Zwölf Kartuschen, eine Geschichte. Vom Fitotech-Team kuratiert.',
    sectionCartridges: 'Stellen Sie Ihre Mischung zusammen',
    sectionCartridgesSubtitle: 'Elf Sorten. Beliebige Menge — einzeln oder dutzendweise.',
    perUnit: 'pro Kartusche',
    appBadge: 'Bei jedem M60 kostenlos',
    appTitle: 'In der Tasche. In Echtzeit.',
    appSubtitle: 'Die Fitotech-App',
    appTagline: 'Jedes M60 ist ein vernetztes Gerät — Zyklen, Benachrichtigungen, Wachstumsanalyse, Kartuschen-Tracking. Alles in einer App, für immer kostenlos.',
    appIntro: 'In drei Klicks eingerichtet. Von überall beim Wachsen zusehen.',
    appFeatures: [
      { title: 'Zyklen & Zeitpläne', text: 'Bewässerungs- und Lichtzyklen pro Kartusche einstellen. Die App merkt sich, was funktioniert, und schlägt den Rest vor.' },
      { title: 'Echtzeit-Benachrichtigungen', text: 'Push, wenn Wasser knapp wird, die Ernte reif ist oder eine Charge merkwürdig läuft.' },
      { title: 'KI-Wachstumsanalyse', text: 'Computer-Vision und Sensor-KI sagen den exakten Erntetag voraus und melden Probleme frühzeitig.' },
      { title: 'Kartuschen-Auto-Tracking', text: 'Jede Kartusche wird beim Einlegen erfasst. Ein Klick zum Nachbestellen, bevor Sie leer sind.' },
    ],
    appFree: 'Bei jedem M60 dabei. Kein Abonnement.',
    appMockGreeting: 'Guten Morgen',
    appMockModuleName: 'Küche M60',
    appMockCycleLabel: 'Aktueller Zyklus',
    appMockCycleValue: 'Rettich · Tag 5 von 7',
    appMockHarvestLabel: 'Nächste Ernte',
    appMockHarvestValue: 'Morgen · 08:30',
    appMockAlertTitle: 'Wasserstand niedrig',
    appMockAlertBody: 'Innerhalb von 24 Stunden nachfüllen',
    checkoutTitle: 'Kasse',
    checkoutSubtitle: 'Lieferdaten, danach Zahlung via Revolut.',
    fieldName: 'Vollständiger Name',
    fieldEmail: 'E-Mail',
    fieldPhone: 'Telefon (für die Lieferung)',
    fieldAddress: 'Straße und Hausnummer',
    fieldAddress2: 'Wohnung / Stockwerk (optional)',
    fieldCity: 'Stadt',
    fieldPostcode: 'Postleitzahl',
    fieldCountry: 'Land',
    fieldNote: 'Bestellnotiz (optional)',
    fieldNotePlaceholder: 'z. B. Lieferhinweise',
    summaryTitle: 'Bestellübersicht',
    summarySubtotal: 'Zwischensumme (netto)',
    summaryShipping: 'Versand',
    summaryVat: 'MwSt. (17 %)',
    summaryTotal: 'Zu zahlender Gesamtbetrag',
    shippingFree: 'Kostenlos',
    payButton: 'Mit Revolut bezahlen',
    paySecurely: 'Sichere Zahlung über Revolut. Sie werden weitergeleitet.',
    paying: 'Weiterleitung zur sicheren Zahlung …',
    errorGeneric: 'Etwas ist schiefgelaufen. Bitte versuchen Sie es gleich noch einmal.',
    orderPageTitle: 'Bestellung',
    orderPaid: 'Zahlung eingegangen.',
    orderPending: 'Zahlungsbestätigung ausstehend.',
    orderFailed: 'Zahlung wurde nicht abgeschlossen.',
    orderStatusLabel: 'Status',
    orderNumberLabel: 'Bestellnummer',
    orderItems: 'Artikel',
    orderNextSteps: 'Wie es weitergeht',
    orderContactHint: 'Eine Bestätigung wurde Ihnen per E-Mail zugestellt. Antworten Sie darauf bei Fragen.',
    backToShop: 'Zurück zum Shop',
  },
  fr: {
    navLabel: 'Boutique',
    pageTitle: 'Cultivez chez vous',
    pageSubtitle: 'Le M60 et chaque cartouche, en direct. Livraison dans toute l\'UE. TVA incluse.',
    pageIntro:
      'Achetez le module M60 une fois, puis rechargez-le avec des cartouches individuelles (10 € pièce) ou un de nos sets de 4 cartouches préparés. Chaque cartouche donne une récolte complète en 7 à 14 jours.',
    vatBadge: 'TVA incluse · Livraison dans toute l\'UE',
    vatIncluded: 'TVA 17 % incluse',
    addToCart: 'Ajouter au panier',
    inCart: 'Dans le panier',
    cartTitle: 'Votre panier',
    cartEmpty: 'Votre panier est vide.',
    cartContinue: 'Continuer les achats',
    cartCheckout: 'Passer commande',
    cartRemove: 'Retirer',
    cartSubtotal: 'Sous-total',
    quantity: 'Quantité',
    proceedCheckout: 'Passer à la commande',
    sectionHardware: 'Le module',
    sectionMixes: 'Coffrets prêts à cultiver',
    sectionMixesSubtitle: 'Douze cartouches, une histoire. Composés par l\'équipe Fitotech.',
    sectionCartridges: 'Composez votre mélange',
    sectionCartridgesSubtitle: 'Onze variétés. Toute quantité — à l\'unité ou à la douzaine.',
    perUnit: 'par cartouche',
    appBadge: 'Offerte avec chaque M60',
    appTitle: 'Dans votre poche. En temps réel.',
    appSubtitle: 'L\'application Fitotech',
    appTagline: 'Chaque M60 est un appareil connecté — cycles, alertes, analyse de croissance, suivi des cartouches. Tout dans une seule appli, gratuite pour toujours.',
    appIntro: 'Configuré en trois tapes. Regardez pousser depuis n\'importe où.',
    appFeatures: [
      { title: 'Cycles & plannings', text: 'Réglez arrosage et lumière par cartouche. L\'appli retient ce qui fonctionne et vous propose le reste.' },
      { title: 'Alertes en temps réel', text: 'Notifications push quand l\'eau baisse, la récolte est prête ou une culture se comporte bizarrement.' },
      { title: 'Analyse de croissance par IA', text: 'Vision par ordinateur et IA de capteurs prédisent le jour exact de la récolte et signalent les soucis en amont.' },
      { title: 'Suivi automatique des cartouches', text: 'Chaque cartouche est enregistrée dès l\'insertion. Un tap pour recommander avant d\'être à sec.' },
    ],
    appFree: 'Incluse avec chaque M60. Sans abonnement.',
    appMockGreeting: 'Bonjour',
    appMockModuleName: 'Cuisine M60',
    appMockCycleLabel: 'Cycle en cours',
    appMockCycleValue: 'Radis · jour 5 sur 7',
    appMockHarvestLabel: 'Prochaine récolte',
    appMockHarvestValue: 'Demain · 08 h 30',
    appMockAlertTitle: 'Niveau d\'eau bas',
    appMockAlertBody: 'À remplir dans les 24 heures',
    checkoutTitle: 'Commande',
    checkoutSubtitle: 'Adresse de livraison, puis paiement via Revolut.',
    fieldName: 'Nom complet',
    fieldEmail: 'E-mail',
    fieldPhone: 'Téléphone (pour la livraison)',
    fieldAddress: 'Rue et numéro',
    fieldAddress2: 'Appartement / étage (optionnel)',
    fieldCity: 'Ville',
    fieldPostcode: 'Code postal',
    fieldCountry: 'Pays',
    fieldNote: 'Note de commande (optionnelle)',
    fieldNotePlaceholder: 'ex. instructions de livraison',
    summaryTitle: 'Récapitulatif',
    summarySubtotal: 'Sous-total (HT)',
    summaryShipping: 'Livraison',
    summaryVat: 'TVA (17 %)',
    summaryTotal: 'Total à payer',
    shippingFree: 'Gratuite',
    payButton: 'Payer avec Revolut',
    paySecurely: 'Paiement sécurisé via Revolut. Vous serez redirigé.',
    paying: 'Redirection vers le paiement sécurisé…',
    errorGeneric: 'Une erreur est survenue. Veuillez réessayer dans un instant.',
    orderPageTitle: 'Commande',
    orderPaid: 'Paiement reçu.',
    orderPending: 'En attente de confirmation du paiement.',
    orderFailed: 'Le paiement n\'a pas abouti.',
    orderStatusLabel: 'Statut',
    orderNumberLabel: 'Numéro de commande',
    orderItems: 'Articles',
    orderNextSteps: 'Prochaines étapes',
    orderContactHint: 'Une confirmation vous a été envoyée par email. Répondez-y pour toute question.',
    backToShop: 'Retour à la boutique',
  },
};
