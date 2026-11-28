import type { Lang } from './translations';

export interface Microgreen {
  slug: string;
  /** Main image. If null, card shows a brand-coloured placeholder. */
  image: string | null;
  gallery: string[];
  /** Brand colour on packaging band */
  color: string;
  /** EAN-13 barcode number */
  barcode: string;
  /** i18n: canonical names + taglines + benefits */
  translations: Record<Lang, {
    name: string;
    scientific: string;
    tagline: string;
    benefit: string;
    description: string;
  }>;
}

/** HEALTHY³ · VITAMIN BOOST microgreens catalog — 6 products, made in Luxembourg */
export const catalog: Microgreen[] = [
  {
    slug: 'radis-green',
    image: '/images/microgreens/radisgreen1.webp',
    gallery: ['/images/microgreens/radisgreen1.webp', '/images/microgreens/radisgreen2.webp', '/images/microgreens/radisgreen3.webp'],
    color: '#b6e388',
    barcode: '0761742091014',
    translations: {
      en: {
        name: 'Daikon Radish',
        scientific: 'Raphanus sativus var. longipinnatus',
        tagline: 'Crunchy, Fresh & Light',
        benefit: 'Source of vitamin C',
        description: 'Crunchy, clean and light — a fresh daikon edge that stays mellow. A natural source of vitamin C, perfect in wraps, sushi, poke bowls and sharp vinaigrettes.',
      },
      de: {
        name: 'Daikon-Rettich',
        scientific: 'Raphanus sativus var. longipinnatus',
        tagline: 'Knackig, frisch & leicht',
        benefit: 'Quelle für Vitamin C',
        description: 'Knackig, klar und leicht — eine frische Daikon-Note, die mild bleibt. Eine natürliche Quelle für Vitamin C, perfekt in Wraps, Sushi, Poke-Bowls und kräftigen Vinaigrettes.',
      },
      fr: {
        name: 'Radis Daikon',
        scientific: 'Raphanus sativus var. longipinnatus',
        tagline: 'Croquant, frais & léger',
        benefit: 'Source de vitamine C',
        description: 'Croquant, net et léger — une pointe daikon fraîche et douce à la fois. Source naturelle de vitamine C, parfaite en wraps, sushis, poke bowls et vinaigrettes relevées.',
      },
      nl: {
        name: 'Daikon-radijs',
        scientific: 'Raphanus sativus var. longipinnatus',
        tagline: 'Knapperig, fris en licht',
        benefit: 'Bron van vitamine C',
        description: 'Knapperig, helder en licht — een frisse daikontoets die zacht blijft. Een natuurlijke bron van vitamine C, perfect in wraps, sushi, pokébowls en pittige vinaigrettes.',
      },
    },
  },
  {
    slug: 'radis-red',
    image: '/images/microgreens/radisred1.webp',
    gallery: ['/images/microgreens/radisred1.webp', '/images/microgreens/radisred2.webp', '/images/microgreens/radisred3.webp'],
    color: '#b4478b',
    barcode: '0761742091021',
    translations: {
      en: {
        name: 'Red Radish',
        scientific: 'Raphanus sativus',
        tagline: 'Distinctive Radish Flavour',
        benefit: 'Contains vitamins C and K',
        description: 'Bold, peppery microgreen with a striking purple stem. A distinctive radish bite that lifts any dish. Contains vitamins C and K and delivers naturally spectacular colour at plating.',
      },
      de: {
        name: 'Roter Rettich',
        scientific: 'Raphanus sativus',
        tagline: 'Ausgeprägter Rettich-Geschmack',
        benefit: 'Enthält Vitamin C und K',
        description: 'Kräftiges, pfeffriges Microgreen mit markantem violettem Stiel. Ein unverkennbarer Rettich-Biss, der jedes Gericht hebt. Enthält Vitamin C und K und sorgt natürlich für spektakuläre Farbe.',
      },
      fr: {
        name: 'Radis rouge',
        scientific: 'Raphanus sativus',
        tagline: 'Saveur radis marquée',
        benefit: 'Contient vitamines C et K',
        description: 'Micropousse puissante et poivrée à la tige violette saisissante. Un mordant radis distinctif qui rehausse chaque plat. Contient les vitamines C et K et apporte une couleur naturellement spectaculaire au dressage.',
      },
      nl: {
        name: 'Rode radijs',
        scientific: 'Raphanus sativus',
        tagline: 'Uitgesproken radijssmaak',
        benefit: 'Bevat vitamine C en K',
        description: 'Een krachtige, peperige microgroente met een opvallende paarse steel. Een uitgesproken radijsbite die elk gerecht optilt. Bevat vitamine C en K en geeft het bord een natuurlijk spectaculaire kleur.',
      },
    },
  },
  {
    slug: 'pois',
    image: '/images/microgreens/pois1.webp',
    gallery: ['/images/microgreens/pois1.webp', '/images/microgreens/pois2.webp', '/images/microgreens/pois3.webp'],
    color: '#4fb848',
    barcode: '0761742091045',
    translations: {
      en: {
        name: 'Pea Shoots',
        scientific: 'Pisum sativum',
        tagline: 'Green Sweetness & Crunch',
        benefit: 'Plant protein & fibre',
        description: 'Tender, crisp shoots with a naturally sweet pea flavour. Rich in plant protein, fibre and vitamins — excellent raw in salads or lightly sautéed as a side.',
      },
      de: {
        name: 'Erbsensprossen',
        scientific: 'Pisum sativum',
        tagline: 'Grüne Süße & Knackigkeit',
        benefit: 'Pflanzliches Protein & Ballaststoffe',
        description: 'Zarte, knackige Sprossen mit natürlich süßem Erbsengeschmack. Reich an pflanzlichem Protein, Ballaststoffen und Vitaminen — hervorragend roh im Salat oder leicht angebraten als Beilage.',
      },
      fr: {
        name: 'Pois',
        scientific: 'Pisum sativum',
        tagline: 'Douceur verte & croquant',
        benefit: 'Protéines & fibres végétales',
        description: 'Pousses tendres et croquantes au goût naturellement sucré de petit pois. Riches en protéines végétales, fibres et vitamines — excellentes crues en salade ou saisies en accompagnement.',
      },
      nl: {
        name: 'Erwtenscheuten',
        scientific: 'Pisum sativum',
        tagline: 'Groene zoetheid en beet',
        benefit: 'Plantaardige eiwitten en vezels',
        description: 'Malse, knapperige scheuten met een natuurlijk zoete erwtensmaak. Rijk aan plantaardige eiwitten, vezels en vitaminen — uitstekend rauw in salade of kort gebakken als bijgerecht.',
      },
    },
  },
  {
    slug: 'cresson',
    image: '/images/microgreens/cresson1.webp',
    gallery: ['/images/microgreens/cresson1.webp', '/images/microgreens/cresson2.webp', '/images/microgreens/cresson3.webp'],
    color: '#ea8a2e',
    barcode: '0761742091052',
    translations: {
      en: {
        name: 'Garden Cress',
        scientific: 'Lepidium sativum',
        tagline: 'Delicate Peppery Aroma',
        benefit: 'Contains vitamins A and C',
        description: 'A European classic with a delicate peppery aroma. Fragrant, aromatic and rich in vitamins A and C — ideal on eggs, open sandwiches, soups and creamy cheeses.',
      },
      de: {
        name: 'Gartenkresse',
        scientific: 'Lepidium sativum',
        tagline: 'Zart pfeffriges Aroma',
        benefit: 'Enthält Vitamin A und C',
        description: 'Ein europäischer Klassiker mit zart pfeffrigem Aroma. Duftend, aromatisch und reich an Vitamin A und C — ideal auf Eiern, belegten Broten, Suppen und cremigen Käsesorten.',
      },
      fr: {
        name: 'Cresson',
        scientific: 'Lepidium sativum',
        tagline: 'Arôme poivré délicat',
        benefit: 'Contient vitamines A et C',
        description: 'Un classique européen à l\'arôme poivré délicat. Parfumé, aromatique et riche en vitamines A et C — idéal sur œufs, tartines, soupes et fromages crémeux.',
      },
      nl: {
        name: 'Tuinkers',
        scientific: 'Lepidium sativum',
        tagline: 'Fijn peperig aroma',
        benefit: 'Bevat vitamine A en C',
        description: 'Een Europese klassieker met een fijn peperig aroma. Geurig, aromatisch en rijk aan vitamine A en C — ideaal op eieren, boterhammen, soepen en romige kazen.',
      },
    },
  },
  {
    slug: 'brocoli',
    image: '/images/microgreens/brocoli1.webp',
    gallery: ['/images/microgreens/brocoli1.webp', '/images/microgreens/brocoli2.webp', '/images/microgreens/brocoli3.webp'],
    color: '#256b3a',
    barcode: '0761742091069',
    translations: {
      en: {
        name: 'Broccoli',
        scientific: 'Brassica oleracea',
        tagline: 'Mild & Neutral Flavour',
        benefit: 'Naturally rich in micronutrients',
        description: 'A gentle, mild-tasting microgreen that adds freshness without overpowering. A natural source of sulforaphane and micronutrients — the perfect everyday boost for salads, sandwiches and bowls.',
      },
      de: {
        name: 'Brokkoli',
        scientific: 'Brassica oleracea',
        tagline: 'Milder & neutraler Geschmack',
        benefit: 'Natürlich reich an Mikronährstoffen',
        description: 'Ein sanftes Microgreen mit mildem Geschmack, das Frische bringt, ohne zu dominieren. Natürliche Quelle von Sulforaphan und Mikronährstoffen — der perfekte Alltagsboost für Salate, Sandwiches und Bowls.',
      },
      fr: {
        name: 'Brocoli',
        scientific: 'Brassica oleracea',
        tagline: 'Goût doux & neutre',
        benefit: 'Profil naturel en micronutriments',
        description: 'Une micropousse au goût doux qui apporte de la fraîcheur sans dominer. Source naturelle de sulforaphane et de micronutriments — le boost idéal au quotidien pour salades, sandwiches et bowls.',
      },
      nl: {
        name: 'Broccoli',
        scientific: 'Brassica oleracea',
        tagline: 'Zacht en neutraal van smaak',
        benefit: 'Van nature rijk aan micronutriënten',
        description: 'Een microgroente met een zachte smaak die frisheid brengt zonder te overheersen. Natuurlijke bron van sulforafaan en micronutriënten — de ideale dagelijkse boost voor salades, broodjes en bowls.',
      },
    },
  },
  {
    slug: 'chou-rave',
    image: '/images/microgreens/kholraby1.webp',
    gallery: ['/images/microgreens/kholraby1.webp', '/images/microgreens/kholraby2.webp', '/images/microgreens/kholraby3.webp'],
    color: '#8fd5c9',
    barcode: '0761742091076',
    translations: {
      en: {
        name: 'Kohlrabi',
        scientific: 'Brassica oleracea var. gongylodes',
        tagline: 'Light Brassica Flavour',
        benefit: 'Natural source of fibre',
        description: 'A refined Brassica microgreen — mild, balanced and slightly sweet with delicate purple-green stems. A natural source of fibre and antioxidants, perfect for garnishing or folding through grain bowls.',
      },
      de: {
        name: 'Kohlrabi',
        scientific: 'Brassica oleracea var. gongylodes',
        tagline: 'Leichter Brassica-Geschmack',
        benefit: 'Natürliche Ballaststoffquelle',
        description: 'Ein feines Brassica-Microgreen — mild, ausgewogen und leicht süßlich mit zarten violett-grünen Stielen. Eine natürliche Ballaststoff- und Antioxidantienquelle, perfekt zum Garnieren oder in Getreide-Bowls.',
      },
      fr: {
        name: 'Chou-Rave',
        scientific: 'Brassica oleracea var. gongylodes',
        tagline: 'Saveur Brassica légère',
        benefit: 'Source naturelle de fibres',
        description: 'Une micropousse de Brassica raffinée — douce, équilibrée et légèrement sucrée, avec de délicates tiges vert-violet. Source naturelle de fibres et d\'antioxydants, parfaite à parsemer ou dans les bols de céréales.',
      },
      nl: {
        name: 'Koolrabi',
        scientific: 'Brassica oleracea var. gongylodes',
        tagline: 'Lichte koolsmaak',
        benefit: 'Natuurlijke bron van vezels',
        description: 'Een verfijnde microgroente uit de koolfamilie — zacht, evenwichtig en licht zoet, met fijne groen-paarse steeltjes. Natuurlijke bron van vezels en antioxidanten, perfect als garnering of in graanbowls.',
      },
    },
  },
];

