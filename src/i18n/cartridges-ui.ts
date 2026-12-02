/** Every piece of copy on the cartridge order page, in four languages. */
import type { Lang } from './translations';

export interface CartridgesUI {
  title: string;
  meta: string;
  badge: string;
  h1: string;
  h1b: string;
  intro: string;
  perCartridge: string;
  minimum: (n: number) => string;
  postageFrom: (n: number) => string;

  moduleLabel: string;
  moduleAdd: string;
  moduleAdded: string;
  moduleFreePost: string;

  varietiesLabel: string;
  colVariety: string;
  colReady: string;
  colYield: string;
  colQty: string;
  dayShort: string;
  estimatedNote: string;

  yourOrder: string;
  nothingYet: (n: number) => string;
  cartridgesWord: string;
  postage: string;
  postingTo: string;
  total: string;
  inclVat: string;
  free: string;
  notAvailable: string;
  nudge: (amount: string) => string;
  continueBtn: string;
  addMore: (n: number) => string;
  payNote: string;

  detailsTitle: string;
  detailsSubtitle: string;
  fName: string;
  fEmail: string;
  fPhone: string;
  fPhoneHint: string;
  fStreet: string;
  fExtra: string;
  fOptional: string;
  fCity: string;
  fPostcode: string;
  fCountry: string;
  fNote: string;
  payBtn: string;
  payingBtn: string;
  payFootnote: string;
  postageTo: (country: string) => string;
  postageIsland: (label: string) => string;
  postageOnUs: string;
  blockedNote: (label: string) => string;
  islandNote: (label: string) => string;
  errMinimum: (n: number) => string;

  // order / return page
  okTitle: string;
  okText: string;
  pendingTitle: string;
  pendingText: string;
  notFoundTitle: string;
  notFoundText: string;
  orderNumber: string;
  statusPaid: string;
  statusPending: string;
  postageLine: string;
  summaryLine: (units: number, vat: string) => string;
  shipTo: string;
  orderMore: string;
  writeUs: string;
  backToShop: string;

  // basket + checkout
  addToBasket: string;
  inBasket: string;
  toCheckout: string;
  subtotal: string;
  postageAtCheckout: string;
  basketTitle: string;

  // arriving from a module's QR page
  deviceFor: string;
  deviceNote: string;
  deviceRemove: string;
  deviceOrdered: string;
  basketEmpty: string;
  basketEmptyCta: string;
  remove: string;
  keepShopping: string;
  moduleBuyTitle: string;
  moduleBuyText: string;
}

