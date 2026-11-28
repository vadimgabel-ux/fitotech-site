import type { Lang } from './translations';

// M30 — the home module. Content kept separate from translations.ts for readability.

const en = {
  title: "Fitotech M30",
  tagline: "Fresh greens growing in your kitchen, all year round.",
  meta: "Fitotech M30 — a compact microgreens garden for the home. Pre-seeded cartridges arrive by post, you slide one in and cut fresh greens a week later. Four cartridges at a time.",

  hero: {
    badge: "For the home · Made in Luxembourg",
    h1: "A living garden",
    h1b: "in your kitchen.",
    text: "The M30 grows microgreens on your kitchen counter, all year round. Slide in a cartridge, and a week later you are cutting your own greens straight onto the plate. Watching them come up turns out to be half the pleasure — the other half arrives at dinner.",
    points: [
      "Slide in a cartridge — that is the whole setup",
      "Something fresh to cut every week",
      "Handsome enough to leave on the counter",
    ],
    priceLine: "€300 · incl. VAT, cartridges €3.82 each, posted to your door",
    ctaPrimary: "Request the M30",
    ctaSecondary: "See how it works",
  },

  stats: [
    { value: "40 × 30 cm", label: "Stands on a kitchen counter" },
    { value: "4", label: "Cartridges at once" },
    { value: "7–12 days", label: "Most varieties, cartridge to harvest" },
    { value: "~9 W", label: "Per level — less than a light bulb" },
  ],

  about: {
    label: "What the M30 is",
    title: "The shortest distance between growing and eating.",
    text1: "Most greens are cut days before you ever see them, travel in a lorry and lose their flavour somewhere along the way. The M30 removes all of that. It stands on your counter under its own light, and the greens are still growing at the moment you cut them.",
    text2: "It is designed to live in a kitchen rather than hide in one: a black powder-coated frame, a walnut-finish base and clear panels on four sides. Something you want on the counter, not a machine you have to put away.",
  },

  cartridge: {
    label: "The cartridge",
    title: "Everything is already inside.",
    text: "The cartridge is our own development, and it is really the whole product. Seeds, growing substrate and nutrition are sealed inside in the right amounts, dry and ready. You do not plant anything, measure anything or mix anything.",
    items: [
      {
        title: "The seeds are already sown",
        text: "Every cartridge leaves our Luxembourg production with the seed, the substrate and the nutrition already in place. You slide it in — that is the planting done.",
      },
      {
        title: "It comes in the post",
        text: "Cartridges are dry and light, so they travel by ordinary post and fit through the letterbox. No delivery window to wait at home for, no cold chain, no trip to the shop.",
      },
      {
        title: "It keeps in the cupboard",
        text: "Dry seed waits. Keep a few cartridges on a shelf and start the next one the day you cut the last, so the greens never run out.",
      },
      {
        title: "A new variety every week",
        text: "All cartridges share one format, so you change crop at every harvest. Pea shoots this week, red radish the next, without changing anything on the module.",
      },
    ],
  },

  how: {
    label: "How it works",
    title: "Three steps, and the third one is dinner.",
    steps: [
      { num: "01", title: "Slide in the cartridge", text: "It drops into place in a few seconds. Nothing to prepare, nothing to plant, nothing to clean up." },
      { num: "02", title: "Fill the water once", text: "Fill the reservoir and switch it on. The light and the irrigation run the whole cycle by themselves." },
      { num: "03", title: "Cut what you need", text: "Most varieties are ready in seven to twelve days; cress is quicker, coriander and basil take longer. Cut over several days, then slide in the next cartridge." },
    ],
  },

  slots: {
    label: "Four slots",
    title: "Four cartridges at once.",
    text: "The M30 holds four cartridges side by side on the same 40 × 30 cm. Four varieties growing together — or the same one started a week apart, so there is always a tray ready to cut.",
    items: [
      { title: "Four varieties at once", text: "Radish for bite, pea shoots for sweetness, broccoli for the children, basil for the pan — all growing together." },
      { title: "A harvest every week", text: "Start one cartridge a week and after the first month something is always ready. No gap, no glut." },
      { title: "One format, fourteen varieties", text: "Every cartridge is the same size and goes in any slot. Change what you grow at every harvest." },
    ],
  },

  gallery: {
    label: "The module",
    title: "Small enough for the counter, alive enough to notice.",
  },

  grow: {
    label: "What you can grow",
    title: "One cartridge format, fourteen varieties.",
    text: "Red and green radish, pea shoots, sunflower, broccoli, kohlrabi, mustard, coriander, garden cress, basil, borage and seasonal varieties. Order the ones your family actually eats — they all fit the same module.",
  },

  specs: {
    label: "Specification",
    title: "The short version.",
    items: [
      { label: "Price", value: "€300 — one-cartridge model, incl. VAT" },
      { label: "Cartridges", value: "€3.82 each incl. VAT, posted to your door" },
      { label: "Counter footprint", value: "40 × 30 cm" },
      { label: "Cartridge slots", value: "4" },
      { label: "Harvest", value: "5–25 days depending on variety — most in 7–12" },
      { label: "Power", value: "about 9 W per level · 220 V" },
      { label: "Irrigation", value: "Pump with Venturi injector, one fill of the reservoir" },
      { label: "Lighting", value: "Full-spectrum LED" },
      { label: "Cartridge delivery", value: "By post, to your door" },
      { label: "Warranty", value: "24 months" },
    ],
  },

  faq: {
    label: "Questions",
    title: "The things people ask us first.",
    items: [
      {
        q: "Do I need a bright window?",
        a: "No. The M30 has its own full-spectrum LED, so it works in a dark corner of the kitchen and in the middle of a Luxembourg winter exactly as it does in July.",
      },
      {
        q: "Do I need to know anything about plants?",
        a: "No. The seeds, the substrate and the nutrition are inside the cartridge. You fill the water, and the light and irrigation run themselves. The only decision left to you is when to cut.",
      },
      {
        q: "How do I get new cartridges?",
        a: "We post them. Tell us which varieties you want and how often, and they arrive dry at your door, ready to go on the shelf until you need them.",
      },
      {
        q: "How long does it take from cartridge to plate?",
        a: "Most varieties take seven to twelve days. Garden cress is the quickest at five to eight; coriander and basil are the slow ones and can take three weeks. The variety list gives the figure for each. You then cut from the same tray over several days.",
      },
      {
        q: "What is the difference from the M60?",
        a: "The M60 is the restaurant version: two cartridges, a larger footprint and the option to stack up to five modules. The M30 is the one made for a home kitchen.",
        link: "See the M60",
      },
    ],
  },

  form: {
    label: "Questions",
    title: "Anything you want to ask first?",
    text: "The M30 and the cartridges are in the shop — price shown, card accepted, posted to your door. If something is unclear before you order, ask here.",
    name: "Your name",
    email: "Email",
    phone: "Phone (optional)",
    city: "City (optional)",
    note: "Anything you would like to know — varieties, delivery, anything else",
    submit: "Send the question",
    sending: "Sending…",
    success: "Thank you — your question is with us. We will come back to you within 24 hours.",
    error: "Something went wrong. Please check your name and email and try again.",
    privacy: "We use your details only to answer your question.",
  },

  cta: {
    title: "Fresh greens, all winter.",
    text: "The M30 is made in Luxembourg and ships with its first cartridges. Order it in the shop, or ask us anything first.",
    button: "Buy the M30",
  },
};