/** Catalog page strings */
export const catalogStrings: Record<Lang, {
  brand: string;
  line: string;
  madeIn: string;
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  catalogTitle: string;
  orderNow: string;
  availabilityLabel: string;
  availability: string;
  originLabel: string;
  origin: string;
  harvestLabel: string;
  harvest: string;
  healthBenefits: string;
  usageTitle: string;
  usageItems: string[];
}> = {
  en: {
    brand: 'HEALTHY³',
    line: 'VITAMIN BOOST',
    madeIn: 'Made in Luxembourg',
    badge: 'HEALTHY³ · VITAMIN BOOST',
    title: 'Fresh microgreens from Luxembourg',
    subtitle: 'Locally grown. Harvested within 24 hours. Delivered fresh.',
    description: 'Six varieties under the HEALTHY³ VITAMIN BOOST label — for salads, sandwiches and more. Grown hydroponically and packaged in Nommern, Luxembourg.',
    catalogTitle: 'Our 6 Microgreens',
    orderNow: 'Order',
    availabilityLabel: 'Available',
    availability: 'Year-round, fresh weekly',
    originLabel: 'Origin',
    origin: 'Luxembourg',
    harvestLabel: 'Harvest',
    harvest: 'Cut & shipped within 24 h',
    healthBenefits: 'Benefits',
    usageTitle: 'Perfect for',
    usageItems: ['Restaurants & chefs', 'Organic retailers', 'Hotels & catering', 'Home kitchens'],
  },
  de: {
    brand: 'HEALTHY³',
    line: 'VITAMIN BOOST',
    madeIn: 'Hergestellt in Luxemburg',
    badge: 'HEALTHY³ · VITAMIN BOOST',
    title: 'Frische Microgreens aus Luxemburg',
    subtitle: 'Lokal angebaut. Innerhalb von 24 Stunden geerntet. Frisch geliefert.',
    description: 'Sechs Sorten unter dem Label HEALTHY³ VITAMIN BOOST — für Salate, Sandwiches und mehr. Hydroponisch angebaut und in Nommern, Luxemburg, verpackt.',
    catalogTitle: 'Unsere 6 Microgreens',
    orderNow: 'Bestellen',
    availabilityLabel: 'Verfügbarkeit',
    availability: 'Ganzjährig, wöchentlich frisch',
    originLabel: 'Herkunft',
    origin: 'Luxemburg',
    harvestLabel: 'Ernte',
    harvest: 'Geschnitten & versandt in 24 h',
    healthBenefits: 'Vorteile',
    usageTitle: 'Perfekt für',
    usageItems: ['Restaurants & Köche', 'Bio-Händler', 'Hotels & Catering', 'Heimküchen'],
  },
  fr: {
    brand: 'HEALTHY³',
    line: 'VITAMIN BOOST',
    madeIn: 'Fabriqué au Luxembourg',
    badge: 'HEALTHY³ · VITAMIN BOOST',
    title: 'Micropousses fraîches du Luxembourg',
    subtitle: 'Cultivées localement. Récoltées en 24 heures. Livrées fraîches.',
    description: 'Six variétés sous la gamme HEALTHY³ VITAMIN BOOST — pour salades, sandwichs et bien plus. Cultivées en hydroponie et conditionnées à Nommern, Luxembourg.',
    catalogTitle: 'Nos 6 micropousses',
    orderNow: 'Commander',
    availabilityLabel: 'Disponibilité',
    availability: 'Toute l\'année, fraîcheur hebdomadaire',
    originLabel: 'Origine',
    origin: 'Luxembourg',
    harvestLabel: 'Récolte',
    harvest: 'Coupé & expédié en 24 h',
    healthBenefits: 'Bienfaits',
    usageTitle: 'Idéal pour',
    usageItems: ['Restaurants & chefs', 'Commerces bio', 'Hôtels & traiteurs', 'Cuisines domestiques'],
  },
  nl: {
    brand: 'HEALTHY³',
    line: 'VITAMIN BOOST',
    madeIn: 'Gemaakt in Luxemburg',
    badge: 'HEALTHY³ · VITAMIN BOOST',
    title: 'Verse microgroenten uit Luxemburg',
    subtitle: 'Lokaal geteeld. Binnen 24 uur geoogst. Vers geleverd.',
    description: 'Zes variëteiten onder het label HEALTHY³ VITAMIN BOOST — voor salades, broodjes en meer. Hydroponisch geteeld en verpakt in Nommern, Luxemburg.',
    catalogTitle: 'Onze 6 microgroenten',
    orderNow: 'Bestellen',
    availabilityLabel: 'Beschikbaar',
    availability: 'Het hele jaar door, wekelijks vers',
    originLabel: 'Herkomst',
    origin: 'Luxemburg',
    harvestLabel: 'Oogst',
    harvest: 'Gesneden en verzonden binnen 24 u',
    healthBenefits: 'Voordelen',
    usageTitle: 'Perfect voor',
    usageItems: ['Restaurants en koks', 'Biowinkels', 'Hotels en catering', 'Thuiskeukens'],
  },
};