const en: CartridgesUI = {
  title: 'Order cartridges',
  meta: 'Pre-seeded Fitotech cartridges, 15 × 10 cm — choose your varieties and we post them to your door.',
  badge: 'Cartridges · 15 × 10 cm',
  h1: 'Pick your varieties.',
  h1b: 'We post them to your door.',
  intro: 'Every cartridge arrives pre-seeded and sealed — drop it into the module, and the seeds wake up on their own. Nothing to measure, nothing to mix, no soil to buy. Mix any varieties you like; they all fit the same slot.',
  perCartridge: 'per cartridge, incl. VAT',
  minimum: (n) => `Minimum ${n} cartridges`,
  postageFrom: (n) => `Postage from €7 — free from ${n} cartridges in Luxembourg`,

  moduleLabel: 'Need the module too?',
  moduleAdd: 'Add to order',
  moduleAdded: 'In your order',
  moduleFreePost: 'postage added at checkout',

  varietiesLabel: 'The varieties',
  colVariety: 'Variety',
  colReady: 'Ready in',
  colYield: 'Approx. yield',
  colQty: 'Cartridges',
  dayShort: 'd',
  estimatedNote:
    'Yields are approximate. They move with the seed batch, the water, the conditions in your kitchen and how long you let a tray stand before cutting.',

  yourOrder: 'Your order',
  nothingYet: (n) => `Nothing picked yet. Choose at least ${n} cartridges — that is one full load of an M30.`,
  cartridgesWord: 'cartridges',
  postage: 'Postage',
  postingTo: 'Posting to',
  total: 'Total',
  inclVat: 'incl. VAT',
  free: 'Free',
  notAvailable: 'not available',
  nudge: (a) => `${a} more and postage is on us.`,
  continueBtn: 'Continue',
  addMore: (n) => `Add ${n} more`,
  payNote: 'Payment is handled by Revolut. We never see or store your card details.',

  detailsTitle: 'Where should we post them?',
  detailsSubtitle: 'We post within the EU.',
  fName: 'Full name',
  fEmail: 'Email',
  fPhone: 'Phone',
  fPhoneHint: '— optional, for the courier',
  fStreet: 'Street and number',
  fExtra: 'Flat, floor, entry code',
  fOptional: '— optional',
  fCity: 'City',
  fPostcode: 'Postcode',
  fCountry: 'Country',
  fNote: 'Anything we should know',
  payBtn: 'Pay with card',
  payingBtn: 'Taking you to payment…',
  payFootnote: "You will be taken to Revolut's secure payment page to enter your card details, then brought back here with your order number.",
  postageTo: (c) => `Postage — tracked parcel to ${c}`,
  postageIsland: (l) => `Postage — island rate, ${l}`,
  postageOnUs: 'Postage — on us',
  blockedNote: (l) => `We cannot post to ${l} from this page — it sits outside the EU customs area, so the parcel needs export paperwork. Write to i@fitotech.lu and we will arrange it by hand.`,
  islandNote: (l) => `Postage to ${l} is charged at the island rate — that is what you see above.`,
  errMinimum: (n) => `Minimum order is ${n} cartridges.`,

  okTitle: 'Thank you — your order is on the way.',
  okText: 'We seal your cartridges fresh and post them within two working days. A confirmation is in your inbox.',
  pendingTitle: 'Your order is waiting for payment.',
  pendingText: 'We have saved your order but no payment has reached us yet. If you closed the payment page too early, write to us and we will send a fresh link.',
  notFoundTitle: 'We cannot find that order',
  notFoundText: 'The link may be incomplete. If you have just paid, your confirmation email carries the right link — or write to us and we will find it.',
  orderNumber: 'Order number',
  statusPaid: 'Paid',
  statusPending: 'Awaiting payment',
  postageLine: 'Postage — tracked parcel',
  summaryLine: (u, v) => `${u} cartridges · incl. ${v} VAT`,
  shipTo: 'Posting to',
  orderMore: 'Order more',
  writeUs: 'Write to us',
  backToShop: 'Back to cartridges',

  addToBasket: 'Add to basket',
  inBasket: 'In your basket',
  toCheckout: 'Go to checkout',
  subtotal: 'Subtotal',
  postageAtCheckout: 'Postage worked out at checkout, once we know where it is going.',
  basketTitle: 'Your basket',
  deviceFor: "Ordering for your module",
  deviceNote: "This order will be recorded against this module, so you can see it on the module's own page.",
  deviceRemove: "Not this module",
  deviceOrdered: "Ordered for module",
  basketEmpty: 'Your basket is empty.',
  basketEmptyCta: 'Browse the cartridges',
  remove: 'Remove',
  keepShopping: 'Keep shopping',
  moduleBuyTitle: 'Buy the M30 Home',
  moduleBuyText: 'The module, posted to your door. Add cartridges to the same order and they travel together.',
};