const de = {
  title: "Fitotech M30",
  tagline: "Frisches Grün, das in Ihrer Küche wächst — das ganze Jahr.",
  meta: "Fitotech M30 — ein kompakter Microgreens-Garten für zu Hause. Die vorgesäten Kartuschen kommen mit der Post, Sie schieben eine ein und ernten eine Woche später. Vier Kartuschen gleichzeitig.",

  hero: {
    badge: "Für zu Hause · Made in Luxembourg",
    h1: "Ein lebendiger Garten",
    h1b: "in Ihrer Küche.",
    text: "Der M30 zieht Microgreens auf Ihrer Arbeitsplatte, das ganze Jahr über. Kartusche einschieben — und eine Woche später schneiden Sie Ihr eigenes Grün direkt auf den Teller. Beim Zusehen, wie alles hochkommt, liegt die halbe Freude; die andere kommt beim Essen.",
    points: [
      "Kartusche einschieben — mehr ist nicht einzurichten",
      "Jede Woche etwas Frisches zum Schneiden",
      "Schön genug, um stehen zu bleiben",
    ],
    priceLine: "300 € · inkl. MwSt., Kartuschen je 3,82 €, per Post zu Ihnen",
    ctaPrimary: "M30 anfragen",
    ctaSecondary: "So funktioniert es",
  },

  stats: [
    { value: "40 × 30 cm", label: "Steht auf der Arbeitsplatte" },
    { value: "4", label: "Kartuschen gleichzeitig" },
    { value: "7–12 Tage", label: "Die meisten Sorten, Kartusche bis Ernte" },
    { value: "~9 W", label: "Pro Ebene — weniger als eine Glühbirne" },
  ],

  about: {
    label: "Was der M30 ist",
    title: "Der kürzeste Weg vom Wachsen zum Essen.",
    text1: "Das meiste Grün wird Tage geschnitten, bevor Sie es überhaupt sehen, fährt im Lastwagen mit und verliert unterwegs seinen Geschmack. Der M30 nimmt all das heraus. Er steht unter eigenem Licht auf Ihrer Arbeitsplatte, und das Grün wächst noch in dem Moment, in dem Sie es schneiden.",
    text2: "Er ist dafür gemacht, in einer Küche zu stehen, nicht sich darin zu verstecken: pulverbeschichteter schwarzer Rahmen, Sockel in Nussbaum-Optik, klare Scheiben auf vier Seiten. Etwas, das man auf der Arbeitsplatte haben will, und kein Gerät, das man wegräumt.",
  },

  cartridge: {
    label: "Die Kartusche",
    title: "Alles ist schon drin.",
    text: "Die Kartusche ist unsere eigene Entwicklung — und eigentlich das ganze Produkt. Saatgut, Substrat und Nährstoffe sind in der richtigen Menge eingeschlossen, trocken und fertig. Sie pflanzen nichts, messen nichts und mischen nichts an.",
    items: [
      {
        title: "Das Saatgut ist bereits gesät",
        text: "Jede Kartusche verlässt unsere Produktion in Luxemburg mit Saatgut, Substrat und Nährstoffen an Ort und Stelle. Sie schieben sie ein — damit ist gepflanzt.",
      },
      {
        title: "Sie kommt mit der Post",
        text: "Kartuschen sind trocken und leicht, sie reisen also mit der normalen Post und passen durch den Briefkasten. Kein Lieferfenster, keine Kühlkette, kein Weg zum Laden.",
      },
      {
        title: "Sie hält sich im Schrank",
        text: "Trockenes Saatgut wartet. Legen Sie ein paar Kartuschen ins Regal und starten Sie die nächste an dem Tag, an dem Sie die letzte abernten — so geht das Grün nie aus.",
      },
      {
        title: "Jede Woche eine neue Sorte",
        text: "Alle Kartuschen haben dasselbe Format, Sie wechseln die Kultur also bei jeder Ernte. Diese Woche Erbsensprossen, nächste Woche roter Rettich — ohne am Modul etwas zu ändern.",
      },
    ],
  },

  how: {
    label: "So funktioniert es",
    title: "Drei Schritte — und der dritte ist das Abendessen.",
    steps: [
      { num: "01", title: "Kartusche einschieben", text: "Sie sitzt in wenigen Sekunden. Nichts vorzubereiten, nichts zu pflanzen, nichts aufzuräumen." },
      { num: "02", title: "Einmal Wasser einfüllen", text: "Tank füllen und einschalten. Licht und Bewässerung laufen den ganzen Zyklus von allein." },
      { num: "03", title: "Schneiden, was Sie brauchen", text: "Die meisten Sorten sind in sieben bis zwölf Tagen so weit; Kresse geht schneller, Koriander und Basilikum brauchen länger. Schneiden Sie über mehrere Tage und schieben Sie dann die nächste Kartusche ein." },
    ],
  },

  slots: {
    label: "Vier Plätze",
    title: "Vier Kartuschen gleichzeitig.",
    text: "Der M30 nimmt vier Kartuschen nebeneinander auf denselben 40 × 30 cm. Vier Sorten gleichzeitig — oder dieselbe Sorte im Wochenabstand gestartet, damit immer eine Schale erntereif ist.",
    items: [
      { title: "Vier Sorten gleichzeitig", text: "Rettich für die Schärfe, Erbsensprossen für die Süße, Brokkoli für die Kinder, Basilikum für die Pfanne — alles zusammen." },
      { title: "Jede Woche Ernte", text: "Starten Sie eine Kartusche pro Woche: Nach dem ersten Monat ist immer etwas fertig. Keine Lücke, kein Überfluss." },
      { title: "Ein Format, vierzehn Sorten", text: "Jede Kartusche hat dasselbe Maß und passt in jeden Platz. Wechseln Sie bei jeder Ernte." },
    ],
  },

  gallery: {
    label: "Das Modul",
    title: "Klein genug für die Arbeitsplatte, lebendig genug, dass man hinsieht.",
  },

  grow: {
    label: "Was Sie anbauen können",
    title: "Ein Kartuschenformat, vierzehn Sorten.",
    text: "Roter und grüner Rettich, Erbsensprossen, Sonnenblume, Brokkoli, Kohlrabi, Senf, Koriander, Gartenkresse, Basilikum, Borretsch und saisonale Sorten. Bestellen Sie das, was Ihre Familie wirklich isst — alles passt in dasselbe Modul.",
  },

  specs: {
    label: "Technische Daten",
    title: "Die Kurzfassung.",
    items: [
      { label: "Preis", value: "300 € — Modell mit einer Kartusche, inkl. MwSt." },
      { label: "Kartuschen", value: "je 3,82 € inkl. MwSt., per Post zu Ihnen" },
      { label: "Stellfläche", value: "40 × 30 cm" },
      { label: "Kartuschenplätze", value: "4" },
      { label: "Ernte", value: "5–25 Tage je nach Sorte — die meisten in 7–12" },
      { label: "Leistung", value: "etwa 9 W pro Ebene · 220 V" },
      { label: "Bewässerung", value: "Pumpe mit Venturi-Injektor, eine Tankfüllung" },
      { label: "Beleuchtung", value: "Vollspektrum-LED" },
      { label: "Kartuschen-Lieferung", value: "Per Post nach Hause" },
      { label: "Garantie", value: "24 Monate" },
    ],
  },

  faq: {
    label: "Fragen",
    title: "Was man uns zuerst fragt.",
    items: [
      {
        q: "Brauche ich ein helles Fenster?",
        a: "Nein. Der M30 hat seine eigene Vollspektrum-LED und arbeitet in einer dunklen Küchenecke und mitten im luxemburgischen Winter genauso wie im Juli.",
      },
      {
        q: "Muss ich etwas über Pflanzen wissen?",
        a: "Nein. Saatgut, Substrat und Nährstoffe stecken in der Kartusche. Sie füllen Wasser ein, Licht und Bewässerung laufen von selbst. Die einzige Entscheidung, die Ihnen bleibt, ist der Zeitpunkt der Ernte.",
      },
      {
        q: "Wie bekomme ich neue Kartuschen?",
        a: "Wir schicken sie Ihnen. Sagen Sie uns, welche Sorten Sie möchten und wie oft — sie kommen trocken zu Ihnen nach Hause und warten im Regal, bis Sie sie brauchen.",
      },
      {
        q: "Wie lange dauert es von der Kartusche bis auf den Teller?",
        a: "Die meisten Sorten brauchen sieben bis zwölf Tage. Gartenkresse ist mit fünf bis acht Tagen die schnellste; Koriander und Basilikum sind die langsamen und können drei Wochen brauchen. In der Sortenliste steht der Wert für jede Sorte. Danach schneiden Sie über mehrere Tage aus derselben Schale.",
      },
      {
        q: "Was ist der Unterschied zum M60?",
        a: "Der M60 ist die Restaurant-Version: zwei Kartuschen, größere Stellfläche und bis zu fünf Module stapelbar. Der M30 ist der für die Küche zu Hause.",
        link: "Zum M60",
      },
    ],
  },

  form: {
    label: "Fragen",
    title: "Möchten Sie vorher etwas wissen?",
    text: "Der M30 und die Kartuschen sind im Shop — Preis sichtbar, Kartenzahlung, Versand nach Hause. Wenn vor der Bestellung etwas unklar ist, fragen Sie hier.",
    name: "Ihr Name",
    email: "E-Mail",
    phone: "Telefon (optional)",
    city: "Ort (optional)",
    note: "Was möchten Sie wissen — Sorten, Lieferung, alles andere",
    submit: "Frage senden",
    sending: "Wird gesendet…",
    success: "Danke — Ihre Frage ist bei uns. Wir melden uns innerhalb von 24 Stunden.",
    error: "Etwas ist schiefgelaufen. Bitte prüfen Sie Name und E-Mail und versuchen Sie es erneut.",
    privacy: "Wir verwenden Ihre Daten ausschließlich zur Beantwortung Ihrer Frage.",
  },

  cta: {
    title: "Frisches Grün, den ganzen Winter.",
    text: "Der M30 wird in Luxemburg gebaut und kommt mit seinen ersten Kartuschen. Bestellen Sie ihn im Shop — oder fragen Sie uns vorher alles, was Sie wissen möchten.",
    button: "M30 kaufen",
  },
};