const de: CartridgesUI = {
  title: 'Kartuschen bestellen',
  meta: 'Vorgesäte Fitotech-Kartuschen, 15 × 10 cm — wählen Sie Ihre Sorten, wir schicken sie per Post.',
  badge: 'Kartuschen · 15 × 10 cm',
  h1: 'Wählen Sie Ihre Sorten.',
  h1b: 'Wir schicken sie zu Ihnen.',
  intro: 'Jede Kartusche kommt vorgesät und versiegelt — einsetzen, und die Samen erwachen von selbst. Nichts abmessen, nichts mischen, keine Erde kaufen. Kombinieren Sie frei: Alle Sorten passen in denselben Platz.',
  perCartridge: 'pro Kartusche, inkl. MwSt.',
  minimum: (n) => `Mindestens ${n} Kartuschen`,
  postageFrom: (n) => `Versand ab 7 € — ab ${n} Kartuschen in Luxemburg kostenlos`,

  moduleLabel: 'Brauchen Sie auch das Modul?',
  moduleAdd: 'Hinzufügen',
  moduleAdded: 'In Ihrer Bestellung',
  moduleFreePost: 'Versand kommt hinzu',

  varietiesLabel: 'Die Sorten',
  colVariety: 'Sorte',
  colReady: 'Erntereif',
  colYield: 'Ertrag ca.',
  colQty: 'Kartuschen',
  dayShort: 'T',
  estimatedNote:
    'Die Erträge sind Richtwerte. Sie schwanken je nach Saatgutpartie, Wasser und den Bedingungen in Ihrer Küche — und danach, wie lange Sie bis zum Schnitt warten.',

  yourOrder: 'Ihre Bestellung',
  nothingYet: (n) => `Noch nichts gewählt. Nehmen Sie mindestens ${n} Kartuschen — das ist eine volle Ladung für ein M30.`,
  cartridgesWord: 'Kartuschen',
  postage: 'Versand',
  postingTo: 'Versand nach',
  total: 'Gesamt',
  inclVat: 'inkl. MwSt.',
  free: 'Kostenlos',
  notAvailable: 'nicht verfügbar',
  nudge: (a) => `Noch ${a} und der Versand geht auf uns.`,
  continueBtn: 'Weiter',
  addMore: (n) => `Noch ${n} hinzufügen`,
  payNote: 'Die Zahlung wickelt Revolut ab. Ihre Kartendaten sehen und speichern wir nie.',

  detailsTitle: 'Wohin sollen wir schicken?',
  detailsSubtitle: 'Wir versenden innerhalb der EU.',
  fName: 'Vollständiger Name',
  fEmail: 'E-Mail',
  fPhone: 'Telefon',
  fPhoneHint: '— optional, für den Zusteller',
  fStreet: 'Straße und Hausnummer',
  fExtra: 'Wohnung, Etage, Türcode',
  fOptional: '— optional',
  fCity: 'Stadt',
  fPostcode: 'PLZ',
  fCountry: 'Land',
  fNote: 'Was wir wissen sollten',
  payBtn: 'Mit Karte bezahlen',
  payingBtn: 'Weiter zur Zahlung …',
  payFootnote: 'Sie gelangen zur sicheren Zahlungsseite von Revolut und danach mit Ihrer Bestellnummer hierher zurück.',
  postageTo: (c) => `Versand — verfolgbares Paket nach ${c}`,
  postageIsland: (l) => `Versand — Inseltarif, ${l}`,
  postageOnUs: 'Versand — geht auf uns',
  blockedNote: (l) => `Nach ${l} können wir von dieser Seite aus nicht versenden — das Gebiet liegt außerhalb des EU-Zollgebiets und das Paket braucht Ausfuhrpapiere. Schreiben Sie an i@fitotech.lu, wir regeln es von Hand.`,
  islandNote: (l) => `Der Versand nach ${l} wird zum Inseltarif berechnet — so steht es oben.`,
  errMinimum: (n) => `Mindestbestellung sind ${n} Kartuschen.`,

  okTitle: 'Danke — Ihre Bestellung ist unterwegs.',
  okText: 'Wir versiegeln Ihre Kartuschen frisch und versenden sie innerhalb von zwei Werktagen. Die Bestätigung liegt in Ihrem Postfach.',
  pendingTitle: 'Ihre Bestellung wartet auf die Zahlung.',
  pendingText: 'Wir haben Ihre Bestellung gespeichert, aber es ist noch keine Zahlung eingegangen. Falls Sie die Zahlungsseite zu früh geschlossen haben, schreiben Sie uns — wir schicken einen neuen Link.',
  notFoundTitle: 'Diese Bestellung finden wir nicht',
  notFoundText: 'Der Link ist womöglich unvollständig. Wenn Sie gerade bezahlt haben, steht der richtige Link in Ihrer Bestätigungsmail — oder schreiben Sie uns, wir finden sie.',
  orderNumber: 'Bestellnummer',
  statusPaid: 'Bezahlt',
  statusPending: 'Zahlung ausstehend',
  postageLine: 'Versand — verfolgbares Paket',
  summaryLine: (u, v) => `${u} Kartuschen · inkl. ${v} MwSt.`,
  shipTo: 'Versand an',
  orderMore: 'Mehr bestellen',
  writeUs: 'Schreiben Sie uns',
  backToShop: 'Zurück zu den Kartuschen',

  addToBasket: 'In den Warenkorb',
  inBasket: 'Im Warenkorb',
  toCheckout: 'Zur Kasse',
  subtotal: 'Zwischensumme',
  postageAtCheckout: 'Der Versand wird an der Kasse berechnet, sobald das Ziel feststeht.',
  basketTitle: 'Ihr Warenkorb',
  deviceFor: "Bestellung für Ihr Modul",
  deviceNote: "Diese Bestellung wird diesem Modul zugeordnet — Sie sehen sie auf der Seite des Moduls.",
  deviceRemove: "Nicht dieses Modul",
  deviceOrdered: "Bestellt für Modul",
  basketEmpty: 'Ihr Warenkorb ist leer.',
  basketEmptyCta: 'Zu den Kartuschen',
  remove: 'Entfernen',
  keepShopping: 'Weiter einkaufen',
  moduleBuyTitle: 'M30 Home kaufen',
  moduleBuyText: 'Das Modul, per Post zu Ihnen. Legen Sie Kartuschen in dieselbe Bestellung, dann reisen sie zusammen.',
};