const fr = {
  title: "Fitotech M30",
  tagline: "Des pousses fraîches qui poussent dans votre cuisine, toute l'année.",
  meta: "Fitotech M30 — un jardin de micropousses compact pour la maison. Les cartouches pré-semées arrivent par la poste, vous en glissez une et vous récoltez une semaine plus tard. Quatre cartouches à la fois.",

  hero: {
    badge: "Pour la maison · Made in Luxembourg",
    h1: "Un jardin vivant",
    h1b: "dans votre cuisine.",
    text: "Le M30 fait pousser des micropousses sur votre plan de travail, toute l'année. Vous glissez une cartouche et, une semaine plus tard, vous coupez vos propres pousses directement dans l'assiette. Les regarder lever est la moitié du plaisir ; l'autre arrive à table.",
    points: [
      "Glisser une cartouche : toute l'installation tient là",
      "Quelque chose de frais à couper chaque semaine",
      "Assez beau pour rester sur le plan de travail",
    ],
    priceLine: "300 € · TTC, cartouches 3,82 € pièce, livrées par la poste",
    ctaPrimary: "Demander le M30",
    ctaSecondary: "Voir comment ça marche",
  },

  stats: [
    { value: "40 × 30 cm", label: "Tient sur un plan de travail" },
    { value: "4", label: "Cartouches à la fois" },
    { value: "7–12 jours", label: "La plupart des variétés, de la cartouche à la récolte" },
    { value: "~9 W", label: "Par niveau — moins qu'une ampoule" },
  ],

  about: {
    label: "Ce qu'est le M30",
    title: "Le plus court chemin entre la pousse et l'assiette.",
    text1: "La plupart des pousses sont coupées plusieurs jours avant que vous ne les voyiez, voyagent en camion et perdent leur goût en route. Le M30 supprime tout cela. Il est posé sur votre plan de travail, sous sa propre lumière, et les pousses sont encore en train de pousser au moment où vous les coupez.",
    text2: "Il est conçu pour vivre dans une cuisine, pas pour s'y cacher : cadre noir thermolaqué, socle finition noyer, parois claires sur quatre côtés. Quelque chose que l'on a envie de laisser sorti, pas un appareil que l'on range.",
  },

  cartridge: {
    label: "La cartouche",
    title: "Tout est déjà à l'intérieur.",
    text: "La cartouche est notre propre développement, et c'est en réalité tout le produit. Graines, substrat et nutrition sont scellés à l'intérieur dans les bonnes quantités, au sec et prêts à l'emploi. Vous ne plantez rien, ne mesurez rien, ne mélangez rien.",
    items: [
      {
        title: "Les graines sont déjà semées",
        text: "Chaque cartouche quitte notre production luxembourgeoise avec la graine, le substrat et la nutrition déjà en place. Vous la glissez — la plantation est faite.",
      },
      {
        title: "Elle arrive par la poste",
        text: "Les cartouches sont sèches et légères : elles voyagent par courrier ordinaire et passent dans la boîte aux lettres. Pas de créneau de livraison à attendre, pas de chaîne du froid, pas de déplacement en magasin.",
      },
      {
        title: "Elle se garde dans le placard",
        text: "Une graine sèche attend. Gardez quelques cartouches sur une étagère et lancez la suivante le jour où vous coupez la dernière : vous n'êtes jamais à court.",
      },
      {
        title: "Une nouvelle variété chaque semaine",
        text: "Toutes les cartouches ont le même format : vous changez de culture à chaque récolte. Pousses de pois cette semaine, radis rouge la suivante, sans rien modifier sur le module.",
      },
    ],
  },

  how: {
    label: "Comment ça marche",
    title: "Trois gestes, et le troisième est le dîner.",
    steps: [
      { num: "01", title: "Glissez la cartouche", text: "Elle se met en place en quelques secondes. Rien à préparer, rien à planter, rien à nettoyer." },
      { num: "02", title: "Remplissez l'eau une fois", text: "Remplissez le réservoir et allumez. La lumière et l'irrigation tournent seules pendant tout le cycle." },
      { num: "03", title: "Coupez ce qu'il vous faut", text: "La plupart des variétés sont prêtes en sept à douze jours ; le cresson est plus rapide, la coriandre et le basilic prennent plus de temps. Vous coupez sur plusieurs jours, puis vous glissez la cartouche suivante." },
    ],
  },

  slots: {
    label: "Quatre emplacements",
    title: "Quatre cartouches à la fois.",
    text: "Le M30 accueille quatre cartouches côte à côte sur les mêmes 40 × 30 cm. Quatre variétés ensemble — ou la même lancée à une semaine d’écart, pour avoir toujours un plateau prêt à couper.",
    items: [
      { title: "Quatre variétés à la fois", text: "Du radis pour le mordant, des pousses de pois pour la douceur, du brocoli pour les enfants, du basilic pour la poêle — tout ensemble." },
      { title: "Une récolte chaque semaine", text: "Lancez une cartouche par semaine : après le premier mois, il y a toujours quelque chose de prêt. Ni creux, ni surplus." },
      { title: "Un format, quatorze variétés", text: "Chaque cartouche a la même taille et va dans n’importe quel emplacement. Changez à chaque récolte." },
    ],
  },

  gallery: {
    label: "Le module",
    title: "Assez petit pour le plan de travail, assez vivant pour qu'on le regarde.",
  },

  grow: {
    label: "Ce que vous pouvez cultiver",
    title: "Un format de cartouche, quatorze variétés.",
    text: "Radis rouge et vert, pousses de pois, tournesol, brocoli, chou-rave, moutarde, coriandre, cresson alénois, basilic, bourrache et variétés de saison. Commandez celles que votre famille mange vraiment — elles tiennent toutes dans le même module.",
  },

  specs: {
    label: "Caractéristiques",
    title: "La version courte.",
    items: [
      { label: "Prix", value: "300 € — modèle à une cartouche, TTC" },
      { label: "Cartouches", value: "3,82 € pièce TTC, livrées par la poste" },
      { label: "Emprise au sol", value: "40 × 30 cm" },
      { label: "Emplacements", value: "4" },
      { label: "Récolte", value: "5–25 jours selon la variété — la plupart en 7–12" },
      { label: "Puissance", value: "environ 9 W par niveau · 220 V" },
      { label: "Irrigation", value: "Pompe à injecteur Venturi, un remplissage du réservoir" },
      { label: "Éclairage", value: "LED spectre complet" },
      { label: "Livraison des cartouches", value: "Par la poste, à domicile" },
      { label: "Garantie", value: "24 mois" },
    ],
  },

  faq: {
    label: "Questions",
    title: "Ce que l'on nous demande en premier.",
    items: [
      {
        q: "Faut-il une fenêtre bien exposée ?",
        a: "Non. Le M30 a sa propre LED à spectre complet : il fonctionne dans un coin sombre de la cuisine et en plein hiver luxembourgeois exactement comme en juillet.",
      },
      {
        q: "Faut-il s'y connaître en plantes ?",
        a: "Non. Les graines, le substrat et la nutrition sont dans la cartouche. Vous remplissez l'eau, la lumière et l'irrigation font le reste. La seule décision qui vous reste, c'est le moment de couper.",
      },
      {
        q: "Comment obtenir de nouvelles cartouches ?",
        a: "Nous vous les envoyons. Dites-nous quelles variétés vous voulez et à quelle fréquence : elles arrivent au sec chez vous et attendent sur l'étagère.",
      },
      {
        q: "Combien de temps entre la cartouche et l'assiette ?",
        a: "La plupart des variétés demandent sept à douze jours. Le cresson est le plus rapide, en cinq à huit jours ; la coriandre et le basilic sont les plus lents et peuvent prendre trois semaines. La liste des variétés donne le chiffre pour chacune. Vous coupez ensuite dans le même bac sur plusieurs jours.",
      },
      {
        q: "Quelle différence avec le M60 ?",
        a: "Le M60 est la version restaurant : deux cartouches, une emprise plus grande et la possibilité d'empiler jusqu'à cinq modules. Le M30 est celui conçu pour une cuisine de maison.",
        link: "Voir le M60",
      },
    ],
  },

  form: {
    label: "Questions",
    title: "Une question avant de commander ?",
    text: "Le M30 et les cartouches sont dans la boutique — prix affiché, paiement par carte, livraison à domicile. Si quelque chose reste flou avant de commander, posez votre question ici.",
    name: "Votre nom",
    email: "E-mail",
    phone: "Téléphone (facultatif)",
    city: "Ville (facultatif)",
    note: "Ce que vous aimeriez savoir — variétés, livraison, autre chose",
    submit: "Envoyer la question",
    sending: "Envoi…",
    success: "Merci — votre question nous est bien parvenue. Nous revenons vers vous sous 24 heures.",
    error: "Une erreur s'est produite. Vérifiez votre nom et votre e-mail, puis réessayez.",
    privacy: "Nous utilisons vos coordonnées uniquement pour répondre à votre question.",
  },

  cta: {
    title: "Des pousses fraîches, tout l'hiver.",
    text: "Le M30 est fabriqué au Luxembourg et livré avec ses premières cartouches. Commandez-le dans la boutique, ou posez-nous vos questions avant.",
    button: "Acheter le M30",
  },
};