const fr: CartridgesUI = {
  title: 'Commander des cartouches',
  meta: 'Cartouches Fitotech pré-ensemencées, 15 × 10 cm — choisissez vos variétés, nous les envoyons par la poste.',
  badge: 'Cartouches · 15 × 10 cm',
  h1: 'Choisissez vos variétés.',
  h1b: 'Nous les postons chez vous.',
  intro: 'Chaque cartouche arrive pré-ensemencée et scellée — glissez-la dans le module et les graines se réveillent seules. Rien à doser, rien à mélanger, pas de terreau à acheter. Mélangez les variétés : elles vont toutes dans le même emplacement.',
  perCartridge: 'par cartouche, TTC',
  minimum: (n) => `Minimum ${n} cartouches`,
  postageFrom: (n) => `Envoi à partir de 7 € — offert dès ${n} cartouches au Luxembourg`,

  moduleLabel: 'Besoin du module aussi ?',
  moduleAdd: 'Ajouter',
  moduleAdded: 'Dans votre commande',
  moduleFreePost: 'envoi en sus',

  varietiesLabel: 'Les variétés',
  colVariety: 'Variété',
  colReady: 'Prête en',
  colYield: 'Rendement env.',
  colQty: 'Cartouches',
  dayShort: 'j',
  estimatedNote:
    'Les rendements sont indicatifs. Ils varient selon le lot de graines, l’eau, les conditions de votre cuisine et le temps que vous laissez avant de couper.',

  yourOrder: 'Votre commande',
  nothingYet: (n) => `Rien de choisi pour l’instant. Prenez au moins ${n} cartouches — c’est une charge complète de M30.`,
  cartridgesWord: 'cartouches',
  postage: 'Envoi',
  postingTo: 'Envoi vers',
  total: 'Total',
  inclVat: 'TTC',
  free: 'Offert',
  notAvailable: 'indisponible',
  nudge: (a) => `Encore ${a} et l’envoi est pour nous.`,
  continueBtn: 'Continuer',
  addMore: (n) => `Ajouter ${n} de plus`,
  payNote: 'Le paiement est traité par Revolut. Nous ne voyons ni ne conservons vos données de carte.',

  detailsTitle: 'Où devons-nous les envoyer ?',
  detailsSubtitle: 'Nous expédions dans l’Union européenne.',
  fName: 'Nom complet',
  fEmail: 'E-mail',
  fPhone: 'Téléphone',
  fPhoneHint: '— facultatif, pour le livreur',
  fStreet: 'Rue et numéro',
  fExtra: 'Appartement, étage, code',
  fOptional: '— facultatif',
  fCity: 'Ville',
  fPostcode: 'Code postal',
  fCountry: 'Pays',
  fNote: 'Ce que nous devrions savoir',
  payBtn: 'Payer par carte',
  payingBtn: 'Redirection vers le paiement…',
  payFootnote: 'Vous serez dirigé vers la page de paiement sécurisée de Revolut, puis ramené ici avec votre numéro de commande.',
  postageTo: (c) => `Envoi — colis suivi vers ${c}`,
  postageIsland: (l) => `Envoi — tarif îles, ${l}`,
  postageOnUs: 'Envoi — offert',
  blockedNote: (l) => `Nous ne pouvons pas expédier vers ${l} depuis cette page — ce territoire est hors du territoire douanier de l’UE et le colis exige des formalités d’exportation. Écrivez à i@fitotech.lu et nous nous en occuperons à la main.`,
  islandNote: (l) => `L’envoi vers ${l} est facturé au tarif îles — c’est ce qui s’affiche ci-dessus.`,
  errMinimum: (n) => `La commande minimum est de ${n} cartouches.`,

  okTitle: 'Merci — votre commande est en route.',
  okText: 'Nous scellons vos cartouches fraîches et les postons sous deux jours ouvrés. La confirmation est dans votre boîte mail.',
  pendingTitle: 'Votre commande attend le paiement.',
  pendingText: 'Nous avons enregistré votre commande mais aucun paiement ne nous est parvenu. Si vous avez fermé la page de paiement trop tôt, écrivez-nous et nous enverrons un nouveau lien.',
  notFoundTitle: 'Nous ne trouvons pas cette commande',
  notFoundText: 'Le lien est peut-être incomplet. Si vous venez de payer, votre e-mail de confirmation contient le bon lien — ou écrivez-nous et nous la retrouverons.',
  orderNumber: 'Numéro de commande',
  statusPaid: 'Payée',
  statusPending: 'En attente de paiement',
  postageLine: 'Envoi — colis suivi',
  summaryLine: (u, v) => `${u} cartouches · dont ${v} de TVA`,
  shipTo: 'Envoi à',
  orderMore: 'Commander encore',
  writeUs: 'Écrivez-nous',
  backToShop: 'Retour aux cartouches',

  addToBasket: 'Ajouter au panier',
  inBasket: 'Dans votre panier',
  toCheckout: 'Passer la commande',
  subtotal: 'Sous-total',
  postageAtCheckout: 'L’envoi est calculé à la commande, une fois la destination connue.',
  basketTitle: 'Votre panier',
  deviceFor: "Commande pour votre module",
  deviceNote: "Cette commande sera rattachée à ce module — vous la retrouverez sur la page du module.",
  deviceRemove: "Pas ce module",
  deviceOrdered: "Commandé pour le module",
  basketEmpty: 'Votre panier est vide.',
  basketEmptyCta: 'Voir les cartouches',
  remove: 'Retirer',
  keepShopping: 'Continuer mes achats',
  moduleBuyTitle: 'Acheter le M30 Home',
  moduleBuyText: 'Le module, livré chez vous. Ajoutez des cartouches à la même commande et tout voyage ensemble.',
};