const nl = {
  title: "Fitotech M30",
  tagline: "Verse groente die in uw keuken groeit, het hele jaar door.",
  meta: "Fitotech M30 — een compacte microgroenten-tuin voor thuis. De voorgezaaide cartridges komen met de post, u schuift er één in en oogst een week later. Vier cartridges tegelijk.",

  hero: {
    badge: "Voor thuis · Made in Luxembourg",
    h1: "Een levende tuin",
    h1b: "in uw keuken.",
    text: "De M30 kweekt microgroenten op uw aanrecht, het hele jaar door. U schuift een cartridge in en een week later snijdt u uw eigen groen rechtstreeks op het bord. Het opkomen zien is de helft van het plezier; de andere helft komt aan tafel.",
    points: [
      "Cartridge inschuiven — meer is er niet in te stellen",
      "Elke week iets vers om te snijden",
      "Mooi genoeg om te laten staan",
    ],
    priceLine: "€300 · incl. btw, cartridges €3,82 per stuk, thuisbezorgd per post",
    ctaPrimary: "M30 aanvragen",
    ctaSecondary: "Zo werkt het",
  },

  stats: [
    { value: "40 × 30 cm", label: "Staat op het aanrecht" },
    { value: "4", label: "Cartridges tegelijk" },
    { value: "7–12 dagen", label: "De meeste variëteiten, cartridge tot oogst" },
    { value: "~9 W", label: "Per niveau — minder dan een gloeilamp" },
  ],

  about: {
    label: "Wat de M30 is",
    title: "De kortste weg tussen groeien en eten.",
    text1: "De meeste groene blaadjes worden dagen gesneden voordat u ze ziet, reizen mee in een vrachtwagen en verliezen onderweg hun smaak. De M30 haalt dat er allemaal uit. Hij staat onder zijn eigen licht op uw aanrecht, en het groen groeit nog op het moment dat u het snijdt.",
    text2: "Hij is gemaakt om in een keuken te staan, niet om zich erin te verstoppen: zwart gepoedercoat frame, onderstuk in notenhoutlook en heldere panelen aan vier kanten. Iets wat u wilt laten staan, geen apparaat dat u opbergt.",
  },

  cartridge: {
    label: "De cartridge",
    title: "Alles zit er al in.",
    text: "De cartridge is onze eigen ontwikkeling en eigenlijk het hele product. Zaad, substraat en voeding zitten er in de juiste hoeveelheid droog en kant-en-klaar in. U plant niets, meet niets en mengt niets.",
    items: [
      {
        title: "Het zaad is al gezaaid",
        text: "Elke cartridge verlaat onze Luxemburgse productie met zaad, substraat en voeding al op hun plek. U schuift hem in — daarmee is het planten gedaan.",
      },
      {
        title: "Hij komt met de post",
        text: "Cartridges zijn droog en licht, dus ze gaan met de gewone post en passen door de brievenbus. Geen bezorgmoment om thuis op te wachten, geen koelketen, geen ritje naar de winkel.",
      },
      {
        title: "Hij blijft goed in de kast",
        text: "Droog zaad wacht. Bewaar een paar cartridges op een plank en start de volgende op de dag dat u de laatste oogst — zo raakt het groen nooit op.",
      },
      {
        title: "Elke week een andere variëteit",
        text: "Alle cartridges hebben hetzelfde formaat, dus u wisselt bij elke oogst van gewas. Deze week erwtenscheuten, volgende week rode radijs, zonder iets aan de module te veranderen.",
      },
    ],
  },

  how: {
    label: "Zo werkt het",
    title: "Drie handelingen, en de derde is het avondeten.",
    steps: [
      { num: "01", title: "Schuif de cartridge in", text: "Hij zit er in een paar seconden in. Niets voor te bereiden, niets te planten, niets op te ruimen." },
      { num: "02", title: "Vul één keer water bij", text: "Vul het reservoir en zet hem aan. Licht en irrigatie draaien de hele cyclus vanzelf." },
      { num: "03", title: "Snijd wat u nodig hebt", text: "De meeste variëteiten zijn in zeven tot twaalf dagen zover; tuinkers gaat sneller, koriander en basilicum duren langer. U snijdt over meerdere dagen en schuift daarna de volgende cartridge in." },
    ],
  },

  slots: {
    label: "Vier plaatsen",
    title: "Vier cartridges tegelijk.",
    text: "De M30 neemt vier cartridges naast elkaar op dezelfde 40 × 30 cm. Vier variëteiten samen — of dezelfde met een week ertussen gestart, zodat er altijd een bak klaar is om te snijden.",
    items: [
      { title: "Vier variëteiten tegelijk", text: "Radijs voor de bite, erwtenscheuten voor de zoetheid, broccoli voor de kinderen, basilicum voor de pan — alles samen." },
      { title: "Elke week oogst", text: "Start één cartridge per week: na de eerste maand is er altijd iets klaar. Geen gat, geen overschot." },
      { title: "Eén formaat, veertien variëteiten", text: "Elke cartridge heeft hetzelfde formaat en past in elke plaats. Wissel bij elke oogst." },
    ],
  },

  gallery: {
    label: "De module",
    title: "Klein genoeg voor het aanrecht, levend genoeg om naar te kijken.",
  },

  grow: {
    label: "Wat u kunt kweken",
    title: "Eén cartridgeformaat, veertien variëteiten.",
    text: "Rode en groene radijs, erwtenscheuten, zonnebloem, broccoli, koolrabi, mosterd, koriander, tuinkers, basilicum, bernagie en seizoensvariëteiten. Bestel wat uw gezin echt eet — alles past in dezelfde module.",
  },

  specs: {
    label: "Specificaties",
    title: "De korte versie.",
    items: [
      { label: "Prijs", value: "€300 — model met één cartridge, incl. btw" },
      { label: "Cartridges", value: "€3,82 per stuk incl. btw, thuisbezorgd per post" },
      { label: "Grondvlak", value: "40 × 30 cm" },
      { label: "Cartridgeplaatsen", value: "4" },
      { label: "Oogst", value: "5–25 dagen afhankelijk van de variëteit — de meeste in 7–12" },
      { label: "Vermogen", value: "ongeveer 9 W per niveau · 220 V" },
      { label: "Irrigatie", value: "Pomp met Venturi-injector, één keer reservoir vullen" },
      { label: "Verlichting", value: "Volspectrum-LED" },
      { label: "Levering cartridges", value: "Per post, thuisbezorgd" },
      { label: "Garantie", value: "24 maanden" },
    ],
  },

  faq: {
    label: "Vragen",
    title: "Wat men ons als eerste vraagt.",
    items: [
      {
        q: "Heb ik een licht raam nodig?",
        a: "Nee. De M30 heeft zijn eigen volspectrum-LED en werkt in een donkere hoek van de keuken en midden in de Luxemburgse winter precies zoals in juli.",
      },
      {
        q: "Moet ik iets van planten weten?",
        a: "Nee. Zaad, substraat en voeding zitten in de cartridge. U vult water bij, licht en irrigatie doen de rest. De enige beslissing die overblijft is wanneer u snijdt.",
      },
      {
        q: "Hoe kom ik aan nieuwe cartridges?",
        a: "Wij sturen ze op. Laat ons weten welke variëteiten u wilt en hoe vaak — ze komen droog bij u thuis en wachten op de plank tot u ze nodig hebt.",
      },
      {
        q: "Hoe lang duurt het van cartridge tot bord?",
        a: "De meeste variëteiten duren zeven tot twaalf dagen. Tuinkers is met vijf tot acht dagen de snelste; koriander en basilicum zijn de traagste en kunnen drie weken duren. De variëteitenlijst geeft het cijfer per soort. Daarna snijdt u over meerdere dagen uit dezelfde bak.",
      },
      {
        q: "Wat is het verschil met de M60?",
        a: "De M60 is de restaurantversie: twee cartridges, een groter grondvlak en de mogelijkheid om tot vijf modules te stapelen. De M30 is die voor de keuken thuis.",
        link: "Bekijk de M60",
      },
    ],
  },

  form: {
    label: "Vragen",
    title: "Nog iets wat u wilt weten?",
    text: "De M30 en de cartridges staan in de winkel — prijs zichtbaar, betalen met kaart, thuisbezorgd. Is er vóór uw bestelling iets onduidelijk, stel uw vraag hier.",
    name: "Uw naam",
    email: "E-mail",
    phone: "Telefoon (optioneel)",
    city: "Plaats (optioneel)",
    note: "Wat u graag wilt weten — variëteiten, levering, iets anders",
    submit: "Vraag versturen",
    sending: "Versturen…",
    success: "Dank u — uw vraag is bij ons. Wij komen binnen 24 uur bij u terug.",
    error: "Er ging iets mis. Controleer uw naam en e-mailadres en probeer het opnieuw.",
    privacy: "Wij gebruiken uw gegevens alleen om uw vraag te beantwoorden.",
  },

  cta: {
    title: "Vers groen, de hele winter.",
    text: "De M30 wordt in Luxemburg gemaakt en wordt met zijn eerste cartridges geleverd. Bestel hem in de winkel, of stel ons eerst uw vragen.",
    button: "M30 kopen",
  },
};

const content = { en, de, fr, nl };

export function m30(lang: Lang) {
  return content[lang] ?? content.en;
}