const nl: CartridgesUI = {
  title: 'Cartridges bestellen',
  meta: 'Voorgezaaide Fitotech-cartridges, 15 × 10 cm — kies uw variëteiten en wij sturen ze per post.',
  badge: 'Cartridges · 15 × 10 cm',
  h1: 'Kies uw variëteiten.',
  h1b: 'Wij sturen ze naar u toe.',
  intro: 'Elke cartridge komt voorgezaaid en verzegeld — in de module leggen, en de zaden ontwaken vanzelf. Niets afmeten, niets mengen, geen aarde kopen. Combineer vrij: alle variëteiten passen in dezelfde plaats.',
  perCartridge: 'per cartridge, incl. btw',
  minimum: (n) => `Minimaal ${n} cartridges`,
  postageFrom: (n) => `Verzending vanaf €7 — gratis vanaf ${n} cartridges in Luxemburg`,

  moduleLabel: 'Ook de module nodig?',
  moduleAdd: 'Toevoegen',
  moduleAdded: 'In uw bestelling',
  moduleFreePost: 'verzending komt erbij',

  varietiesLabel: 'De variëteiten',
  colVariety: 'Variëteit',
  colReady: 'Klaar in',
  colYield: 'Opbrengst ca.',
  colQty: 'Cartridges',
  dayShort: 'd',
  estimatedNote:
    'De opbrengsten zijn bij benadering. Ze variëren met de zaadpartij, het water, de omstandigheden in uw keuken en hoelang u wacht met snijden.',

  yourOrder: 'Uw bestelling',
  nothingYet: (n) => `Nog niets gekozen. Neem er minstens ${n} — dat is één volle lading voor een M30.`,
  cartridgesWord: 'cartridges',
  postage: 'Verzending',
  postingTo: 'Verzenden naar',
  total: 'Totaal',
  inclVat: 'incl. btw',
  free: 'Gratis',
  notAvailable: 'niet beschikbaar',
  nudge: (a) => `Nog ${a} en de verzending is van ons.`,
  continueBtn: 'Verder',
  addMore: (n) => `Nog ${n} toevoegen`,
  payNote: 'De betaling verloopt via Revolut. Wij zien of bewaren uw kaartgegevens nooit.',

  detailsTitle: 'Waar sturen we ze heen?',
  detailsSubtitle: 'Wij verzenden binnen de EU.',
  fName: 'Volledige naam',
  fEmail: 'E-mail',
  fPhone: 'Telefoon',
  fPhoneHint: '— optioneel, voor de bezorger',
  fStreet: 'Straat en nummer',
  fExtra: 'Appartement, verdieping, deurcode',
  fOptional: '— optioneel',
  fCity: 'Plaats',
  fPostcode: 'Postcode',
  fCountry: 'Land',
  fNote: 'Wat we moeten weten',
  payBtn: 'Betalen met kaart',
  payingBtn: 'U wordt doorgestuurd…',
  payFootnote: 'U gaat naar de beveiligde betaalpagina van Revolut en komt daarna hier terug met uw bestelnummer.',
  postageTo: (c) => `Verzending — volgbaar pakket naar ${c}`,
  postageIsland: (l) => `Verzending — eilandtarief, ${l}`,
  postageOnUs: 'Verzending — van ons',
  blockedNote: (l) => `Naar ${l} kunnen wij vanaf deze pagina niet verzenden — dat gebied ligt buiten het douanegebied van de EU en het pakket vereist uitvoerpapieren. Schrijf naar i@fitotech.lu, dan regelen wij het met de hand.`,
  islandNote: (l) => `Verzending naar ${l} wordt tegen het eilandtarief berekend — dat ziet u hierboven.`,
  errMinimum: (n) => `De minimumbestelling is ${n} cartridges.`,

  okTitle: 'Dank u — uw bestelling is onderweg.',
  okText: 'Wij verzegelen uw cartridges vers en versturen ze binnen twee werkdagen. De bevestiging staat in uw inbox.',
  pendingTitle: 'Uw bestelling wacht op betaling.',
  pendingText: 'Wij hebben uw bestelling bewaard, maar er is nog geen betaling binnen. Als u de betaalpagina te vroeg sloot, schrijf ons dan — wij sturen een nieuwe link.',
  notFoundTitle: 'Wij kunnen die bestelling niet vinden',
  notFoundText: 'De link is mogelijk onvolledig. Hebt u net betaald, dan staat de juiste link in uw bevestigingsmail — of schrijf ons, dan zoeken wij hem op.',
  orderNumber: 'Bestelnummer',
  statusPaid: 'Betaald',
  statusPending: 'Wacht op betaling',
  postageLine: 'Verzending — volgbaar pakket',
  summaryLine: (u, v) => `${u} cartridges · incl. ${v} btw`,
  shipTo: 'Verzenden naar',
  orderMore: 'Meer bestellen',
  writeUs: 'Schrijf ons',
  backToShop: 'Terug naar de cartridges',

  addToBasket: 'In winkelwagen',
  inBasket: 'In uw winkelwagen',
  toCheckout: 'Naar de kassa',
  subtotal: 'Subtotaal',
  postageAtCheckout: 'De verzending wordt bij de kassa berekend, zodra de bestemming bekend is.',
  basketTitle: 'Uw winkelwagen',
  deviceFor: "Bestelling voor uw module",
  deviceNote: "Deze bestelling wordt aan deze module gekoppeld — u vindt ze terug op de pagina van de module.",
  deviceRemove: "Niet deze module",
  deviceOrdered: "Besteld voor module",
  basketEmpty: 'Uw winkelwagen is leeg.',
  basketEmptyCta: 'Bekijk de cartridges',
  remove: 'Verwijderen',
  keepShopping: 'Verder winkelen',
  moduleBuyTitle: 'M30 Home kopen',
  moduleBuyText: 'De module, thuisbezorgd. Voeg cartridges toe aan dezelfde bestelling, dan reizen ze samen.',
};

const ui = { en, de, fr, nl };

export function cartridgesUI(lang: Lang): CartridgesUI {
  return ui[lang] ?? ui.en;
}
