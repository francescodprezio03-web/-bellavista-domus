import React, { useState, useEffect, useRef, useCallback } from "react";

/* ============================================================================
   BELLAVISTA DOMUS — sito vetrina per casa vacanze
   ----------------------------------------------------------------------------
   COME MODIFICARE QUESTO FILE (guida rapida)
   1) CONFIG.links        -> link di prenotazione Booking.com / Airbnb
   2) CONFIG.property      -> dati della struttura (nome, luogo, CIS/CIN, capienza)
   3) CONFIG.images        -> tutte le fotografie (oggi sono placeholder da Unsplash,
                               sostituiscile con gli URL delle tue foto reali)
   4) translations          -> tutti i testi del sito (it, en, fr, de, es, pl, hu)
   Tutto il resto è impaginazione/stile e non richiede modifiche per aggiornare
   i contenuti.

   NOTE SULLA REVISIONE v2
   - Corretto un bug di specificità CSS che rendeva illeggibili i pulsanti
     "Prenota su Booking.com / Airbnb" (testo scuro su sfondo scuro).
   - Rivista tipografia, spaziature, hero, CTA, sezione Caratteristiche,
     griglia de La Casa, header, footer e ritmo generale della pagina.

   NOTE SULLA REVISIONE v3 — GESTIONE FOTOGRAFIE
   - CONFIG.images non punta più a URL esterni (Unsplash): ogni voce è una
     stringa vuota "" pronta per essere sostituita con il percorso della
     tua fotografia reale (es. "/images/soggiorno.jpg" oppure un URL tuo).
   - Ogni slot fotografico passa ora attraverso il componente <PhotoSlot>:
     se il percorso è vuoto, o se l'immagine non riesce a caricarsi,
     mostra un placeholder elegante coerente con il design (mai l'icona
     di immagine rotta del browser). Proporzioni, dimensioni e
     composizione dello slot restano identiche in entrambi i casi, quindi
     inserire le foto reali in un secondo momento non richiede toccare
     il layout: basta compilare i percorsi in CONFIG.images.

   NOTE SULLA REVISIONE v4 — FOTOGRAFIE REALI
   - Inserite le fotografie reali di Bellavista Domus.

   NOTE SULLA REVISIONE v5 — PROGETTO PUBBLICABILE
   - Le fotografie sono ora file reali dentro /public/images (non più
     incorporate come base64 nel codice): il file è passato da ~9MB a
     meno di 50KB. Per sostituire una foto in futuro, basta rimpiazzare
     il file corrispondente in /public/images con lo stesso nome, oppure
     cambiare il percorso qui sotto in CONFIG.images.
   - I tag SEO (title, meta description, Open Graph, dati strutturati)
     sono ora nell'intestazione di index.html, dove i motori di ricerca
     e le anteprime social (WhatsApp, Facebook, Instagram) li leggono
     correttamente — vedi README.md per come aggiornarli.
   ============================================================================ */

/* ---------------------------------- CONFIG --------------------------------- */

const CONFIG = {
  links: {
    // Sostituisci questi due link con le pagine reali dell'annuncio
    booking: "https://www.booking.com/Share-UkSF6kA",
    airbnb: "https://www.airbnb.it/rooms/1741483445487016562?guests=1&adults=1&s=67&unique_share_id=8085d8d3-d20c-4f71-ae45-3fb61661bb88",
  },
  property: {
    name: "Bellavista Domus",
    locationLine: "Torre a Mare, Bari, Puglia",
    guests: 9,
    bedrooms: 4,
    bathrooms: 2,
    /* Due codici distinti, rilasciati da enti diversi. Nessuno dei due si
       ricava dall'altro: vanno copiati dai documenti originali.
       - CIS: Codice Identificativo di Struttura della Regione Puglia
         (L.R. 57/2018), obbligatorio in ogni annuncio dal 1° luglio 2020.
         In Puglia si chiama CIS, non CIR come in altre regioni.
       - CIN: Codice Identificativo Nazionale, dalla Banca Dati Strutture
         Ricettive del Ministero del Turismo. */
    cis: "BA07200691000078417",
    cin: "IT072006C200127710",
    email: "francescod.prezio03@icloud.com",
    phone: "+39 331 822 8563",
    // Riga della via, facoltativa: se resta vuota la scheda mostra solo
    // CAP, comune e provincia, e la mappa resta comunque precisa perché
    // punta alle coordinate qui sotto, non a un indirizzo scritto.
    street: "",
    postalCode: "70126",
    city: "Torre a Mare",
    province: "BA",
  },
  maps: {
    // Coordinate reali della struttura, lette dalla scheda Google Maps.
    // Le stesse vanno tenute allineate al blocco "geo" dei dati strutturati
    // in index.html: è da lì che Google capisce dove si trova la casa.
    lat: 41.0929646,
    lng: 16.9849044,
    // Link condivisibile alla scheda Google di Bellavista Domus: apre il
    // luogo registrato, con recensioni e foto, non un punto anonimo.
    placeUrl: "https://maps.app.goo.gl/jLEXjAeG8ijbvvFf6",
  },
  images: {
    // Ogni percorso punta a un file reale in /public/images. Per sostituire
    // una foto, cambia il file (stesso nome) oppure aggiorna il percorso qui.
    hero: "/images/hero-luce.jpg",
    intro: "/images/intro.jpg",
    // (la disposizione di ogni foto sta nel CSS, alla voce House)
    // ordine: living, bedroom, kitchen, bathroom, balcony, outdoor
    house: [
      { key: "living", url: "/images/casa-soggiorno.jpg" },
      { key: "bedroom", url: "/images/casa-camera.jpg" },
      { key: "kitchen", url: "/images/casa-cucina.jpg" },
      { key: "bathroom", url: "/images/casa-bagno.jpg" },
      { key: "balcony", url: "/images/hero-luce.jpg", position: "85% center" },
      { key: "outdoor", url: "/images/casa-spazi-esterni.jpg" },
      { key: "parking", url: "/images/casa-parcheggio.jpg" },
    ],
    // 9 foto: da computer la prima è grande (2 colonne x 2 righe) e le altre
    // riempiono la griglia a 4 colonne senza buchi (2 + 2 accanto alla grande,
    // poi una riga da 4). Con un numero diverso l'ultima riga resta incompleta.
    // L'ordine racconta la casa: soggiorno, esterni, camere, cucina, giardino.
    gallery: [
      "/images/galleria-01.jpg",
      "/images/galleria-07.jpg",
      "/images/galleria-02.jpg",
      "/images/galleria-06.jpg",
      "/images/galleria-03.jpg",
      "/images/galleria-04.jpg",
      "/images/galleria-09.jpg",
      "/images/galleria-08.jpg",
      "/images/galleria-05.jpg",
    ],
    // Le miniature della Galleria sono ritagli verticali 3:4. Per le foto
    // scattate in orizzontale esiste anche la versione intera, mostrata
    // quando la foto viene aperta (lightbox). Le foto non elencate qui si
    // aprono così come sono. Ogni file "-intera" ha la sua voce in
    // VARIANTI_IMMAGINI, come tutte le altre fotografie.
    galleryFull: {
      "/images/galleria-01.jpg": "/images/galleria-01-intera.jpg",
      "/images/galleria-03.jpg": "/images/galleria-03-intera.jpg",
      "/images/galleria-04.jpg": "/images/galleria-04-intera.jpg",
      "/images/galleria-06.jpg": "/images/galleria-06-intera.jpg",
    },
    location: "/images/terrazzo-migliorata.jpg",
    explore: {
      torreamare: "/images/puglia-torre-a-mare.jpg",
      bari: "/images/puglia-bari-scheda.jpg",
      polignano: "/images/puglia-polignano-scheda.jpg",
      monopoli: "/images/puglia-monopoli-scheda.jpg",
      alberobello: "/images/puglia-alberobello-scheda.jpg",
      // Ritagli verticali dedicati: il riquadro della scheda è 3:4, e una
      // fotografia orizzontale ci verrebbe ingrandita di oltre due volte.
      // Le pagine guida usano invece la versione larga, senza suffisso.
      castellana: "/images/puglia-castellana-scheda.jpg",
      matera: "/images/puglia-matera-scheda.jpg",
      valleditria: "/images/puglia-valle-d-itria-scheda.jpg",
    },
  },
  seo: {
    it: {
      title: "Bellavista Domus — Casa vacanze sul mare a Torre a Mare, Bari",
      description:
        "Casa vacanze premium a 10 metri dal mare a Torre a Mare (Bari), Puglia. Fino a 9 ospiti, 4 camere, 2 bagni. Ideale per famiglie e gruppi.",
    },
    en: {
      title: "Bellavista Domus — Seafront Holiday Home in Torre a Mare, Bari",
      description:
        "Premium holiday home 10 metres from the sea in Torre a Mare (Bari), Puglia. Up to 9 guests, 4 bedrooms, 2 bathrooms. Ideal for families and groups.",
    },
  },
};

/* ------------------------------- TRANSLATIONS ------------------------------- */

const translations = {
  it: {
    nav: { home: "Home", house: "La Casa", gallery: "Galleria", location: "Posizione", explore: "Dintorni", contact: "Contatti", ospiti: "Ospiti", book: "Prenota ora" },
    topbar: { address: "Apri la posizione su Google Maps", phone: "Chiama Bellavista Domus", email: "Scrivi a Bellavista Domus" },
    hero: {
      title: "Bellavista Domus",
      subtitle: "A pochi passi dal mare.",
      info: `Fino a ${CONFIG.property.guests} ospiti, ${CONFIG.property.bedrooms} camere da letto, ${CONFIG.property.bathrooms} bagni`,
      ctaPrimary: "Verifica disponibilità",
      ctaSecondary: "Scopri la casa",
      scroll: "Scorri",
    },
    intro: {
      eyebrow: "Benvenuti",
      title: "Il tuo soggiorno sull'Adriatico",
      text: "Svegliati con il mare davanti, rallenta il ritmo e vivi la Puglia come preferisci. Bellavista Domus è una casa vacanze privata pensata per famiglie e gruppi che cercano spazio, comfort e il mare a pochi passi.",
    },
    features: [
      { title: "10 m dal mare", desc: "Spiaggia libera a due passi dalla porta di casa." },
      { title: `Fino a ${CONFIG.property.guests} ospiti`, desc: "Spazi pensati per famiglie e gruppi numerosi." },
      { title: `${CONFIG.property.bedrooms} camere da letto`, desc: "Ambienti privati e confortevoli per tutti." },
      { title: `${CONFIG.property.bathrooms} bagni`, desc: "Comfort e praticità per l'intero gruppo." },
      { title: "Parcheggio privato", desc: "Due posti auto riservati, senza pensieri." },
      { title: "Spazi esterni", desc: "Balconi e area barbecue per vivere l'aperto." },
    ],
    house: {
      eyebrow: "La struttura",
      title: "La Casa",
      text: "Bellavista Domus è una casa intera, pensata per chi vuole condividere il proprio tempo in Puglia con la famiglia o un gruppo di amici, senza rinunciare a spazio e privacy.",
      items: {
        living: "Soggiorno",
        bedroom: "Camere da letto",
        kitchen: "Cucina completa",
        bathroom: "Bagni",
        balcony: "Balconi",
        outdoor: "Spazi esterni",
        parking: "Parcheggio privato",
      },
    },
    gallery: { eyebrow: "Fotografie", title: "Galleria" },
    /* Recensioni reali, riportate parola per parola come le hanno scritte gli
       ospiti, refusi compresi: non si correggono, non si accorciano, non si
       abbelliscono. Sono pubbliche e ognuna rimanda alla pagina della casa
       sulla sua piattaforma (CONFIG.links), dove chiunque può confrontarla.
       Quelle in un'altra lingua hanno la traduzione sotto, da aprire. Solo il
       nome dell'ospite e il mese: niente cognomi, città, numeri di
       prenotazione. Dalla più recente. La nota finale risponde al Codice del
       Consumo (art. 22, comma 5-bis): dice da dove vengono le recensioni.
       Niente dati strutturati Review/AggregateRating: vedi CLAUDE.md. */
    testimonial: {
      title: "Cosa dicono gli ospiti",
      translationLabel: "Leggi la traduzione in italiano",
      note: "Recensioni reali di ospiti che hanno soggiornato qui, riportate per intero dalle piattaforme su cui hanno prenotato. Ognuna rimanda alla pagina della casa su Airbnb o Booking.com, dove si può leggere l'originale.",
      reviews: [
        { platform: "airbnb", author: "Rosa", when: "ottobre 2026", iso: "2026-10", stars: 5, rating: "Valutazione 5 su 5", title: null, lang: "fr",
          quote: "Maison très agréable pour notre groupe de 6 personnes.\nAccueil très chaleureux de Francesco et très réactif pour répondre à nos demandes. Je recommande vivement.",
          translation: "Casa molto piacevole per il nostro gruppo di 6 persone.\nAccoglienza molto calorosa da parte di Francesco, molto reattivo nel rispondere alle nostre richieste. La consiglio vivamente.",
          source: "Leggi su Airbnb" },
        { platform: "airbnb", author: "Joro", when: "ottobre 2026", iso: "2026-10", stars: 5, rating: "Valutazione 5 su 5", title: null, lang: "bg-Latn",
          quote: "Mqstoto e tiho i spokoino. Lokaciq top. Goreshto preporachvam. Bez zabelejki.",
          translation: "Il posto è tranquillo e silenzioso. Posizione top. Lo consiglio vivamente. Nessun appunto.",
          source: "Leggi su Airbnb" },
        { platform: "airbnb", author: "Carlos Alberto", when: "ottobre 2026", iso: "2026-10", stars: 5, rating: "Valutazione 5 su 5", title: null, lang: "es",
          quote: "Demoramos en buscar reserva en Bari y no encontrábamos sitio para 5 personas con dos baños y garaje cerca al centro histórico y por ello vimos el anuncio de Francesco que queda como a 8 km del centro de Bari, unos 10 minutos en carro. Estábamos con incertidumbre porque solo tenía 5 reseñas, pero finalmente ya en la propiedad despejamos nuestras dudas. Francesco y Simona estuvieron muy atentos a nuestra llegada y nuestra salida. Como la propiedad es grande pienso que por ello el Chek in se debe realizar personalmente por las indicaciones que da Francesco. Estuvimos 4 días y tomamos como base Torre a Mare para visitar Bari, Albarobello y otros pueblos alrededor y el sitio fue ideal para entrar y salir fácilmente. Si debes tener carro para llegar a la propiedad, aunque hay una ruta de buses que pasa cerca, pero la frecuencia es poca (no usamos transporte público). La casa de Francesco fue apta para el grupo familiar. Las habitaciones son el segundo piso y todas tienen salida al balcón.",
          translation: "Abbiamo tardato a cercare una prenotazione a Bari e non trovavamo un posto per 5 persone con due bagni e garage vicino al centro storico, e così abbiamo visto l'annuncio di Francesco, che si trova a circa 8 km dal centro di Bari, una decina di minuti in auto. Eravamo incerti perché aveva solo 5 recensioni, ma una volta arrivati nella casa abbiamo sciolto i nostri dubbi. Francesco e Simona sono stati molto attenti al nostro arrivo e alla nostra partenza. Dato che la casa è grande, penso che sia per questo che il check-in si fa di persona, con le indicazioni che dà Francesco. Siamo stati 4 giorni e abbiamo usato Torre a Mare come base per visitare Bari, Alberobello e altri paesi dei dintorni, e il posto è stato ideale per entrare e uscire facilmente. Sì, bisogna avere l'auto per arrivare alla casa: c'è una linea di autobus che passa vicino, ma la frequenza è bassa (noi non abbiamo usato i mezzi pubblici). La casa di Francesco era adatta al nostro gruppo familiare. Le camere sono al piano di sopra e tutte hanno l'uscita sul balcone.",
          source: "Leggi su Airbnb" },
        { platform: "airbnb", author: "Neil", when: "settembre 2026", iso: "2026-09", stars: 5, rating: "Valutazione 5 su 5", title: null, lang: "en",
          quote: "We stopped for five nights at Francesco's. He was a great host, contacted us with directions and recommendations before arrival and was there to great us upon arrival. The house is large and spacious with all you need, including a coffee machine. Francesco checked on us with regular messages and was a pleasure to speak to. All in all a great stay.",
          translation: "Abbiamo soggiornato cinque notti da Francesco. È stato un ottimo host: ci ha contattato prima dell'arrivo con indicazioni e consigli ed era lì ad accoglierci al nostro arrivo. La casa è grande e spaziosa, con tutto ciò che serve, compresa una macchina del caffè. Francesco si è informato su come stavamo con messaggi regolari ed è stato un piacere parlare con lui. Nel complesso, un ottimo soggiorno.",
          source: "Leggi su Airbnb" },
        { platform: "airbnb", author: "Renáta", when: "settembre 2026", iso: "2026-09", stars: 5, rating: "Valutazione 5 su 5", title: null, lang: "en",
          quote: "A wonderful place to stay – everything was perfect! The rooms are huge and spacious, with a large communal area that creates a really warm and welcoming atmosphere. The house also has a beautiful garden and a large terrace, which was perfect for relaxing and enjoying the surroundings.\nThe kitchen is fully equipped, and the whole house is spotlessly clean and has such a lovely atmosphere. It is a charming seaside home.\nWe were also welcomed with a lovely welcome package upon arrival, which was such a thoughtful touch.\nFrancesco was incredibly kind, helpful, and attentive, and we could always count on him whenever we needed anything.\nWe had a fantastic stay and would wholeheartedly recommend this beautiful place! ❤️",
          translation: "Un posto meraviglioso in cui soggiornare: tutto era perfetto! Le camere sono enormi e spaziose, con un'ampia zona comune che crea un'atmosfera davvero calda e accogliente. La casa ha anche un bel giardino e un grande terrazzo, perfetto per rilassarsi e godersi i dintorni.\nLa cucina è completamente attrezzata e tutta la casa è pulitissima e ha un'atmosfera davvero piacevole. È un'incantevole casa sul mare.\nAll'arrivo siamo stati accolti anche con un bel pacchetto di benvenuto, un pensiero davvero gentile.\nFrancesco è stato incredibilmente gentile, disponibile e attento, e abbiamo sempre potuto contare su di lui per qualsiasi necessità.\nAbbiamo trascorso un soggiorno fantastico e consigliamo con tutto il cuore questo posto bellissimo! ❤️",
          source: "Leggi su Airbnb" },
        { platform: "booking", author: "Angela", when: "settembre 2026", iso: "2026-09", score: "9/10", rating: "Punteggio 9 su 10", title: "Fantastic!", lang: "en",
          quote: "The villa was a perfect location for my needs,, close to family and a few steps from the sea. The host Francesco was amazing, very attentive and prompt\nIt's a perfect villa for a family, beautiful garden and very comfortable interior with a full kitchen , with all the amenities needed I will definitely be back.",
          translation: "Fantastico!\nLa villa era in una posizione perfetta per le mie esigenze, vicina alla famiglia e a pochi passi dal mare. L'host Francesco è stato fantastico, molto attento e sollecito.\nÈ una villa perfetta per una famiglia, con un bel giardino e interni molto confortevoli, una cucina completa e tutti i servizi necessari. Tornerò sicuramente.",
          source: "Leggi su Booking.com" },
        { platform: "airbnb", author: "Gaetana", when: "agosto 2026", iso: "2026-08", stars: 5, rating: "Valutazione 5 su 5", title: null, lang: "it",
          quote:
            "Ci siamo trovati benissimo in 6, spazi ampi, casa completa di tutto e camere con aria condizionata, terrazzino esterno stupendo. Francesco è stato gentilissimo e disponibile per qualsiasi dubbio riguardo la casa e non solo. Ci è sembrato di essere a casa, con il vantaggio di essere a due passi dal mare. Consigliatissimo, spero di poterci tornare presto",
          translation: null,
          source: "Leggi su Airbnb" },
      ],
    },
    /* Elenco delle dotazioni reali della casa. Regola: si scrive solo ciò che
       c'è davvero. Un ospite che non trova quello che ha letto qui lascia una
       recensione negativa, e su una struttura giovane pesa moltissimo. */
    amenities: {
      eyebrow: "Dotazioni",
      title: "Cosa trovi in casa",
      text: "Tutto quello che serve per una settimana in famiglia o con amici, senza dover comprare nulla appena arrivati.",
      bedsTitle: "Come si dorme",
      beds: [
        { room: "Camera 1", detail: "Letto matrimoniale", places: "2 posti" },
        { room: "Camera 2", detail: "Letto matrimoniale", places: "2 posti" },
        { room: "Camera 3", detail: "Letto a una piazza e mezza e letto a castello", places: "3 posti" },
        { room: "Camera 4", detail: "Divano letto matrimoniale", places: "2 posti" },
      ],
      groups: [
        {
          title: "Cucina",
          items: ["Forno", "Friggitrice ad aria", "Lavastoviglie", "Frigorifero con congelatore", "Macchina del caffè", "Pentole e padelle", "Piatti, bicchieri, posate e tazze"],
        },
        {
          title: "Clima",
          items: ["Aria condizionata caldo/freddo in tutte e quattro le camere", "Aria condizionata caldo/freddo in salotto"],
        },
        {
          title: "Bagni e biancheria",
          items: ["Due bagni, entrambi con doccia", "Lenzuola e asciugamani inclusi", "Lavatrice", "Lavasciuga", "Stendibiancheria", "Asciugacapelli", "Sapone"],
        },
        {
          title: "Connettività",
          items: ["Wi-Fi in fibra fino a 500 Mbps", "TV in salotto con Netflix e altri servizi di streaming"],
        },
        {
          title: "Spazi esterni",
          items: ["Giardino privato", "Barbecue a carbone", "Oltre 12 posti a sedere all'aperto su più tavoli", "Sedie sdraio"],
        },
        {
          title: "Parcheggio",
          items: ["Due posti auto privati gratuiti", "Spazio per scooter e biciclette", "Parcheggio libero gratuito anche fuori dalla struttura"],
        },
      ],
      familyTitle: "Per le famiglie",
      familyText: "Seggiolone, culla, sponde per il letto e fasciatoio sono disponibili senza costi aggiuntivi. Segnalaceli al momento della prenotazione, così troviamo tutto già pronto al tuo arrivo.",
      rulesTitle: "Informazioni pratiche",
      rules: [
        { label: "Soggiorno minimo", value: "2 notti in bassa stagione, 4 in alta stagione" },
        { label: "Pulizie finali", value: "149 €, da aggiungere al soggiorno" },
        { label: "Check-in", value: "dalle 15:00" },
        { label: "Check-out", value: "entro le 11:00" },
        { label: "Fumo", value: "consentito solo all'esterno" },
        { label: "Animali", value: "taglia piccola e media, con un lieve supplemento sulle pulizie" },
        { label: "Feste", value: "non consentite" },
      ],
    },
    location: {
      eyebrow: "Dove siamo",
      title: "Il mare è appena fuori",
      text: "A pochi passi dal Mare Adriatico, Bellavista Domus offre un soggiorno costiero autentico a Torre a Mare, restando vicina a Bari e al meglio della Puglia.",
      mapEyebrow: "Sulla mappa",
      mapTitle: "Dove ci trovi",
      mapShow: "Mostra la mappa",
      mapPrivacy: "Caricando la mappa, Google riceve il tuo indirizzo IP.",
      mapOpen: "Apri in Google Maps",
      distances: [
        { value: "10 m", label: "dalla spiaggia" },
        { value: "5 min", label: "a piedi dal porticciolo" },
        { value: "15 min", label: "in auto da Bari" },
        { value: "25 min", label: "dall'aeroporto di Bari" },
      ],
      exploreEyebrow: "Nei dintorni",
      exploreTitle: "Scopri la Puglia",
      itinerario: { text: "Scegli i posti che vuoi vedere e quanti giorni hai. A mettere in ordine giornate, bus e treni pensiamo noi.", cta: "Crea il tuo itinerario in Puglia", link: "/itinerari.html" },
      places: [
        { key: "torreamare", name: "Torre a Mare", desc: "Il borgo marinaro dove si trova Bellavista Domus.", link: "/torre-a-mare.html", linkLabel: "Cosa vedere a Torre a Mare" },
        { key: "bari", name: "Bari", desc: "Il capoluogo pugliese, tra centro storico e lungomare.", link: "/bari.html", linkLabel: "Cosa vedere a Bari" },
        { key: "polignano", name: "Polignano a Mare", desc: "Celebre per le sue scogliere a picco sul mare.", link: "/polignano-a-mare.html", linkLabel: "Cosa vedere a Polignano a Mare" },
        { key: "monopoli", name: "Monopoli", desc: "Porto storico e centro antico affacciato sull'Adriatico.", link: "/monopoli.html", linkLabel: "Cosa vedere a Monopoli" },
        { key: "alberobello", name: "Alberobello", desc: "Patrimonio UNESCO, famosa per i trulli.", link: "/alberobello.html", linkLabel: "Cosa vedere ad Alberobello" },
        { key: "castellana", name: "Grotte di Castellana", desc: "Sessanta metri sottoterra, tra stalattiti e alabastro.", link: "/grotte-di-castellana.html", linkLabel: "Come visitarle" },
        { key: "valleditria", name: "Valle d'Itria", desc: "Locorotondo, Cisternino, Martina Franca e Ostuni.", link: "/valle-d-itria.html", linkLabel: "Il giro in una giornata" },
        { key: "matera", name: "Matera", desc: "I Sassi, patrimonio UNESCO, poco più di un'ora.", link: "/matera.html", linkLabel: "Organizzare la visita" },
      ],
    },
    /* Domande frequenti. Ogni risposta deve restare allineata al blocco
       JSON-LD FAQPage in index.html: se cambia una risposta qui, va
       cambiata anche lì, altrimenti dichiari a Google una cosa e ne
       mostri un'altra. */
    faq: {
      eyebrow: "Domande frequenti",
      title: "Le risposte alle domande più comuni",
      text: "Se non trovi quello che cerchi, scrivici: rispondiamo di solito entro poche ore.",
      items: [
        { q: "Posso prenotare direttamente con voi?",
          a: "Sì: scrivici via email, WhatsApp o con il modulo del sito. Ti rispondiamo noi, senza intermediari, con disponibilità e prezzo per le tue date." },
        { q: "Quante persone può ospitare la casa?",
          a: "Fino a 9 ospiti in 4 camere da letto: due camere con letto matrimoniale, una terza con un letto a una piazza e mezza più un letto a castello e una quarta, al piano terra, con un divano letto matrimoniale. I bagni sono due, entrambi con doccia." },
        { q: "Quanto dista davvero il mare?",
          a: "Dieci metri, con una conca sabbiosa proprio davanti alla casa. Si attraversa la strada e si è sulla spiaggia libera, dove sabbia e scogli si alternano. Il mare si vede da due delle quattro camere da letto, e si sente la sera con le finestre aperte." },
        { q: "Qual è il soggiorno minimo?",
          a: "Due notti in bassa stagione e quattro notti in alta stagione." },
        { q: "A che ora sono il check-in e il check-out?",
          a: "Il check-in è dalle 15:00, il check-out entro le 11:00. Se hai un volo o un treno con orari difficili, scrivici: cerchiamo di venirti incontro quando il calendario lo permette." },
        { q: "Le pulizie finali sono incluse?",
          a: "No, si aggiungono al costo del soggiorno e costano 149 €. È un importo unico, indipendente dalla durata del soggiorno e dal numero di ospiti." },
        { q: "Si paga la tassa di soggiorno?",
          a: "Sì, si versa in struttura ed è dovuta al Comune di Bari, non a noi. Il regolamento comunale prevede esenzioni — per i minori e oltre un certo numero di notti consecutive — quindi l'importo esatto te lo confermiamo al momento della prenotazione, in base a quanti siete e quanto vi fermate." },
        { q: "Lenzuola e asciugamani sono inclusi?",
          a: "Sì, lenzuola e asciugamani sono inclusi e già pronti al tuo arrivo. In casa trovi anche sapone, asciugacapelli, lavatrice, lavasciuga e stendibiancheria." },
        { q: "C'è il parcheggio?",
          a: "Sì, due posti auto privati e gratuiti all'interno della proprietà, con spazio anche per scooter e biciclette. Fuori dalla struttura il parcheggio è libero e gratuito." },
        { q: "Sono ammessi gli animali?",
          a: "Sì, cani e gatti di taglia piccola e media sono benvenuti, con un lieve supplemento sulle pulizie. Segnalacelo al momento della prenotazione." },
        { q: "Si può fumare?",
          a: "Solo all'esterno. Il giardino e gli spazi all'aperto sono a disposizione; all'interno della casa non si fuma." },
        { q: "C'è l'aria condizionata?",
          a: "Sì, in tutte e quattro le camere da letto e in salotto, con funzione sia di raffrescamento sia di riscaldamento. La casa è quindi confortevole anche fuori stagione." },
        { q: "Com'è la connessione internet?",
          a: "Wi-Fi in fibra fino a 500 Mbps in tutta la casa. È una connessione adatta anche a chi deve lavorare o fare videochiamate durante il soggiorno." },
        { q: "Avete attrezzature per bambini piccoli?",
          a: "Sì: seggiolone, culla, sponde per il letto e fasciatoio, senza costi aggiuntivi. Vanno però richiesti al momento della prenotazione, così troviamo tutto già pronto al tuo arrivo." },
        { q: "Si possono organizzare feste o eventi?",
          a: "No, feste ed eventi non sono consentiti. La casa è pensata per famiglie e gruppi che cercano tranquillità, e ci teniamo al rapporto con il vicinato." },
        { q: "C'è la piscina?",
          a: "Non ancora: una piscina è in progetto per l'estate 2027. Oggi la casa punta su altro — dieci metri dal mare, con la conca sabbiosa davanti, e un giardino privato con oltre 12 posti a sedere all'aperto e il barbecue. Se stai valutando un soggiorno nell'estate 2027, scrivici prima di prenotare: ti diciamo a che punto sono i lavori, così non prenoti su un'aspettativa." },
        { q: "Come si arriva a Torre a Mare?",
          a: "In auto si esce a Torre a Mare centro e si è a casa in due minuti; dall'aeroporto di Bari sono circa 20 minuti, 25 con traffico. Con i mezzi pubblici il modo più semplice è l'autobus 12 (o 12/) dalla stazione centrale di Bari. Una volta qui, per la spiaggia e il borgo l'auto non serve; per la spesa e i servizi sì, sono a circa cinque minuti.",
          href: "/come-arrivare.html", linkLabel: "Tutti i dettagli su come arrivare" },
      ],
    },
    booking: {
      eyebrow: "Prenota",
      title: "Pronto a svegliarti con il mare davanti?",
      /* Da dicembre 2026 nessuna promessa di prezzo: il testo invita solo a
         prenotare diretto (vedi il commento su "promo"). Prezzi diversi sul
         sito restano possibili: in Italia le clausole di parity rate sono
         nulle per legge dal 2017 (L. 124/2017, art. 1 c. 166), e nell'UE il
         Digital Markets Act vieta a Booking.com di impedirli o di
         penalizzarli nel posizionamento. */
      text: "Prenota direttamente con noi via email, WhatsApp o con il modulo: ti rispondiamo noi, senza intermediari, con disponibilità e prezzo per le tue date.",
      direct: "Scrivici e prenota diretto",
      alt: "Oppure prenota dove preferisci",
      booking: "Booking.com",
      airbnb: "Airbnb",
    },
    form: {
      eyebrow: "Richiesta",
      title: "Verifica le date del tuo soggiorno",
      text: "Scrivici quando vorresti venire e quanti siete: ti rispondiamo con disponibilità e prezzo, di solito entro poche ore. Se le date non sono ancora certe, lasciale in bianco e raccontacelo nel messaggio.",
      name: "Nome e cognome",
      /* Le date NON sono obbligatorie: chi cerca a gennaio per agosto non le
         ha, e un campo obbligatorio che non si può compilare fa chiudere la
         pagina invece di far scrivere. */
      arrival: "Arrivo (facoltativo)",
      departure: "Partenza (facoltativo)",
      email: "Email",
      guests: "Ospiti",
      message: "Messaggio (facoltativo)",
      consent: "Ho letto e accetto l'",
      consentLink: "informativa sulla privacy",
      submit: "Invia richiesta",
      sending: "Invio in corso…",
      /* Se l'invio fallisce l'ospite non deve restare senza strada: qui ci
         sono entrambi i recapiti, non solo l'email. */
      error: "Non è stato possibile inviare la richiesta. Scrivici direttamente a " + CONFIG.property.email + " oppure su WhatsApp al " + CONFIG.property.phone + ".",
      doneTitle: "Richiesta ricevuta",
      doneText: "Grazie! Ti rispondiamo al più presto con disponibilità e prezzo diretto. Per una risposta ancora più rapida, mandaci anche un messaggio su WhatsApp: il testo è già pronto.",
      honeypot: "Non compilare questo campo",
    },
    /* Sezione della home che porta alla pagina per chi ha già prenotato
       (ospiti.html nella stessa lingua, indirizzo in footer.ospitiUrl). */
    ospitiSezione: {
      title: "Sei già nostro ospite?",
      text: "Nella pagina dedicata trovi le informazioni pratiche per il soggiorno, i nostri contatti e tutte le nostre guide ai dintorni.",
      cta: "Vai alla pagina ospiti",
    },
    footer: {
      tagline: "Casa vacanze sul mare",
      contactTitle: "Contatti",
      infoTitle: "Informazioni",
      cis: "CIS",
      cin: "CIN",
      rights: "Tutti i diritti riservati.",
      top: "Torna su",
      privacyUrl: "/privacy.html",
      ospiti: "Guida per gli ospiti",
      ospitiUrl: "/ospiti.html",
    },
    /* Calendario: i testi dichiarano apertamente il limite della fonte.
       Promettere una disponibilità "certa" quando i portali si aggiornano
       ogni poche ore significa far trovare a qualcuno un no dopo un sì. */
    calendario: {
      eyebrow: "Disponibilità",
      title: "Le tue date sono libere?",
      text: "Il calendario segna le notti già prenotate. È aggiornato dai portali ogni poche ore, quindi consideralo un'indicazione: la conferma definitiva te la diamo noi.",
      caricamento: "Sto leggendo il calendario…",
      errore: "In questo momento non riesco a leggere il calendario. Scrivici le date e ti rispondiamo noi.",
      libero: "Libero",
      occupato: "Occupato",
      precedente: "Mese precedente",
      successivo: "Mese successivo",
      mesi: ["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"],
      giorni: ["L","M","M","G","V","S","D"],
      giorniEstesi: ["lunedì","martedì","mercoledì","giovedì","venerdì","sabato","domenica"],
      esempio: "Dati di esempio — in locale il calendario vero non è disponibile",
      guidaArrivo: "Tocca il giorno di arrivo, poi quello di partenza: le date passano da sole nel modulo di richiesta.",
      guidaPartenza: "Arrivo il {data}. Ora tocca il giorno di partenza.",
      conflitto: "Tra queste date c'è una notte già prenotata: scegli un'altra partenza o un altro arrivo.",
      dal: "Dal", al: "al", notte: "notte", notti: "notti",
      arrivoAria: "arrivo", partenzaAria: "partenza",
      richiedi: "Richiedi queste date",
      annulla: "Cancella le date",
    },
    stickyCta: "Verifica disponibilità",
    /* Il messaggio precompilato di WhatsApp e la descrizione per gli screen
       reader vivono qui e non nel componente: un ospite inglese che tocca il
       pulsante non deve ritrovarsi a scrivere in italiano. */
    whatsapp: {
      aria: "Scrivici su WhatsApp per prenotare direttamente",
      message: "Ciao! Vorrei prenotare direttamente Bellavista Domus. Mi dici disponibilità e prezzo per queste date: ",
    },
    /* Prenotazione diretta. Da settembre a dicembre 2026 qui c'era la
       promozione "fino al 25% di sconto", ripetuta in molti punti (striscia
       in cima, riquadro nell'apertura, etichette −25%): a dicembre 2026
       Francesco ha tolto ogni sconto. Restano solo inviti a prenotare
       diretto, senza percentuali né confronti di prezzo con Booking.com e
       Airbnb. Due regole da non perdere:
       1. Se in futuro torna uno sconto, deve essere reale: un vantaggio di
          prezzo annunciato e non vero è pubblicità ingannevole (Codice del
          Consumo, art. 21 c. 1 lett. d). Va scritto qui, nelle FAQ (anche
          nel JSON-LD delle sette home), nelle meta description e nelle
          guide, sempre uguale.
       2. Nessun testo invita a mandare dati di pagamento o documenti via
          email o WhatsApp. */
    promo: {
      fasciaAria: "Prenota direttamente con noi",
      fasciaAlto: "Prenota direttamente con noi: ti rispondiamo noi, senza intermediari, con disponibilità e prezzo per le tue date.",
      fasciaRecensioni: "Vuoi essere il prossimo ospite? Scrivici: rispondiamo di solito entro poche ore.",
      modulo: "Richiedi un preventivo",
      moduloTesto: "Preferisci scriverci subito? Rispondiamo di solito entro poche ore.",
      footer: "Prenota direttamente con noi, senza intermediari.",
      whatsapp: "WhatsApp",
      email: "Email",
      emailOggetto: "Prenotazione diretta Bellavista Domus",
      emailTesto: "Ciao, vorrei prenotare direttamente Bellavista Domus.\n\nArrivo:\nPartenza:\nNumero di ospiti:\n",
      /* Dopo l'invio del modulo: il messaggio WhatsApp arriva già scritto,
         con il nome e le date appena inseriti, così Francesco lo collega
         subito alla richiesta. */
      dopoModulo: "Continua su WhatsApp",
      dopoModuloMessaggio: "Ciao, sono {nome}. Ho appena inviato una richiesta dal sito{date} (ospiti: {ospiti}). Vorrei prenotare diretto: mi confermi disponibilità e prezzo?",
      dopoModuloDate: ", dal {arrivo} al {partenza}",
    },
    photoPlaceholder: "Fotografia in arrivo",
    cookieBanner: {
      ariaLabel: "Consenso cookie",
      text: "Usiamo Google Analytics solo se acconsenti, per capire come viene usato il sito. Nessun cookie di profilazione.",
      linkLabel: "Maggiori informazioni",
      reject: "Rifiuta",
      accept: "Accetta",
    },
  },
  en: {
    nav: { home: "Home", house: "The House", gallery: "Gallery", location: "Location", explore: "Nearby", contact: "Contact", ospiti: "Guests", book: "Book now" },
    topbar: { address: "Open the location on Google Maps", phone: "Call Bellavista Domus", email: "Email Bellavista Domus" },
    hero: {
      title: "Bellavista Domus",
      subtitle: "A few steps from the sea.",
      info: `Up to ${CONFIG.property.guests} guests, ${CONFIG.property.bedrooms} bedrooms, ${CONFIG.property.bathrooms} bathrooms`,
      ctaPrimary: "Check availability",
      ctaSecondary: "Explore the house",
      scroll: "Scroll",
    },
    intro: {
      eyebrow: "Welcome",
      title: "Your stay by the Adriatic",
      text: "Wake up by the sea, slow down and experience Puglia at your own pace. Bellavista Domus is a private holiday home designed for families and groups looking for space, comfort and the sea just steps away.",
    },
    features: [
      { title: "10 m from the sea", desc: "Free public beach just outside the door." },
      { title: `Up to ${CONFIG.property.guests} guests`, desc: "Space designed for families and larger groups." },
      { title: `${CONFIG.property.bedrooms} bedrooms`, desc: "Private, comfortable rooms for everyone." },
      { title: `${CONFIG.property.bathrooms} bathrooms`, desc: "Comfort and practicality for the whole group." },
      { title: "Private parking", desc: "Two reserved parking spaces, no stress." },
      { title: "Outdoor spaces", desc: "Balconies and a barbecue area for outdoor living." },
    ],
    house: {
      eyebrow: "The property",
      title: "The House",
      text: "Bellavista Domus is a whole house, designed for those who want to share their time in Puglia with family or a group of friends, without giving up space and privacy.",
      items: {
        living: "Living room",
        bedroom: "Bedrooms",
        kitchen: "Full kitchen",
        bathroom: "Bathrooms",
        balcony: "Balconies",
        outdoor: "Outdoor spaces",
        parking: "Private parking",
      },
    },
    gallery: { eyebrow: "Photographs", title: "Gallery" },
    /* Stesse recensioni della versione italiana, nella lingua in cui le
       hanno scritte gli ospiti: quelle di Gaetana (italiano), Rosa
       (francese), Joro (bulgaro scritto in alfabeto latino) e Carlos
       Alberto (spagnolo) restano nella loro lingua con la traduzione sotto. Tradurla e basta la farebbe sembrare scritta da noi. */
    testimonial: {
      title: "What our guests say",
      translationLabel: "Read the English translation",
      note: "Genuine reviews from guests who stayed here, reproduced in full from the platforms they booked on. Each one links to the house's page on Airbnb or Booking.com, where the original can be read.",
      reviews: [
        { platform: "airbnb", author: "Rosa", when: "October 2026", iso: "2026-10", stars: 5, rating: "Rated 5 out of 5", title: null, lang: "fr",
          quote: "Maison très agréable pour notre groupe de 6 personnes.\nAccueil très chaleureux de Francesco et très réactif pour répondre à nos demandes. Je recommande vivement.",
          translation: "A very pleasant house for our group of 6.\nA very warm welcome from Francesco, who was very quick to respond to our requests. I highly recommend it.",
          source: "Read on Airbnb" },
        { platform: "airbnb", author: "Joro", when: "October 2026", iso: "2026-10", stars: 5, rating: "Rated 5 out of 5", title: null, lang: "bg-Latn",
          quote: "Mqstoto e tiho i spokoino. Lokaciq top. Goreshto preporachvam. Bez zabelejki.",
          translation: "The place is quiet and peaceful. Top location. I highly recommend it. No complaints.",
          source: "Read on Airbnb" },
        { platform: "airbnb", author: "Carlos Alberto", when: "October 2026", iso: "2026-10", stars: 5, rating: "Rated 5 out of 5", title: null, lang: "es",
          quote: "Demoramos en buscar reserva en Bari y no encontrábamos sitio para 5 personas con dos baños y garaje cerca al centro histórico y por ello vimos el anuncio de Francesco que queda como a 8 km del centro de Bari, unos 10 minutos en carro. Estábamos con incertidumbre porque solo tenía 5 reseñas, pero finalmente ya en la propiedad despejamos nuestras dudas. Francesco y Simona estuvieron muy atentos a nuestra llegada y nuestra salida. Como la propiedad es grande pienso que por ello el Chek in se debe realizar personalmente por las indicaciones que da Francesco. Estuvimos 4 días y tomamos como base Torre a Mare para visitar Bari, Albarobello y otros pueblos alrededor y el sitio fue ideal para entrar y salir fácilmente. Si debes tener carro para llegar a la propiedad, aunque hay una ruta de buses que pasa cerca, pero la frecuencia es poca (no usamos transporte público). La casa de Francesco fue apta para el grupo familiar. Las habitaciones son el segundo piso y todas tienen salida al balcón.",
          translation: "We left it late to look for somewhere in Bari and couldn't find a place for 5 people with two bathrooms and a garage near the old town, which is how we came across Francesco's listing, about 8 km from the centre of Bari, some 10 minutes by car. We were unsure because it only had 5 reviews, but once we were at the house our doubts were cleared. Francesco and Simona were very attentive when we arrived and when we left. Since the house is large, I think that is why check-in has to be done in person, following Francesco's instructions. We stayed 4 days and used Torre a Mare as a base to visit Bari, Alberobello and other nearby towns, and the location was ideal for getting in and out easily. Yes, you need a car to get to the house: there is a bus route that passes nearby, but it is not very frequent (we didn't use public transport). Francesco's house was well suited to our family group. The bedrooms are upstairs and all of them open onto the balcony.",
          source: "Read on Airbnb" },
        { platform: "airbnb", author: "Neil", when: "September 2026", iso: "2026-09", stars: 5, rating: "Rated 5 out of 5", title: null, lang: "en",
          quote: "We stopped for five nights at Francesco's. He was a great host, contacted us with directions and recommendations before arrival and was there to great us upon arrival. The house is large and spacious with all you need, including a coffee machine. Francesco checked on us with regular messages and was a pleasure to speak to. All in all a great stay.",
          translation: null,
          source: "Read on Airbnb" },
        { platform: "airbnb", author: "Renáta", when: "September 2026", iso: "2026-09", stars: 5, rating: "Rated 5 out of 5", title: null, lang: "en",
          quote: "A wonderful place to stay – everything was perfect! The rooms are huge and spacious, with a large communal area that creates a really warm and welcoming atmosphere. The house also has a beautiful garden and a large terrace, which was perfect for relaxing and enjoying the surroundings.\nThe kitchen is fully equipped, and the whole house is spotlessly clean and has such a lovely atmosphere. It is a charming seaside home.\nWe were also welcomed with a lovely welcome package upon arrival, which was such a thoughtful touch.\nFrancesco was incredibly kind, helpful, and attentive, and we could always count on him whenever we needed anything.\nWe had a fantastic stay and would wholeheartedly recommend this beautiful place! ❤️",
          translation: null,
          source: "Read on Airbnb" },
        { platform: "booking", author: "Angela", when: "September 2026", iso: "2026-09", score: "9/10", rating: "Scored 9 out of 10", title: "Fantastic!", lang: "en",
          quote: "The villa was a perfect location for my needs,, close to family and a few steps from the sea. The host Francesco was amazing, very attentive and prompt\nIt's a perfect villa for a family, beautiful garden and very comfortable interior with a full kitchen , with all the amenities needed I will definitely be back.",
          translation: null,
          source: "Read on Booking.com" },
        { platform: "airbnb", author: "Gaetana", when: "August 2026", iso: "2026-08", stars: 5, rating: "Rated 5 out of 5", title: null, lang: "it",
          quote:
            "Ci siamo trovati benissimo in 6, spazi ampi, casa completa di tutto e camere con aria condizionata, terrazzino esterno stupendo. Francesco è stato gentilissimo e disponibile per qualsiasi dubbio riguardo la casa e non solo. Ci è sembrato di essere a casa, con il vantaggio di essere a due passi dal mare. Consigliatissimo, spero di poterci tornare presto",
          translation:
            "The six of us had a wonderful stay: plenty of room, a house with everything you need, air conditioning in the bedrooms and a beautiful terrace. Francesco was extremely kind and happy to answer any question, about the house and beyond. It felt like being at home, with the sea a couple of steps away. Highly recommended, I hope to come back soon.",
          source: "Read on Airbnb" },
      ],
    },
    amenities: {
      eyebrow: "Amenities",
      title: "What you will find inside",
      text: "Everything you need for a week with family or friends, without having to buy anything on arrival.",
      bedsTitle: "Sleeping arrangements",
      beds: [
        { room: "Bedroom 1", detail: "Double bed", places: "2 guests" },
        { room: "Bedroom 2", detail: "Double bed", places: "2 guests" },
        { room: "Bedroom 3", detail: "Small double bed and bunk bed", places: "3 guests" },
        { room: "Bedroom 4", detail: "Double sofa bed", places: "2 guests" },
      ],
      groups: [
        {
          title: "Kitchen",
          items: ["Oven", "Air fryer", "Dishwasher", "Fridge with freezer", "Coffee machine", "Pots and pans", "Plates, glasses, cutlery and cups"],
        },
        {
          title: "Climate",
          items: ["Air conditioning with heating in all four bedrooms", "Air conditioning with heating in the living room"],
        },
        {
          title: "Bathrooms and linen",
          items: ["Two bathrooms, both with a shower", "Bed linen and towels included", "Washing machine", "Washer-dryer", "Clothes airer", "Hairdryer", "Soap"],
        },
        {
          title: "Connectivity",
          items: ["Fibre Wi-Fi up to 500 Mbps", "Living room TV with Netflix and other streaming services"],
        },
        {
          title: "Outdoor spaces",
          items: ["Private garden", "Charcoal barbecue", "Over 12 outdoor seats across several tables", "Sun loungers"],
        },
        {
          title: "Parking",
          items: ["Two free private parking spaces", "Room for scooters and bicycles", "Free on-street parking outside the property"],
        },
      ],
      familyTitle: "For families",
      familyText: "A high chair, cot, bed rails and a changing mat are available at no extra cost. Just tell us when you book, and everything will be ready when you arrive.",
      rulesTitle: "Practical information",
      rules: [
        { label: "Minimum stay", value: "2 nights in low season, 4 in high season" },
        { label: "Final cleaning", value: "€149, added to the stay" },
        { label: "Check-in", value: "from 3:00 pm" },
        { label: "Check-out", value: "by 11:00 am" },
        { label: "Smoking", value: "outdoors only" },
        { label: "Pets", value: "small and medium sized, with a small cleaning surcharge" },
        { label: "Parties", value: "not allowed" },
      ],
    },
    location: {
      eyebrow: "Where we are",
      title: "The sea is just outside",
      text: "Just a few steps from the Adriatic Sea, Bellavista Domus offers an authentic coastal stay in Torre a Mare, while remaining close to Bari and the best of Puglia.",
      mapEyebrow: "On the map",
      mapTitle: "Where to find us",
      mapShow: "Show the map",
      mapPrivacy: "Loading the map shares your IP address with Google.",
      mapOpen: "Open in Google Maps",
      distances: [
        { value: "10 m", label: "to the beach" },
        { value: "5 min", label: "walk to the harbour" },
        { value: "15 min", label: "drive to Bari" },
        { value: "25 min", label: "from Bari airport" },
      ],
      exploreEyebrow: "Nearby",
      exploreTitle: "Explore Puglia",
      itinerario: { text: "Choose the places you want to see and how many days you have. We put the days, buses and trains in order.", cta: "Plan your Puglia itinerary", link: "/itinerari-en.html" },
      places: [
        { key: "torreamare", name: "Torre a Mare", desc: "The seaside village where Bellavista Domus is located.", link: "/torre-a-mare-en.html", linkLabel: "What to see in Torre a Mare" },
        { key: "bari", name: "Bari", desc: "The capital of Puglia, historic centre and seafront.", link: "/bari-en.html", linkLabel: "What to see in Bari" },
        { key: "polignano", name: "Polignano a Mare", desc: "Famous for its cliffs overlooking the sea.", link: "/polignano-a-mare-en.html", linkLabel: "What to see in Polignano a Mare" },
        { key: "monopoli", name: "Monopoli", desc: "Historic port and old town facing the Adriatic.", link: "/monopoli-en.html", linkLabel: "What to see in Monopoli" },
        { key: "alberobello", name: "Alberobello", desc: "UNESCO World Heritage site, famous for its trulli.", link: "/alberobello-en.html", linkLabel: "What to see in Alberobello" },
        { key: "castellana", name: "Castellana Caves", desc: "Sixty metres underground, among stalactites and alabaster.", link: "/grotte-di-castellana-en.html", linkLabel: "How to visit" },
        { key: "valleditria", name: "Valle d'Itria", desc: "Locorotondo, Cisternino, Martina Franca and Ostuni.", link: "/valle-d-itria-en.html", linkLabel: "A day out" },
        { key: "matera", name: "Matera", desc: "The Sassi, a UNESCO site, a little over an hour away.", link: "/matera-en.html", linkLabel: "Planning the visit" },
      ],
    },
    faq: {
      eyebrow: "Frequently asked questions",
      title: "Answers to the most common questions",
      text: "If you cannot find what you are looking for, write to us: we usually reply within a few hours.",
      items: [
        { q: "Can I book directly with you?",
          a: "Yes: message us by email, WhatsApp or the form on this site. We reply personally, with no middlemen, with availability and the price for your dates." },
        { q: "How many guests can the house sleep?",
          a: "Up to 9 guests in 4 bedrooms: two bedrooms with a double bed, a third with a small double bed plus a bunk bed, and a fourth, on the ground floor, with a double sofa bed. There are two bathrooms, both with a shower." },
        { q: "How far is the sea, really?",
          a: "Ten metres, with a sandy cove right in front of the house. You cross the road and you are on the free public beach, where sand alternates with rocks. The sea is visible from two of the four bedrooms, and you can hear it in the evening with the windows open." },
        { q: "What is the minimum stay?",
          a: "Two nights in low season and four nights in high season." },
        { q: "What are the check-in and check-out times?",
          a: "Check-in is from 3:00 pm and check-out by 11:00 am. If your flight or train times are awkward, do write to us: we try to accommodate you whenever the calendar allows." },
        { q: "Is the final cleaning included?",
          a: "No, it is added to the cost of the stay and comes to €149. It is a single charge, regardless of how long you stay or how many of you there are." },
        { q: "Is there a tourist tax?",
          a: "Yes. It is paid at the property and is owed to the Municipality of Bari, not to us. The municipal regulation provides exemptions — for children and beyond a certain number of consecutive nights — so we confirm the exact amount when you book, based on how many you are and how long you stay." },
        { q: "Are bed linen and towels included?",
          a: "Yes, bed linen and towels are included and ready when you arrive. You will also find soap, a hairdryer, a washing machine, a washer-dryer and a clothes airer." },
        { q: "Is there parking?",
          a: "Yes, two free private parking spaces within the property, with room for scooters and bicycles too. Outside the property, on-street parking is free and unrestricted." },
        { q: "Are pets allowed?",
          a: "Yes, small and medium sized dogs and cats are welcome, with a small cleaning surcharge. Please let us know when you book." },
        { q: "Is smoking allowed?",
          a: "Outdoors only. The garden and outdoor spaces are at your disposal; there is no smoking inside the house." },
        { q: "Is there air conditioning?",
          a: "Yes, in all four bedrooms and in the living room, with both cooling and heating. The house is therefore comfortable outside the summer season too." },
        { q: "What is the internet connection like?",
          a: "Fibre Wi-Fi up to 500 Mbps throughout the house. It is fast enough for working and video calls during your stay." },
        { q: "Do you have equipment for small children?",
          a: "Yes: a high chair, cot, bed rails and a changing mat, at no extra cost. Please request them when you book, so everything is ready when you arrive." },
        { q: "Can I host a party or an event?",
          a: "No, parties and events are not allowed. The house is designed for families and groups looking for peace and quiet, and we value our relationship with the neighbours." },
        { q: "Is there a swimming pool?",
          a: "Not yet: a pool is planned for summer 2027. Today the house offers something else — ten metres from the sea, with a sandy cove in front, and a private garden with over 12 outdoor seats and a barbecue. If you are considering a stay in summer 2027, write to us before booking: we will tell you where the works stand, so you are not booking on an expectation." },
        { q: "How do I get to Torre a Mare?",
          a: "By car, take the Torre a Mare centro exit and you are at the house in two minutes; from Bari airport it is about 20 minutes, 25 with traffic. By public transport the simplest way is bus 12 (or 12/) from Bari central station. Once here, you will not need a car for the beach and the village; for shopping and errands you will, as they are about five minutes away.",
          href: "/come-arrivare-en.html", linkLabel: "Full details on getting here" },
      ],
    },
    booking: {
      eyebrow: "Book",
      title: "Ready to wake up by the sea?",
      text: "Book directly with us by email, WhatsApp or the form: we reply personally, with no middlemen, with availability and the price for your dates.",
      direct: "Write to us and book direct",
      alt: "Or book wherever you prefer",
      booking: "Booking.com",
      airbnb: "Airbnb",
    },
    form: {
      eyebrow: "Enquiry",
      title: "Check the dates of your stay",
      text: "Tell us when you would like to come and how many you are: we reply with availability and price, usually within a few hours. If your dates are not fixed yet, leave them blank and tell us in the message.",
      name: "Full name",
      arrival: "Arrival (optional)",
      departure: "Departure (optional)",
      email: "Email",
      guests: "Guests",
      message: "Message (optional)",
      consent: "I have read and accept the",
      consentLink: "privacy policy",
      submit: "Send enquiry",
      sending: "Sending…",
      error: "We could not send your enquiry. Please write to us directly at " + CONFIG.property.email + " or on WhatsApp at " + CONFIG.property.phone + ".",
      doneTitle: "Enquiry received",
      doneText: "Thank you! We will get back to you shortly with availability and your direct price. For an even faster reply, send us a WhatsApp message too: the text is ready to go.",
      honeypot: "Do not fill in this field",
    },
    ospitiSezione: {
      title: "Already booked with us?",
      text: "Our guest page has the practical information for your stay, how to reach us and all our guides to the area.",
      cta: "Go to the guest page",
    },
    footer: {
      tagline: "Seafront holiday home",
      contactTitle: "Contact",
      infoTitle: "Information",
      cis: "CIS",
      cin: "CIN",
      rights: "All rights reserved.",
      top: "Back to top",
      privacyUrl: "/privacy-en.html",
      ospiti: "Guest guide",
      ospitiUrl: "/ospiti-en.html",
    },
    calendario: {
      eyebrow: "Availability",
      title: "Are your dates free?",
      text: "The calendar marks the nights already booked. It is refreshed from the platforms every few hours, so treat it as a guide: the final confirmation comes from us.",
      caricamento: "Loading the calendar…",
      errore: "We cannot read the calendar right now. Send us your dates and we will reply.",
      libero: "Free",
      occupato: "Booked",
      precedente: "Previous month",
      successivo: "Next month",
      mesi: ["January","February","March","April","May","June","July","August","September","October","November","December"],
      giorni: ["M","T","W","T","F","S","S"],
      giorniEstesi: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],
      esempio: "Sample data — the real calendar is not available locally",
      guidaArrivo: "Tap your arrival day, then your departure day: the dates go straight into the request form.",
      guidaPartenza: "Arrival on {data}. Now tap your departure day.",
      conflitto: "There is a night already booked between these dates: choose another departure or arrival.",
      dal: "From", al: "to", notte: "night", notti: "nights",
      arrivoAria: "arrival", partenzaAria: "departure",
      richiedi: "Request these dates",
      annulla: "Clear dates",
    },
    stickyCta: "Check availability",
    whatsapp: {
      aria: "Message us on WhatsApp to book directly",
      message: "Hello! I would like to book Bellavista Domus directly. Could you tell me availability and price for these dates: ",
    },
    promo: {
      fasciaAria: "Book directly with us",
      fasciaAlto: "Book directly with us: we reply personally, with no middlemen, with availability and the price for your dates.",
      fasciaRecensioni: "Want to be our next guest? Write to us: we usually reply within a few hours.",
      modulo: "Request a quote",
      moduloTesto: "Prefer to message us right away? We usually reply within a few hours.",
      footer: "Book directly with us, with no middlemen.",
      whatsapp: "WhatsApp",
      email: "Email",
      emailOggetto: "Direct booking Bellavista Domus",
      emailTesto: "Hello, I would like to book Bellavista Domus directly.\n\nArrival:\nDeparture:\nNumber of guests:\n",
      dopoModulo: "Continue on WhatsApp",
      dopoModuloMessaggio: "Hello, I am {nome}. I have just sent an enquiry from the website{date} (guests: {ospiti}). I would like to book direct: could you confirm availability and price?",
      dopoModuloDate: ", from {arrivo} to {partenza}",
    },
    photoPlaceholder: "Photo coming soon",
    cookieBanner: {
      ariaLabel: "Cookie consent",
      text: "We only use Google Analytics if you consent, to understand how the site is used. No profiling cookies.",
      linkLabel: "Learn more",
      reject: "Decline",
      accept: "Accept",
    },
  },
  /* Francese e tedesco (settembre 2026): stessa struttura a chiavi di it/en.
     Fra un numero e "%" va uno spazio che non va a capo ( ), come vuole
     la tipografia francese e tedesca. Le recensioni restano nella lingua
     originale, con la traduzione sotto. */
  fr: {
    luogo: "Torre a Mare, Bari, Pouilles",
    nav: { home: "Accueil", house: "La maison", gallery: "Galerie", location: "Emplacement", explore: "Alentours", contact: "Contact", ospiti: "Voyageurs", book: "Réserver" },
    topbar: { address: "Ouvrir l'emplacement dans Google Maps", phone: "Appeler Bellavista Domus", email: "Écrire à Bellavista Domus" },
    hero: {
      title: "Bellavista Domus",
      subtitle: "À quelques pas de la mer.",
      info: `Jusqu'à ${CONFIG.property.guests} personnes, ${CONFIG.property.bedrooms} chambres, ${CONFIG.property.bathrooms} salles de bains`,
      ctaPrimary: "Vérifier les disponibilités",
      ctaSecondary: "Découvrir la maison",
      scroll: "Défiler",
    },
    intro: {
      eyebrow: "Bienvenue",
      title: "Votre séjour au bord de l'Adriatique",
      text: "Réveillez-vous face à la mer, ralentissez et vivez les Pouilles à votre rythme. Bellavista Domus est une maison de vacances privée, pensée pour les familles et les groupes qui recherchent de l'espace, du confort et la mer à deux pas.",
    },
    features: [
      { title: "À 10 m de la mer", desc: "Plage publique gratuite à deux pas de la porte." },
      { title: `Jusqu'à ${CONFIG.property.guests} personnes`, desc: "Des espaces pensés pour les familles et les groupes." },
      { title: `${CONFIG.property.bedrooms} chambres`, desc: "Des pièces privées et confortables pour chacun." },
      { title: `${CONFIG.property.bathrooms} salles de bains`, desc: "Confort et praticité pour tout le groupe." },
      { title: "Parking privé", desc: "Deux places réservées, sans souci." },
      { title: "Espaces extérieurs", desc: "Balcons et coin barbecue pour vivre dehors." },
    ],
    house: {
      eyebrow: "La propriété",
      title: "La maison",
      text: "Bellavista Domus est une maison entière, pensée pour ceux qui veulent partager leur séjour dans les Pouilles en famille ou entre amis, sans renoncer à l'espace ni à l'intimité.",
      items: {
        living: "Séjour",
        bedroom: "Chambres",
        kitchen: "Cuisine équipée",
        bathroom: "Salles de bains",
        balcony: "Balcons",
        outdoor: "Espaces extérieurs",
        parking: "Parking privé",
      },
    },
    gallery: { eyebrow: "Photographies", title: "Galerie" },
    testimonial: {
      title: "Ce qu'en disent nos voyageurs",
      translationLabel: "Lire la traduction en français",
      note: "Avis authentiques de voyageurs qui ont séjourné ici, reproduits intégralement depuis les plateformes sur lesquelles ils ont réservé. Chacun renvoie à la page de la maison sur Airbnb ou Booking.com, où l'on peut lire l'original.",
      reviews: [
        { platform: "airbnb", author: "Rosa", when: "octobre 2026", iso: "2026-10", stars: 5, rating: "Note de 5 sur 5", title: null, lang: "fr",
          quote: "Maison très agréable pour notre groupe de 6 personnes.\nAccueil très chaleureux de Francesco et très réactif pour répondre à nos demandes. Je recommande vivement.",
          translation: null,
          source: "Lire sur Airbnb" },
        { platform: "airbnb", author: "Joro", when: "octobre 2026", iso: "2026-10", stars: 5, rating: "Note de 5 sur 5", title: null, lang: "bg-Latn",
          quote: "Mqstoto e tiho i spokoino. Lokaciq top. Goreshto preporachvam. Bez zabelejki.",
          translation: "L'endroit est calme et paisible. Emplacement top. Je le recommande vivement. Rien à redire.",
          source: "Lire sur Airbnb" },
        { platform: "airbnb", author: "Carlos Alberto", when: "octobre 2026", iso: "2026-10", stars: 5, rating: "Note de 5 sur 5", title: null, lang: "es",
          quote: "Demoramos en buscar reserva en Bari y no encontrábamos sitio para 5 personas con dos baños y garaje cerca al centro histórico y por ello vimos el anuncio de Francesco que queda como a 8 km del centro de Bari, unos 10 minutos en carro. Estábamos con incertidumbre porque solo tenía 5 reseñas, pero finalmente ya en la propiedad despejamos nuestras dudas. Francesco y Simona estuvieron muy atentos a nuestra llegada y nuestra salida. Como la propiedad es grande pienso que por ello el Chek in se debe realizar personalmente por las indicaciones que da Francesco. Estuvimos 4 días y tomamos como base Torre a Mare para visitar Bari, Albarobello y otros pueblos alrededor y el sitio fue ideal para entrar y salir fácilmente. Si debes tener carro para llegar a la propiedad, aunque hay una ruta de buses que pasa cerca, pero la frecuencia es poca (no usamos transporte público). La casa de Francesco fue apta para el grupo familiar. Las habitaciones son el segundo piso y todas tienen salida al balcón.",
          translation: "Nous avons tardé à chercher un logement à Bari et ne trouvions rien pour 5 personnes avec deux salles de bains et un garage près du centre historique ; c'est ainsi que nous avons vu l'annonce de Francesco, à environ 8 km du centre de Bari, une dizaine de minutes en voiture. Nous étions hésitants car elle n'avait que 5 avis, mais une fois sur place nos doutes se sont dissipés. Francesco et Simona ont été très attentionnés à notre arrivée et à notre départ. Comme la maison est grande, je pense que c'est pour cela que l'arrivée se fait en personne, selon les indications de Francesco. Nous sommes restés 4 jours et avons pris Torre a Mare comme base pour visiter Bari, Alberobello et d'autres villages des environs, et l'endroit était idéal pour entrer et sortir facilement. Oui, il faut une voiture pour arriver à la maison : une ligne de bus passe à proximité, mais elle est peu fréquente (nous n'avons pas utilisé les transports en commun). La maison de Francesco convenait bien à notre groupe familial. Les chambres sont à l'étage et toutes donnent sur le balcon.",
          source: "Lire sur Airbnb" },
        { platform: "airbnb", author: "Neil", when: "septembre 2026", iso: "2026-09", stars: 5, rating: "Note de 5 sur 5", title: null, lang: "en",
          quote: "We stopped for five nights at Francesco's. He was a great host, contacted us with directions and recommendations before arrival and was there to great us upon arrival. The house is large and spacious with all you need, including a coffee machine. Francesco checked on us with regular messages and was a pleasure to speak to. All in all a great stay.",
          translation: "Nous avons séjourné cinq nuits chez Francesco. C'était un hôte formidable : il nous a contactés avant l'arrivée avec des indications et des recommandations, et il était là pour nous accueillir à notre arrivée. La maison est grande et spacieuse, avec tout le nécessaire, y compris une machine à café. Francesco a pris de nos nouvelles par des messages réguliers et c'était un plaisir de discuter avec lui. Dans l'ensemble, un excellent séjour.",
          source: "Lire sur Airbnb" },
        { platform: "airbnb", author: "Renáta", when: "septembre 2026", iso: "2026-09", stars: 5, rating: "Note de 5 sur 5", title: null, lang: "en",
          quote: "A wonderful place to stay – everything was perfect! The rooms are huge and spacious, with a large communal area that creates a really warm and welcoming atmosphere. The house also has a beautiful garden and a large terrace, which was perfect for relaxing and enjoying the surroundings.\nThe kitchen is fully equipped, and the whole house is spotlessly clean and has such a lovely atmosphere. It is a charming seaside home.\nWe were also welcomed with a lovely welcome package upon arrival, which was such a thoughtful touch.\nFrancesco was incredibly kind, helpful, and attentive, and we could always count on him whenever we needed anything.\nWe had a fantastic stay and would wholeheartedly recommend this beautiful place! ❤️",
          translation: "Un endroit merveilleux où séjourner : tout était parfait ! Les chambres sont immenses et spacieuses, avec un grand espace commun qui crée une atmosphère vraiment chaleureuse et accueillante. La maison a aussi un beau jardin et une grande terrasse, parfaite pour se détendre et profiter des environs.\nLa cuisine est entièrement équipée, toute la maison est d'une propreté impeccable et l'ambiance y est très agréable. C'est une charmante maison au bord de la mer.\nÀ notre arrivée, nous avons aussi été accueillis avec un joli panier de bienvenue, une attention vraiment délicate.\nFrancesco a été incroyablement gentil, serviable et attentionné, et nous avons toujours pu compter sur lui en cas de besoin.\nNous avons passé un séjour fantastique et recommandons de tout cœur ce magnifique endroit ! ❤️",
          source: "Lire sur Airbnb" },
        { platform: "booking", author: "Angela", when: "septembre 2026", iso: "2026-09", score: "9/10", rating: "Note de 9 sur 10", title: "Fantastic!", lang: "en",
          quote: "The villa was a perfect location for my needs,, close to family and a few steps from the sea. The host Francesco was amazing, very attentive and prompt\nIt's a perfect villa for a family, beautiful garden and very comfortable interior with a full kitchen , with all the amenities needed I will definitely be back.",
          translation: "Fantastique !\nLa villa était idéalement située pour mes besoins, près de ma famille et à quelques pas de la mer. L'hôte, Francesco, a été formidable, très attentionné et réactif.\nC'est une villa parfaite pour une famille, avec un beau jardin et un intérieur très confortable, une cuisine complète et tous les équipements nécessaires. Je reviendrai sans aucun doute.",
          source: "Lire sur Booking.com" },
        { platform: "airbnb", author: "Gaetana", when: "août 2026", iso: "2026-08", stars: 5, rating: "Note de 5 sur 5", title: null, lang: "it",
          quote:
            "Ci siamo trovati benissimo in 6, spazi ampi, casa completa di tutto e camere con aria condizionata, terrazzino esterno stupendo. Francesco è stato gentilissimo e disponibile per qualsiasi dubbio riguardo la casa e non solo. Ci è sembrato di essere a casa, con il vantaggio di essere a due passi dal mare. Consigliatissimo, spero di poterci tornare presto",
          translation:
            "Nous nous sommes très bien sentis à six : de grands espaces, une maison équipée de tout, des chambres climatisées et une magnifique petite terrasse. Francesco a été très gentil et disponible pour toutes nos questions, sur la maison et au-delà. Nous nous sommes sentis comme chez nous, avec l'avantage d'être à deux pas de la mer. Vivement recommandé, j'espère pouvoir y revenir bientôt.",
          source: "Lire sur Airbnb" },
      ],
    },
    amenities: {
      eyebrow: "Équipements",
      title: "Ce que vous trouverez sur place",
      text: "Tout le nécessaire pour une semaine en famille ou entre amis, sans rien devoir acheter en arrivant.",
      bedsTitle: "Les couchages",
      beds: [
        { room: "Chambre 1", detail: "Lit double", places: "2 places" },
        { room: "Chambre 2", detail: "Lit double", places: "2 places" },
        { room: "Chambre 3", detail: "Petit lit double et lits superposés", places: "3 places" },
        { room: "Chambre 4", detail: "Canapé-lit double", places: "2 places" },
      ],
      groups: [
        {
          title: "Cuisine",
          items: ["Four", "Friteuse à air", "Lave-vaisselle", "Réfrigérateur avec congélateur", "Machine à café", "Casseroles et poêles", "Assiettes, verres, couverts et tasses"],
        },
        {
          title: "Climatisation",
          items: ["Climatisation réversible (chaud/froid) dans les quatre chambres", "Climatisation réversible (chaud/froid) dans le salon"],
        },
        {
          title: "Salles de bains et linge",
          items: ["Deux salles de bains, toutes deux avec douche", "Draps et serviettes inclus", "Lave-linge", "Lave-linge séchant", "Étendoir", "Sèche-cheveux", "Savon"],
        },
        {
          title: "Connexion",
          items: ["Wi-Fi fibre jusqu'à 500 Mbit/s", "TV au salon avec Netflix et d'autres services de streaming"],
        },
        {
          title: "Espaces extérieurs",
          items: ["Jardin privé", "Barbecue au charbon de bois", "Plus de 12 places assises en plein air, sur plusieurs tables", "Chaises longues"],
        },
        {
          title: "Parking",
          items: ["Deux places de parking privées et gratuites", "De la place pour les scooters et les vélos", "Stationnement libre et gratuit également dans la rue"],
        },
      ],
      familyTitle: "Pour les familles",
      familyText: "Chaise haute, lit bébé, barrières de lit et table à langer sont disponibles sans frais supplémentaires. Signalez-le-nous au moment de la réservation, et tout sera prêt à votre arrivée.",
      rulesTitle: "Informations pratiques",
      rules: [
        { label: "Séjour minimum", value: "2 nuits en basse saison, 4 en haute saison" },
        { label: "Ménage de fin de séjour", value: "149 €, en supplément du séjour" },
        { label: "Arrivée", value: "à partir de 15h00" },
        { label: "Départ", value: "avant 11h00" },
        { label: "Tabac", value: "uniquement à l'extérieur" },
        { label: "Animaux", value: "de petite et moyenne taille, avec un léger supplément pour le ménage" },
        { label: "Fêtes", value: "non autorisées" },
      ],
    },
    location: {
      eyebrow: "Où nous sommes",
      title: "La mer est juste devant",
      text: "À quelques pas de l'Adriatique, Bellavista Domus offre un séjour authentique en bord de mer à Torre a Mare, tout près de Bari et du meilleur des Pouilles.",
      mapEyebrow: "Sur la carte",
      mapTitle: "Comment nous trouver",
      mapShow: "Afficher la carte",
      mapPrivacy: "En chargeant la carte, Google reçoit votre adresse IP.",
      mapOpen: "Ouvrir dans Google Maps",
      distances: [
        { value: "10 m", label: "de la plage" },
        { value: "5 min", label: "à pied du petit port" },
        { value: "15 min", label: "en voiture de Bari" },
        { value: "25 min", label: "de l'aéroport de Bari" },
      ],
      exploreEyebrow: "Aux alentours",
      exploreTitle: "Découvrir les Pouilles",
      itinerario: { text: "Choisissez les lieux que vous voulez voir et le nombre de jours dont vous disposez. Nous organisons les journées, les bus et les trains.", cta: "Créez votre itinéraire dans les Pouilles", link: "/itinerari-fr.html" },
      places: [
        { key: "torreamare", name: "Torre a Mare", desc: "Le village de pêcheurs où se trouve Bellavista Domus.", link: "/torre-a-mare-fr.html", linkLabel: "Que voir à Torre a Mare" },
        { key: "bari", name: "Bari", desc: "La capitale des Pouilles, entre vieille ville et front de mer.", link: "/bari-fr.html", linkLabel: "Que voir à Bari" },
        { key: "polignano", name: "Polignano a Mare", desc: "Célèbre pour ses falaises à pic sur la mer.", link: "/polignano-a-mare-fr.html", linkLabel: "Que voir à Polignano a Mare" },
        { key: "monopoli", name: "Monopoli", desc: "Port historique et vieille ville face à l'Adriatique.", link: "/monopoli-fr.html", linkLabel: "Que voir à Monopoli" },
        { key: "alberobello", name: "Alberobello", desc: "Patrimoine de l'UNESCO, célèbre pour ses trulli.", link: "/alberobello-fr.html", linkLabel: "Que voir à Alberobello" },
        { key: "castellana", name: "Grottes de Castellana", desc: "Soixante mètres sous terre, entre stalactites et albâtre.", link: "/grotte-di-castellana-fr.html", linkLabel: "Comment les visiter" },
        { key: "valleditria", name: "Vallée d'Itria", desc: "Locorotondo, Cisternino, Martina Franca et Ostuni.", link: "/valle-d-itria-fr.html", linkLabel: "Le circuit en une journée" },
        { key: "matera", name: "Matera", desc: "Les Sassi, patrimoine de l'UNESCO, à un peu plus d'une heure.", link: "/matera-fr.html", linkLabel: "Organiser la visite" },
      ],
    },
    faq: {
      eyebrow: "Questions fréquentes",
      title: "Les réponses aux questions les plus courantes",
      text: "Si vous ne trouvez pas ce que vous cherchez, écrivez-nous : nous répondons généralement en quelques heures.",
      items: [
        { q: "Puis-je réserver directement auprès de vous ?",
          a: "Oui : écrivez-nous par e-mail, WhatsApp ou avec le formulaire du site. Nous vous répondons nous-mêmes, sans intermédiaire, avec les disponibilités et le prix pour vos dates." },
        { q: "Combien de personnes la maison peut-elle accueillir ?",
          a: "Jusqu'à 9 personnes dans 4 chambres : deux chambres avec lit double, une troisième avec un petit lit double et des lits superposés, et une quatrième, au rez-de-chaussée, avec un canapé-lit double. Il y a deux salles de bains, toutes deux avec douche." },
        { q: "À quelle distance se trouve vraiment la mer ?",
          a: "Dix mètres, avec une petite anse de sable juste devant la maison. On traverse la route et on est sur la plage publique, où sable et rochers alternent. La mer se voit depuis deux des quatre chambres, et on l'entend le soir, fenêtres ouvertes." },
        { q: "Quelle est la durée minimale du séjour ?",
          a: "Deux nuits en basse saison et quatre nuits en haute saison." },
        { q: "À quelle heure se font l'arrivée et le départ ?",
          a: "L'arrivée se fait à partir de 15h00, le départ avant 11h00. Si votre vol ou votre train a des horaires compliqués, écrivez-nous : nous essayons de nous adapter quand le calendrier le permet." },
        { q: "Le ménage de fin de séjour est-il inclus ?",
          a: "Non, il s'ajoute au prix du séjour et coûte 149 €. C'est un montant unique, qui ne dépend ni de la durée du séjour ni du nombre de personnes." },
        { q: "Faut-il payer la taxe de séjour ?",
          a: "Oui, elle se paie sur place et elle est due à la commune de Bari, pas à nous. Le règlement municipal prévoit des exonérations — pour les mineurs et au-delà d'un certain nombre de nuits consécutives — nous vous confirmons donc le montant exact au moment de la réservation, selon le nombre de personnes et la durée du séjour." },
        { q: "Les draps et les serviettes sont-ils fournis ?",
          a: "Oui, les draps et les serviettes sont inclus et prêts à votre arrivée. Vous trouverez aussi sur place du savon, un sèche-cheveux, un lave-linge, un lave-linge séchant et un étendoir." },
        { q: "Y a-t-il un parking ?",
          a: "Oui, deux places de parking privées et gratuites à l'intérieur de la propriété, avec de la place aussi pour les scooters et les vélos. À l'extérieur, le stationnement est libre et gratuit." },
        { q: "Les animaux sont-ils acceptés ?",
          a: "Oui, les chiens et les chats de petite et moyenne taille sont les bienvenus, avec un léger supplément pour le ménage. Merci de nous le signaler au moment de la réservation." },
        { q: "Peut-on fumer ?",
          a: "Uniquement à l'extérieur. Le jardin et les espaces extérieurs sont à votre disposition ; on ne fume pas à l'intérieur de la maison." },
        { q: "Y a-t-il la climatisation ?",
          a: "Oui, dans les quatre chambres et au salon, avec une fonction rafraîchissement et chauffage. La maison est donc confortable aussi hors saison." },
        { q: "Comment est la connexion internet ?",
          a: "Wi-Fi fibre jusqu'à 500 Mbit/s dans toute la maison. La connexion convient aussi à ceux qui doivent travailler ou faire des visioconférences pendant le séjour." },
        { q: "Avez-vous des équipements pour les jeunes enfants ?",
          a: "Oui : chaise haute, lit bébé, barrières de lit et table à langer, sans frais supplémentaires. Il faut toutefois les demander au moment de la réservation, pour que tout soit prêt à votre arrivée." },
        { q: "Peut-on organiser des fêtes ou des événements ?",
          a: "Non, les fêtes et les événements ne sont pas autorisés. La maison est pensée pour les familles et les groupes en quête de tranquillité, et nous tenons à nos bonnes relations avec le voisinage." },
        { q: "Y a-t-il une piscine ?",
          a: "Pas encore : une piscine est prévue pour l'été 2027. Aujourd'hui, la maison mise sur autre chose — la mer à dix mètres, avec l'anse de sable juste devant, et un jardin privé avec plus de 12 places assises en plein air et le barbecue. Si vous envisagez un séjour à l'été 2027, écrivez-nous avant de réserver : nous vous dirons où en sont les travaux, pour que vous ne réserviez pas sur une simple promesse." },
        { q: "Comment rejoindre Torre a Mare ?",
          a: "En voiture, on prend la sortie Torre a Mare centro et on est à la maison en deux minutes ; depuis l'aéroport de Bari, il faut environ 20 minutes, 25 avec la circulation. En transports en commun, le plus simple est le bus 12 (ou 12/) depuis la gare centrale de Bari. Une fois sur place, la voiture n'est pas nécessaire pour la plage et le village ; elle l'est pour les courses et les services, à environ cinq minutes.",
          href: "/come-arrivare-fr.html", linkLabel: "Tous les détails pour venir" },
      ],
    },
    booking: {
      eyebrow: "Réserver",
      title: "Prêt à vous réveiller face à la mer ?",
      text: "Réservez directement auprès de nous par e-mail, WhatsApp ou avec le formulaire : nous vous répondons nous-mêmes, sans intermédiaire, avec les disponibilités et le prix pour vos dates.",
      direct: "Écrivez-nous et réservez en direct",
      alt: "Ou réservez où vous préférez",
      booking: "Booking.com",
      airbnb: "Airbnb",
    },
    form: {
      eyebrow: "Demande",
      title: "Vérifiez les dates de votre séjour",
      text: "Dites-nous quand vous aimeriez venir et combien vous êtes : nous vous répondons avec les disponibilités et le prix, généralement en quelques heures. Si vos dates ne sont pas encore fixées, laissez-les vides et précisez-le dans le message.",
      name: "Nom et prénom",
      arrival: "Arrivée (facultatif)",
      departure: "Départ (facultatif)",
      email: "E-mail",
      guests: "Personnes",
      message: "Message (facultatif)",
      consent: "J'ai lu et j'accepte la",
      consentLink: "politique de confidentialité",
      submit: "Envoyer la demande",
      sending: "Envoi en cours…",
      error: "Impossible d'envoyer la demande. Écrivez-nous directement à " + CONFIG.property.email + " ou sur WhatsApp au " + CONFIG.property.phone + ".",
      doneTitle: "Demande reçue",
      doneText: "Merci ! Nous vous répondons au plus vite avec les disponibilités et le prix direct. Pour une réponse encore plus rapide, envoyez-nous aussi un message sur WhatsApp : le texte est déjà prêt.",
      honeypot: "Ne pas remplir ce champ",
    },
    ospitiSezione: {
      title: "Vous avez déjà réservé ?",
      text: "La page qui vous est dédiée réunit les informations pratiques pour votre séjour, nos coordonnées et tous nos guides des alentours.",
      cta: "Accéder à la page voyageurs",
    },
    footer: {
      tagline: "Maison de vacances en bord de mer",
      contactTitle: "Contact",
      infoTitle: "Informations",
      cis: "CIS",
      cin: "CIN",
      rights: "Tous droits réservés.",
      top: "Haut de page",
      privacyUrl: "/privacy-fr.html",
      ospiti: "Guide des voyageurs",
      ospitiUrl: "/ospiti-fr.html",
    },
    calendario: {
      eyebrow: "Disponibilités",
      title: "Vos dates sont-elles libres ?",
      text: "Le calendrier indique les nuits déjà réservées. Il est mis à jour depuis les plateformes toutes les quelques heures : considérez-le comme une indication, la confirmation définitive vient de nous.",
      caricamento: "Lecture du calendrier…",
      errore: "Impossible de lire le calendrier pour le moment. Envoyez-nous vos dates et nous vous répondrons.",
      libero: "Libre",
      occupato: "Réservé",
      precedente: "Mois précédent",
      successivo: "Mois suivant",
      mesi: ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"],
      giorni: ["L","M","M","J","V","S","D"],
      giorniEstesi: ["lundi","mardi","mercredi","jeudi","vendredi","samedi","dimanche"],
      esempio: "Données d'exemple — le vrai calendrier n'est pas disponible en local",
      guidaArrivo: "Touchez le jour d'arrivée, puis celui du départ : les dates passent directement dans le formulaire de demande.",
      guidaPartenza: "Arrivée le {data}. Touchez maintenant le jour du départ.",
      conflitto: "Une nuit est déjà réservée entre ces dates : choisissez un autre départ ou une autre arrivée.",
      dal: "Du", al: "au", notte: "nuit", notti: "nuits",
      arrivoAria: "arrivée", partenzaAria: "départ",
      richiedi: "Demander ces dates",
      annulla: "Effacer les dates",
    },
    stickyCta: "Vérifier les disponibilités",
    whatsapp: {
      aria: "Écrivez-nous sur WhatsApp pour réserver en direct",
      message: "Bonjour ! Je souhaite réserver Bellavista Domus en direct. Pourriez-vous m'indiquer les disponibilités et le prix pour ces dates : ",
    },
    promo: {
      fasciaAria: "Réservez directement auprès de nous",
      fasciaAlto: "Réservez directement auprès de nous : nous vous répondons nous-mêmes, sans intermédiaire, avec les disponibilités et le prix pour vos dates.",
      fasciaRecensioni: "Envie d'être nos prochains voyageurs ? Écrivez-nous : nous répondons généralement en quelques heures.",
      modulo: "Demander un devis",
      moduloTesto: "Vous préférez nous écrire tout de suite ? Nous répondons généralement en quelques heures.",
      footer: "Réservez directement auprès de nous, sans intermédiaire.",
      whatsapp: "WhatsApp",
      email: "E-mail",
      emailOggetto: "Réservation directe Bellavista Domus",
      emailTesto: "Bonjour, je souhaite réserver Bellavista Domus en direct.\n\nArrivée :\nDépart :\nNombre de personnes :\n",
      dopoModulo: "Continuer sur WhatsApp",
      dopoModuloMessaggio: "Bonjour, je suis {nome}. Je viens d'envoyer une demande depuis le site{date} (personnes : {ospiti}). Je souhaite réserver en direct : pourriez-vous me confirmer les disponibilités et le prix ?",
      dopoModuloDate: ", du {arrivo} au {partenza}",
    },
    photoPlaceholder: "Photo à venir",
    cookieBanner: {
      ariaLabel: "Consentement aux cookies",
      text: "Nous utilisons Google Analytics uniquement si vous y consentez, pour comprendre comment le site est utilisé. Aucun cookie de profilage.",
      linkLabel: "En savoir plus",
      reject: "Refuser",
      accept: "Accepter",
    },
  },
  de: {
    luogo: "Torre a Mare, Bari, Apulien",
    nav: { home: "Start", house: "Das Haus", gallery: "Galerie", location: "Lage", explore: "Umgebung", contact: "Kontakt", ospiti: "Gäste", book: "Jetzt buchen" },
    topbar: { address: "Lage in Google Maps öffnen", phone: "Bellavista Domus anrufen", email: "E-Mail an Bellavista Domus" },
    hero: {
      title: "Bellavista Domus",
      subtitle: "Nur wenige Schritte vom Meer.",
      info: `Bis zu ${CONFIG.property.guests} Gäste, ${CONFIG.property.bedrooms} Schlafzimmer, ${CONFIG.property.bathrooms} Badezimmer`,
      ctaPrimary: "Verfügbarkeit prüfen",
      ctaSecondary: "Das Haus entdecken",
      scroll: "Scrollen",
    },
    intro: {
      eyebrow: "Willkommen",
      title: "Ihr Aufenthalt an der Adria",
      text: "Mit Blick aufs Meer aufwachen, einen Gang zurückschalten und Apulien in Ihrem eigenen Tempo erleben. Bellavista Domus ist ein privates Ferienhaus für Familien und Gruppen, die Platz, Komfort und das Meer direkt vor der Tür suchen.",
    },
    features: [
      { title: "10 m vom Meer", desc: "Freier Strand direkt vor der Haustür." },
      { title: `Bis zu ${CONFIG.property.guests} Gäste`, desc: "Platz für Familien und größere Gruppen." },
      { title: `${CONFIG.property.bedrooms} Schlafzimmer`, desc: "Private, komfortable Zimmer für alle." },
      { title: `${CONFIG.property.bathrooms} Badezimmer`, desc: "Bequem und praktisch für die ganze Gruppe." },
      { title: "Privatparkplatz", desc: "Zwei reservierte Stellplätze, ganz ohne Sorgen." },
      { title: "Außenbereiche", desc: "Balkone und Grillplatz für das Leben im Freien." },
    ],
    house: {
      eyebrow: "Die Unterkunft",
      title: "Das Haus",
      text: "Bellavista Domus ist ein ganzes Haus für alle, die ihre Zeit in Apulien mit der Familie oder mit Freunden verbringen möchten, ohne auf Platz und Privatsphäre zu verzichten.",
      items: {
        living: "Wohnzimmer",
        bedroom: "Schlafzimmer",
        kitchen: "Voll ausgestattete Küche",
        bathroom: "Badezimmer",
        balcony: "Balkone",
        outdoor: "Außenbereiche",
        parking: "Privatparkplatz",
      },
    },
    gallery: { eyebrow: "Fotos", title: "Galerie" },
    testimonial: {
      title: "Das sagen unsere Gäste",
      translationLabel: "Deutsche Übersetzung lesen",
      note: "Echte Bewertungen von Gästen, die hier übernachtet haben, vollständig von den Plattformen übernommen, auf denen sie gebucht haben. Jede verweist auf die Seite des Hauses bei Airbnb oder Booking.com, wo das Original zu lesen ist.",
      reviews: [
        { platform: "airbnb", author: "Rosa", when: "Oktober 2026", iso: "2026-10", stars: 5, rating: "Bewertung 5 von 5", title: null, lang: "fr",
          quote: "Maison très agréable pour notre groupe de 6 personnes.\nAccueil très chaleureux de Francesco et très réactif pour répondre à nos demandes. Je recommande vivement.",
          translation: "Sehr angenehmes Haus für unsere Gruppe von 6 Personen.\nSehr herzlicher Empfang durch Francesco, der auf unsere Anfragen sehr schnell reagiert hat. Ich kann es nur empfehlen.",
          source: "Auf Airbnb lesen" },
        { platform: "airbnb", author: "Joro", when: "Oktober 2026", iso: "2026-10", stars: 5, rating: "Bewertung 5 von 5", title: null, lang: "bg-Latn",
          quote: "Mqstoto e tiho i spokoino. Lokaciq top. Goreshto preporachvam. Bez zabelejki.",
          translation: "Die Unterkunft ist ruhig und friedlich. Top-Lage. Sehr zu empfehlen. Nichts zu beanstanden.",
          source: "Auf Airbnb lesen" },
        { platform: "airbnb", author: "Carlos Alberto", when: "Oktober 2026", iso: "2026-10", stars: 5, rating: "Bewertung 5 von 5", title: null, lang: "es",
          quote: "Demoramos en buscar reserva en Bari y no encontrábamos sitio para 5 personas con dos baños y garaje cerca al centro histórico y por ello vimos el anuncio de Francesco que queda como a 8 km del centro de Bari, unos 10 minutos en carro. Estábamos con incertidumbre porque solo tenía 5 reseñas, pero finalmente ya en la propiedad despejamos nuestras dudas. Francesco y Simona estuvieron muy atentos a nuestra llegada y nuestra salida. Como la propiedad es grande pienso que por ello el Chek in se debe realizar personalmente por las indicaciones que da Francesco. Estuvimos 4 días y tomamos como base Torre a Mare para visitar Bari, Albarobello y otros pueblos alrededor y el sitio fue ideal para entrar y salir fácilmente. Si debes tener carro para llegar a la propiedad, aunque hay una ruta de buses que pasa cerca, pero la frecuencia es poca (no usamos transporte público). La casa de Francesco fue apta para el grupo familiar. Las habitaciones son el segundo piso y todas tienen salida al balcón.",
          translation: "Wir haben spät nach einer Unterkunft in Bari gesucht und nichts für 5 Personen mit zwei Bädern und Garage in der Nähe der Altstadt gefunden; so sind wir auf das Inserat von Francesco gestoßen, etwa 8 km vom Zentrum von Bari entfernt, rund 10 Minuten mit dem Auto. Wir waren unsicher, weil es nur 5 Bewertungen hatte, aber vor Ort waren unsere Zweifel ausgeräumt. Francesco und Simona waren bei unserer Ankunft und Abreise sehr aufmerksam. Da das Haus groß ist, erfolgt der Check-in wohl deshalb persönlich, nach den Anweisungen von Francesco. Wir waren 4 Tage dort und haben Torre a Mare als Ausgangspunkt genutzt, um Bari, Alberobello und andere Orte in der Umgebung zu besuchen, und die Lage war ideal, um bequem hin und her zu fahren. Ja, man braucht ein Auto, um zum Haus zu kommen: In der Nähe fährt eine Buslinie, aber nur selten (wir haben keine öffentlichen Verkehrsmittel genutzt). Francescos Haus war für unsere Familiengruppe gut geeignet. Die Schlafzimmer liegen im Obergeschoss und haben alle Zugang zum Balkon.",
          source: "Auf Airbnb lesen" },
        { platform: "airbnb", author: "Neil", when: "September 2026", iso: "2026-09", stars: 5, rating: "Bewertung 5 von 5", title: null, lang: "en",
          quote: "We stopped for five nights at Francesco's. He was a great host, contacted us with directions and recommendations before arrival and was there to great us upon arrival. The house is large and spacious with all you need, including a coffee machine. Francesco checked on us with regular messages and was a pleasure to speak to. All in all a great stay.",
          translation: "Wir haben fünf Nächte bei Francesco verbracht. Er war ein toller Gastgeber, hat uns vor der Anreise mit Wegbeschreibung und Empfehlungen kontaktiert und war bei unserer Ankunft da, um uns zu begrüßen. Das Haus ist groß und geräumig und hat alles, was man braucht, einschließlich einer Kaffeemaschine. Francesco hat sich regelmäßig per Nachricht nach uns erkundigt, und es war ein Vergnügen, mit ihm zu sprechen. Alles in allem ein toller Aufenthalt.",
          source: "Auf Airbnb lesen" },
        { platform: "airbnb", author: "Renáta", when: "September 2026", iso: "2026-09", stars: 5, rating: "Bewertung 5 von 5", title: null, lang: "en",
          quote: "A wonderful place to stay – everything was perfect! The rooms are huge and spacious, with a large communal area that creates a really warm and welcoming atmosphere. The house also has a beautiful garden and a large terrace, which was perfect for relaxing and enjoying the surroundings.\nThe kitchen is fully equipped, and the whole house is spotlessly clean and has such a lovely atmosphere. It is a charming seaside home.\nWe were also welcomed with a lovely welcome package upon arrival, which was such a thoughtful touch.\nFrancesco was incredibly kind, helpful, and attentive, and we could always count on him whenever we needed anything.\nWe had a fantastic stay and would wholeheartedly recommend this beautiful place! ❤️",
          translation: "Ein wunderbarer Ort für einen Aufenthalt – alles war perfekt! Die Zimmer sind riesig und geräumig, mit einem großen Gemeinschaftsbereich, der eine wirklich warme und einladende Atmosphäre schafft. Das Haus hat außerdem einen schönen Garten und eine große Terrasse, perfekt zum Entspannen und um die Umgebung zu genießen.\nDie Küche ist voll ausgestattet, das ganze Haus ist blitzsauber und hat eine sehr angenehme Atmosphäre. Ein charmantes Haus am Meer.\nBei der Ankunft wurden wir außerdem mit einem schönen Willkommenspaket empfangen – eine wirklich aufmerksame Geste.\nFrancesco war unglaublich freundlich, hilfsbereit und aufmerksam, und wir konnten uns jederzeit auf ihn verlassen, wenn wir etwas brauchten.\nWir hatten einen fantastischen Aufenthalt und können diesen wunderschönen Ort von Herzen empfehlen! ❤️",
          source: "Auf Airbnb lesen" },
        { platform: "booking", author: "Angela", when: "September 2026", iso: "2026-09", score: "9/10", rating: "Bewertung 9 von 10", title: "Fantastic!", lang: "en",
          quote: "The villa was a perfect location for my needs,, close to family and a few steps from the sea. The host Francesco was amazing, very attentive and prompt\nIt's a perfect villa for a family, beautiful garden and very comfortable interior with a full kitchen , with all the amenities needed I will definitely be back.",
          translation: "Fantastisch!\nDie Villa lag perfekt für meine Bedürfnisse, nah bei der Familie und nur wenige Schritte vom Meer. Der Gastgeber Francesco war großartig, sehr aufmerksam und schnell.\nEine perfekte Villa für eine Familie, mit schönem Garten und sehr gemütlichen Innenräumen, einer voll ausgestatteten Küche und allem, was man braucht. Ich komme ganz sicher wieder.",
          source: "Auf Booking.com lesen" },
        { platform: "airbnb", author: "Gaetana", when: "August 2026", iso: "2026-08", stars: 5, rating: "Bewertung 5 von 5", title: null, lang: "it",
          quote:
            "Ci siamo trovati benissimo in 6, spazi ampi, casa completa di tutto e camere con aria condizionata, terrazzino esterno stupendo. Francesco è stato gentilissimo e disponibile per qualsiasi dubbio riguardo la casa e non solo. Ci è sembrato di essere a casa, con il vantaggio di essere a due passi dal mare. Consigliatissimo, spero di poterci tornare presto",
          translation:
            "Wir haben uns zu sechst sehr wohlgefühlt: viel Platz, ein Haus mit allem, was man braucht, klimatisierte Zimmer und eine wunderschöne kleine Terrasse. Francesco war äußerst freundlich und bei jeder Frage zum Haus und darüber hinaus hilfsbereit. Wir haben uns wie zu Hause gefühlt, mit dem Vorteil, nur zwei Schritte vom Meer entfernt zu sein. Sehr zu empfehlen, ich hoffe, bald wiederzukommen.",
          source: "Auf Airbnb lesen" },
      ],
    },
    amenities: {
      eyebrow: "Ausstattung",
      title: "Was Sie im Haus erwartet",
      text: "Alles, was Sie für eine Woche mit Familie oder Freunden brauchen, ohne bei der Ankunft etwas kaufen zu müssen.",
      bedsTitle: "Schlafmöglichkeiten",
      beds: [
        { room: "Schlafzimmer 1", detail: "Doppelbett", places: "2 Personen" },
        { room: "Schlafzimmer 2", detail: "Doppelbett", places: "2 Personen" },
        { room: "Schlafzimmer 3", detail: "Kleines Doppelbett und Etagenbett", places: "3 Personen" },
        { room: "Schlafzimmer 4", detail: "Doppel-Schlafsofa", places: "2 Personen" },
      ],
      groups: [
        {
          title: "Küche",
          items: ["Backofen", "Heißluftfritteuse", "Geschirrspüler", "Kühlschrank mit Gefrierfach", "Kaffeemaschine", "Töpfe und Pfannen", "Teller, Gläser, Besteck und Tassen"],
        },
        {
          title: "Klima",
          items: ["Klimaanlage mit Heizfunktion in allen vier Schlafzimmern", "Klimaanlage mit Heizfunktion im Wohnzimmer"],
        },
        {
          title: "Bäder und Wäsche",
          items: ["Zwei Badezimmer, beide mit Dusche", "Bettwäsche und Handtücher inklusive", "Waschmaschine", "Waschtrockner", "Wäscheständer", "Haartrockner", "Seife"],
        },
        {
          title: "Internet",
          items: ["Glasfaser-WLAN bis 500 Mbit/s", "Fernseher im Wohnzimmer mit Netflix und weiteren Streamingdiensten"],
        },
        {
          title: "Außenbereiche",
          items: ["Privater Garten", "Holzkohlegrill", "Über 12 Sitzplätze im Freien an mehreren Tischen", "Liegestühle"],
        },
        {
          title: "Parken",
          items: ["Zwei kostenlose Privatparkplätze", "Platz für Roller und Fahrräder", "Kostenloses Parken auch auf der Straße vor dem Grundstück"],
        },
      ],
      familyTitle: "Für Familien",
      familyText: "Hochstuhl, Babybett, Bettgitter und Wickelauflage stehen ohne Aufpreis zur Verfügung. Sagen Sie uns bei der Buchung Bescheid, dann ist bei Ihrer Ankunft alles vorbereitet.",
      rulesTitle: "Praktische Informationen",
      rules: [
        { label: "Mindestaufenthalt", value: "2 Nächte in der Nebensaison, 4 in der Hochsaison" },
        { label: "Endreinigung", value: "149 €, zusätzlich zum Aufenthalt" },
        { label: "Check-in", value: "ab 15:00 Uhr" },
        { label: "Check-out", value: "bis 11:00 Uhr" },
        { label: "Rauchen", value: "nur im Freien" },
        { label: "Haustiere", value: "kleine und mittelgroße, mit geringem Reinigungsaufschlag" },
        { label: "Partys", value: "nicht erlaubt" },
      ],
    },
    location: {
      eyebrow: "Wo wir sind",
      title: "Das Meer liegt direkt vor der Tür",
      text: "Nur wenige Schritte von der Adria entfernt bietet Bellavista Domus einen authentischen Aufenthalt an der Küste von Torre a Mare, ganz in der Nähe von Bari und den schönsten Orten Apuliens.",
      mapEyebrow: "Auf der Karte",
      mapTitle: "So finden Sie uns",
      mapShow: "Karte anzeigen",
      mapPrivacy: "Beim Laden der Karte erhält Google Ihre IP-Adresse.",
      mapOpen: "In Google Maps öffnen",
      distances: [
        { value: "10 m", label: "zum Strand" },
        { value: "5 Min.", label: "zu Fuß zum kleinen Hafen" },
        { value: "15 Min.", label: "mit dem Auto nach Bari" },
        { value: "25 Min.", label: "vom Flughafen Bari" },
      ],
      exploreEyebrow: "In der Umgebung",
      exploreTitle: "Apulien entdecken",
      itinerario: { text: "Wählen Sie die Orte, die Sie sehen möchten, und wie viele Tage Sie haben. Tage, Busse und Züge ordnen wir für Sie.", cta: "Ihre Reiseroute durch Apulien", link: "/itinerari-de.html" },
      places: [
        { key: "torreamare", name: "Torre a Mare", desc: "Das Fischerdorf, in dem Bellavista Domus liegt.", link: "/torre-a-mare-de.html", linkLabel: "Sehenswertes in Torre a Mare" },
        { key: "bari", name: "Bari", desc: "Die Hauptstadt Apuliens, zwischen Altstadt und Uferpromenade.", link: "/bari-de.html", linkLabel: "Sehenswertes in Bari" },
        { key: "polignano", name: "Polignano a Mare", desc: "Berühmt für seine steil ins Meer abfallenden Klippen.", link: "/polignano-a-mare-de.html", linkLabel: "Sehenswertes in Polignano a Mare" },
        { key: "monopoli", name: "Monopoli", desc: "Historischer Hafen und Altstadt an der Adria.", link: "/monopoli-de.html", linkLabel: "Sehenswertes in Monopoli" },
        { key: "alberobello", name: "Alberobello", desc: "UNESCO-Welterbe, berühmt für seine Trulli.", link: "/alberobello-de.html", linkLabel: "Sehenswertes in Alberobello" },
        { key: "castellana", name: "Grotten von Castellana", desc: "Sechzig Meter unter der Erde, zwischen Stalaktiten und Alabaster.", link: "/grotte-di-castellana-de.html", linkLabel: "So besuchen Sie sie" },
        { key: "valleditria", name: "Valle d'Itria", desc: "Locorotondo, Cisternino, Martina Franca und Ostuni.", link: "/valle-d-itria-de.html", linkLabel: "Die Tagestour" },
        { key: "matera", name: "Matera", desc: "Die Sassi, UNESCO-Welterbe, gut eine Stunde entfernt.", link: "/matera-de.html", linkLabel: "Den Besuch planen" },
      ],
    },
    faq: {
      eyebrow: "Häufige Fragen",
      title: "Antworten auf die häufigsten Fragen",
      text: "Wenn Sie nicht finden, was Sie suchen, schreiben Sie uns: Wir antworten meist innerhalb weniger Stunden.",
      items: [
        { q: "Kann ich direkt bei Ihnen buchen?",
          a: "Ja: Schreiben Sie uns per E-Mail, WhatsApp oder über das Formular auf der Website. Wir antworten Ihnen persönlich, ohne Vermittler, mit Verfügbarkeit und Preis für Ihre Daten." },
        { q: "Wie viele Personen finden im Haus Platz?",
          a: "Bis zu 9 Gäste in 4 Schlafzimmern: zwei Schlafzimmer mit Doppelbett, ein drittes mit einem kleinen Doppelbett und einem Etagenbett und ein viertes im Erdgeschoss mit einem Doppel-Schlafsofa. Es gibt zwei Badezimmer, beide mit Dusche." },
        { q: "Wie weit ist das Meer wirklich entfernt?",
          a: "Zehn Meter, mit einer kleinen Sandbucht direkt vor dem Haus. Man überquert die Straße und ist am freien Strand, wo sich Sand und Felsen abwechseln. Das Meer sieht man von zwei der vier Schlafzimmer aus, und abends hört man es bei offenem Fenster." },
        { q: "Wie lange ist der Mindestaufenthalt?",
          a: "Zwei Nächte in der Nebensaison und vier Nächte in der Hochsaison." },
        { q: "Wann sind Check-in und Check-out?",
          a: "Check-in ist ab 15:00 Uhr, Check-out bis 11:00 Uhr. Wenn Ihr Flug oder Zug zu ungünstigen Zeiten geht, schreiben Sie uns: Wir versuchen, Ihnen entgegenzukommen, wenn der Kalender es erlaubt." },
        { q: "Ist die Endreinigung inbegriffen?",
          a: "Nein, sie kommt zum Preis des Aufenthalts hinzu und kostet 149 €. Es ist ein einmaliger Betrag, unabhängig von der Dauer des Aufenthalts und der Zahl der Gäste." },
        { q: "Muss man Kurtaxe zahlen?",
          a: "Ja, sie wird vor Ort bezahlt und steht der Gemeinde Bari zu, nicht uns. Die städtische Satzung sieht Befreiungen vor – für Minderjährige und ab einer bestimmten Zahl aufeinanderfolgender Nächte –, daher bestätigen wir Ihnen den genauen Betrag bei der Buchung, je nachdem, wie viele Sie sind und wie lange Sie bleiben." },
        { q: "Sind Bettwäsche und Handtücher inklusive?",
          a: "Ja, Bettwäsche und Handtücher sind inklusive und liegen bei Ihrer Ankunft bereit. Im Haus finden Sie außerdem Seife, einen Haartrockner, eine Waschmaschine, einen Waschtrockner und einen Wäscheständer." },
        { q: "Gibt es einen Parkplatz?",
          a: "Ja, zwei kostenlose Privatparkplätze auf dem Grundstück, mit Platz auch für Roller und Fahrräder. Außerhalb des Grundstücks ist das Parken frei und kostenlos." },
        { q: "Sind Haustiere erlaubt?",
          a: "Ja, kleine und mittelgroße Hunde und Katzen sind willkommen, gegen einen geringen Reinigungsaufschlag. Bitte geben Sie es bei der Buchung an." },
        { q: "Darf man rauchen?",
          a: "Nur im Freien. Der Garten und die Außenbereiche stehen Ihnen zur Verfügung; im Haus wird nicht geraucht." },
        { q: "Gibt es eine Klimaanlage?",
          a: "Ja, in allen vier Schlafzimmern und im Wohnzimmer, mit Kühl- und Heizfunktion. Das Haus ist daher auch außerhalb der Saison angenehm." },
        { q: "Wie ist die Internetverbindung?",
          a: "Glasfaser-WLAN mit bis zu 500 Mbit/s im ganzen Haus. Die Verbindung eignet sich auch, wenn Sie während des Aufenthalts arbeiten oder Videokonferenzen führen müssen." },
        { q: "Gibt es Ausstattung für kleine Kinder?",
          a: "Ja: Hochstuhl, Babybett, Bettgitter und Wickelauflage, ohne Aufpreis. Bitte fragen Sie bei der Buchung danach, damit bei Ihrer Ankunft alles bereitsteht." },
        { q: "Kann man Partys oder Veranstaltungen organisieren?",
          a: "Nein, Partys und Veranstaltungen sind nicht erlaubt. Das Haus ist für Familien und Gruppen gedacht, die Ruhe suchen, und uns liegt ein gutes Verhältnis zur Nachbarschaft am Herzen." },
        { q: "Gibt es einen Pool?",
          a: "Noch nicht: Ein Pool ist für den Sommer 2027 geplant. Heute setzt das Haus auf anderes – zehn Meter bis zum Meer, mit der Sandbucht direkt davor, und einen privaten Garten mit über 12 Sitzplätzen im Freien und Grill. Wenn Sie einen Aufenthalt im Sommer 2027 planen, schreiben Sie uns vor der Buchung: Wir sagen Ihnen, wie weit die Arbeiten sind, damit Sie nicht auf eine bloße Erwartung hin buchen." },
        { q: "Wie kommt man nach Torre a Mare?",
          a: "Mit dem Auto nimmt man die Ausfahrt Torre a Mare centro und ist in zwei Minuten am Haus; vom Flughafen Bari sind es etwa 20 Minuten, 25 bei Verkehr. Mit öffentlichen Verkehrsmitteln ist der Bus 12 (oder 12/) ab dem Hauptbahnhof Bari am einfachsten. Vor Ort braucht man für den Strand und den Ort kein Auto; für Einkäufe und Besorgungen schon, sie sind etwa fünf Minuten entfernt.",
          href: "/come-arrivare-de.html", linkLabel: "Alle Details zur Anreise" },
      ],
    },
    booking: {
      eyebrow: "Buchen",
      title: "Bereit, mit Blick aufs Meer aufzuwachen?",
      text: "Buchen Sie direkt bei uns per E-Mail, WhatsApp oder über das Formular: Wir antworten Ihnen persönlich, ohne Vermittler, mit Verfügbarkeit und Preis für Ihre Daten.",
      direct: "Schreiben Sie uns und buchen Sie direkt",
      alt: "Oder buchen Sie, wo Sie möchten",
      booking: "Booking.com",
      airbnb: "Airbnb",
    },
    form: {
      eyebrow: "Anfrage",
      title: "Prüfen Sie Ihre Reisedaten",
      text: "Schreiben Sie uns, wann Sie kommen möchten und wie viele Sie sind: Wir antworten mit Verfügbarkeit und Preis, meist innerhalb weniger Stunden. Wenn Ihre Daten noch nicht feststehen, lassen Sie die Felder leer und schreiben Sie es in die Nachricht.",
      name: "Vor- und Nachname",
      arrival: "Anreise (optional)",
      departure: "Abreise (optional)",
      email: "E-Mail",
      guests: "Gäste",
      message: "Nachricht (optional)",
      consent: "Ich akzeptiere die",
      consentLink: "Datenschutzerklärung",
      submit: "Anfrage senden",
      sending: "Wird gesendet…",
      error: "Die Anfrage konnte nicht gesendet werden. Schreiben Sie uns bitte direkt an " + CONFIG.property.email + " oder per WhatsApp an " + CONFIG.property.phone + ".",
      doneTitle: "Anfrage erhalten",
      doneText: "Vielen Dank! Wir melden uns so schnell wie möglich mit Verfügbarkeit und Direktpreis. Für eine noch schnellere Antwort schicken Sie uns auch eine WhatsApp-Nachricht: Der Text ist schon vorbereitet.",
      honeypot: "Dieses Feld nicht ausfüllen",
    },
    ospitiSezione: {
      title: "Sie haben schon gebucht?",
      text: "Auf unserer Gästeseite finden Sie die praktischen Informationen für Ihren Aufenthalt, unsere Kontaktdaten und alle unsere Reiseführer für die Umgebung.",
      cta: "Zur Gästeseite",
    },
    footer: {
      tagline: "Ferienhaus am Meer",
      contactTitle: "Kontakt",
      infoTitle: "Informationen",
      cis: "CIS",
      cin: "CIN",
      rights: "Alle Rechte vorbehalten.",
      top: "Nach oben",
      privacyUrl: "/privacy-de.html",
      ospiti: "Gästeinformationen",
      ospitiUrl: "/ospiti-de.html",
    },
    calendario: {
      eyebrow: "Verfügbarkeit",
      title: "Sind Ihre Daten frei?",
      text: "Der Kalender zeigt die bereits gebuchten Nächte. Er wird alle paar Stunden von den Plattformen aktualisiert, betrachten Sie ihn also als Orientierung: Die endgültige Bestätigung erhalten Sie von uns.",
      caricamento: "Kalender wird geladen…",
      errore: "Der Kalender kann gerade nicht geladen werden. Schicken Sie uns Ihre Daten, wir antworten Ihnen.",
      libero: "Frei",
      occupato: "Belegt",
      precedente: "Vorheriger Monat",
      successivo: "Nächster Monat",
      mesi: ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"],
      giorni: ["M","D","M","D","F","S","S"],
      giorniEstesi: ["Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag","Sonntag"],
      esempio: "Beispieldaten – der echte Kalender ist lokal nicht verfügbar",
      guidaArrivo: "Tippen Sie auf den Anreisetag und dann auf den Abreisetag: Die Daten werden automatisch ins Anfrageformular übernommen.",
      guidaPartenza: "Anreise am {data}. Tippen Sie jetzt auf den Abreisetag.",
      conflitto: "Zwischen diesen Daten ist bereits eine Nacht gebucht: Wählen Sie eine andere Abreise oder Anreise.",
      dal: "Vom", al: "bis", notte: "Nacht", notti: "Nächte",
      arrivoAria: "Anreise", partenzaAria: "Abreise",
      richiedi: "Diese Daten anfragen",
      annulla: "Daten löschen",
      // Nelle date tedesche il giorno porta il punto: "12. Juni 2027".
      puntoGiorno: ".",
    },
    stickyCta: "Verfügbarkeit prüfen",
    whatsapp: {
      aria: "Schreiben Sie uns auf WhatsApp für eine Direktbuchung",
      message: "Hallo! Ich möchte Bellavista Domus direkt buchen. Können Sie mir Verfügbarkeit und Preis für diese Daten nennen: ",
    },
    promo: {
      fasciaAria: "Direkt bei uns buchen",
      fasciaAlto: "Buchen Sie direkt bei uns: Wir antworten Ihnen persönlich, ohne Vermittler, mit Verfügbarkeit und Preis für Ihre Daten.",
      fasciaRecensioni: "Möchten Sie unsere nächsten Gäste sein? Schreiben Sie uns: Wir antworten meist innerhalb weniger Stunden.",
      modulo: "Angebot anfragen",
      moduloTesto: "Möchten Sie uns lieber gleich schreiben? Wir antworten meist innerhalb weniger Stunden.",
      footer: "Buchen Sie direkt bei uns, ohne Vermittler.",
      whatsapp: "WhatsApp",
      email: "E-Mail",
      emailOggetto: "Direktbuchung Bellavista Domus",
      emailTesto: "Hallo, ich möchte Bellavista Domus direkt buchen.\n\nAnreise:\nAbreise:\nAnzahl der Gäste:\n",
      dopoModulo: "Weiter auf WhatsApp",
      dopoModuloMessaggio: "Hallo, ich bin {nome}. Ich habe gerade über die Website eine Anfrage gesendet{date} (Gäste: {ospiti}). Ich möchte direkt buchen: Können Sie mir Verfügbarkeit und Preis bestätigen?",
      dopoModuloDate: ", vom {arrivo} bis {partenza}",
      separatoreData: ".",
    },
    photoPlaceholder: "Foto folgt",
    cookieBanner: {
      ariaLabel: "Cookie-Einwilligung",
      text: "Wir verwenden Google Analytics nur mit Ihrer Einwilligung, um zu verstehen, wie die Website genutzt wird. Keine Profiling-Cookies.",
      linkLabel: "Mehr erfahren",
      reject: "Ablehnen",
      accept: "Akzeptieren",
    },
  },
  /* Spagnolo (ottobre 2026): spagnolo di Spagna, con il "tú" come
     l'italiano usa il "tu". Stessa struttura a chiavi delle altre lingue,
     testi tradotti dall'italiano. Fra un numero e "%" va lo spazio che non va a capo
     ( ), come in francese e tedesco: è la norma della RAE. */
  es: {
    luogo: "Torre a Mare, Bari, Apulia",
    nav: { home: "Inicio", house: "La casa", gallery: "Galería", location: "Ubicación", explore: "Alrededores", contact: "Contacto", ospiti: "Huéspedes", book: "Reservar" },
    topbar: { address: "Abrir la ubicación en Google Maps", phone: "Llamar a Bellavista Domus", email: "Escribir a Bellavista Domus" },
    hero: {
      title: "Bellavista Domus",
      subtitle: "A pocos pasos del mar.",
      info: `Hasta ${CONFIG.property.guests} huéspedes, ${CONFIG.property.bedrooms} dormitorios, ${CONFIG.property.bathrooms} baños`,
      ctaPrimary: "Comprobar disponibilidad",
      ctaSecondary: "Descubrir la casa",
      scroll: "Desliza",
    },
    intro: {
      eyebrow: "Bienvenidos",
      title: "Tu estancia en el Adriático",
      text: "Despiértate con el mar delante, baja el ritmo y vive Apulia como prefieras. Bellavista Domus es una casa vacacional privada pensada para familias y grupos que buscan espacio, comodidad y el mar a pocos pasos.",
    },
    features: [
      { title: "A 10 m del mar", desc: "Playa pública a dos pasos de la puerta de casa." },
      { title: `Hasta ${CONFIG.property.guests} huéspedes`, desc: "Espacios pensados para familias y grupos grandes." },
      { title: `${CONFIG.property.bedrooms} dormitorios`, desc: "Habitaciones privadas y cómodas para todos." },
      { title: `${CONFIG.property.bathrooms} baños`, desc: "Comodidad y practicidad para todo el grupo." },
      { title: "Aparcamiento privado", desc: "Dos plazas reservadas, sin preocupaciones." },
      { title: "Espacios exteriores", desc: "Balcones y zona de barbacoa para vivir al aire libre." },
    ],
    house: {
      eyebrow: "La propiedad",
      title: "La casa",
      text: "Bellavista Domus es una casa entera, pensada para quienes quieren compartir su tiempo en Apulia con la familia o con un grupo de amigos, sin renunciar al espacio ni a la intimidad.",
      items: {
        living: "Salón",
        bedroom: "Dormitorios",
        kitchen: "Cocina completa",
        bathroom: "Baños",
        balcony: "Balcones",
        outdoor: "Espacios exteriores",
        parking: "Aparcamiento privado",
      },
    },
    gallery: { eyebrow: "Fotografías", title: "Galería" },
    testimonial: {
      title: "Lo que dicen nuestros huéspedes",
      translationLabel: "Leer la traducción al español",
      note: "Reseñas reales de huéspedes que se han alojado aquí, reproducidas íntegramente desde las plataformas en las que reservaron. Cada una enlaza a la página de la casa en Airbnb o Booking.com, donde se puede leer el original.",
      reviews: [
        { platform: "airbnb", author: "Rosa", when: "octubre de 2026", iso: "2026-10", stars: 5, rating: "Valoración: 5 de 5", title: null, lang: "fr",
          quote: "Maison très agréable pour notre groupe de 6 personnes.\nAccueil très chaleureux de Francesco et très réactif pour répondre à nos demandes. Je recommande vivement.",
          translation: "Casa muy agradable para nuestro grupo de 6 personas.\nAcogida muy cálida por parte de Francesco, muy rápido en responder a nuestras peticiones. La recomiendo encarecidamente.",
          source: "Leer en Airbnb" },
        { platform: "airbnb", author: "Joro", when: "octubre de 2026", iso: "2026-10", stars: 5, rating: "Valoración: 5 de 5", title: null, lang: "bg-Latn",
          quote: "Mqstoto e tiho i spokoino. Lokaciq top. Goreshto preporachvam. Bez zabelejki.",
          translation: "El lugar es tranquilo y apacible. Ubicación top. Lo recomiendo muchísimo. Sin pegas.",
          source: "Leer en Airbnb" },
        { platform: "airbnb", author: "Carlos Alberto", when: "octubre de 2026", iso: "2026-10", stars: 5, rating: "Valoración: 5 de 5", title: null, lang: "es",
          quote: "Demoramos en buscar reserva en Bari y no encontrábamos sitio para 5 personas con dos baños y garaje cerca al centro histórico y por ello vimos el anuncio de Francesco que queda como a 8 km del centro de Bari, unos 10 minutos en carro. Estábamos con incertidumbre porque solo tenía 5 reseñas, pero finalmente ya en la propiedad despejamos nuestras dudas. Francesco y Simona estuvieron muy atentos a nuestra llegada y nuestra salida. Como la propiedad es grande pienso que por ello el Chek in se debe realizar personalmente por las indicaciones que da Francesco. Estuvimos 4 días y tomamos como base Torre a Mare para visitar Bari, Albarobello y otros pueblos alrededor y el sitio fue ideal para entrar y salir fácilmente. Si debes tener carro para llegar a la propiedad, aunque hay una ruta de buses que pasa cerca, pero la frecuencia es poca (no usamos transporte público). La casa de Francesco fue apta para el grupo familiar. Las habitaciones son el segundo piso y todas tienen salida al balcón.",
          translation: null,
          source: "Leer en Airbnb" },
        { platform: "airbnb", author: "Neil", when: "septiembre de 2026", iso: "2026-09", stars: 5, rating: "Valoración: 5 de 5", title: null, lang: "en",
          quote: "We stopped for five nights at Francesco's. He was a great host, contacted us with directions and recommendations before arrival and was there to great us upon arrival. The house is large and spacious with all you need, including a coffee machine. Francesco checked on us with regular messages and was a pleasure to speak to. All in all a great stay.",
          translation: "Pasamos cinco noches en casa de Francesco. Fue un anfitrión estupendo: nos escribió antes de la llegada con indicaciones y recomendaciones y estaba allí para recibirnos cuando llegamos. La casa es grande y espaciosa, con todo lo necesario, incluida una cafetera. Francesco se interesó por nosotros con mensajes regulares y fue un placer hablar con él. En resumen, una estancia estupenda.",
          source: "Leer en Airbnb" },
        { platform: "airbnb", author: "Renáta", when: "septiembre de 2026", iso: "2026-09", stars: 5, rating: "Valoración: 5 de 5", title: null, lang: "en",
          quote: "A wonderful place to stay – everything was perfect! The rooms are huge and spacious, with a large communal area that creates a really warm and welcoming atmosphere. The house also has a beautiful garden and a large terrace, which was perfect for relaxing and enjoying the surroundings.\nThe kitchen is fully equipped, and the whole house is spotlessly clean and has such a lovely atmosphere. It is a charming seaside home.\nWe were also welcomed with a lovely welcome package upon arrival, which was such a thoughtful touch.\nFrancesco was incredibly kind, helpful, and attentive, and we could always count on him whenever we needed anything.\nWe had a fantastic stay and would wholeheartedly recommend this beautiful place! ❤️",
          translation: "Un lugar maravilloso para alojarse: ¡todo fue perfecto! Las habitaciones son enormes y espaciosas, con una amplia zona común que crea un ambiente realmente cálido y acogedor. La casa tiene además un precioso jardín y una gran terraza, perfecta para relajarse y disfrutar del entorno.\nLa cocina está totalmente equipada, toda la casa está impecable y tiene un ambiente muy agradable. Es una encantadora casa junto al mar.\nA nuestra llegada también nos recibieron con un bonito detalle de bienvenida, un gesto muy atento.\nFrancesco fue increíblemente amable, servicial y atento, y siempre pudimos contar con él para cualquier cosa que necesitáramos.\nPasamos una estancia fantástica y recomendamos de todo corazón este lugar precioso. ❤️",
          source: "Leer en Airbnb" },
        { platform: "booking", author: "Angela", when: "septiembre de 2026", iso: "2026-09", score: "9/10", rating: "Puntuación: 9 de 10", title: "Fantastic!", lang: "en",
          quote: "The villa was a perfect location for my needs,, close to family and a few steps from the sea. The host Francesco was amazing, very attentive and prompt\nIt's a perfect villa for a family, beautiful garden and very comfortable interior with a full kitchen , with all the amenities needed I will definitely be back.",
          translation: "¡Fantástico!\nLa villa estaba en una ubicación perfecta para lo que necesitaba, cerca de mi familia y a pocos pasos del mar. El anfitrión, Francesco, fue estupendo, muy atento y rápido en responder.\nEs una villa perfecta para una familia, con un precioso jardín y un interior muy cómodo, cocina completa y todo el equipamiento necesario. Sin duda volveré.",
          source: "Leer en Booking.com" },
        { platform: "airbnb", author: "Gaetana", when: "agosto de 2026", iso: "2026-08", stars: 5, rating: "Valoración: 5 de 5", title: null, lang: "it",
          quote:
            "Ci siamo trovati benissimo in 6, spazi ampi, casa completa di tutto e camere con aria condizionata, terrazzino esterno stupendo. Francesco è stato gentilissimo e disponibile per qualsiasi dubbio riguardo la casa e non solo. Ci è sembrato di essere a casa, con il vantaggio di essere a due passi dal mare. Consigliatissimo, spero di poterci tornare presto",
          translation:
            "Estuvimos de maravilla los seis: espacios amplios, una casa equipada con todo, habitaciones con aire acondicionado y una terracita exterior preciosa. Francesco fue muy amable y estuvo disponible para cualquier duda sobre la casa y mucho más. Nos sentimos como en casa, con la ventaja de estar a dos pasos del mar. Muy recomendable, espero poder volver pronto.",
          source: "Leer en Airbnb" },
      ],
    },
    amenities: {
      eyebrow: "Equipamiento",
      title: "Qué encontrarás en la casa",
      text: "Todo lo necesario para una semana en familia o con amigos, sin tener que comprar nada al llegar.",
      bedsTitle: "Las camas",
      beds: [
        { room: "Dormitorio 1", detail: "Cama de matrimonio", places: "2 plazas" },
        { room: "Dormitorio 2", detail: "Cama de matrimonio", places: "2 plazas" },
        { room: "Dormitorio 3", detail: "Cama doble pequeña y litera", places: "3 plazas" },
        { room: "Dormitorio 4", detail: "Sofá cama de matrimonio", places: "2 plazas" },
      ],
      groups: [
        {
          title: "Cocina",
          items: ["Horno", "Freidora de aire", "Lavavajillas", "Frigorífico con congelador", "Cafetera", "Ollas y sartenes", "Platos, vasos, cubiertos y tazas"],
        },
        {
          title: "Climatización",
          items: ["Aire acondicionado frío/calor en los cuatro dormitorios", "Aire acondicionado frío/calor en el salón"],
        },
        {
          title: "Baños y ropa de casa",
          items: ["Dos baños, ambos con ducha", "Sábanas y toallas incluidas", "Lavadora", "Lavadora-secadora", "Tendedero", "Secador de pelo", "Jabón"],
        },
        {
          title: "Conectividad",
          items: ["Wi-Fi de fibra hasta 500 Mbps", "TV en el salón con Netflix y otros servicios de streaming"],
        },
        {
          title: "Espacios exteriores",
          items: ["Jardín privado", "Barbacoa de carbón", "Más de 12 asientos al aire libre en varias mesas", "Tumbonas"],
        },
        {
          title: "Aparcamiento",
          items: ["Dos plazas de aparcamiento privadas y gratuitas", "Espacio para motos y bicicletas", "Aparcamiento libre y gratuito también en la calle"],
        },
      ],
      familyTitle: "Para familias",
      familyText: "Trona, cuna, barreras de cama y cambiador están disponibles sin coste adicional. Avísanos al reservar y lo tendremos todo listo a tu llegada.",
      rulesTitle: "Información práctica",
      rules: [
        { label: "Estancia mínima", value: "2 noches en temporada baja, 4 en temporada alta" },
        { label: "Limpieza final", value: "149 €, aparte del precio de la estancia" },
        { label: "Check-in", value: "a partir de las 15:00" },
        { label: "Check-out", value: "antes de las 11:00" },
        { label: "Fumar", value: "solo en el exterior" },
        { label: "Mascotas", value: "de tamaño pequeño y mediano, con un pequeño suplemento de limpieza" },
        { label: "Fiestas", value: "no permitidas" },
      ],
    },
    location: {
      eyebrow: "Dónde estamos",
      title: "El mar, nada más salir",
      text: "A pocos pasos del mar Adriático, Bellavista Domus ofrece una estancia auténtica en la costa, en Torre a Mare, cerca de Bari y de lo mejor de Apulia.",
      mapEyebrow: "En el mapa",
      mapTitle: "Dónde encontrarnos",
      mapShow: "Mostrar el mapa",
      mapPrivacy: "Al cargar el mapa, Google recibe tu dirección IP.",
      mapOpen: "Abrir en Google Maps",
      distances: [
        { value: "10 m", label: "de la playa" },
        { value: "5 min", label: "a pie del pequeño puerto" },
        { value: "15 min", label: "en coche desde Bari" },
        { value: "25 min", label: "desde el aeropuerto de Bari" },
      ],
      exploreEyebrow: "En los alrededores",
      exploreTitle: "Descubre Apulia",
      itinerario: { text: "Elige los lugares que quieres ver y cuántos días tienes. Nosotros ponemos en orden los días, los autobuses y los trenes.", cta: "Crea tu itinerario por Apulia", link: "/itinerari-es.html" },
      places: [
        { key: "torreamare", name: "Torre a Mare", desc: "El pueblo marinero donde se encuentra Bellavista Domus.", link: "/torre-a-mare-es.html", linkLabel: "Qué ver en Torre a Mare" },
        { key: "bari", name: "Bari", desc: "La capital de Apulia, entre casco antiguo y paseo marítimo.", link: "/bari-es.html", linkLabel: "Qué ver en Bari" },
        { key: "polignano", name: "Polignano a Mare", desc: "Famosa por sus acantilados sobre el mar.", link: "/polignano-a-mare-es.html", linkLabel: "Qué ver en Polignano a Mare" },
        { key: "monopoli", name: "Monopoli", desc: "Puerto histórico y casco antiguo asomados al Adriático.", link: "/monopoli-es.html", linkLabel: "Qué ver en Monopoli" },
        { key: "alberobello", name: "Alberobello", desc: "Patrimonio de la UNESCO, famosa por sus trulli.", link: "/alberobello-es.html", linkLabel: "Qué ver en Alberobello" },
        { key: "castellana", name: "Grutas de Castellana", desc: "Sesenta metros bajo tierra, entre estalactitas y alabastro.", link: "/grotte-di-castellana-es.html", linkLabel: "Cómo visitarlas" },
        { key: "valleditria", name: "Valle de Itria", desc: "Locorotondo, Cisternino, Martina Franca y Ostuni.", link: "/valle-d-itria-es.html", linkLabel: "La ruta en un día" },
        { key: "matera", name: "Matera", desc: "Los Sassi, patrimonio de la UNESCO, a poco más de una hora.", link: "/matera-es.html", linkLabel: "Organizar la visita" },
      ],
    },
    faq: {
      eyebrow: "Preguntas frecuentes",
      title: "Respuestas a las preguntas más habituales",
      text: "Si no encuentras lo que buscas, escríbenos: solemos responder en pocas horas.",
      items: [
        { q: "¿Puedo reservar directamente con vosotros?",
          a: "Sí: escríbenos por email, WhatsApp o con el formulario de la web. Te respondemos nosotros, sin intermediarios, con la disponibilidad y el precio para tus fechas." },
        { q: "¿Cuántas personas caben en la casa?",
          a: "Hasta 9 huéspedes en 4 dormitorios: dos con cama de matrimonio, un tercero con una cama doble pequeña y una litera, y un cuarto, en la planta baja, con un sofá cama de matrimonio. Hay dos baños, ambos con ducha." },
        { q: "¿A qué distancia está realmente el mar?",
          a: "A diez metros, con una pequeña cala de arena justo delante de la casa. Se cruza la calle y ya estás en la playa pública, donde se alternan arena y rocas. El mar se ve desde dos de los cuatro dormitorios, y por la noche se oye con las ventanas abiertas." },
        { q: "¿Cuál es la estancia mínima?",
          a: "Dos noches en temporada baja y cuatro noches en temporada alta." },
        { q: "¿A qué hora son el check-in y el check-out?",
          a: "El check-in es a partir de las 15:00 y el check-out antes de las 11:00. Si tienes un vuelo o un tren con horarios complicados, escríbenos: intentamos adaptarnos cuando el calendario lo permite." },
        { q: "¿Está incluida la limpieza final?",
          a: "No, se suma al precio de la estancia y cuesta 149 €. Es un importe único, que no depende de la duración de la estancia ni del número de huéspedes." },
        { q: "¿Hay que pagar la tasa turística?",
          a: "Sí, se paga en el alojamiento y corresponde al Ayuntamiento de Bari, no a nosotros. El reglamento municipal prevé exenciones —para los menores y a partir de cierto número de noches seguidas—, así que te confirmamos el importe exacto al reservar, según cuántos seáis y cuántas noches os quedéis." },
        { q: "¿Están incluidas las sábanas y las toallas?",
          a: "Sí, las sábanas y las toallas están incluidas y listas a tu llegada. En la casa también encontrarás jabón, secador de pelo, lavadora, lavadora-secadora y tendedero." },
        { q: "¿Hay aparcamiento?",
          a: "Sí, dos plazas de aparcamiento privadas y gratuitas dentro de la propiedad, con espacio también para motos y bicicletas. Fuera, en la calle, el aparcamiento es libre y gratuito." },
        { q: "¿Se admiten mascotas?",
          a: "Sí, los perros y gatos de tamaño pequeño y mediano son bienvenidos, con un pequeño suplemento de limpieza. Avísanos al hacer la reserva." },
        { q: "¿Se puede fumar?",
          a: "Solo en el exterior. El jardín y los espacios al aire libre están a tu disposición; dentro de la casa no se fuma." },
        { q: "¿Hay aire acondicionado?",
          a: "Sí, en los cuatro dormitorios y en el salón, con función de frío y de calor. Por eso la casa es cómoda también fuera de temporada." },
        { q: "¿Cómo es la conexión a internet?",
          a: "Wi-Fi de fibra hasta 500 Mbps en toda la casa. Es una conexión adecuada también para quien tenga que trabajar o hacer videollamadas durante la estancia." },
        { q: "¿Tenéis equipamiento para niños pequeños?",
          a: "Sí: trona, cuna, barreras de cama y cambiador, sin coste adicional. Eso sí, hay que pedirlos al reservar, para tenerlo todo listo a tu llegada." },
        { q: "¿Se pueden organizar fiestas o eventos?",
          a: "No, no se permiten fiestas ni eventos. La casa está pensada para familias y grupos que buscan tranquilidad, y cuidamos mucho la relación con los vecinos." },
        { q: "¿Hay piscina?",
          a: "Todavía no: hay una piscina prevista para el verano de 2027. Hoy la casa apuesta por otra cosa —el mar a diez metros, con la cala de arena delante, y un jardín privado con más de 12 asientos al aire libre y barbacoa—. Si estás pensando en una estancia en el verano de 2027, escríbenos antes de reservar: te diremos cómo van las obras, para que no reserves basándote en una expectativa." },
        { q: "¿Cómo se llega a Torre a Mare?",
          a: "En coche, se sale en Torre a Mare centro y en dos minutos estás en casa; desde el aeropuerto de Bari se tarda unos 20 minutos, 25 con tráfico. En transporte público, lo más sencillo es el autobús 12 (o 12/) desde la estación central de Bari. Una vez aquí, para la playa y el pueblo no hace falta el coche; para la compra y los servicios sí, que están a unos cinco minutos.",
          href: "/come-arrivare-es.html", linkLabel: "Todos los detalles sobre cómo llegar" },
      ],
    },
    booking: {
      eyebrow: "Reservar",
      title: "¿Listo para despertarte con el mar delante?",
      text: "Reserva directamente con nosotros por email, WhatsApp o con el formulario: te respondemos nosotros, sin intermediarios, con la disponibilidad y el precio para tus fechas.",
      direct: "Escríbenos y reserva directamente",
      alt: "O reserva donde prefieras",
      booking: "Booking.com",
      airbnb: "Airbnb",
    },
    form: {
      eyebrow: "Solicitud",
      title: "Comprueba las fechas de tu estancia",
      text: "Dinos cuándo te gustaría venir y cuántos sois: te respondemos con la disponibilidad y el precio, normalmente en pocas horas. Si todavía no tienes fechas seguras, déjalas en blanco y cuéntanoslo en el mensaje.",
      name: "Nombre y apellidos",
      arrival: "Llegada (opcional)",
      departure: "Salida (opcional)",
      email: "Email",
      guests: "Huéspedes",
      message: "Mensaje (opcional)",
      consent: "He leído y acepto la",
      consentLink: "política de privacidad",
      submit: "Enviar solicitud",
      sending: "Enviando…",
      error: "No se ha podido enviar la solicitud. Escríbenos directamente a " + CONFIG.property.email + " o por WhatsApp al " + CONFIG.property.phone + ".",
      doneTitle: "Solicitud recibida",
      doneText: "¡Gracias! Te responderemos lo antes posible con la disponibilidad y el precio directo. Para una respuesta aún más rápida, envíanos también un mensaje por WhatsApp: el texto ya está escrito.",
      honeypot: "No rellenes este campo",
    },
    ospitiSezione: {
      title: "¿Ya eres nuestro huésped?",
      text: "En la página dedicada encontrarás la información práctica para la estancia, nuestros contactos y todas nuestras guías de los alrededores.",
      cta: "Ir a la página de huéspedes",
    },
    footer: {
      tagline: "Casa vacacional junto al mar",
      contactTitle: "Contacto",
      infoTitle: "Información",
      cis: "CIS",
      cin: "CIN",
      rights: "Todos los derechos reservados.",
      top: "Volver arriba",
      privacyUrl: "/privacy-es.html",
      ospiti: "Guía para huéspedes",
      ospitiUrl: "/ospiti-es.html",
    },
    calendario: {
      eyebrow: "Disponibilidad",
      title: "¿Están libres tus fechas?",
      text: "El calendario marca las noches ya reservadas. Se actualiza desde las plataformas cada pocas horas, así que tómalo como una indicación: la confirmación definitiva te la damos nosotros.",
      caricamento: "Leyendo el calendario…",
      errore: "Ahora mismo no consigo leer el calendario. Escríbenos tus fechas y te respondemos.",
      libero: "Libre",
      occupato: "Ocupado",
      precedente: "Mes anterior",
      successivo: "Mes siguiente",
      mesi: ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"],
      giorni: ["L","M","X","J","V","S","D"],
      giorniEstesi: ["lunes","martes","miércoles","jueves","viernes","sábado","domingo"],
      esempio: "Datos de ejemplo: en local el calendario real no está disponible",
      guidaArrivo: "Toca el día de llegada y luego el de salida: las fechas pasan solas al formulario de solicitud.",
      guidaPartenza: "Llegada el {data}. Ahora toca el día de salida.",
      conflitto: "Entre estas fechas hay una noche ya reservada: elige otra salida u otra llegada.",
      dal: "Del", al: "al", notte: "noche", notti: "noches",
      arrivoAria: "llegada", partenzaAria: "salida",
      richiedi: "Solicitar estas fechas",
      annulla: "Borrar las fechas",
      // Nelle date spagnole mese e anno sono preceduti da "de":
      // "12 de junio de 2027" (vedi dataEstesa nel componente Calendario).
      preposizioneData: "de",
    },
    stickyCta: "Comprobar disponibilidad",
    whatsapp: {
      aria: "Escríbenos por WhatsApp para reservar directamente",
      message: "¡Hola! Me gustaría reservar Bellavista Domus directamente. Quisiera saber la disponibilidad y el precio para estas fechas: ",
    },
    promo: {
      fasciaAria: "Reserva directamente con nosotros",
      fasciaAlto: "Reserva directamente con nosotros: te respondemos nosotros, sin intermediarios, con la disponibilidad y el precio para tus fechas.",
      fasciaRecensioni: "¿Quieres ser nuestro próximo huésped? Escríbenos: solemos responder en pocas horas.",
      modulo: "Pedir presupuesto",
      moduloTesto: "¿Prefieres escribirnos ya? Solemos responder en pocas horas.",
      footer: "Reserva directamente con nosotros, sin intermediarios.",
      whatsapp: "WhatsApp",
      email: "Email",
      emailOggetto: "Reserva directa Bellavista Domus",
      emailTesto: "Hola, me gustaría reservar Bellavista Domus directamente.\n\nLlegada:\nSalida:\nNúmero de huéspedes:\n",
      dopoModulo: "Seguir en WhatsApp",
      dopoModuloMessaggio: "Hola, soy {nome}. Acabo de enviar una solicitud desde la web{date} (huéspedes: {ospiti}). Me gustaría reservar directamente: ¿me confirmas la disponibilidad y el precio?",
      dopoModuloDate: ", del {arrivo} al {partenza}",
    },
    photoPlaceholder: "Fotografía próximamente",
    cookieBanner: {
      ariaLabel: "Consentimiento de cookies",
      text: "Usamos Google Analytics solo si das tu consentimiento, para entender cómo se usa la web. No usamos cookies de perfilado.",
      linkLabel: "Más información",
      reject: "Rechazar",
      accept: "Aceptar",
    },
  },
  /* Polacco (dicembre 2026): si dà del "ty" come l'italiano dà del "tu",
     evitando le forme che cambiano fra maschile e femminile. Testi tradotti
     dall'italiano. Chiavi facoltative: nel calendario mesiData
     (nelle date il mese va al genitivo: "12 czerwca 2027") e nottiPoche
     (2, 3, 4, 22... "noce" invece di "nocy"); in promo separatoreData
     ("12.06.2027"). */
  pl: {
    luogo: "Torre a Mare, Bari, Apulia",
    nav: { home: "Start", house: "Dom", gallery: "Galeria", location: "Położenie", explore: "Okolice", contact: "Kontakt", ospiti: "Dla gości", book: "Zarezerwuj" },
    topbar: { address: "Otwórz lokalizację w Mapach Google", phone: "Zadzwoń do Bellavista Domus", email: "Napisz do Bellavista Domus" },
    hero: {
      title: "Bellavista Domus",
      subtitle: "Kilka kroków od morza.",
      info: `Do ${CONFIG.property.guests} gości, ${CONFIG.property.bedrooms} sypialnie, ${CONFIG.property.bathrooms} łazienki`,
      ctaPrimary: "Sprawdź dostępność",
      ctaSecondary: "Poznaj dom",
      scroll: "Przewiń",
    },
    intro: {
      eyebrow: "Witamy",
      title: "Twój pobyt nad Adriatykiem",
      text: "Obudź się z widokiem na morze, zwolnij tempo i odkrywaj Apulię po swojemu. Bellavista Domus to prywatny dom wakacyjny dla rodzin i grup, które szukają przestrzeni, wygody i morza na wyciągnięcie ręki.",
    },
    features: [
      { title: "10 m od morza", desc: "Ogólnodostępna plaża dwa kroki od drzwi." },
      { title: `Do ${CONFIG.property.guests} gości`, desc: "Przestrzeń dla rodzin i większych grup." },
      { title: `${CONFIG.property.bedrooms} sypialnie`, desc: "Prywatność i wygoda dla każdego." },
      { title: `${CONFIG.property.bathrooms} łazienki`, desc: "Wygodne i praktyczne dla całej grupy." },
      { title: "Prywatny parking", desc: "Dwa miejsca tylko dla gości, bez zmartwień." },
      { title: "Na świeżym powietrzu", desc: "Balkony i miejsce do grillowania." },
    ],
    house: {
      eyebrow: "Obiekt",
      title: "Dom",
      text: "Bellavista Domus to cały dom na wyłączność, stworzony z myślą o tych, którzy chcą spędzić czas w Apulii z rodziną lub grupą przyjaciół, nie rezygnując z przestrzeni i prywatności.",
      items: {
        living: "Salon",
        bedroom: "Sypialnie",
        kitchen: "W pełni wyposażona kuchnia",
        bathroom: "Łazienki",
        balcony: "Balkony",
        outdoor: "Przestrzeń na zewnątrz",
        parking: "Prywatny parking",
      },
    },
    gallery: { eyebrow: "Zdjęcia", title: "Galeria" },
    testimonial: {
      title: "Co mówią goście",
      translationLabel: "Przeczytaj tłumaczenie na polski",
      note: "Prawdziwe opinie gości, którzy się tu zatrzymali, przytoczone w całości z platform, na których rezerwowali. Każda zawiera link do strony domu na Airbnb lub Booking.com, gdzie można przeczytać oryginał.",
      reviews: [
        { platform: "airbnb", author: "Rosa", when: "październik 2026", iso: "2026-10", stars: 5, rating: "Ocena 5 na 5", title: null, lang: "fr",
          quote: "Maison très agréable pour notre groupe de 6 personnes.\nAccueil très chaleureux de Francesco et très réactif pour répondre à nos demandes. Je recommande vivement.",
          translation: "Bardzo przyjemny dom dla naszej 6-osobowej grupy.\nFrancesco przyjął nas bardzo serdecznie i bardzo szybko odpowiadał na nasze prośby. Gorąco polecam.",
          source: "Przeczytaj na Airbnb" },
        { platform: "airbnb", author: "Joro", when: "październik 2026", iso: "2026-10", stars: 5, rating: "Ocena 5 na 5", title: null, lang: "bg-Latn",
          quote: "Mqstoto e tiho i spokoino. Lokaciq top. Goreshto preporachvam. Bez zabelejki.",
          translation: "Miejsce jest ciche i spokojne. Świetna lokalizacja. Gorąco polecam. Bez zastrzeżeń.",
          source: "Przeczytaj na Airbnb" },
        { platform: "airbnb", author: "Carlos Alberto", when: "październik 2026", iso: "2026-10", stars: 5, rating: "Ocena 5 na 5", title: null, lang: "es",
          quote: "Demoramos en buscar reserva en Bari y no encontrábamos sitio para 5 personas con dos baños y garaje cerca al centro histórico y por ello vimos el anuncio de Francesco que queda como a 8 km del centro de Bari, unos 10 minutos en carro. Estábamos con incertidumbre porque solo tenía 5 reseñas, pero finalmente ya en la propiedad despejamos nuestras dudas. Francesco y Simona estuvieron muy atentos a nuestra llegada y nuestra salida. Como la propiedad es grande pienso que por ello el Chek in se debe realizar personalmente por las indicaciones que da Francesco. Estuvimos 4 días y tomamos como base Torre a Mare para visitar Bari, Albarobello y otros pueblos alrededor y el sitio fue ideal para entrar y salir fácilmente. Si debes tener carro para llegar a la propiedad, aunque hay una ruta de buses que pasa cerca, pero la frecuencia es poca (no usamos transporte público). La casa de Francesco fue apta para el grupo familiar. Las habitaciones son el segundo piso y todas tienen salida al balcón.",
          translation: "Późno zaczęliśmy szukać noclegu w Bari i nie mogliśmy znaleźć miejsca dla 5 osób z dwiema łazienkami i garażem blisko starego miasta; tak trafiliśmy na ogłoszenie Francesca; jego dom znajduje się około 8 km od centrum Bari, jakieś 10 minut samochodem. Mieliśmy wątpliwości, bo miał tylko 5 opinii, ale na miejscu się rozwiały. Francesco i Simona bardzo zadbali o nas przy przyjeździe i wyjeździe. Dom jest duży i myślę, że dlatego zameldowanie odbywa się osobiście, ze wskazówkami, których udziela Francesco. Spędziliśmy tu 4 dni, a Torre a Mare było naszą bazą do zwiedzania Bari, Alberobello i innych miasteczek w okolicy; miejsce okazało się idealne, żeby łatwo wyjeżdżać i wracać. Do domu trzeba dojechać samochodem; w pobliżu przejeżdża co prawda autobus, ale kursuje rzadko (nie korzystaliśmy z komunikacji publicznej). Dom Francesca był odpowiedni dla naszej rodzinnej grupy. Sypialnie są na piętrze i wszystkie mają wyjście na balkon.",
          source: "Przeczytaj na Airbnb" },
        { platform: "airbnb", author: "Neil", when: "wrzesień 2026", iso: "2026-09", stars: 5, rating: "Ocena 5 na 5", title: null, lang: "en",
          quote: "We stopped for five nights at Francesco's. He was a great host, contacted us with directions and recommendations before arrival and was there to great us upon arrival. The house is large and spacious with all you need, including a coffee machine. Francesco checked on us with regular messages and was a pleasure to speak to. All in all a great stay.",
          translation: "Spędziliśmy u Francesca pięć nocy. Był wspaniałym gospodarzem: przed przyjazdem napisał do nas ze wskazówkami i rekomendacjami, a na miejscu nas przywitał. Dom jest duży i przestronny, ma wszystko, czego potrzeba, łącznie z ekspresem do kawy. Francesco regularnie pisał, żeby sprawdzić, czy wszystko w porządku, i miło się z nim rozmawiało. Podsumowując: świetny pobyt.",
          source: "Przeczytaj na Airbnb" },
        { platform: "airbnb", author: "Renáta", when: "wrzesień 2026", iso: "2026-09", stars: 5, rating: "Ocena 5 na 5", title: null, lang: "en",
          quote: "A wonderful place to stay – everything was perfect! The rooms are huge and spacious, with a large communal area that creates a really warm and welcoming atmosphere. The house also has a beautiful garden and a large terrace, which was perfect for relaxing and enjoying the surroundings.\nThe kitchen is fully equipped, and the whole house is spotlessly clean and has such a lovely atmosphere. It is a charming seaside home.\nWe were also welcomed with a lovely welcome package upon arrival, which was such a thoughtful touch.\nFrancesco was incredibly kind, helpful, and attentive, and we could always count on him whenever we needed anything.\nWe had a fantastic stay and would wholeheartedly recommend this beautiful place! ❤️",
          translation: "Cudowne miejsce na pobyt – wszystko było idealne! Pokoje są ogromne i przestronne, z dużą częścią wspólną, która tworzy naprawdę ciepłą i przyjazną atmosferę. Dom ma też piękny ogród i duży taras, idealny do odpoczynku i podziwiania okolicy.\nKuchnia jest w pełni wyposażona, a cały dom lśni czystością i ma cudowną atmosferę. To uroczy dom nad morzem.\nPo przyjeździe czekał na nas też wspaniały pakiet powitalny, co było bardzo miłym gestem.\nFrancesco był niezwykle życzliwy, pomocny i uważny, i zawsze mogliśmy na niego liczyć, gdy czegoś potrzebowaliśmy.\nTo był fantastyczny pobyt i z całego serca polecamy to piękne miejsce! ❤️",
          source: "Przeczytaj na Airbnb" },
        { platform: "booking", author: "Angela", when: "wrzesień 2026", iso: "2026-09", score: "9/10", rating: "Ocena 9 na 10", title: "Fantastic!", lang: "en",
          quote: "The villa was a perfect location for my needs,, close to family and a few steps from the sea. The host Francesco was amazing, very attentive and prompt\nIt's a perfect villa for a family, beautiful garden and very comfortable interior with a full kitchen , with all the amenities needed I will definitely be back.",
          translation: "Fantastycznie!\nWilla była idealnie położona dla moich potrzeb, blisko rodziny i kilka kroków od morza. Gospodarz Francesco był niesamowity, bardzo troskliwy i szybko reagował.\nTo idealna willa dla rodziny, z pięknym ogrodem i bardzo wygodnym wnętrzem, w pełni wyposażoną kuchnią i wszystkimi potrzebnymi udogodnieniami. Na pewno tu wrócę.",
          source: "Przeczytaj na Booking.com" },
        { platform: "airbnb", author: "Gaetana", when: "sierpień 2026", iso: "2026-08", stars: 5, rating: "Ocena 5 na 5", title: null, lang: "it",
          quote:
            "Ci siamo trovati benissimo in 6, spazi ampi, casa completa di tutto e camere con aria condizionata, terrazzino esterno stupendo. Francesco è stato gentilissimo e disponibile per qualsiasi dubbio riguardo la casa e non solo. Ci è sembrato di essere a casa, con il vantaggio di essere a due passi dal mare. Consigliatissimo, spero di poterci tornare presto",
          translation: "W szóstkę czuliśmy się tu świetnie: dużo przestrzeni, dom ze wszystkim, czego potrzeba, klimatyzowane sypialnie i przepiękny taras. Francesco był bardzo miły i chętnie odpowiadał na każde pytanie, nie tylko o dom. Czuliśmy się jak u siebie, a do tego dwa kroki od morza. Gorąco polecam, mam nadzieję, że uda mi się tu wkrótce wrócić.",
          source: "Przeczytaj na Airbnb" },
      ],
    },
    amenities: {
      eyebrow: "Wyposażenie",
      title: "Co znajdziesz w domu",
      text: "Wszystko, czego potrzeba na tydzień z rodziną lub przyjaciółmi, bez robienia zakupów zaraz po przyjeździe.",
      bedsTitle: "Miejsca do spania",
      beds: [
        { room: "Sypialnia 1", detail: "Łóżko małżeńskie", places: "2 osoby" },
        { room: "Sypialnia 2", detail: "Łóżko małżeńskie", places: "2 osoby" },
        { room: "Sypialnia 3", detail: "Szerokie łóżko jednoosobowe i łóżko piętrowe", places: "3 osoby" },
        { room: "Sypialnia 4", detail: "Dwuosobowa rozkładana sofa", places: "2 osoby" },
      ],
      groups: [
        {
          title: "Kuchnia",
          items: ["Piekarnik", "Frytkownica beztłuszczowa", "Zmywarka", "Lodówka z zamrażarką", "Ekspres do kawy", "Garnki i patelnie", "Talerze, szklanki, sztućce i kubki"],
        },
        {
          title: "Klimatyzacja",
          items: ["Klimatyzacja z funkcją grzania we wszystkich czterech sypialniach", "Klimatyzacja z funkcją grzania w salonie"],
        },
        {
          title: "Łazienki i tekstylia",
          items: ["Dwie łazienki, obie z prysznicem", "Pościel i ręczniki w cenie", "Pralka", "Pralkosuszarka", "Suszarka na pranie", "Suszarka do włosów", "Mydło"],
        },
        {
          title: "Internet i TV",
          items: ["Światłowodowe Wi-Fi do 500 Mb/s", "Telewizor w salonie z Netflixem i innymi serwisami streamingowymi"],
        },
        {
          title: "Na zewnątrz",
          items: ["Prywatny ogród", "Grill węglowy", "Ponad 12 miejsc siedzących przy kilku stołach", "Leżaki"],
        },
        {
          title: "Parking",
          items: ["Dwa prywatne, bezpłatne miejsca", "Miejsce na skutery i rowery", "Bezpłatne parkowanie także na ulicy"],
        },
      ],
      familyTitle: "Dla rodzin",
      familyText: "Krzesełko do karmienia, łóżeczko, barierki do łóżka i przewijak są dostępne bez dodatkowych opłat. Daj nam znać przy rezerwacji, a wszystko będzie gotowe na Twój przyjazd.",
      rulesTitle: "Informacje praktyczne",
      rules: [
        { label: "Minimalny pobyt", value: "2 noce poza sezonem, 4 noce w sezonie" },
        { label: "Sprzątanie końcowe", value: "149 €, doliczane do ceny pobytu" },
        { label: "Zameldowanie", value: "od 15:00" },
        { label: "Wymeldowanie", value: "do 11:00" },
        { label: "Palenie", value: "dozwolone tylko na zewnątrz" },
        { label: "Zwierzęta", value: "małe i średnie, za niewielką dopłatą do sprzątania" },
        { label: "Imprezy", value: "niedozwolone" },
      ],
    },
    location: {
      eyebrow: "Gdzie jesteśmy",
      title: "Morze tuż za progiem",
      text: "Kilka kroków od Adriatyku Bellavista Domus oferuje autentyczny pobyt nad morzem w Torre a Mare, blisko Bari i tego, co w Apulii najlepsze.",
      mapEyebrow: "Na mapie",
      mapTitle: "Gdzie nas znaleźć",
      mapShow: "Pokaż mapę",
      mapPrivacy: "Po załadowaniu mapy Google otrzyma Twój adres IP.",
      mapOpen: "Otwórz w Mapach Google",
      distances: [
        { value: "10 m", label: "od plaży" },
        { value: "5 min", label: "pieszo do portu" },
        { value: "15 min", label: "samochodem do Bari" },
        { value: "25 min", label: "od lotniska w Bari" },
      ],
      exploreEyebrow: "W okolicy",
      exploreTitle: "Odkryj Apulię",
      itinerario: { text: "Wybierz miejsca, które chcesz zobaczyć, i liczbę dni. My ułożymy dni, autobusy i pociągi.", cta: "Zaplanuj podróż po Apulii", link: "/itinerari-pl.html" },
      places: [
        { key: "torreamare", name: "Torre a Mare", desc: "Rybackie miasteczko, w którym znajduje się Bellavista Domus.", link: "/torre-a-mare-pl.html", linkLabel: "Co zobaczyć w Torre a Mare" },
        { key: "bari", name: "Bari", desc: "Stolica Apulii: stare miasto i nadmorska promenada.", link: "/bari-pl.html", linkLabel: "Co zobaczyć w Bari" },
        { key: "polignano", name: "Polignano a Mare", desc: "Słynne z klifów wznoszących się nad morzem.", link: "/polignano-a-mare-pl.html", linkLabel: "Co zobaczyć w Polignano a Mare" },
        { key: "monopoli", name: "Monopoli", desc: "Zabytkowy port i stare miasto nad Adriatykiem.", link: "/monopoli-pl.html", linkLabel: "Co zobaczyć w Monopoli" },
        { key: "alberobello", name: "Alberobello", desc: "Miasto z listy UNESCO, słynne z domków trulli.", link: "/alberobello-pl.html", linkLabel: "Co zobaczyć w Alberobello" },
        { key: "castellana", name: "Groty Castellana", desc: "Sześćdziesiąt metrów pod ziemią, wśród stalaktytów i alabastru.", link: "/grotte-di-castellana-pl.html", linkLabel: "Jak je zwiedzać" },
        { key: "valleditria", name: "Dolina Itrii", desc: "Locorotondo, Cisternino, Martina Franca i Ostuni.", link: "/valle-d-itria-pl.html", linkLabel: "Wycieczka na jeden dzień" },
        { key: "matera", name: "Matera", desc: "Sassi, dziedzictwo UNESCO, nieco ponad godzinę drogi.", link: "/matera-pl.html", linkLabel: "Zaplanuj wycieczkę" },
      ],
    },
    faq: {
      eyebrow: "Częste pytania",
      title: "Odpowiedzi na najczęstsze pytania",
      text: "Jeśli nie widzisz tu odpowiedzi, napisz do nas: zwykle odpowiadamy w ciągu kilku godzin.",
      items: [
        { q: "Czy mogę zarezerwować bezpośrednio u was?",
          a: "Tak: napisz e-mail, wiadomość na WhatsAppie albo skorzystaj z formularza na stronie. Odpowiemy osobiście, bez pośredników, podając dostępność i cenę w wybranym terminie." },
        { q: "Ile osób może pomieścić dom?",
          a: "Do 9 gości w 4 sypialniach: dwie sypialnie z łóżkiem małżeńskim, trzecia z szerokim łóżkiem jednoosobowym i łóżkiem piętrowym oraz czwarta, na parterze, z dwuosobową rozkładaną sofą. Są dwie łazienki, obie z prysznicem." },
        { q: "Jak daleko naprawdę jest do morza?",
          a: "Dziesięć metrów, a tuż przed domem jest piaszczysta zatoczka. Przechodzisz przez ulicę i jesteś na ogólnodostępnej plaży, gdzie piasek przeplata się ze skałami. Morze widać z dwóch z czterech sypialni, a wieczorem słychać je przy otwartych oknach." },
        { q: "Jaki jest minimalny pobyt?",
          a: "Dwie noce poza sezonem i cztery noce w sezonie." },
        { q: "O której jest zameldowanie i wymeldowanie?",
          a: "Zameldowanie od 15:00, wymeldowanie do 11:00. Jeśli Twój lot lub pociąg ma niewygodne godziny, napisz do nas: gdy kalendarz na to pozwala, staramy się pójść Ci na rękę." },
        { q: "Czy sprzątanie końcowe jest wliczone w cenę?",
          a: "Nie, doliczamy je do ceny pobytu; kosztuje 149 €. To jednorazowa kwota, niezależna od długości pobytu i liczby gości." },
        { q: "Czy płaci się podatek turystyczny?",
          a: "Tak, płaci się go na miejscu i trafia on do gminy Bari, a nie do nas. Przepisy gminy przewidują zwolnienia – dla niepełnoletnich oraz po przekroczeniu określonej liczby kolejnych nocy – dlatego dokładną kwotę potwierdzimy przy rezerwacji, zależnie od liczby osób i długości pobytu." },
        { q: "Czy pościel i ręczniki są w cenie?",
          a: "Tak, pościel i ręczniki są w cenie i czekają gotowe na Twój przyjazd. W domu znajdziesz też mydło, suszarkę do włosów, pralkę, pralkosuszarkę i suszarkę na pranie." },
        { q: "Czy jest parking?",
          a: "Tak, dwa prywatne, bezpłatne miejsca na terenie posesji, a także miejsce na skutery i rowery. Poza posesją można parkować swobodnie i bezpłatnie." },
        { q: "Czy można przyjechać ze zwierzętami?",
          a: "Tak, małe i średnie psy oraz koty są mile widziane, za niewielką dopłatą do sprzątania. Daj nam znać przy rezerwacji." },
        { q: "Czy można palić?",
          a: "Tylko na zewnątrz. Do dyspozycji są ogród i przestrzeń na świeżym powietrzu; wewnątrz domu się nie pali." },
        { q: "Czy jest klimatyzacja?",
          a: "Tak, we wszystkich czterech sypialniach i w salonie, z funkcją chłodzenia i grzania. Dzięki temu w domu jest wygodnie także poza sezonem." },
        { q: "Jakie jest połączenie z internetem?",
          a: "Światłowodowe Wi-Fi do 500 Mb/s w całym domu. Nadaje się także do pracy i wideorozmów podczas pobytu." },
        { q: "Czy macie wyposażenie dla małych dzieci?",
          a: "Tak: krzesełko do karmienia, łóżeczko, barierki do łóżka i przewijak, bez dodatkowych opłat. Trzeba o nie poprosić przy rezerwacji, wtedy wszystko będzie gotowe na Twój przyjazd." },
        { q: "Czy można organizować imprezy?",
          a: "Nie, imprezy i wydarzenia są niedozwolone. Dom jest przeznaczony dla rodzin i grup szukających spokoju, a dobre relacje z sąsiadami są dla nas ważne." },
        { q: "Czy jest basen?",
          a: "Jeszcze nie: basen jest planowany na lato 2027. Dziś dom ma inne atuty – dziesięć metrów do morza, piaszczystą zatoczkę przed domem oraz prywatny ogród z ponad 12 miejscami siedzącymi i grillem. Jeśli myślisz o pobycie latem 2027, napisz do nas przed rezerwacją: powiemy, na jakim etapie są prace, żeby rezerwacja nie opierała się na samych oczekiwaniach." },
        { q: "Jak dojechać do Torre a Mare?",
          a: "Jadąc samochodem, wybierz zjazd Torre a Mare centro: stamtąd do domu są dwie minuty jazdy; z lotniska w Bari jedzie się około 20 minut, 25 przy korkach. Komunikacją publiczną najprościej dojechać autobusem 12 (lub 12/) z dworca głównego w Bari. Na miejscu samochód nie jest potrzebny, żeby dojść na plażę i do miasteczka; przydaje się na zakupy, bo sklepy i punkty usługowe są około pięciu minut jazdy stąd.",
          href: "/come-arrivare-pl.html", linkLabel: "Wszystkie szczegóły dojazdu" },
      ],
    },
    booking: {
      eyebrow: "Rezerwacja",
      title: "Czas obudzić się z widokiem na morze?",
      text: "Zarezerwuj bezpośrednio u nas e-mailem, na WhatsAppie lub przez formularz: odpowiemy osobiście, bez pośredników, podając dostępność i cenę w wybranym terminie.",
      direct: "Napisz i zarezerwuj bezpośrednio",
      alt: "Albo zarezerwuj tam, gdzie wolisz",
      booking: "Booking.com",
      airbnb: "Airbnb",
    },
    form: {
      eyebrow: "Zapytanie",
      title: "Sprawdź termin swojego pobytu",
      text: "Napisz, kiedy chcesz przyjechać i w ile osób: odpowiemy, podając dostępność i cenę, zwykle w ciągu kilku godzin. Jeśli nie znasz jeszcze dokładnych dat, zostaw te pola puste i opisz swoje plany w wiadomości.",
      name: "Imię i nazwisko",
      arrival: "Przyjazd (opcjonalnie)",
      departure: "Wyjazd (opcjonalnie)",
      email: "E-mail",
      guests: "Goście",
      message: "Wiadomość (opcjonalnie)",
      consent: "Znam i akceptuję",
      consentLink: "politykę prywatności",
      submit: "Wyślij zapytanie",
      sending: "Wysyłanie…",
      error: "Nie udało się wysłać zapytania. Napisz do nas bezpośrednio na adres " + CONFIG.property.email + " lub na WhatsAppie pod numer " + CONFIG.property.phone + ".",
      doneTitle: "Zapytanie wysłane",
      doneText: "Dziękujemy! Odpowiemy jak najszybciej, podając dostępność i cenę przy rezerwacji bezpośredniej. Aby dostać odpowiedź jeszcze szybciej, wyślij nam też wiadomość na WhatsAppie: tekst jest już gotowy.",
      honeypot: "Nie wypełniaj tego pola",
    },
    ospitiSezione: {
      title: "Masz już rezerwację?",
      text: "Na specjalnej stronie znajdziesz praktyczne informacje o pobycie, kontakt do nas i wszystkie nasze przewodniki po okolicy.",
      cta: "Przejdź do strony dla gości",
    },
    footer: {
      tagline: "Dom wakacyjny nad morzem",
      contactTitle: "Kontakt",
      infoTitle: "Informacje",
      cis: "CIS",
      cin: "CIN",
      rights: "Wszelkie prawa zastrzeżone.",
      top: "Wróć na górę",
      privacyUrl: "/privacy-pl.html",
      ospiti: "Przewodnik dla gości",
      ospitiUrl: "/ospiti-pl.html",
    },
    calendario: {
      eyebrow: "Dostępność",
      title: "Czy Twój termin jest wolny?",
      text: "Kalendarz pokazuje noce, które są już zarezerwowane. Dane z platform aktualizują się co kilka godzin, więc traktuj go orientacyjnie: ostateczne potwierdzenie dostaniesz od nas.",
      caricamento: "Wczytuję kalendarz…",
      errore: "W tej chwili nie można wczytać kalendarza. Napisz do nas, podając termin, a odpowiemy.",
      libero: "Wolne",
      occupato: "Zajęte",
      precedente: "Poprzedni miesiąc",
      successivo: "Następny miesiąc",
      mesi: ["styczeń","luty","marzec","kwiecień","maj","czerwiec","lipiec","sierpień","wrzesień","październik","listopad","grudzień"],
      mesiData: ["stycznia","lutego","marca","kwietnia","maja","czerwca","lipca","sierpnia","września","października","listopada","grudnia"],
      giorni: ["P","W","Ś","C","P","S","N"],
      giorniEstesi: ["poniedziałek","wtorek","środa","czwartek","piątek","sobota","niedziela"],
      esempio: "Dane przykładowe – lokalnie prawdziwy kalendarz jest niedostępny",
      guidaArrivo: "Wybierz dzień przyjazdu, a potem dzień wyjazdu: daty same pojawią się w formularzu zapytania.",
      guidaPartenza: "Przyjazd: {data}. Teraz wybierz dzień wyjazdu.",
      conflitto: "Między tymi datami jest noc, która jest już zarezerwowana: wybierz inny dzień wyjazdu lub przyjazdu.",
      dal: "Od", al: "do", notte: "noc", nottiPoche: "noce", notti: "nocy",
      arrivoAria: "przyjazd", partenzaAria: "wyjazd",
      richiedi: "Zapytaj o ten termin",
      annulla: "Wyczyść daty",
    },
    stickyCta: "Sprawdź dostępność",
    whatsapp: {
      aria: "Napisz do nas na WhatsAppie, aby zarezerwować bezpośrednio",
      message: "Dzień dobry! Interesuje mnie bezpośrednia rezerwacja Bellavista Domus. Proszę o informację o dostępności i cenie w terminie: ",
    },
    promo: {
      fasciaAria: "Zarezerwuj bezpośrednio u nas",
      fasciaAlto: "Zarezerwuj bezpośrednio u nas: odpowiemy osobiście, bez pośredników, podając dostępność i cenę w wybranym terminie.",
      fasciaRecensioni: "Chcesz być naszym następnym gościem? Napisz: zwykle odpowiadamy w ciągu kilku godzin.",
      modulo: "Zapytaj o cenę",
      moduloTesto: "Wolisz napisać od razu? Zwykle odpowiadamy w ciągu kilku godzin.",
      footer: "Zarezerwuj bezpośrednio u nas, bez pośredników.",
      whatsapp: "WhatsApp",
      email: "E-mail",
      emailOggetto: "Rezerwacja bezpośrednia Bellavista Domus",
      emailTesto: "Dzień dobry, interesuje mnie bezpośrednia rezerwacja Bellavista Domus.\n\nPrzyjazd:\nWyjazd:\nLiczba gości:\n",
      dopoModulo: "Kontynuuj na WhatsAppie",
      dopoModuloMessaggio: "Dzień dobry, z tej strony {nome}. Piszę w sprawie zapytania wysłanego przed chwilą przez stronę{date} (liczba gości: {ospiti}). Interesuje mnie bezpośrednia rezerwacja: proszę o potwierdzenie dostępności i ceny.",
      dopoModuloDate: " na termin od {arrivo} do {partenza}",
      separatoreData: ".",
    },
    photoPlaceholder: "Zdjęcie wkrótce",
    cookieBanner: {
      ariaLabel: "Zgoda na pliki cookie",
      text: "Używamy Google Analytics tylko za Twoją zgodą, aby wiedzieć, jak odwiedzający korzystają ze strony. Nie używamy plików cookie do profilowania.",
      linkLabel: "Więcej informacji",
      reject: "Odrzuć",
      accept: "Akceptuję",
    },
  },
  /* Ungherese (dicembre 2026, per gli ospiti di Budapest e dintorni): si dà
     del "te" come l'italiano dà del "tu". Testi tradotti dall'italiano,
     trattino medio e virgolette ungheresi. Nelle date l'anno va per primo
     ("2027. június 12."): lo dice annoPrima, nel calendario e in promo. */
  hu: {
    luogo: "Torre a Mare, Bari, Puglia",
    nav: { home: "Kezdőlap", house: "A ház", gallery: "Galéria", location: "Fekvés", explore: "Környék", contact: "Kapcsolat", ospiti: "Vendégeknek", book: "Foglalás" },
    topbar: { address: "A helyszín megnyitása a Google Térképen", phone: "A Bellavista Domus hívása", email: "E-mail a Bellavista Domusnak" },
    hero: {
      title: "Bellavista Domus",
      subtitle: "Néhány lépésre a tengertől.",
      info: `Legfeljebb ${CONFIG.property.guests} vendég, ${CONFIG.property.bedrooms} hálószoba, ${CONFIG.property.bathrooms} fürdőszoba`,
      ctaPrimary: "Szabad időpontok",
      ctaSecondary: "Nézd meg a házat",
      scroll: "Görgess",
    },
    intro: {
      eyebrow: "Üdvözlünk",
      title: "Nyaralásod az Adrián",
      text: "Ébredj a tengerre néző kilátással, lassíts, és fedezd fel Pugliát a magad módján. A Bellavista Domus önálló nyaralóház olyan családoknak és csoportoknak, akik tágas teret, kényelmet és karnyújtásnyira lévő tengert keresnek.",
    },
    features: [
      { title: "10 m a tengertől", desc: "Szabadstrand két lépésre a bejárati ajtótól." },
      { title: `Legfeljebb ${CONFIG.property.guests} vendég`, desc: "Tágas terek családoknak és nagyobb csoportoknak." },
      { title: `${CONFIG.property.bedrooms} hálószoba`, desc: "Nyugalom és kényelem mindenkinek." },
      { title: `${CONFIG.property.bathrooms} fürdőszoba`, desc: "Kényelmes és praktikus az egész csoportnak." },
      { title: "Saját parkoló", desc: "Két fenntartott hely, gondok nélkül." },
      { title: "Szabadtéri terek", desc: "Erkélyek és grillezőhely a szabadban." },
    ],
    house: {
      eyebrow: "A szállás",
      title: "A ház",
      text: "A Bellavista Domus egy egész ház azoknak, akik a családjukkal vagy a barátaikkal töltenék az idejüket Pugliában, és nem mondanának le a térről és a nyugalomról.",
      items: {
        living: "Nappali",
        bedroom: "Hálószobák",
        kitchen: "Felszerelt konyha",
        bathroom: "Fürdőszobák",
        balcony: "Erkélyek",
        outdoor: "Szabadtéri terek",
        parking: "Saját parkoló",
      },
    },
    gallery: { eyebrow: "Fotók", title: "Galéria" },
    testimonial: {
      title: "Mit mondanak a vendégek",
      translationLabel: "Magyar fordítás megjelenítése",
      note: "Itt megszállt vendégek valódi véleményei, teljes terjedelemben átvéve arról a platformról, ahol foglaltak. Mindegyik a ház Airbnb- vagy Booking.com-oldalára mutat, ahol az eredeti olvasható.",
      reviews: [
        { platform: "airbnb", author: "Rosa", when: "2026. október", iso: "2026-10", stars: 5, rating: "Értékelés: 5/5", title: null, lang: "fr",
          quote: "Maison très agréable pour notre groupe de 6 personnes.\nAccueil très chaleureux de Francesco et très réactif pour répondre à nos demandes. Je recommande vivement.",
          translation: "Nagyon kellemes ház 6 fős csoportunknak.\nFrancesco nagyon szívélyesen fogadott minket, és gyorsan válaszolt a kéréseinkre. Melegen ajánlom.",
          source: "Megnyitás az Airbnb-n" },
        { platform: "airbnb", author: "Joro", when: "2026. október", iso: "2026-10", stars: 5, rating: "Értékelés: 5/5", title: null, lang: "bg-Latn",
          quote: "Mqstoto e tiho i spokoino. Lokaciq top. Goreshto preporachvam. Bez zabelejki.",
          translation: "A hely csendes és nyugodt. Szuper a fekvése. Melegen ajánlom. Nincs semmi kifogásom.",
          source: "Megnyitás az Airbnb-n" },
        { platform: "airbnb", author: "Carlos Alberto", when: "2026. október", iso: "2026-10", stars: 5, rating: "Értékelés: 5/5", title: null, lang: "es",
          quote: "Demoramos en buscar reserva en Bari y no encontrábamos sitio para 5 personas con dos baños y garaje cerca al centro histórico y por ello vimos el anuncio de Francesco que queda como a 8 km del centro de Bari, unos 10 minutos en carro. Estábamos con incertidumbre porque solo tenía 5 reseñas, pero finalmente ya en la propiedad despejamos nuestras dudas. Francesco y Simona estuvieron muy atentos a nuestra llegada y nuestra salida. Como la propiedad es grande pienso que por ello el Chek in se debe realizar personalmente por las indicaciones que da Francesco. Estuvimos 4 días y tomamos como base Torre a Mare para visitar Bari, Albarobello y otros pueblos alrededor y el sitio fue ideal para entrar y salir fácilmente. Si debes tener carro para llegar a la propiedad, aunque hay una ruta de buses que pasa cerca, pero la frecuencia es poca (no usamos transporte público). La casa de Francesco fue apta para el grupo familiar. Las habitaciones son el segundo piso y todas tienen salida al balcón.",
          translation: "Későn kezdtünk szállást keresni Bariban, és nem találtunk helyet 5 főnek két fürdőszobával és garázzsal az óváros közelében. Így akadtunk rá Francesco hirdetésére: a ház Bari központjától körülbelül 8 km-re, autóval nagyjából 10 percre van. Bizonytalanok voltunk, mert csak 5 értékelése volt, de amikor megérkeztünk, eloszlottak a kétségeink. Francesco és Simona nagyon figyelmesek voltak az érkezésünkkor és a távozásunkkor is. Mivel a ház nagy, szerintem ezért kell személyesen bejelentkezni, Francesco útmutatásával. 4 napig maradtunk, Torre a Mare volt a bázisunk Bari, Alberobello és más környékbeli városkák felfedezéséhez, és a hely ideálisnak bizonyult ahhoz, hogy könnyen elinduljunk és visszatérjünk. Igen, autó kell ahhoz, hogy eljuss a házhoz; van egy buszjárat a közelben, de ritkán jár (mi nem használtunk tömegközlekedést). Francesco háza megfelelt a családi csoportunknak. A szobák az emeleten vannak, és mindegyikből ki lehet menni az erkélyre.",
          source: "Megnyitás az Airbnb-n" },
        { platform: "airbnb", author: "Neil", when: "2026. szeptember", iso: "2026-09", stars: 5, rating: "Értékelés: 5/5", title: null, lang: "en",
          quote: "We stopped for five nights at Francesco's. He was a great host, contacted us with directions and recommendations before arrival and was there to great us upon arrival. The house is large and spacious with all you need, including a coffee machine. Francesco checked on us with regular messages and was a pleasure to speak to. All in all a great stay.",
          translation: "Öt éjszakát töltöttünk Francescónál. Nagyszerű házigazda volt: érkezés előtt útbaigazítással és ajánlásokkal keresett meg minket, és ott várt, amikor megérkeztünk. A ház nagy és tágas, minden megvan benne, ami kell, még kávéfőző is. Francesco rendszeresen írt, hogy minden rendben van-e, és öröm volt beszélgetni vele. Mindent összevetve remek tartózkodás volt.",
          source: "Megnyitás az Airbnb-n" },
        { platform: "airbnb", author: "Renáta", when: "2026. szeptember", iso: "2026-09", stars: 5, rating: "Értékelés: 5/5", title: null, lang: "en",
          quote: "A wonderful place to stay – everything was perfect! The rooms are huge and spacious, with a large communal area that creates a really warm and welcoming atmosphere. The house also has a beautiful garden and a large terrace, which was perfect for relaxing and enjoying the surroundings.\nThe kitchen is fully equipped, and the whole house is spotlessly clean and has such a lovely atmosphere. It is a charming seaside home.\nWe were also welcomed with a lovely welcome package upon arrival, which was such a thoughtful touch.\nFrancesco was incredibly kind, helpful, and attentive, and we could always count on him whenever we needed anything.\nWe had a fantastic stay and would wholeheartedly recommend this beautiful place! ❤️",
          translation: "Csodálatos szállás – minden tökéletes volt! A szobák hatalmasak és tágasak, a nagy közösségi tér igazán meleg, barátságos hangulatot teremt. A háznak gyönyörű kertje és nagy terasza is van, ami tökéletes volt a pihenéshez és a környék élvezetéhez.\nA konyha teljesen felszerelt, az egész ház ragyogóan tiszta, és nagyon kellemes a hangulata. Elbűvölő tengerparti otthon.\nÉrkezéskor egy kedves üdvözlőcsomag is várt minket, ami igazán figyelmes gesztus volt.\nFrancesco hihetetlenül kedves, segítőkész és figyelmes volt, és mindig számíthattunk rá, ha szükségünk volt valamire.\nFantasztikusan éreztük magunkat, és teljes szívből ajánljuk ezt a gyönyörű helyet! ❤️",
          source: "Megnyitás az Airbnb-n" },
        { platform: "booking", author: "Angela", when: "2026. szeptember", iso: "2026-09", score: "9/10", rating: "Pontszám: 9/10", title: "Fantastic!", lang: "en",
          quote: "The villa was a perfect location for my needs,, close to family and a few steps from the sea. The host Francesco was amazing, very attentive and prompt\nIt's a perfect villa for a family, beautiful garden and very comfortable interior with a full kitchen , with all the amenities needed I will definitely be back.",
          translation: "Fantasztikus!\nA villa fekvése tökéletes volt számomra, közel a családomhoz és néhány lépésre a tengertől. A házigazda, Francesco csodálatos volt, nagyon figyelmes és gyors.\nTökéletes villa egy családnak, gyönyörű kerttel és nagyon kényelmes belső terekkel, teljes konyhával és minden szükséges felszereléssel. Biztosan visszatérek.",
          source: "Megnyitás a Booking.comon" },
        { platform: "airbnb", author: "Gaetana", when: "2026. augusztus", iso: "2026-08", stars: 5, rating: "Értékelés: 5/5", title: null, lang: "it",
          quote: "Ci siamo trovati benissimo in 6, spazi ampi, casa completa di tutto e camere con aria condizionata, terrazzino esterno stupendo. Francesco è stato gentilissimo e disponibile per qualsiasi dubbio riguardo la casa e non solo. Ci è sembrato di essere a casa, con il vantaggio di essere a due passi dal mare. Consigliatissimo, spero di poterci tornare presto",
          translation: "Hatan voltunk, és nagyszerűen éreztük magunkat: tágas terek, mindennel felszerelt ház, légkondicionált szobák, gyönyörű terasz. Francesco nagyon kedves volt, és bármilyen kérdésben segített, nem csak a házzal kapcsolatban. Úgy éreztük, mintha otthon lennénk, azzal az előnnyel, hogy a tenger két lépésre van. Melegen ajánlom, remélem, hamarosan visszatérhetek.",
          source: "Megnyitás az Airbnb-n" },
      ],
    },
    amenities: {
      eyebrow: "Felszereltség",
      title: "Mit találsz a házban",
      text: "Minden, ami egy héthez kell a családdal vagy a barátokkal, anélkül hogy érkezéskor rögtön vásárolnod kellene.",
      bedsTitle: "Fekvőhelyek",
      beds: [
        { room: "1. szoba", detail: "Franciaágy", places: "2 fő" },
        { room: "2. szoba", detail: "Franciaágy", places: "2 fő" },
        { room: "3. szoba", detail: "Másfél személyes ágy és emeletes ágy", places: "3 fő" },
        { room: "4. szoba", detail: "Kétszemélyes kanapéágy", places: "2 fő" },
      ],
      groups: [
        {
          title: "Konyha",
          items: ["Sütő", "Forrólevegős sütő", "Mosogatógép", "Hűtőszekrény fagyasztóval", "Kávéfőző", "Edények és serpenyők", "Tányérok, poharak, evőeszközök és csészék"],
        },
        {
          title: "Klíma",
          items: ["Hűtő-fűtő klíma mind a négy hálószobában", "Hűtő-fűtő klíma a nappaliban"],
        },
        {
          title: "Fürdőszobák és textíliák",
          items: ["Két fürdőszoba, mindkettő zuhanyzóval", "Ágynemű és törölköző az árban", "Mosógép", "Mosó-szárítógép", "Ruhaszárító állvány", "Hajszárító", "Szappan"],
        },
        {
          title: "Internet és TV",
          items: ["Optikai Wi-Fi legfeljebb 500 Mbps sebességgel", "TV a nappaliban Netflixszel és más streamingszolgáltatásokkal"],
        },
        {
          title: "Szabadtéri terek",
          items: ["Saját kert", "Faszenes grillező", "Több mint 12 ülőhely a szabadban, több asztalnál", "Nyugágyak"],
        },
        {
          title: "Parkolás",
          items: ["Két ingyenes, saját parkolóhely", "Hely robogóknak és kerékpároknak", "Ingyenes parkolás a telken kívül is"],
        },
      ],
      familyTitle: "Családoknak",
      familyText: "Etetőszék, kiságy, ágyvédő korlát és pelenkázó felár nélkül kérhető. Foglaláskor szólj, és mire megérkezel, minden készen vár.",
      rulesTitle: "Gyakorlati tudnivalók",
      rules: [
        { label: "Minimális tartózkodás", value: "2 éjszaka szezonon kívül, 4 éjszaka főszezonban" },
        { label: "Végtakarítás", value: "149 €, a szállásdíjon felül" },
        { label: "Bejelentkezés", value: "15:00-tól" },
        { label: "Kijelentkezés", value: "11:00-ig" },
        { label: "Dohányzás", value: "csak a szabadban" },
        { label: "Háziállat", value: "kis és közepes testű, csekély takarítási felárral" },
        { label: "Bulik", value: "nem engedélyezettek" },
      ],
    },
    location: {
      eyebrow: "Hol vagyunk",
      title: "A tenger a küszöbnél kezdődik",
      text: "Néhány lépésre az Adriai-tengertől a Bellavista Domus valódi tengerparti nyaralást kínál Torre a Maréban, közel Barihoz és Puglia legszebb helyeihez.",
      mapEyebrow: "A térképen",
      mapTitle: "Itt találsz minket",
      mapShow: "Térkép megjelenítése",
      mapPrivacy: "A térkép betöltésekor a Google megkapja az IP-címedet.",
      mapOpen: "Megnyitás a Google Térképen",
      distances: [
        { value: "10 m", label: "a strandtól" },
        { value: "5 perc", label: "gyalog a kikötőig" },
        { value: "15 perc", label: "autóval Bariig" },
        { value: "25 perc", label: "a bari repülőtértől" },
      ],
      exploreEyebrow: "A környéken",
      exploreTitle: "Fedezd fel Pugliát",
      itinerario: { text: "Válaszd ki, mit szeretnél látni, és hány napod van. A napokat, buszokat és vonatokat mi rendezzük sorba.", cta: "Tervezd meg pugliai utadat", link: "/itinerari-hu.html" },
      places: [
        { key: "torreamare", name: "Torre a Mare", desc: "A halászfalu, ahol a Bellavista Domus áll.", link: "/torre-a-mare-hu.html", linkLabel: "Torre a Mare látnivalói" },
        { key: "bari", name: "Bari", desc: "Puglia fővárosa, óvárossal és tengerparti sétánnyal.", link: "/bari-hu.html", linkLabel: "Bari látnivalói" },
        { key: "polignano", name: "Polignano a Mare", desc: "Híres a tenger fölé magasodó sziklafalairól.", link: "/polignano-a-mare-hu.html", linkLabel: "Polignano a Mare látnivalói" },
        { key: "monopoli", name: "Monopoli", desc: "Történelmi kikötő és az Adriára néző óváros.", link: "/monopoli-hu.html", linkLabel: "Monopoli látnivalói" },
        { key: "alberobello", name: "Alberobello", desc: "UNESCO világörökség, a trullók városa.", link: "/alberobello-hu.html", linkLabel: "Alberobello látnivalói" },
        { key: "castellana", name: "Castellana-barlang", desc: "Hatvan méterrel a föld alatt, cseppkövek és alabástrom között.", link: "/grotte-di-castellana-hu.html", linkLabel: "Hogyan látogasd meg" },
        { key: "valleditria", name: "Itria-völgy", desc: "Locorotondo, Cisternino, Martina Franca és Ostuni.", link: "/valle-d-itria-hu.html", linkLabel: "Egynapos körút" },
        { key: "matera", name: "Matera", desc: "A Sassi, UNESCO világörökség, valamivel több mint egy óra.", link: "/matera-hu.html", linkLabel: "Tervezd meg a kirándulást" },
      ],
    },
    faq: {
      eyebrow: "Gyakori kérdések",
      title: "Válaszok a leggyakoribb kérdésekre",
      text: "Ha nem találod, amit keresel, írj nekünk: általában néhány órán belül válaszolunk.",
      items: [
        { q: "Foglalhatok közvetlenül nálatok?",
          a: "Igen: írj nekünk e-mailben, WhatsAppon vagy az oldalon található űrlapon. Mi magunk válaszolunk, közvetítők nélkül, a szabad helyekkel és az árral a kért időpontra." },
        { q: "Hány vendég fér el a házban?",
          a: "Legfeljebb 9 vendég 4 hálószobában: két szoba franciaággyal, a harmadik másfél személyes és emeletes ággyal, a negyedik, a földszinten, kétszemélyes kanapéággyal. Két fürdőszoba van, mindkettő zuhanyzóval." },
        { q: "Valójában milyen messze van a tenger?",
          a: "Tíz méterre, és közvetlenül a ház előtt van egy homokos öböl. Átmész az úton, és már a szabadstrandon vagy, ahol homok és szikla váltakozik. A tenger a négy hálószoba közül kettőből látszik, este pedig nyitott ablaknál hallani is lehet." },
        { q: "Mennyi a minimális tartózkodás?",
          a: "Szezonon kívül két éjszaka, főszezonban négy éjszaka." },
        { q: "Mikor van a be- és kijelentkezés?",
          a: "Bejelentkezés 15:00-tól, kijelentkezés 11:00-ig. Ha nehéz időpontban jön vagy indul a géped vagy a vonatod, írj nekünk: ha a naptár engedi, igyekszünk alkalmazkodni." },
        { q: "Az ár tartalmazza a végtakarítást?",
          a: "Nem, a végtakarítás a szállásdíjon felül fizetendő, ára 149 €. Ez egyszeri összeg, amely nem függ a tartózkodás hosszától és a vendégek számától." },
        { q: "Kell idegenforgalmi adót fizetni?",
          a: "Igen, a helyszínen kell fizetni, és Bari önkormányzatát illeti, nem minket. Az önkormányzati rendelet mentességeket is tartalmaz – kiskorúaknak és bizonyos számú egymást követő éjszaka fölött –, ezért a pontos összeget foglaláskor erősítjük meg, attól függően, hányan és mennyi ideig maradtok." },
        { q: "Az ár tartalmazza az ágyneműt és a törölközőket?",
          a: "Igen, az ágynemű és a törölköző az árban van, és érkezéskor készen vár. A házban szappant, hajszárítót, mosógépet, mosó-szárítógépet és ruhaszárító állványt is találsz." },
        { q: "Van parkoló?",
          a: "Igen, két ingyenes, saját parkolóhely a telken belül, robogóknak és kerékpároknak is van hely. A telken kívül szabadon és ingyen lehet parkolni." },
        { q: "Hozhatok háziállatot?",
          a: "Igen, kis és közepes testű kutyát és macskát szívesen fogadunk, csekély takarítási felárral. Kérjük, foglaláskor jelezd." },
        { q: "Lehet dohányozni?",
          a: "Csak a szabadban. A kert és a szabadtéri terek a rendelkezésedre állnak; a házon belül nem szabad dohányozni." },
        { q: "Van légkondicionálás?",
          a: "Igen, mind a négy hálószobában és a nappaliban, hűtő és fűtő funkcióval. A ház így szezonon kívül is kényelmes." },
        { q: "Milyen az internetkapcsolat?",
          a: "Optikai Wi-Fi az egész házban, legfeljebb 500 Mbps sebességgel. Annak is megfelel, akinek dolgoznia vagy videohívást bonyolítania kell a tartózkodás alatt." },
        { q: "Van felszerelés kisgyerekeknek?",
          a: "Igen: etetőszék, kiságy, ágyvédő korlát és pelenkázó, felár nélkül. Foglaláskor kell kérni, hogy mire megérkezel, minden készen várjon." },
        { q: "Lehet bulit vagy rendezvényt tartani?",
          a: "Nem, bulik és rendezvények nem engedélyezettek. A ház olyan családoknak és csoportoknak való, akik nyugalmat keresnek, és fontos nekünk a jó viszony a szomszédokkal." },
        { q: "Van medence?",
          a: "Még nincs: a medencét 2027 nyarára tervezzük. A ház ma másban erős: tíz méterre van a tenger, előtte homokos öböl, a saját kertben több mint 12 ülőhely és grillező. Ha 2027 nyarára tervezel, foglalás előtt írj nekünk: megmondjuk, hol tartanak a munkálatok, hogy ne egy várakozás alapján foglalj." },
        { q: "Hogyan lehet eljutni Torre a Maréba?",
          a: "Autóval a Torre a Mare centro kijáratnál kell lehajtani, onnan két perc a ház; a bari repülőtérről körülbelül 20 perc, nagy forgalomban 25. Tömegközlekedéssel a legegyszerűbb a 12-es (vagy 12/) busz Bari főpályaudvarától. Ha már itt vagy, a strandhoz és a faluhoz nem kell autó; bevásárláshoz és ügyintézéshez viszont igen, ezek körülbelül öt percre vannak.",
          href: "/come-arrivare-hu.html", linkLabel: "Részletes útbaigazítás" },
      ],
    },
    booking: {
      eyebrow: "Foglalás",
      title: "Készen állsz, hogy a tengerre nézve ébredj?",
      text: "Foglalj közvetlenül nálunk e-mailben, WhatsAppon vagy az űrlapon: mi magunk válaszolunk, közvetítők nélkül, a szabad helyekkel és az árral a kért időpontra.",
      direct: "Írj nekünk, és foglalj közvetlenül",
      alt: "Vagy foglalj ott, ahol szeretnél",
      booking: "Booking.com",
      airbnb: "Airbnb",
    },
    form: {
      eyebrow: "Ajánlatkérés",
      title: "Nézd meg, szabad-e az időpontod",
      text: "Írd meg, mikor jönnétek és hányan: válaszolunk a szabad helyekkel és az árral, általában néhány órán belül. Ha az időpont még nem biztos, hagyd üresen, és írd meg az üzenetben.",
      name: "Név",
      arrival: "Érkezés (nem kötelező)",
      departure: "Távozás (nem kötelező)",
      email: "E-mail",
      guests: "Vendégek",
      message: "Üzenet (nem kötelező)",
      consent: "Elolvastam és elfogadom az ",
      consentLink: "adatvédelmi tájékoztatót",
      submit: "Kérés elküldése",
      sending: "Küldés folyamatban…",
      error: "A kérést nem sikerült elküldeni. Írj nekünk közvetlenül: " + CONFIG.property.email + ", vagy WhatsAppon: " + CONFIG.property.phone + ".",
      doneTitle: "Megkaptuk a kérésedet",
      doneText: "Köszönjük! Hamarosan válaszolunk a szabad helyekkel és a közvetlen árral. Ha még gyorsabb választ szeretnél, küldj egy WhatsApp-üzenetet is: a szöveg már készen áll.",
      honeypot: "Ezt a mezőt ne töltsd ki",
    },
    ospitiSezione: {
      title: "Már a vendégünk vagy?",
      text: "A vendégoldalon megtalálod a tartózkodáshoz szükséges tudnivalókat, az elérhetőségeinket és az összes útikalauzunkat a környékhez.",
      cta: "A vendégoldalra",
    },
    footer: {
      tagline: "Tengerparti nyaraló",
      contactTitle: "Kapcsolat",
      infoTitle: "Információk",
      cis: "CIS",
      cin: "CIN",
      rights: "Minden jog fenntartva.",
      top: "Vissza a tetejére",
      privacyUrl: "/privacy-hu.html",
      ospiti: "Útmutató vendégeinknek",
      ospitiUrl: "/ospiti-hu.html",
    },
    calendario: {
      eyebrow: "Foglaltság",
      title: "Szabad az időpontod?",
      text: "A naptár a már lefoglalt éjszakákat mutatja. A foglalási oldalakról néhány óránként frissül, ezért tájékoztató jellegű: a végleges visszaigazolást tőlünk kapod.",
      caricamento: "A naptár betöltése…",
      errore: "A naptárat most nem sikerült betölteni. Írd meg nekünk az időpontot, és válaszolunk.",
      libero: "Szabad",
      occupato: "Foglalt",
      precedente: "Előző hónap",
      successivo: "Következő hónap",
      mesi: ["január","február","március","április","május","június","július","augusztus","szeptember","október","november","december"],
      annoPrima: true,
      giorni: ["H","K","Sz","Cs","P","Szo","V"],
      giorniEstesi: ["hétfő","kedd","szerda","csütörtök","péntek","szombat","vasárnap"],
      esempio: "Példaadatok – helyi futtatáskor a valódi naptár nem érhető el",
      guidaArrivo: "Koppints az érkezés napjára, majd a távozáséra: a dátumok maguktól bekerülnek az űrlapba.",
      guidaPartenza: "Érkezés: {data} Most koppints a távozás napjára.",
      conflitto: "A két dátum között van egy már lefoglalt éjszaka: válassz másik távozási vagy érkezési napot.",
      dal: "Időpont:", al: "–", notte: "éjszaka", notti: "éjszaka",
      arrivoAria: "érkezés", partenzaAria: "távozás",
      richiedi: "Ajánlatot kérek erre az időpontra",
      annulla: "Dátumok törlése",
    },
    stickyCta: "Szabad időpontok",
    whatsapp: {
      aria: "Írj nekünk WhatsAppon a közvetlen foglaláshoz",
      message: "Szia! Közvetlenül szeretnék foglalni a Bellavista Domusban. Megírnátok, van-e szabad hely és mennyi az ár erre az időpontra: ",
    },
    promo: {
      fasciaAria: "Foglalj közvetlenül nálunk",
      fasciaAlto: "Foglalj közvetlenül nálunk: mi magunk válaszolunk, közvetítők nélkül, a szabad helyekkel és az árral a kért időpontra.",
      fasciaRecensioni: "Szeretnél te lenni a következő vendég? Írj nekünk: általában néhány órán belül válaszolunk.",
      modulo: "Kérj árajánlatot",
      moduloTesto: "Inkább rögtön írnál? Általában néhány órán belül válaszolunk.",
      footer: "Foglalj közvetlenül nálunk, közvetítők nélkül.",
      whatsapp: "WhatsApp",
      email: "E-mail",
      emailOggetto: "Közvetlen foglalás – Bellavista Domus",
      emailTesto: "Szia, közvetlenül szeretnék foglalni a Bellavista Domusban.\n\nÉrkezés:\nTávozás:\nVendégek száma:\n",
      dopoModulo: "Folytatás WhatsAppon",
      dopoModuloMessaggio: "Szia, {nome} vagyok. Most küldtem egy kérést az oldalról{date} (vendégek: {ospiti}). Közvetlenül szeretnék foglalni: megerősítenétek a szabad helyet és az árat?",
      dopoModuloDate: ", időpont: {arrivo} – {partenza}",
      annoPrima: true,
    },
    photoPlaceholder: "Fotó hamarosan",
    cookieBanner: {
      ariaLabel: "Hozzájárulás a cookie-khoz",
      text: "A Google Analyticset csak a hozzájárulásoddal használjuk, hogy lássuk, hogyan használják az oldalt. Profilalkotó cookie-kat nem használunk.",
      linkLabel: "További információ",
      reject: "Elutasítom",
      accept: "Elfogadom",
    },
  },
};

/* -------------------------------- TRACCIAMENTO -------------------------------- */

/* Invia un evento a Google Analytics. Non fa nulla finché il visitatore non
   ha accettato il banner cookie (bdAnalyticsAttivo, in public/js/consenso.js),
   né se gtag manca (sviluppo locale, blocchi pubblicitari): il sito deve
   funzionare identico in ogni caso. Gli eventi precedenti al consenso non
   vengono accodati né inviati dopo: si scartano.

   Questi eventi sono ciò che distingue "quante persone sono passate" da
   "quante hanno fatto qualcosa": senza, non è possibile valutare né una
   campagna pubblicitaria né se conviene un motore di prenotazione. */
function traccia(evento, parametri) {
  if (typeof window === "undefined" || !window.bdAnalyticsAttivo || typeof window.gtag !== "function") return;
  window.gtag("event", evento, parametri || {});
}

/* Segnala una volta sola che il visitatore è arrivato in fondo alla pagina:
   distingue chi legge davvero da chi rimbalza dopo due secondi. */
function useScrollDepth() {
  useEffect(() => {
    let inviato = false;
    const onScroll = () => {
      if (inviato) return;
      const altezza = document.documentElement.scrollHeight - window.innerHeight;
      if (altezza <= 0) return;
      if (window.scrollY / altezza >= 0.75) {
        inviato = true;
        traccia("scroll_75");
        window.removeEventListener("scroll", onScroll);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
}

/* ---------------------------------- HOOKS ----------------------------------- */

/* Reveal era un contenitore con animazione d'ingresso (dissolvenza dal basso)
   su ogni sezione. Tolta a settembre 2026: su un sito "premium" le dissolvenze
   ovunque sembrano un modello pronto e rallentano la lettura; resta un solo
   momento animato, l'apertura (hero). Il componente resta perché è usato in
   molti punti, anche con as="a" per le schede di "Scopri la Puglia": ora
   restituisce semplicemente l'elemento, senza osservatori né classi. */
function Reveal({ as: Tag = "div", delay, className = "", children, ...rest }) {
  return (
    <Tag className={className || undefined} {...rest}>
      {children}
    </Tag>
  );
}

/* --------------------------------- PHOTO SLOT ---------------------------------- */
/* Ogni fotografia del sito passa da qui. Se "src" è vuoto, o se il file non
   riesce a caricarsi, mostra un placeholder elegante e coerente con il resto
   del sito invece dell'icona di immagine rotta del browser. Lo slot occupa
   sempre l'intero spazio del suo contenitore (stessa dimensione/proporzione
   che avrà con la fotografia reale). */

/* Varianti WebP disponibili per ogni fotografia, generate una volta sola dai
   JPEG originali (vedi la sezione "Fotografie" in CLAUDE.md). Ogni voce dice
   la dimensione dell'originale e a quali larghezze esistono le copie.
   Serve perché non tutte le immagini hanno le stesse varianti: quelle già
   piccole non vengono ingrandite. Se si aggiunge o sostituisce una foto,
   questo elenco va rigenerato, altrimenti il browser chiede file inesistenti. */
const VARIANTI_IMMAGINI = {
  "casa-bagno": { w: 1100, h: 1467, v: [480, 900, 1100] },
  "casa-camera": { w: 1080, h: 1440, v: [480, 900, 1080] },
  "casa-cucina": { w: 1080, h: 1440, v: [480, 900, 1080] },
  "casa-parcheggio": { w: 1200, h: 1600, v: [480, 900, 1200] },
  "casa-soggiorno": { w: 1080, h: 1440, v: [480, 900, 1080] },
  "casa-spazi-esterni": { w: 1900, h: 2533, v: [480, 900, 1400, 1900] },
  "galleria-01": { w: 1000, h: 1333, v: [480, 900, 1000] },
  "galleria-01-intera": { w: 1856, h: 1512, v: [480, 900, 1400, 1856] },
  "galleria-02": { w: 1000, h: 1333, v: [480, 900, 1000] },
  "galleria-03": { w: 1000, h: 1333, v: [480, 900, 1000] },
  "galleria-03-intera": { w: 1816, h: 1512, v: [480, 900, 1400, 1816] },
  "galleria-04": { w: 1000, h: 1333, v: [480, 900, 1000] },
  "galleria-04-intera": { w: 1861, h: 1496, v: [480, 900, 1400, 1861] },
  "galleria-05": { w: 1600, h: 2133, v: [480, 900, 1400, 1600] },
  "galleria-06": { w: 1000, h: 1333, v: [480, 900, 1000] },
  "galleria-06-intera": { w: 1812, h: 1512, v: [480, 900, 1400, 1812] },
  "galleria-07": { w: 1000, h: 1333, v: [480, 900, 1000] },
  "galleria-08": { w: 1000, h: 1333, v: [480, 900, 1000] },
  "galleria-09": { w: 1000, h: 1333, v: [480, 900, 1000] },
  "hero-luce": { w: 1900, h: 1190, v: [480, 900, 1400, 1900] },
  "hero": { w: 1900, h: 2533, v: [480, 900, 1400, 1900] },
  "intro": { w: 1600, h: 2133, v: [480, 900, 1400, 1600] },
  "posizione-mare": { w: 1900, h: 2533, v: [480, 900, 1400, 1900] },
  "puglia-alberobello": { w: 2560, h: 823, v: [480, 900, 1400, 1900, 2560] },
  "puglia-alberobello-scheda": { w: 1080, h: 1440, v: [480, 900, 1080] },
  "puglia-bari-scheda": { w: 1080, h: 1440, v: [480, 900, 1080] },
  "puglia-monopoli-scheda": { w: 1080, h: 1440, v: [480, 900, 1080] },
  "puglia-polignano-scheda": { w: 1080, h: 1440, v: [480, 900, 1080] },
  "puglia-castellana-scheda": { w: 960, h: 1280, v: [480, 900, 960] },
  "puglia-matera-scheda": { w: 1080, h: 1440, v: [480, 900, 1080] },
  "puglia-valle-d-itria-scheda": { w: 1080, h: 1440, v: [480, 900, 1080] },
  "puglia-castellana": { w: 1920, h: 1280, v: [480, 900, 1400, 1920] },
  "puglia-matera": { w: 2560, h: 1707, v: [480, 900, 1400, 1900, 2560] },
  "puglia-valle-d-itria": { w: 2560, h: 1440, v: [480, 900, 1400, 1900, 2560] },
  "puglia-bari": { w: 2560, h: 823, v: [480, 900, 1400, 1900, 2560] },
  "puglia-monopoli": { w: 2560, h: 823, v: [480, 900, 1400, 1900, 2560] },
  "puglia-polignano": { w: 2560, h: 823, v: [480, 900, 1400, 1900, 2560] },
  "puglia-torre-a-mare": { w: 900, h: 1600, v: [480, 900] },
  "terrazzo-migliorata": { w: 1400, h: 1811, v: [480, 900, 1400] },
};

/* Da "/images/hero.jpg" ricava l'elenco delle copie WebP con la loro
   larghezza, nella forma che il browser si aspetta nell'attributo srcset.
   Restituisce null per percorsi non riconosciuti: in quel caso PhotoSlot
   serve semplicemente il JPEG, come prima. */
function sorgentiWebp(src) {
  const nome = /^\/images\/(.+)\.jpg$/.exec(src || "")?.[1];
  const dati = nome && VARIANTI_IMMAGINI[nome];
  if (!dati) return null;
  return {
    srcSet: dati.v
      .map((l) => `/images/${nome}${l === dati.w ? "" : `-${l}`}.webp ${l}w`)
      .join(", "),
    width: dati.w,
    height: dati.h,
  };
}

/* "sizes" dice al browser quanto spazio occuperà l'immagine PRIMA di aver
   letto il CSS, ed è ciò che gli permette di scegliere la variante giusta.
   Sbagliarlo per eccesso vanifica il lavoro: chiederebbe comunque il file
   grande. Il valore va passato da chi usa PhotoSlot, in base al riquadro
   in cui la fotografia vive. */
function PhotoSlot({ src, alt = "", label = "", dark = false, compact = false, position = "center", placeholderText = "Fotografia in arrivo", priority = false, sizes = "100vw" }) {
  const [failed, setFailed] = useState(false);
  const showPlaceholder = !src || failed;
  const webp = sorgentiWebp(src);

  if (!showPlaceholder) {
    const immagine = (
      <img
        src={src}
        alt={alt}
        width={webp ? webp.width : undefined}
        height={webp ? webp.height : undefined}
        /* priority={true} va usato SOLO per la fotografia dell'hero: è
           l'immagine più grande e più in alto della pagina, quella che Google
           cronometra come LCP. Rimandarne il caricamento (loading="lazy")
           significa ritardare di proposito la metrica più importante. Tutte
           le altre restano pigre: sono sotto la piega e non servono subito. */
        loading={priority ? "eager" : "lazy"}
        fetchpriority={priority ? "high" : undefined}
        decoding={priority ? "sync" : "async"}
        className="bd-photo__img"
        style={{ objectPosition: position }}
        onError={() => setFailed(true)}
      />
    );

    /* Senza varianti (percorso non riconosciuto) si serve il JPEG e basta.
       Con le varianti, il browser sceglie da sé la copia WebP più adatta
       allo schermo; se non capisse il WebP, ricade sul JPEG dentro l'img. */
    if (!webp) return immagine;

    return (
      <picture className="bd-photo__pic">
        <source type="image/webp" srcSet={webp.srcSet} sizes={sizes} />
        {immagine}
      </picture>
    );
  }

  return (
    <div className={`bd-photo__placeholder ${dark ? "bd-photo__placeholder--dark" : ""} ${compact ? "bd-photo__placeholder--compact" : ""}`}>
      <span className="bd-photo__mark">BD</span>
      <span className="bd-photo__hair" />
      {!compact && (
        <span className="bd-photo__text">
          {label ? `${label} · ${placeholderText}` : placeholderText}
        </span>
      )}
    </div>
  );
}

/* ----------------------------------- MAPPA ------------------------------------ */

/* Indirizzo leggibile e sorgenti della mappa, ricavati da CONFIG.
   Il segnaposto usa le coordinate, non un indirizzo scritto: così è preciso
   anche senza la via, e non dipende da come Google interpreta il testo. */
function datiIndirizzo() {
  const p = CONFIG.property;
  const { lat, lng } = CONFIG.maps;
  return {
    via: (p.street || "").trim(),
    comune: `${p.postalCode} ${p.city} (${p.province})`,
    srcIframe: `https://www.google.com/maps?q=${lat},${lng}&z=17&hl=it&output=embed`,
    linkMaps: CONFIG.maps.placeUrl,
  };
}

/* La mappa di Google carica script e cookie di Google appena viene inserita
   nella pagina. Per non vanificare il Consent Mode del banner cookie, qui
   l'iframe NON esiste finché l'utente non lo chiede: prima c'è solo una
   scheda con l'indirizzo e un pulsante. Chi non clicca non manda a Google
   nemmeno il proprio indirizzo IP. */
function MapCard({ t }) {
  const [mostraMappa, setMostraMappa] = useState(false);
  const { via, comune, srcIframe, linkMaps } = datiIndirizzo();

  return (
    <div className="bd-map">
      <div className="bd-map__info">
        <h3 className="bd-h3">{t.location.mapTitle}</h3>

        <address className="bd-map__address">
          <span className="bd-map__name">{CONFIG.property.name}</span>
          {via && <span>{via}</span>}
          <span>{comune}</span>
        </address>

        <ul className="bd-map__distances">
          {t.location.distances.map((d) => (
            <li key={d.label}>
              <span className="bd-map__dist-value">{d.value}</span>
              <span className="bd-map__dist-label">{d.label}</span>
            </li>
          ))}
        </ul>

        <a className="bd-map__open" href={linkMaps} target="_blank" rel="noopener noreferrer">
          {t.location.mapOpen}
        </a>
      </div>

      <div className="bd-map__frame">
        {mostraMappa ? (
          <iframe
            className="bd-map__iframe"
            title={t.location.mapTitle}
            src={srcIframe}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        ) : (
          <button type="button" className="bd-map__placeholder" onClick={() => { setMostraMappa(true); traccia("apre_mappa"); }}>
            <span className="bd-map__pin" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.4">
                <path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11z" />
                <circle cx="12" cy="10" r="2.6" />
              </svg>
            </span>
            <span className="bd-map__cta">{t.location.mapShow}</span>
            <span className="bd-map__privacy">{t.location.mapPrivacy}</span>
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------- HEADER ----------------------------------- */

/* Indirizzo della homepage per ciascuna lingua. Usato dal selettore in alto
   e dai ritorni al sito: è l'unico punto da toccare se un giorno si
   aggiunge un'altra lingua. */
const HOME_LINGUE = { it: "/", en: "/en/", fr: "/fr/", de: "/de/", es: "/es/", pl: "/pl/", hu: "/hu/" };

/* Icone della barra contatti: piccole, disegnate a mano, ereditano il colore
   dal testo. Meglio di una libreria di icone per tre sole forme. */
/* ------------------------- PROMO PRENOTAZIONE DIRETTA ------------------------- */

/* Link a WhatsApp e all'email con il testo già scritto. Sono link normali:
   non caricano nulla da terzi finché il visitatore non li tocca, quindi non
   servono né consenso né modifiche alla Content-Security-Policy.
   encodeURIComponent esiste anche in Node: si possono usare nel render. */
function linkWhatsApp(testo) {
  const numero = CONFIG.property.phone.replace(/\D/g, ""); // solo cifre, per wa.me
  return `https://wa.me/${numero}?text=${encodeURIComponent(testo)}`;
}
function linkEmail(p) {
  return `mailto:${CONFIG.property.email}?subject=${encodeURIComponent(p.emailOggetto)}&body=${encodeURIComponent(p.emailTesto)}`;
}

function IconaWhatsApp({ size = 18 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm5.8 14.1c-.24.68-1.4 1.3-1.94 1.38-.5.08-1.12.11-1.8-.11-.42-.13-.96-.31-1.65-.6-2.9-1.25-4.8-4.17-4.94-4.36-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.78-.36.2 0 .39 0 .56.01.18.01.42-.07.65.5.24.58.82 2 .9 2.14.07.15.12.32.02.51-.1.19-.15.31-.29.48-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.25 1.63 2.03 1.12 1 2.06 1.31 2.35 1.46.29.15.46.13.63-.08.17-.2.72-.84.91-1.13.19-.29.38-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.13.07.72-.17 1.4Z"/>
    </svg>
  );
}

function IconaEmail({ size = 18 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" focusable="false">
      <rect x="3" y="5" width="18" height="14" rx="1.5" />
      <path d="m3.5 6 8.5 7 8.5-7" />
    </svg>
  );
}

/* I pulsanti dei tre canali diretti. "posizione" finisce nell'evento di
   Analytics (es. "whatsapp_hero", "email_barra"): così si vede quale banner
   porta davvero contatti. Con modulo={false} il pulsante del modulo non
   compare (serve dove il modulo è già lì sotto). */
function PromoAzioni({ t, go, posizione, modulo = true }) {
  const p = t.promo;
  return (
    <div className="bd-promo__azioni">
      <a
        className="bd-promo__btn bd-promo__btn--wa"
        href={linkWhatsApp(t.whatsapp.message)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => traccia("contatto", { metodo: "whatsapp_" + posizione })}
      >
        <IconaWhatsApp /> {p.whatsapp}
      </a>
      <a
        className="bd-promo__btn bd-promo__btn--email"
        href={linkEmail(p)}
        onClick={() => traccia("contatto", { metodo: "email_" + posizione })}
      >
        <IconaEmail /> {p.email}
      </a>
      {modulo && go ? (
        <a
          className="bd-promo__btn bd-promo__btn--modulo"
          href="#contact"
          onClick={(e) => { e.preventDefault(); go("#contact"); traccia("contatto", { metodo: "modulo_" + posizione }); }}
        >
          {p.modulo}
        </a>
      ) : null}
    </div>
  );
}

/* Fascia a tutta larghezza fra una sezione e l'altra. */
function PromoFascia({ t, go, testo, posizione }) {
  const p = t.promo;
  return (
    <aside className="bd-promofascia" aria-label={p.fasciaAria}>
      <div className="bd-promofascia__inner">
        <p className="bd-promofascia__testo">{testo}</p>
        <PromoAzioni t={t} go={go} posizione={posizione} />
      </div>
    </aside>
  );
}

function Header({ lang, t, go }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navItems = [
    { href: "#home", label: t.nav.home },
    { href: "#house", label: t.nav.house },
    { href: "#gallery", label: t.nav.gallery },
    { href: "#location", label: t.nav.location },
    { href: "#explore", label: t.nav.explore },
    { href: "#contact", label: t.nav.contact },
    /* "Ospiti" non è un'ancora della home ma una pagina a sé (quella che
       Francesco manda a chi ha già prenotato): link normale, nella stessa
       lingua, senza lo scorrimento morbido delle altre voci. */
    { href: t.footer.ospitiUrl, label: t.nav.ospiti, pagina: true },
  ];

  const voceMenu = (item) => (
    <a
      key={item.href}
      href={item.href}
      className={item.pagina ? "bd-nav__pagina" : undefined}
      onClick={(e) => {
        if (item.pagina) { traccia("apre_pagina_ospiti", { posizione: "menu" }); return; }
        e.preventDefault();
        handleGo(item.href);
      }}
    >
      {item.label}
    </a>
  );

  const handleGo = (href) => {
    setMenuOpen(false);
    go(href);
  };

  return (
    <header className={`bd-header ${scrolled || menuOpen ? "bd-header--solid" : ""}`}>
      <div className="bd-header__inner">
        <a href="#home" className="bd-logo" onClick={(e) => { e.preventDefault(); handleGo("#home"); }}>
          {/* Due versioni dello stesso marchio: finché l'intestazione è
              trasparente sta sopra la fotografia scura dell'apertura e il blu
              sparirebbe, quindi si mostra quella chiara. Appena la barra
              diventa piena si torna a quella a colori. Solo una delle due
              porta il testo alternativo: sono la stessa cosa. */}
          <img
            src="/branding/logo-chiaro.svg"
            alt=""
            aria-hidden="true"
            width="524"
            height="132"
            className="bd-logo__img bd-logo__img--chiaro"
          />
          <img
            src="/branding/logo-scuro.svg"
            alt={CONFIG.property.name}
            width="524"
            height="132"
            className="bd-logo__img bd-logo__img--scuro"
          />
          <span className="bd-logo__text">{CONFIG.property.name}</span>
        </a>

        <nav className="bd-nav bd-nav--desktop">
          {navItems.map(voceMenu)}
        </nav>

        <div className="bd-header__right">
          {/* Link veri, non pulsanti: cambiare lingua cambia indirizzo. Così
              la pagina inglese si può condividere e i motori di ricerca la
              vedono. L'ancora corrente viene portata dietro, per non
              rispedire in cima chi stava leggendo a metà pagina. */}
          <nav className="bd-langswitch" aria-label="Language">
            {Object.keys(HOME_LINGUE).map((codice, i) => (
              <React.Fragment key={codice}>
                {i > 0 && <span aria-hidden="true">/</span>}
                <a
                  href={HOME_LINGUE[codice]}
                  className={lang === codice ? "is-active" : ""}
                  hrefLang={codice}
                  aria-current={lang === codice ? "page" : undefined}
                  onClick={(e) => {
                    if (lang === codice) { e.preventDefault(); return; }
                    if (window.location.hash) {
                      e.preventDefault();
                      window.location.href = HOME_LINGUE[codice] + window.location.hash;
                    }
                  }}
                >
                  {codice.toUpperCase()}
                </a>
              </React.Fragment>
            ))}
          </nav>
          <a
            href="#contact"
            className="bd-btn bd-btn--primary bd-btn--sm bd-nav--desktop-only"
            onClick={(e) => { e.preventDefault(); handleGo("#contact"); }}
          >
            {t.nav.book}
          </a>
          <button className="bd-burger" aria-label="Menu" onClick={() => setMenuOpen((v) => !v)}>
            <span className={menuOpen ? "is-open" : ""} />
          </button>
        </div>
      </div>

      <div className={`bd-mobilemenu ${menuOpen ? "is-open" : ""}`}>
        {navItems.map(voceMenu)}
        <a href="#contact" className="bd-btn bd-btn--primary" onClick={(e) => { e.preventDefault(); handleGo("#contact"); }}>
          {t.nav.book}
        </a>
      </div>
    </header>
  );
}

/* ----------------------------------- ONDE E SEGNI ------------------------------------ */
/* Le due onde del logo, usate per passare da una sezione all'altra. Il colore
   e' quello della sezione che segue: l'onda la "versa" su quella sopra. */
function Onde({ className = "" }) {
  return (
    <svg className={`bd-onde ${className}`} viewBox="0 -10 1440 120" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M0 68C180 20 330 20 520 62S900 116 1100 84S1350 44 1440 52V111H0Z" />
      <path fill="none" stroke="currentColor" strokeWidth="9" d="M0 38C180 -10 330 -10 520 32S900 86 1100 54S1350 14 1440 22" />
    </svg>
  );
}

/* ----------------------------------- HERO ------------------------------------ */

function Hero({ t, go }) {
  return (
    <section id="home" className="bd-hero">
      <div className="bd-hero__imgwrap">
        <div className="bd-hero__img">
          <PhotoSlot src={CONFIG.images.hero} alt={CONFIG.property.name} dark position="68% center" placeholderText={t.photoPlaceholder} priority sizes="(max-width: 760px) 200vw, 100vw" />
        </div>
      </div>
      <div className="bd-hero__scrim" />
      <Onde className="bd-hero__onde" />
      <div className="bd-hero__content">
        <h1 className="bd-hero__title">
          <span className="bd-hero__nome">{t.hero.title}, {t.luogo || CONFIG.property.locationLine}</span>
          <span className="bd-hero__frase">{t.hero.subtitle}</span>
        </h1>
        <p className="bd-hero__info">{t.hero.info}</p>
        <div className="bd-hero__ctas">
          <a href="#contact" className="bd-btn bd-btn--primary" onClick={(e) => { e.preventDefault(); go("#contact"); }}>
            {t.hero.ctaPrimary}
          </a>
          <a href="#house" className="bd-btn bd-btn--ghost" onClick={(e) => { e.preventDefault(); go("#house"); }}>
            {t.hero.ctaSecondary}
          </a>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------- INTRO ------------------------------------- */

function Intro({ t }) {
  return (
    <section id="intro" className="bd-intro">
      <div className="bd-intro__grid">
        <Reveal className="bd-intro__text">
          <h2 className="bd-h2">{t.intro.title}</h2>
          <p className="bd-body">{t.intro.text}</p>
        </Reveal>
        <Reveal delay={150} className="bd-intro__img">
          <PhotoSlot src={CONFIG.images.intro} alt={CONFIG.property.name} position="center 78%" placeholderText={t.photoPlaceholder} sizes="(max-width: 900px) 100vw, 50vw" />
        </Reveal>
      </div>
    </section>
  );
}

/* -------------------------------- FEATURES (fact strip) ------------------------------------ */

function Features({ t }) {
  return (
    <section className="bd-facts">
      <div className="bd-facts__row">
        {t.features.map((f, i) => (
          <Reveal as="div" key={f.title} delay={i * 60} className="bd-fact">
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------- HOUSE -------------------------------------- */

function House({ t }) {
  const items = CONFIG.images.house;
  return (
    <section id="house" className="bd-house">
      <Reveal className="bd-section-head">
        <h2 className="bd-h2">{t.house.title}</h2>
        <p className="bd-body bd-body--narrow">{t.house.text}</p>
      </Reveal>

      <div className="bd-house__grid" tabIndex={0} role="region" aria-label={t.house.title}>
        {items.map((item, i) => (
          <Reveal
            key={item.key}
            delay={(i % 3) * 70}
            className={`bd-house__card bd-house__card--${item.key}`}
          >
            <div className="bd-house__frame">
              <PhotoSlot src={item.url} position={item.position} alt={t.house.items[item.key]} placeholderText={t.photoPlaceholder} sizes="(max-width: 900px) 100vw, 45vw" />
            </div>
            <p className="bd-house__caption">{t.house.items[item.key]}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* --------------------------------- GALLERY -------------------------------------- */

function Gallery({ t }) {
  const images = CONFIG.images.gallery;
  const [lightbox, setLightbox] = useState(null);

  const close = useCallback(() => setLightbox(null), []);
  const prev = useCallback((e) => {
    e && e.stopPropagation();
    setLightbox((i) => (i === null ? null : (i - 1 + images.length) % images.length));
  }, [images.length]);
  const next = useCallback((e) => {
    e && e.stopPropagation();
    setLightbox((i) => (i === null ? null : (i + 1) % images.length));
  }, [images.length]);

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, close, prev, next]);

  return (
    <section id="gallery" className="bd-gallery">
      <Onde className="bd-onde--sopra" />
      <Reveal className="bd-section-head bd-gallery__testa">
        <h2 className="bd-h2">{t.gallery.title}</h2>
      </Reveal>

      <div className="bd-gallery__grid">
        {images.map((src, i) => (
          <Reveal
            key={src + i}
            delay={(i % 6) * 45}
            as="button"
            className={i === 0 ? "bd-gallery__item bd-gallery__item--grande" : "bd-gallery__item"}
            onClick={() => { setLightbox(i); traccia("apre_galleria", { indice: i + 1 }); }}
            aria-label={`${t.gallery.title} ${i + 1}`}
          >
            <PhotoSlot src={src} alt={`${CONFIG.property.name} ${i + 1}`} compact placeholderText={t.photoPlaceholder} sizes="(max-width: 700px) 50vw, 25vw" />
          </Reveal>
        ))}
      </div>

      {lightbox !== null && (
        <div className="bd-lightbox" onClick={close}>
          <button className="bd-lightbox__close" onClick={close} aria-label="Close">×</button>
          <button className="bd-lightbox__nav bd-lightbox__nav--prev" onClick={prev} aria-label="Previous">‹</button>
          <figure className="bd-lightbox__figure" onClick={(e) => e.stopPropagation()}>
            <div className="bd-lightbox__imgwrap">
              {/* Aperta, la foto si mostra intera: per quelle orizzontali c'è
                  una versione a parte (CONFIG.images.galleryFull), perché la
                  miniatura è un ritaglio verticale. */}
              <PhotoSlot src={CONFIG.images.galleryFull[images[lightbox]] || images[lightbox]} alt="" placeholderText={t.photoPlaceholder} sizes="100vw" />
            </div>
            <figcaption>{CONFIG.property.name} — {String(lightbox + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}</figcaption>
          </figure>
          <button className="bd-lightbox__nav bd-lightbox__nav--next" onClick={next} aria-label="Next">›</button>
        </div>
      )}
    </section>
  );
}

/* -------------------------------- TESTIMONIAL ------------------------------------ */

/* Una sola citazione, a tutta larghezza. Struttura figure/blockquote/
   figcaption: l'attribuzione non può stare dentro il blockquote, perché il
   blockquote contiene solo ciò che l'ospite ha effettivamente scritto.
   Il componente si toglie da solo di mezzo se la chiave non c'è, così
   aggiungere una lingua non può far esplodere la pagina. */
function Testimonial({ t }) {
  const v = t.testimonial;
  if (!v || !v.reviews || v.reviews.length === 0) return null;
  return (
    <section className="bd-quote" aria-labelledby="recensioni-titolo">
      <Reveal className="bd-rec">
        <div className="bd-section-head">
          <h2 className="bd-h2" id="recensioni-titolo">{v.title}</h2>
        </div>
        <div className="bd-rec__lista" tabIndex={0} role="region" aria-label={v.title}>
          {v.reviews.map((r) => {
            const link = r.platform === "booking" ? CONFIG.links.booking : CONFIG.links.airbnb;
            return (
              <figure className="bd-rec__card" key={r.author + r.iso}>
                <p className="bd-rec__voto">
                  {/* Il punteggio lo legge lo screen reader dall'aria-label.
                      Booking usa i voti su 10: si mostra il voto, non stelle
                      inventate. */}
                  {r.stars ? (
                    <span className="bd-rec__stelle" role="img" aria-label={r.rating}>
                      <span aria-hidden="true">{"★".repeat(r.stars)}</span>
                    </span>
                  ) : (
                    <span className="bd-rec__punteggio" role="img" aria-label={r.rating}>{r.score}</span>
                  )}
                  <span className="bd-rec__piattaforma">{r.platform === "booking" ? "Booking.com" : "Airbnb"}</span>
                </p>
                <blockquote className="bd-rec__testo" cite={link} lang={r.lang}>
                  {r.title ? <p className="bd-rec__titolo">{r.title}</p> : null}
                  <p>{r.quote}</p>
                </blockquote>
                {r.translation ? (
                  <details className="bd-rec__traduzione">
                    <summary>{v.translationLabel}</summary>
                    <p>{r.translation}</p>
                  </details>
                ) : null}
                <figcaption className="bd-rec__firma">
                  <span className="bd-rec__autore">{r.author}</span>
                  <time dateTime={r.iso}>{r.when}</time>
                  <a
                    className="bd-rec__link"
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => traccia("click_ota", { piattaforma: `${r.platform}_recensione` })}
                  >
                    {r.source}
                  </a>
                </figcaption>
              </figure>
            );
          })}
        </div>
        <p className="bd-rec__nota">{v.note}</p>
      </Reveal>
    </section>
  );
}

/* --------------------------------- LOCATION -------------------------------------- */

function Location({ t }) {
  return (
    <section id="location" className="bd-location">
      <div className="bd-location__hero">
        <div className="bd-location__foto">
          <PhotoSlot src={CONFIG.images.location} alt={t.location.title} position="center 36%" placeholderText={t.photoPlaceholder} sizes="(max-width: 900px) 100vw, 55vw" />
        </div>
        <Reveal className="bd-location__testo">
          <h2 className="bd-h2">{t.location.title}</h2>
          <p className="bd-body">{t.location.text}</p>
        </Reveal>
      </div>

      <Reveal>
        <MapCard t={t} />
      </Reveal>

      {/* L'id serve alla voce "Dintorni" del menu: senza, la sezione delle
          guide sarebbe raggiungibile solo scorrendo fin dentro "Posizione". */}
      <div className="bd-explore" id="explore">
        <Reveal className="bd-section-head">
          <h3 className="bd-h2">{t.location.exploreTitle}</h3>
        </Reveal>
        <div className="bd-explore__grid">
          {/* La scheda intera è il link, fotografia compresa: è dove la gente
              clicca per istinto. Di conseguenza l'etichetta in fondo è uno
              <span>, non un <a>: un link dentro un link non è HTML valido e i
              browser lo rendono in modi imprevedibili. */}
          {t.location.places.map((p, i) => (
            <Reveal
              key={p.key}
              as={p.link ? "a" : "div"}
              delay={i * 70}
              className="bd-explore__card"
              {...(p.link ? { href: p.link, onClick: () => traccia("apre_guida", { meta: p.key }) } : {})}
            >
              <div className="bd-explore__img">
                <PhotoSlot src={CONFIG.images.explore[p.key]} alt={p.name} compact placeholderText={t.photoPlaceholder} sizes="(max-width: 900px) 50vw, 25vw" />
              </div>
              <h4>{p.name}</h4>
              <p>{p.desc}</p>
              {p.link && (
                <span className="bd-explore__link">
                  {p.linkLabel}
                </span>
              )}
            </Reveal>
          ))}
        </div>
        {/* Pianificatore di itinerari: pagina statica itinerari*.html. */}
        <div className="bd-explore__piano">
          <p className="bd-body">{t.location.itinerario.text}</p>
          <a className="bd-btn bd-ospiti__btn" href={t.location.itinerario.link} onClick={() => traccia("apre_itinerari")}>{t.location.itinerario.cta}</a>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------- OSPITI ----------------------------------- */
/* Rimanda alla pagina per chi ha già prenotato (ospiti.html nella lingua
   della home). È anche nel menu e nel footer. */

function OspitiSezione({ t }) {
  const o = t.ospitiSezione;
  return (
    <section id="ospiti" className="bd-ospiti">
      <div className="bd-ospiti__inner">
        <div>
          <h2 className="bd-h3">{o.title}</h2>
          <p className="bd-body">{o.text}</p>
        </div>
        <a
          className="bd-btn bd-ospiti__btn"
          href={t.footer.ospitiUrl}
          onClick={() => traccia("apre_pagina_ospiti", { posizione: "sezione_home" })}
        >
          {o.cta}
        </a>
      </div>
    </section>
  );
}

/* ------------------------------ SERVIZI E DOTAZIONI -------------------------------- */

function Amenities({ t }) {
  const a = t.amenities;
  return (
    <section id="servizi" className="bd-amen">
      <div className="bd-amen__inner">
        <Reveal className="bd-section-head">
          <h2 className="bd-h2">{a.title}</h2>
          <p className="bd-body bd-body--narrow">{a.text}</p>
        </Reveal>

        {/* I posti letto stanno in cima e separati dal resto: è la prima cosa
            che una famiglia verifica, prima ancora delle dotazioni. */}
        <Reveal className="bd-amen__beds">
          <h3 className="bd-amen__subtitle">{a.bedsTitle}</h3>
          <div className="bd-amen__bedrow">
            {a.beds.map((b) => (
              <div key={b.room} className="bd-bed">
                <span className="bd-bed__room">{b.room}</span>
                <span className="bd-bed__detail">{b.detail}</span>
                <span className="bd-bed__places">{b.places}</span>
              </div>
            ))}
          </div>
        </Reveal>

        <div className="bd-amen__grid">
          {a.groups.map((g, i) => (
            <Reveal as="div" key={g.title} delay={i * 50} className="bd-amen__group">
              <h3 className="bd-amen__grouptitle">{g.title}</h3>
              <ul>
                {g.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>

        <Reveal className="bd-amen__family">
          <h3 className="bd-amen__subtitle">{a.familyTitle}</h3>
          <p>{a.familyText}</p>
        </Reveal>

        <Reveal className="bd-amen__rules">
          <h3 className="bd-amen__subtitle">{a.rulesTitle}</h3>
          <dl>
            {a.rules.map((r) => (
              <div key={r.label}>
                <dt>{r.label}</dt>
                <dd>{r.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

/* --------------------------------- DOMANDE FREQUENTI -------------------------------- */

/* Fisarmonica costruita con details/summary nativi invece che con JavaScript:
   funziona senza script, è già accessibile da tastiera e da lettore di
   schermo, e il contenuto resta nell'HTML anche quando è chiuso — quindi
   leggibile da motori di ricerca e assistenti AI. */
function Faq({ t }) {
  const f = t.faq;
  return (
    <section id="faq" className="bd-faq">
      <div className="bd-faq__inner">
        <Reveal className="bd-section-head">
          <h2 className="bd-h2">{f.title}</h2>
          <p className="bd-body bd-body--narrow">{f.text}</p>
        </Reveal>

        <div className="bd-faq__list">
          {f.items.map((item, i) => (
            <Reveal as="details" key={item.q} delay={Math.min(i, 6) * 40} className="bd-faq__item">
              <summary>
                <span>{item.q}</span>
                <span className="bd-faq__sign" aria-hidden="true" />
              </summary>
              <div className="bd-faq__answer">
                <p>{item.a}</p>
                {/* Alcune risposte rimandano a una pagina che approfondisce.
                    Il link resta fuori dal testo della risposta perché quel
                    testo finisce identico nei dati strutturati, dove un
                    tag HTML non avrebbe senso. */}
                {item.href && (
                  <a className="bd-faq__more" href={item.href}>
                    {item.linkLabel}
                  </a>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ RICHIESTA DISPONIBILITÀ ---------------------------- */

/* Nome del modulo. Deve coincidere ESATTAMENTE con quello del modulo statico
   nascosto in index.html: Netlify legge l'HTML pubblicato per sapere che il
   modulo esiste e quali campi ha, e il sito qui è costruito da React nel
   browser, dove Netlify non arriva a guardare. Una sola dichiarazione basta
   per tutto il sito — anche gli invii dalla pagina inglese vengono
   riconosciuti dal valore di form-name — ma l'elenco dei campi qui sotto e
   quello del modulo statico devono restare identici. */
const NOME_MODULO = "richiesta-disponibilita";

const VUOTO = { nome: "", email: "", arrivo: "", partenza: "", ospiti: "2", messaggio: "", privacy: false };

/* Netlify si aspetta i dati nella stessa forma in cui li manderebbe un modulo
   HTML tradizionale, non in JSON. */
function codificaModulo(dati) {
  return Object.keys(dati)
    .map((k) => encodeURIComponent(k) + "=" + encodeURIComponent(dati[k]))
    .join("&");
}

/* La data odierna si calcola solo nel browser, mai durante il prerendering:
   l'HTML viene generato il giorno della build e visitato giorni dopo, quindi
   una data scritta nell'HTML sarebbe già vecchia e farebbe litigare React
   con il markup che trova. Finché non parte l'effetto, il campo non ha
   limite minimo: il controllo vero resta comunque lato nostro. */
function useOggi() {
  const [oggi, setOggi] = useState("");
  useEffect(() => {
    setOggi(new Date().toISOString().slice(0, 10));
  }, []);
  return oggi;
}

/* ------------------------------- CALENDARIO ---------------------------------- */

/* Legge /api/disponibilita (la funzione in netlify/functions) e disegna due
   mesi con le notti già prenotate. Tre principi:
   1. Non si inventa nulla: se la lettura fallisce non mostra un calendario
      tutto libero, mostra che non è riuscita e rimanda al modulo.
   2. Non viene prerenderizzato: dipende dalla data odierna e da una chiamata
      di rete, quindi resta vuoto finché non parte nel browser.
   3. In locale la funzione non esiste — lì mostra date finte, ma con un
      avviso ben visibile, per non far credere che stia funzionando. */

function chiave(anno, mese, giorno) {
  return `${anno}-${String(mese + 1).padStart(2, "0")}-${String(giorno).padStart(2, "0")}`;
}

/* Griglia di un mese che inizia di lunedì, con le caselle vuote iniziali. */
function grigliaMese(anno, mese) {
  const primo = new Date(Date.UTC(anno, mese, 1));
  const vuote = (primo.getUTCDay() + 6) % 7; // domenica=0 -> 6
  const quanti = new Date(Date.UTC(anno, mese + 1, 0)).getUTCDate();
  const celle = Array(vuote).fill(null);
  for (let g = 1; g <= quanti; g++) celle.push(g);
  return celle;
}

/* Somma giorni a una data "AAAA-MM-GG" e conta le notti tra due date.
   Usano Date, ma girano solo nel browser: il calendario non viene
   prerenderizzato (vedi sopra). */
function aggiungiGiorni(k, n) {
  const [a, m, g] = k.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, g + n)).toISOString().slice(0, 10);
}
function contaNotti(da, a) {
  const [y1, m1, d1] = da.split("-").map(Number);
  const [y2, m2, d2] = a.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}
/* Vero se tutte le notti da "da" (compresa) ad "a" (esclusa) sono libere.
   Il giorno di partenza può essere occupato: quella notte arriva qualcun
   altro, ma chi parte la mattina non la usa. */
function notteLibere(da, a, occupate) {
  for (let k = da; k < a; k = aggiungiGiorni(k, 1)) if (occupate.has(k)) return false;
  return true;
}

/* Le date si scelgono toccando il calendario: prima l'arrivo, poi la
   partenza. Passano al modulo di richiesta tramite onScegli (lo stato sta in
   BellavistaDomus), e nel modulo restano modificabili a mano. */
function Calendario({ t, go, onScegli }) {
  const v = t.calendario;
  const [stato, setStato] = useState("caricamento"); // caricamento | pronto | errore
  const [occupate, setOccupate] = useState(() => new Set());
  const [esempio, setEsempio] = useState(false);
  const [oggi, setOggi] = useState(null);
  const [scorri, setScorri] = useState(0);
  const [arrivo, setArrivo] = useState("");
  const [partenza, setPartenza] = useState("");
  const [avviso, setAvviso] = useState("");

  useEffect(() => {
    setOggi(new Date());
    let vivo = true;
    fetch("/api/disponibilita")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((dati) => {
        if (!vivo) return;
        setOccupate(new Set(dati.occupate || []));
        setStato("pronto");
      })
      .catch(() => {
        if (!vivo) return;
        const locale = /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname);
        if (locale) {
          /* Qualche notte finta, solo per far vedere l'aspetto. */
          const d = new Date();
          const finte = new Set();
          for (const salto of [3, 4, 5, 6, 17, 18, 19, 33, 34, 48, 49, 50, 51]) {
            const x = new Date(d);
            x.setDate(x.getDate() + salto);
            finte.add(x.toISOString().slice(0, 10));
          }
          setOccupate(finte);
          setEsempio(true);
          setStato("pronto");
        } else {
          setStato("errore");
        }
      });
    return () => { vivo = false; };
  }, []);

  if (!oggi) return <section id="calendario" className="bd-cal" aria-hidden="true" />;

  const base = new Date(oggi.getFullYear(), oggi.getMonth() + scorri, 1);
  const mesi = [0, 1].map((i) => {
    const d = new Date(base.getFullYear(), base.getMonth() + i, 1);
    return { anno: d.getFullYear(), mese: d.getMonth() };
  });
  const ieri = chiave(oggi.getFullYear(), oggi.getMonth(), oggi.getDate());

  /* Data per esteso nella lingua della pagina. In tedesco il giorno porta
     il punto ("12. Juni 2027"); in spagnolo mese e anno sono preceduti da
     "de" ("12 de junio de 2027"); in polacco il mese va al genitivo e sta
     in mesiData ("12 czerwca 2027"); in ungherese l'anno va per primo
     ("2027. június 12.", chiave annoPrima). Il mese qui va da 0 a 11. */
  const dataEstesa = (g, m, a) => v.annoPrima
    ? `${a}. ${v.mesi[m]} ${g}.`
    : v.preposizioneData
    ? `${g} ${v.preposizioneData} ${v.mesi[m]} ${v.preposizioneData} ${a}`
    : `${g}${v.puntoGiorno || ""} ${(v.mesiData || v.mesi)[m]} ${a}`;
  /* "1 notte, 5 notti". In polacco le forme sono tre: 1 noc, 2-4 noce (anche
     22, 23, 24, ma non 12, 13, 14), tutte le altre nocy. */
  const parolaNotti = (n) => {
    if (n === 1) return v.notte;
    const poche = n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14);
    return v.nottiPoche && poche ? v.nottiPoche : v.notti;
  };
  const formatta = (k) => {
    const [a, m, g] = k.split("-").map(Number);
    return dataEstesa(g, m - 1, a);
  };
  const comunica = (da, a) => { if (onScegli) onScegli({ arrivo: da, partenza: a }); };
  const scegli = (k) => {
    setAvviso("");
    if (!arrivo || partenza || k <= arrivo) {
      if (occupate.has(k)) return; // una notte occupata non può essere l'arrivo
      setArrivo(k); setPartenza(""); comunica(k, "");
      return;
    }
    if (!notteLibere(arrivo, k, occupate)) { setAvviso(v.conflitto); return; }
    setPartenza(k); comunica(arrivo, k);
    traccia("sceglie_date", { notti: contaNotti(arrivo, k) });
  };
  const azzera = () => { setArrivo(""); setPartenza(""); setAvviso(""); comunica("", ""); };

  return (
    <section id="calendario" className="bd-cal">
      <Reveal className="bd-cal__inner">
        <div className="bd-section-head">
          <h2 className="bd-h2">{v.title}</h2>
          <p className="bd-body bd-body--narrow">{v.text}</p>
        </div>

        {stato === "caricamento" && <p className="bd-cal__stato">{v.caricamento}</p>}

        {stato === "errore" && (
          <p className="bd-cal__stato bd-cal__stato--errore" role="status">
            {v.errore}{" "}
            <a href="#contact" className="bd-cal__link" onClick={(e) => { e.preventDefault(); go("#contact"); }}>
              {t.nav.contact}
            </a>
          </p>
        )}

        {stato === "pronto" && (
          <>
            {esempio && <p className="bd-cal__esempio" role="status">{v.esempio}</p>}

            <div className="bd-cal__barra">
              <button
                type="button"
                className="bd-cal__freccia"
                onClick={() => setScorri((s) => Math.max(0, s - 1))}
                disabled={scorri === 0}
                aria-label={v.precedente}
              >←</button>
              <span className="bd-cal__legenda">
                <span className="bd-cal__chip bd-cal__chip--libero" /> {v.libero}
                <span className="bd-cal__chip bd-cal__chip--occupato" /> {v.occupato}
              </span>
              <button
                type="button"
                className="bd-cal__freccia"
                onClick={() => setScorri((s) => Math.min(16, s + 1))}
                disabled={scorri >= 16}
                aria-label={v.successivo}
              >→</button>
            </div>

            <div className="bd-cal__mesi">
              {mesi.map(({ anno, mese }) => (
                <div className="bd-cal__mese" key={`${anno}-${mese}`}>
                  <p className="bd-cal__titolo">{v.annoPrima ? `${anno}. ${v.mesi[mese]}` : `${v.mesi[mese]} ${anno}`}</p>
                  <div className="bd-cal__intestazione" aria-hidden="true">
                    {v.giorni.map((g, i) => <span key={i}>{g}</span>)}
                  </div>
                  <div className="bd-cal__griglia">
                    {grigliaMese(anno, mese).map((g, i) => {
                      if (g === null) return <span key={`v${i}`} className="bd-cal__vuota" />;
                      const k = chiave(anno, mese, g);
                      const passata = k < ieri;
                      const presa = occupate.has(k);
                      const cls = passata ? "bd-cal__g bd-cal__g--passata"
                        : presa ? "bd-cal__g bd-cal__g--occupata"
                        : "bd-cal__g";
                      const etichetta = `${dataEstesa(g, mese, anno)} — ${presa ? v.occupato : v.libero}`;
                      const puoPartire = arrivo && !partenza && k > arrivo && notteLibere(arrivo, k, occupate);
                      const cliccabile = !passata && (!presa || puoPartire);
                      if (!cliccabile) {
                        return (
                          <span key={k} className={cls} title={passata ? undefined : etichetta}>
                            {g}
                          </span>
                        );
                      }
                      const inizio = k === arrivo, fine = k === partenza;
                      const dentro = arrivo && partenza && k > arrivo && k < partenza;
                      const stato = inizio ? ` bd-cal__g--inizio` : fine ? ` bd-cal__g--fine` : dentro ? ` bd-cal__g--dentro` : "";
                      const ruolo = inizio ? `, ${v.arrivoAria}` : fine ? `, ${v.partenzaAria}` : "";
                      return (
                        <button
                          type="button"
                          key={k}
                          className={cls + stato}
                          onClick={() => scegli(k)}
                          aria-pressed={inizio || fine}
                          aria-label={etichetta + ruolo}
                        >
                          {g}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="bd-cal__scelta" aria-live="polite">
              {avviso ? <p className="bd-cal__avviso">{avviso}</p> : null}
              {!arrivo && !avviso ? <p className="bd-cal__guida">{v.guidaArrivo}</p> : null}
              {arrivo && !partenza ? <p className="bd-cal__guida">{v.guidaPartenza.replace("{data}", formatta(arrivo))}</p> : null}
              {arrivo && partenza ? (
                <>
                  <p className="bd-cal__riepilogo">
                    {`${v.dal} ${formatta(arrivo)} ${v.al} ${formatta(partenza)}, ${contaNotti(arrivo, partenza)} ${parolaNotti(contaNotti(arrivo, partenza))}`}
                  </p>
                  <div className="bd-cal__azioni">
                    <button type="button" className="bd-btn bd-btn--send" onClick={() => go("#contact")}>{v.richiedi}</button>
                    <button type="button" className="bd-cal__annulla" onClick={azzera}>{v.annulla}</button>
                  </div>
                </>
              ) : null}
            </div>
          </>
        )}
      </Reveal>
    </section>
  );
}

function ContactForm({ t, dateScelte }) {
  const [valori, setValori] = useState(VUOTO);
  const [stato, setStato] = useState("pronto"); // pronto | invio | inviato | errore
  // Copia di ciò che è stato inviato: serve a scrivere il messaggio WhatsApp
  // della schermata di conferma dopo che il modulo si è svuotato.
  const [inviata, setInviata] = useState(null);
  const oggi = useOggi();

  /* Le date scelte toccando il calendario riempiono i campi, che restano
     comunque modificabili a mano. */
  useEffect(() => {
    if (!dateScelte) return;
    setValori((v) => ({ ...v, arrivo: dateScelte.arrivo, partenza: dateScelte.partenza }));
  }, [dateScelte]);

  const aggiorna = (campo) => (e) =>
    setValori((v) => ({ ...v, [campo]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const invia = async (e) => {
    e.preventDefault();
    setStato("invio");
    try {
      const risposta = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: codificaModulo({
          "form-name": NOME_MODULO,
          nome: valori.nome,
          email: valori.email,
          arrivo: valori.arrivo,
          partenza: valori.partenza,
          ospiti: valori.ospiti,
          messaggio: valori.messaggio,
          privacy: valori.privacy ? "accettata" : "non accettata",
        }),
      });
      if (!risposta.ok) throw new Error(risposta.status);
      setStato("inviato");
      setInviata(valori);
      setValori(VUOTO);
      traccia("richiesta_inviata", { ospiti: valori.ospiti });
    } catch (err) {
      // In sviluppo locale non esiste nessun Netlify che raccolga i dati:
      // l'errore qui è atteso e non indica un problema del modulo.
      setStato("errore");
    }
  };

  if (stato === "inviato") {
    /* WhatsApp è il canale che converte di più: dopo il modulo si invita a
       scrivere anche lì, con un messaggio già pronto che contiene nome e
       date appena inseriti. Le date arrivano come AAAA-MM-GG dal campo
       type="date": si girano in GG/MM/AAAA senza usare Date. */
    const p = t.promo;
    const giraData = (d) => p.annoPrima ? d.split("-").join(".") + "." : d.split("-").reverse().join(p.separatoreData || "/");
    const d = inviata || VUOTO;
    const date = d.arrivo && d.partenza
      ? p.dopoModuloDate.replace("{arrivo}", giraData(d.arrivo)).replace("{partenza}", giraData(d.partenza))
      : "";
    const messaggio = p.dopoModuloMessaggio
      .replace("{nome}", d.nome.trim())
      .replace("{ospiti}", d.ospiti)
      .replace("{date}", date);
    return (
      <section id="contact" className="bd-form">
        <Reveal className="bd-form__inner">
          <div className="bd-form__done" role="status">
            <h2 className="bd-h3">{t.form.doneTitle}</h2>
            <p className="bd-body bd-body--narrow">{t.form.doneText}</p>
            <a
              className="bd-promo__btn bd-promo__btn--wa bd-promo__btn--grande"
              href={linkWhatsApp(messaggio)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => traccia("contatto", { metodo: "whatsapp_dopo_modulo" })}
            >
              <IconaWhatsApp size={20} /> {p.dopoModulo}
            </a>
          </div>
        </Reveal>
      </section>
    );
  }

  return (
    <section id="contact" className="bd-form">
      <Reveal className="bd-form__inner">
        <div className="bd-section-head">
          <h2 className="bd-h3">{t.form.title}</h2>
          <p className="bd-body bd-body--narrow">{t.form.text}</p>
        </div>

        <div className="bd-form__promo">
          <p>{t.promo.moduloTesto}</p>
          <PromoAzioni t={t} posizione="modulo" modulo={false} />
        </div>

        <form className="bd-form__grid" name={NOME_MODULO} method="POST" onSubmit={invia} noValidate={false}>
          {/* Netlify usa questo campo per riconoscere il modulo, e il campo
              esca sotto per scartare gli invii automatici degli spambot. */}
          <input type="hidden" name="form-name" value={NOME_MODULO} />
          <p className="bd-form__hp">
            <label>
              {t.form.honeypot} <input name="bot-field" tabIndex={-1} autoComplete="off" />
            </label>
          </p>

          <label className="bd-field">
            <span>{t.form.name}</span>
            <input type="text" name="nome" value={valori.nome} onChange={aggiorna("nome")} required autoComplete="name" />
          </label>

          <label className="bd-field">
            <span>{t.form.email}</span>
            <input type="email" name="email" value={valori.email} onChange={aggiorna("email")} required autoComplete="email" />
          </label>

          <label className="bd-field">
            <span>{t.form.arrival}</span>
            <input type="date" name="arrivo" value={valori.arrivo} onChange={aggiorna("arrivo")} min={oggi || undefined} />
          </label>

          <label className="bd-field">
            <span>{t.form.departure}</span>
            <input
              type="date"
              name="partenza"
              value={valori.partenza}
              onChange={aggiorna("partenza")}
              min={valori.arrivo || oggi || undefined}
            />
          </label>

          <label className="bd-field">
            <span>{t.form.guests}</span>
            <select name="ospiti" value={valori.ospiti} onChange={aggiorna("ospiti")} required>
              {Array.from({ length: CONFIG.property.guests }, (_, i) => i + 1).map((n) => (
                <option key={n} value={String(n)}>{n}</option>
              ))}
            </select>
          </label>

          <label className="bd-field bd-field--full">
            <span>{t.form.message}</span>
            <textarea name="messaggio" rows={4} value={valori.messaggio} onChange={aggiorna("messaggio")} />
          </label>

          <label className="bd-field--full bd-form__consent">
            {/* Il campo ha un name e viene inviato: chiedere un consenso e
                non conservarne traccia lo rende inutile il giorno in cui
                bisogna dimostrare di averlo raccolto. */}
            <input type="checkbox" name="privacy" checked={valori.privacy} onChange={aggiorna("privacy")} required />
            <span>
              {t.form.consent}{" "}
              <a href={t.footer.privacyUrl} target="_blank" rel="noopener noreferrer">{t.form.consentLink}</a>.
            </span>
          </label>

          <div className="bd-field--full bd-form__actions">
            <button type="submit" className="bd-btn bd-btn--send" disabled={stato === "invio"}>
              {stato === "invio" ? t.form.sending : t.form.submit}
            </button>
            {stato === "errore" && (
              <p className="bd-form__error" role="alert">{t.form.error}</p>
            )}
          </div>
        </form>
      </Reveal>
    </section>
  );
}

/* --------------------------------- BOOKING -------------------------------------- */

/* Gerarchia deliberata: il contatto diretto è il pulsante pieno, le due
   piattaforme sono link secondari sotto. Chi vuole Booking o Airbnb li trova
   comunque, ma chi non ha una preferenza scrive qui — e su quella
   prenotazione non c'è commissione. Invertire questa gerarchia significa
   pagare due volte lo stesso ospite quando c'è pubblicità a pagamento. */
function Booking({ t, go }) {
  return (
    <section id="booking" className="bd-booking">
      <Onde className="bd-onde--sopra" />
      <Reveal className="bd-booking__inner">
        <h2 className="bd-h2 bd-h2--light">{t.booking.title}</h2>
        <p className="bd-body bd-body--light">{t.booking.text}</p>
        <div className="bd-booking__ctas">
          <a
            href="#contact"
            className="bd-btn bd-btn--primary"
            onClick={(e) => { e.preventDefault(); go("#contact"); traccia("contatto", { metodo: "diretto_prenota" }); }}
          >
            {t.booking.direct}
          </a>
          <PromoAzioni t={t} go={go} posizione="prenota" modulo={false} />
        </div>
        <p className="bd-booking__alt">{t.booking.alt}</p>
        <div className="bd-booking__ota">
          <a href={CONFIG.links.booking} target="_blank" rel="noopener noreferrer" className="bd-booking__otalink" onClick={() => traccia("click_ota", { piattaforma: "booking" })}>
            {t.booking.booking}
          </a>
          <span className="bd-booking__sep" aria-hidden="true">·</span>
          <a href={CONFIG.links.airbnb} target="_blank" rel="noopener noreferrer" className="bd-booking__otalink" onClick={() => traccia("click_ota", { piattaforma: "airbnb" })}>
            {t.booking.airbnb}
          </a>
        </div>
      </Reveal>
    </section>
  );
}

/* ---------------------------------- FOOTER --------------------------------------- */

function Footer({ t, go }) {
  return (
    <footer className="bd-footer">
      <div className="bd-footer__top">
        <img
          src="/branding/logo-chiaro.svg"
          alt={CONFIG.property.name}
          width="524"
          height="132"
          className="bd-logo--footer"
        />
        <p className="bd-footer__tagline">{t.footer.tagline}. {t.luogo || CONFIG.property.locationLine}</p>
        <p className="bd-footer__promo">
          {t.promo.footer}
          <span className="bd-footer__promolink">
            <a href={linkWhatsApp(t.whatsapp.message)} target="_blank" rel="noopener noreferrer" onClick={() => traccia("contatto", { metodo: "whatsapp_footer" })}><IconaWhatsApp size={15} /> {t.promo.whatsapp}</a>
            <a href={linkEmail(t.promo)} onClick={() => traccia("contatto", { metodo: "email_footer" })}><IconaEmail size={15} /> {t.promo.email}</a>
          </span>
        </p>
      </div>

      <div className="bd-footer__grid">
        <div>
          <p className="bd-footer__title">{t.footer.contactTitle}</p>
          {/* Recapiti cliccabili: su telefono un tocco apre la mail o la
              chiamata, invece di dover copiare a mano. */}
          <p><a className="bd-footer__contatto" href={linkEmail(t.promo)} onClick={() => traccia("contatto", { metodo: "email_footer_recapiti" })}>{CONFIG.property.email}</a></p>
          <p><a className="bd-footer__contatto" href={"tel:+" + CONFIG.property.phone.replace(/\D/g, "")} onClick={() => traccia("contatto", { metodo: "telefono_footer" })}>{CONFIG.property.phone}</a></p>
        </div>
        <div>
          <p className="bd-footer__title">{t.footer.infoTitle}</p>
          <p>{t.footer.cis}: {CONFIG.property.cis}</p>
          <p>{t.footer.cin}: {CONFIG.property.cin}</p>
        </div>
      </div>

      <div className="bd-footer__bottom">
        <span>© {new Date().getFullYear()} {CONFIG.property.name}. {t.footer.rights}</span>
        {/* "Torna su" sta qui e non in una colonna propria: la homepage è
            lunga, e chi arriva in fondo senza questo pulsante deve rifare
            tutta la strada all'indietro scorrendo. */}
        <span className="bd-footer__coda">
          <a href={t.footer.ospitiUrl} className="bd-footer__privacy">{t.footer.ospiti}</a>
          <a href={t.footer.privacyUrl} className="bd-footer__privacy">Privacy</a>
          <button className="bd-footer__totop" onClick={() => go("#home")}>{t.footer.top} ↑</button>
        </span>
      </div>
    </footer>
  );
}

/* ------------------------------- COOKIE BANNER -------------------------------- */
/* Mostra il banner solo se l'utente non ha già scelto. "Accetta" carica
   Google Analytics tramite window.bdAttivaAnalytics (public/js/consenso.js):
   prima di quel momento gtag.js non viene nemmeno scaricato. "Rifiuta" non
   carica nulla. La scelta viene ricordata in questo browser. */

function CookieBanner({ t }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("bd-cookie-consent");
    if (!saved) setVisible(true);
    else if (saved === "accepted" && window.bdAttivaAnalytics) {
      window.bdAttivaAnalytics();
    }
  }, []);

  const choose = (value) => {
    localStorage.setItem("bd-cookie-consent", value);
    if (value === "accepted" && window.bdAttivaAnalytics) {
      window.bdAttivaAnalytics();
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="bd-cookiebanner" role="dialog" aria-label={t.cookieBanner.ariaLabel}>
      <p>
        {t.cookieBanner.text} {" "}
        <a href={t.footer.privacyUrl} target="_blank" rel="noopener noreferrer">{t.cookieBanner.linkLabel}</a>.
      </p>
      <div className="bd-cookiebanner__actions">
        <button className="bd-btn bd-btn--ghost" onClick={() => choose("rejected")}>{t.cookieBanner.reject}</button>
        <button className="bd-btn bd-btn--primary bd-btn--sm" onClick={() => choose("accepted")}>{t.cookieBanner.accept}</button>
      </div>
    </div>
  );
}

/* ------------------------------- WHATSAPP -------------------------------- */

function WhatsAppButton({ t }) {
  /* Sul telefono, finché si è nell'apertura, il pulsante si fa da parte e
     ricompare appena si scorre, insieme alla barra "Verifica
     disponibilità". È nato per non coprire il riquadro dello sconto (tolto
     a dicembre 2026) ed è rimasto per non coprire i pulsanti
     dell'apertura: per averlo subito visibile basta togliere questo stato e
     la regola .bd-whatsapp--apertura, dopo averlo provato su un telefono.
     Lo stato parte da false, così l'HTML prerenderizzato mostra sempre il
     pulsante. */
  const [inApertura, setInApertura] = useState(false);
  useEffect(() => {
    const onScroll = () => setInApertura(window.scrollY < window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <a
      className={`bd-whatsapp ${inApertura ? "bd-whatsapp--apertura" : ""}`}
      href={linkWhatsApp(t.whatsapp.message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.whatsapp.aria}
      onClick={() => traccia("contatto", { metodo: "whatsapp" })}
    >
      <IconaWhatsApp size={26} />
    </a>
  );
}

/* ------------------------------- STICKY MOBILE CTA -------------------------------- */

function StickyCta({ t, go }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.6);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div className={`bd-stickycta ${show ? "is-visible" : ""}`}>
      {/* Porta al modulo, non alla sezione Prenota: su telefono questo è il
          pulsante più cliccato di tutto il sito. */}
      <button onClick={() => go("#contact")}>
        {t.stickyCta}
      </button>
    </div>
  );
}

/* ------------------------------------ STYLES --------------------------------------- */

const STYLES = `
@import url('/fonts/fonts.css?v=2');

:root{
  --ivory:#FBF7EF;       /* fondo del logo */
  --ivory-2:#E9F0F4;     /* spuma: azzurro chiarissimo */
  --sea-deep:#0A2850;    /* blu del logo */
  --sea:#2B5C86;
  --sand:#D9BC84;        /* oro chiaro del logo, su fondo blu */
  --oro:#C19F64;         /* oro del logo, su fondo chiaro */
  --stone:#46536A;
  --white:#FFFFFF;
  /* La curva della B: lato sinistro dritto, lato destro a semicerchio. */
  --curva:2px 999px 999px 2px;
  --line: rgba(10,40,80,0.13);
  --line-light: rgba(255,255,255,0.30);
  font-family: 'Inter', -apple-system, sans-serif;
}
*{box-sizing:border-box;}
body{margin:0;background:var(--ivory);}
.bd-root{
  background:var(--ivory);
  color:var(--sea-deep);
  overflow-x:hidden;
  -webkit-font-smoothing:antialiased;
}
.bd-root img{max-width:100%;display:block;}
.bd-root a{color:inherit;text-decoration:none;}
.bd-root button{font-family:inherit;cursor:pointer;background:none;border:none;color:inherit;}

/* Photo slot — fotografia reale o placeholder elegante, stesso ingombro */
/* display:contents fa sparire <picture> dal layout, così l'immagine dentro
   continua a posizionarsi rispetto al riquadro come faceva prima che
   aggiungessimo le varianti WebP. */
.bd-photo__pic{display:contents;}
.bd-photo__img, .bd-photo__placeholder{position:absolute;inset:0;width:100%;height:100%;}
.bd-photo__img{object-fit:cover;display:block;}
.bd-photo__placeholder{
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;
  text-align:center;padding:18px;
  background:linear-gradient(135deg, var(--ivory-2) 0%, #E8DBC1 100%);
  color:var(--sea);
}
.bd-photo__placeholder--dark{
  background:linear-gradient(160deg, #16394C 0%, #2C5871 62%, #7C97A0 100%);
  color:rgba(255,255,255,0.78);
}
.bd-photo__mark{font-family:'Marcellus',serif;font-style:italic;font-weight:400;font-size:22px;letter-spacing:0.02em;opacity:0.62;}
.bd-photo__hair{width:26px;height:1px;background:currentColor;opacity:0.4;}
.bd-photo__text{font-size:10.5px;letter-spacing:0.12em;text-transform:uppercase;opacity:0.62;max-width:22ch;line-height:1.5;}
.bd-photo__placeholder--compact .bd-photo__mark{font-size:15px;}
.bd-photo__placeholder--compact .bd-photo__hair{width:16px;}

/* Type — Marcellus e' il carattere del logo: ha un solo peso, quindi mai
   grassetto ne' corsivo sui titoli (il browser li simulerebbe male). */
.bd-h2{
  font-family:'Marcellus',serif;font-weight:400;
  font-size:clamp(34px,4.8vw,64px);line-height:1.08;
  margin:0 0 20px;letter-spacing:-0.01em;text-wrap:balance;
}
.bd-h2--light{color:var(--white);}
.bd-h3{font-family:'Marcellus',serif;font-weight:400;font-size:clamp(25px,3vw,34px);line-height:1.15;margin:0 0 10px;}
.bd-body{font-size:17px;line-height:1.7;color:var(--stone);font-weight:400;max-width:52ch;margin:0;}
.bd-body--light{color:rgba(255,255,255,0.86);}
.bd-body--narrow{max-width:46ch;}
.bd-section-head{max-width:760px;margin:0 0 clamp(32px,4.5vw,60px);}

/* Le onde fra una sezione e l'altra (componente Onde). */
.bd-onde{display:block;position:absolute;left:0;bottom:-1px;width:100%;min-width:760px;height:clamp(54px,7vw,108px);pointer-events:none;}
.bd-onde--sopra{bottom:auto;top:1px;transform:translateY(-100%);color:var(--sea-deep);}

/* Buttons — la forma e' quella della B: dritta a sinistra, tonda a destra. */
.bd-btn{
  display:inline-flex;align-items:center;gap:10px;justify-content:center;
  padding:17px 34px 17px 26px;font-size:16px;line-height:1.2;font-weight:600;
  border-radius:var(--curva);
  transition:background-color .25s ease, color .25s ease;white-space:nowrap;
}
.bd-btn.bd-btn--primary{background:var(--sand);color:var(--sea-deep);}
.bd-btn.bd-btn--primary:hover{background:#E8D2A4;}
.bd-btn.bd-btn--sm{padding:12px 24px 12px 18px;font-size:15px;}
.bd-btn.bd-btn--ghost{padding:10px 0 5px;color:inherit;border-bottom:1.5px solid currentColor;border-radius:0;}
.bd-root a:focus-visible,.bd-root button:focus-visible{outline:3px solid var(--oro);outline-offset:3px;}

/* Header */
.bd-header{
  position:fixed;top:0;left:0;right:0;z-index:100;
  transition:background .4s ease, border-color .4s ease;
  border-bottom:1px solid transparent;
}
/* Velatura sfumata sotto l'intestazione trasparente: senza, il testo chiaro
   di barra contatti e menu resta illeggibile quando l'hero è luminoso
   (cielo, mare, muri bianchi). Sfuma verso il basso per non creare una
   fascia netta, e sparisce quando l'intestazione diventa opaca. */
.bd-header::before{
  content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(180deg, rgba(10,40,80,0.62) 0%, rgba(10,40,80,0.34) 55%, rgba(10,40,80,0) 100%);
  opacity:1;transition:opacity .4s ease;
}
.bd-header--solid::before{opacity:0;}
.bd-header__inner{position:relative;z-index:1;}
.bd-header--solid{
  background:rgba(251,247,239,0.90);
  backdrop-filter:blur(12px);
  border-bottom:1px solid var(--line);
}
/* Lo spazio verticale dell'intestazione sta qui e non su .bd-header. Fino a
   settembre 2026 sopra il menu c'era una barra contatti blu (indirizzo,
   telefono, email): tolta per alleggerire l'apertura. I recapiti restano
   nella sezione contatti, nel footer e nel pulsante WhatsApp. */
.bd-header__inner{
  max-width:1280px;margin:0 auto;padding:26px 32px;
  display:flex;align-items:center;justify-content:space-between;gap:24px;
  transition:padding .4s ease;
}
.bd-header--solid .bd-header__inner{padding:12px 32px;}

@media (max-width:760px){
  .bd-header__inner{padding:16px 22px;}
  .bd-header--solid .bd-header__inner{padding:10px 22px;}
}
.bd-logo{
  font-family:'Marcellus',serif;font-size:20px;letter-spacing:0.015em;
  color:var(--sea-deep);
  display:flex;align-items:center;
}
.bd-header:not(.bd-header--solid) .bd-logo{color:var(--white);}
/* Cresce quando la barra diventa piena: li' la striscia blu dei contatti si
   e' chiusa e il marchio resta l'unico segno di identita'. Il margine della
   barra si stringe della stessa misura, cosi' l'altezza complessiva non
   cambia e il contenuto non perde spazio di lettura. */
.bd-logo__img{display:block;height:42px;width:auto;transition:height .4s ease;}
.bd-header--solid .bd-logo__img{height:44px;}
/* Si alterna in base allo stato della barra, mai tutt'e due insieme. */
.bd-header:not(.bd-header--solid) .bd-logo__img--scuro{display:none;}
.bd-header--solid .bd-logo__img--chiaro{display:none;}
.bd-logo__text{display:none;}
.bd-nav--desktop{display:flex;gap:36px;font-size:12.5px;letter-spacing:0.06em;text-transform:uppercase;font-weight:500;}
.bd-header:not(.bd-header--solid) .bd-nav--desktop a{color:rgba(255,255,255,0.92);}
.bd-nav--desktop a{position:relative;padding-bottom:3px;}
.bd-nav--desktop a:hover{opacity:0.65;}
.bd-header__right{display:flex;align-items:center;gap:22px;}
.bd-langswitch{display:flex;align-items:center;gap:6px;font-size:11.5px;letter-spacing:0.05em;}
.bd-langswitch a{opacity:0.55;font-weight:500;cursor:pointer;transition:opacity .15s;}
.bd-langswitch a:hover{opacity:0.85;}
.bd-langswitch a.is-active{opacity:1;text-decoration:underline;text-underline-offset:3px;cursor:default;}
.bd-langswitch a:focus-visible{outline:1px solid currentColor;outline-offset:3px;opacity:1;}
.bd-header:not(.bd-header--solid) .bd-langswitch{color:var(--white);}
.bd-nav--desktop-only{display:inline-flex;}
.bd-burger{display:none;width:26px;height:20px;position:relative;}
.bd-burger span, .bd-burger span::before, .bd-burger span::after{
  content:'';position:absolute;left:0;right:0;height:1px;background:currentColor;transition:all .3s ease;
}
.bd-burger span{top:9px;}
.bd-burger span::before{content:'';top:-8px;}
.bd-burger span::after{content:'';top:8px;}
.bd-header:not(.bd-header--solid) .bd-burger{color:var(--white);}
.bd-burger span.is-open{background:transparent;}
.bd-burger span.is-open::before{transform:translateY(8px) rotate(45deg);}
.bd-burger span.is-open::after{transform:translateY(-8px) rotate(-45deg);}

.bd-mobilemenu{
  display:none;
  max-height:0;overflow:hidden;
  background:var(--ivory);
  transition:max-height .4s ease;
}
.bd-mobilemenu.is-open{max-height:420px;border-top:1px solid var(--line);}
.bd-mobilemenu a{
  display:block;padding:17px 32px;font-size:15px;border-bottom:1px solid var(--line);
}
.bd-mobilemenu .bd-btn{margin:18px 32px;width:calc(100% - 64px);}

@media (max-width:860px){
  .bd-nav--desktop{display:none;}
  .bd-nav--desktop-only{display:none;}
  .bd-burger{display:block;}
  .bd-mobilemenu{display:block;}
  .bd-logo{font-size:17px;}
  /* Ritagliato bene il marchio e' largo ~80px: sta accanto al pulsante del
     menu senza stringere nulla, quindi sul telefono si mostra anche qui. */
  .bd-logo__img{height:34px;}
  .bd-header--solid .bd-logo__img{height:36px;}
  .bd-logo__text{display:none;}
}

/* Hero */
.bd-hero{
  position:relative;height:100vh;height:100svh;min-height:640px;max-height:1000px;
  display:flex;align-items:flex-end;overflow:hidden;background:var(--sea-deep);
}
.bd-hero__imgwrap,.bd-hero__img{position:absolute;inset:0;}
.bd-hero__img{animation:bd-heroin 1.8s cubic-bezier(.16,.8,.24,1) both;}
@keyframes bd-heroin{from{transform:scale(1.05);}to{transform:scale(1);}}
/* Solo dietro al testo, a sinistra: il mare resta luminoso. */
.bd-hero__scrim{
  position:absolute;inset:0;
  background:linear-gradient(78deg, rgba(10,40,80,0.80) 0%, rgba(10,40,80,0.52) 34%, rgba(10,40,80,0) 66%);
}
.bd-hero__onde{color:var(--ivory);z-index:1;}
.bd-hero__content{
  position:relative;z-index:2;width:100%;max-width:1280px;margin:0 auto;
  padding:0 32px clamp(120px,14vw,190px);color:var(--white);
}
.bd-hero__title{margin:0 0 22px;font-weight:400;}
.bd-hero__nome{display:block;font-size:18px;line-height:1.4;font-weight:500;margin-bottom:14px;}
.bd-hero__frase{
  display:block;font-family:'Marcellus',serif;font-size:clamp(46px,8vw,116px);line-height:0.98;
  letter-spacing:-0.02em;max-width:9.5em;text-wrap:balance;
}
.bd-hero__info{font-size:18px;line-height:1.5;margin:0 0 32px;}
.bd-hero__ctas{display:flex;gap:18px 32px;flex-wrap:wrap;align-items:center;}
@media (prefers-reduced-motion: reduce){.bd-hero__img{animation:none;}}
/* Telefono: la foto resta pulita in alto, il testo sta sotto le onde. */
@media (max-width:760px){
  .bd-hero{display:block;height:auto;min-height:0;max-height:none;background:var(--ivory);}
  .bd-hero__imgwrap{position:relative;inset:auto;height:56vh;height:56svh;min-height:360px;overflow:hidden;}
  .bd-hero__scrim{display:none;}
  .bd-hero__onde{bottom:auto;top:calc(max(56svh,360px) + 1px);transform:translateY(-100%);}
  .bd-hero__content{padding:18px 22px 0;color:var(--sea-deep);}
  .bd-hero__title{margin-bottom:14px;}
  .bd-hero__nome{font-size:15.5px;margin-bottom:12px;color:var(--stone);}
  .bd-hero__frase{font-size:clamp(42px,12.6vw,60px);}
  .bd-hero__info{font-size:16px;margin-bottom:22px;color:var(--stone);}
  .bd-hero__ctas .bd-btn--primary{background:var(--sea-deep);color:var(--ivory);}
}

/* Intro */
.bd-intro{padding:clamp(76px,10vw,140px) 32px clamp(56px,7vw,96px);max-width:1280px;margin:0 auto;}
.bd-intro__grid{display:grid;grid-template-columns:1.2fr 1fr;gap:clamp(44px,7vw,100px);align-items:center;}
.bd-intro__img{order:-1;position:relative;height:clamp(300px,42vw,560px);margin-left:calc(-32px - max(0px,(100vw - 1280px)/2));overflow:hidden;border-radius:var(--curva);}
@media (max-width:900px){
  .bd-intro{padding:72px 22px 48px;}
  .bd-intro__grid{grid-template-columns:1fr;gap:34px;}
  .bd-intro__img{height:66vw;margin:0 0 0 -22px;}
}

/* Punti di forza */
.bd-facts{padding:0 32px clamp(76px,9vw,120px);}
.bd-facts__row{
  max-width:1216px;margin:0 auto;
  display:grid;grid-template-columns:repeat(3,1fr);gap:0 clamp(28px,4vw,64px);
}
.bd-fact{border-top:1px solid var(--line);padding:26px 0 34px;}
.bd-fact:nth-child(-n+3){border-top:2px solid var(--sea-deep);}
.bd-fact h3{font-family:'Marcellus',serif;font-weight:400;font-size:clamp(27px,2.9vw,40px);line-height:1.1;margin:0 0 8px;}
.bd-fact p{font-size:16.5px;color:var(--stone);line-height:1.5;margin:0;max-width:30ch;}
@media (max-width:760px){
  .bd-facts{padding:0 22px 56px;}
  .bd-facts__row{grid-template-columns:repeat(2,minmax(0,1fr));gap:0 22px;}
  .bd-fact h3,.bd-bed__room,.bd-bed__detail{hyphens:auto;overflow-wrap:anywhere;}
  .bd-fact{padding:18px 0 24px;}
  .bd-fact:nth-child(3){border-top:1px solid var(--line);}
  .bd-fact h3{font-size:25px;}
  .bd-fact p{font-size:15px;}
}

/* House — la prima foto prende la curva della B, le altre le stanno intorno. */
.bd-house{padding:clamp(80px,10vw,140px) 32px clamp(150px,17vw,250px);max-width:1280px;margin:0 auto;}
.bd-house__grid{display:grid;grid-template-columns:repeat(12,1fr);gap:44px 28px;}
.bd-house__card{grid-column:span 4;}
.bd-house__card--living{grid-column:span 8;}
.bd-house__card--outdoor,.bd-house__card--parking{grid-column:span 6;}
.bd-house__frame{position:relative;overflow:hidden;border-radius:2px;width:100%;height:clamp(280px,32vw,430px);}
.bd-house__card--living .bd-house__frame,.bd-house__card--bedroom .bd-house__frame{height:clamp(360px,42vw,560px);}
.bd-house__card--living .bd-house__frame{border-radius:var(--curva);}
.bd-house__caption{margin:14px 0 0;font-family:'Marcellus',serif;font-size:23px;line-height:1.25;color:var(--sea-deep);}
@media (max-width:900px){
  .bd-house{padding:72px 22px 130px;}
  .bd-house__grid{
    display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;
    margin:0 -22px;padding:0 22px 6px;scroll-padding-inline:22px;
  }
  .bd-house__card{flex:0 0 80%;scroll-snap-align:start;}
  .bd-house__grid .bd-house__frame{height:104vw;max-height:560px;border-radius:2px;}
}

/* Gallery — sul blu del logo, dove le fotografie risaltano. */
.bd-gallery{position:relative;background:var(--sea-deep);color:var(--white);padding:clamp(36px,4vw,60px) 32px clamp(80px,10vw,140px);}
.bd-gallery__testa,.bd-gallery__grid{max-width:1216px;margin-left:auto;margin-right:auto;}
.bd-gallery__grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;}
.bd-gallery__item{overflow:hidden;border-radius:2px;padding:0;position:relative;aspect-ratio:3/4;}
.bd-gallery__item img{transition:transform .8s cubic-bezier(.16,.8,.24,1);}
.bd-gallery__item:hover img{transform:scale(1.04);}
/* La prima foto occupa 2 colonne e 2 righe: l'altezza la decide la griglia,
   per questo qui l'aspect-ratio si annulla. */
.bd-gallery__item--grande{grid-column:span 2;grid-row:span 2;aspect-ratio:auto;}
@media (max-width:900px){
  .bd-gallery{padding:24px 0 72px;}
  .bd-gallery__testa{padding:0 22px;margin-bottom:24px;}
  .bd-gallery__grid{
    grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:72%;
    grid-auto-rows:96vw;overflow-x:auto;scroll-snap-type:x mandatory;padding:0 22px;gap:12px;scroll-padding-inline:22px;
  }
  .bd-gallery__item{scroll-snap-align:start;grid-column:auto !important;grid-row:auto !important;aspect-ratio:auto;}
}

/* Recensioni: colonne che si riempiono da sole, cosi' i testi di lunghezza
   diversa non lasciano buchi. Il link porta un selettore a DUE classi perche
   .bd-root a imposta color:inherit e batterebbe la singola classe. */
.bd-quote{background:var(--ivory-2);padding:clamp(80px,9vw,130px) 32px;}
.bd-rec{max-width:1216px;margin:0 auto;}
.bd-rec__lista{columns:3;column-gap:22px;}
.bd-rec__card{
  margin:0 0 22px;background:var(--white);border-radius:2px;break-inside:avoid;
  padding:30px 28px 26px;display:flex;flex-direction:column;gap:16px;
}
.bd-rec__voto{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0;font-size:14px;color:var(--stone);}
.bd-rec__stelle{color:var(--oro);font-size:18px;letter-spacing:0.08em;}
.bd-rec__punteggio{font-weight:600;font-size:14px;color:var(--white);background:var(--sea-deep);padding:4px 14px 4px 9px;border-radius:var(--curva);}
.bd-rec__testo{margin:0;font-size:16.5px;line-height:1.65;color:var(--sea-deep);white-space:pre-line;}
.bd-rec__testo p{margin:0;}
.bd-rec__testo .bd-rec__titolo{font-family:'Marcellus',serif;font-size:22px;margin:0 0 8px;}
.bd-rec__traduzione{font-size:15px;line-height:1.65;color:var(--stone);}
.bd-rec__traduzione summary{cursor:pointer;color:var(--sea);font-weight:500;}
.bd-rec__traduzione p{margin:10px 0 0;white-space:pre-line;}
.bd-rec__firma{padding-top:4px;display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 12px;font-size:14.5px;}
.bd-rec__autore{font-weight:600;color:var(--sea-deep);}
.bd-rec__firma time{color:var(--stone);}
.bd-quote .bd-rec__link{margin-left:auto;color:var(--sea);text-decoration:underline;text-underline-offset:3px;}
.bd-rec__nota{max-width:70ch;margin:16px 0 0;font-size:14.5px;line-height:1.6;color:var(--stone);}
@media (max-width:1080px){.bd-rec__lista{columns:2;}}
@media (max-width:900px){
  .bd-quote{padding:72px 22px;}
  .bd-rec__lista{
    columns:auto;display:flex;align-items:flex-start;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;
    margin:0 -22px;padding:0 22px 6px;scroll-padding-inline:22px;
  }
  .bd-rec__card{flex:0 0 86%;margin:0;scroll-snap-align:start;padding:26px 22px 24px;}
  /* Una recensione molto lunga non deve allungare tutta la pagina: il testo
     scorre dentro la sua scheda e resta intero. */
  .bd-rec__testo{max-height:260px;overflow-y:auto;}
}

.bd-lightbox{
  position:fixed;inset:0;background:rgba(8,18,25,0.96);z-index:300;
  display:flex;align-items:center;justify-content:center;padding:40px;
  animation:bd-fade .3s ease;
}
@keyframes bd-fade{from{opacity:0;}to{opacity:1;}}
.bd-lightbox__figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:16px;max-width:92vw;}
.bd-lightbox__imgwrap{position:relative;width:min(86vw,860px);height:min(74vh,600px);border-radius:2px;overflow:hidden;}
.bd-lightbox__imgwrap .bd-photo__img{object-fit:contain;background:rgba(255,255,255,0.03);}
.bd-lightbox__figure figcaption{color:rgba(255,255,255,0.7);font-size:12px;letter-spacing:0.08em;text-transform:uppercase;}
.bd-lightbox__close{position:absolute;top:26px;right:30px;color:var(--white);font-size:32px;line-height:1;font-weight:300;}
.bd-lightbox__nav{position:absolute;top:50%;transform:translateY(-50%);color:var(--white);font-size:40px;font-weight:300;padding:10px 20px;opacity:0.8;transition:opacity .3s ease;}
.bd-lightbox__nav:hover{opacity:1;}
.bd-lightbox__nav--prev{left:12px;}
.bd-lightbox__nav--next{right:12px;}

/* Location */
.bd-location{padding:0 0 clamp(80px,10vw,140px);}
.bd-location__hero{display:grid;grid-template-columns:1.3fr 1fr;gap:clamp(40px,6vw,90px);align-items:center;}
.bd-location__foto{position:relative;height:clamp(420px,52vw,740px);overflow:hidden;border-radius:var(--curva);}
.bd-location__testo{padding-right:max(32px,calc((100vw - 1280px)/2));}
@media (max-width:900px){
  .bd-location__hero{grid-template-columns:1fr;gap:34px;}
  .bd-location__foto{height:78vw;margin-right:22px;}
  .bd-location__testo{padding:0 22px;}
}
/* Mappa: scheda a due colonne, indirizzo e distanze a sinistra, riquadro
   della mappa a destra. L'iframe compare solo dopo il click (vedi MapCard). */
.bd-map{
  max-width:1280px;margin:110px auto 0;padding:0 32px;
  display:grid;grid-template-columns:minmax(280px,1fr) 1.45fr;gap:48px;align-items:center;
}
.bd-map__address{
  font-style:normal;display:flex;flex-direction:column;gap:3px;
  margin:28px 0 0;font-size:15.5px;line-height:1.65;color:var(--stone);font-weight:300;
}
.bd-map__name{font-weight:500;color:var(--sea-deep);}
.bd-map__distances{
  list-style:none;padding:0;margin:30px 0 0;
  display:grid;grid-template-columns:repeat(2,1fr);gap:20px 28px;
}
.bd-map__distances li{display:flex;flex-direction:column;gap:2px;}
.bd-map__dist-value{
  font-family:'Marcellus',serif;font-size:22px;font-weight:400;color:var(--sea-deep);
  font-variant-numeric:tabular-nums;line-height:1.1;
}
.bd-map__dist-label{font-size:12.5px;color:var(--stone);font-weight:300;line-height:1.4;}
.bd-map__open{
  display:inline-block;margin-top:32px;font-size:12px;letter-spacing:0.06em;
  text-transform:uppercase;font-weight:500;color:var(--sea-deep);
  border-bottom:1px solid currentColor;padding-bottom:3px;
}
.bd-map__open:hover{opacity:0.65;}

.bd-map__frame{
  position:relative;aspect-ratio:4/3;overflow:hidden;border-radius:2px;
  background:var(--ivory-2);border:1px solid var(--line);
}
.bd-map__iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;}
.bd-map__placeholder{
  position:absolute;inset:0;width:100%;height:100%;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;
  padding:32px;text-align:center;color:var(--sea);
  background:
    radial-gradient(circle at 30% 25%, rgba(193,159,100,0.16), transparent 55%),
    radial-gradient(circle at 72% 70%, rgba(43,92,134,0.13), transparent 52%),
    var(--ivory-2);
  transition:background-color .25s;
}
.bd-map__placeholder:hover .bd-map__cta{border-bottom-color:currentColor;}
.bd-map__placeholder:focus-visible{outline:2px solid var(--sea);outline-offset:-4px;}
.bd-map__pin{display:block;color:var(--sea);opacity:0.75;}
.bd-map__cta{
  font-size:13px;letter-spacing:0.07em;text-transform:uppercase;font-weight:500;
  color:var(--sea-deep);border-bottom:1px solid transparent;padding-bottom:3px;
}
.bd-map__privacy{
  font-size:11.5px;line-height:1.5;color:var(--stone);font-weight:300;max-width:34ch;opacity:0.85;
}

@media (max-width:900px){
  .bd-map{grid-template-columns:1fr;gap:32px;margin-top:76px;}
  .bd-map__frame{aspect-ratio:3/2;}
  .bd-map__distances{margin-top:24px;}
}

/* Servizi e dotazioni */
.bd-amen{padding:120px 32px;background:var(--ivory);}
.bd-amen__inner{max-width:1080px;margin:0 auto;}
.bd-amen__subtitle{
  font-family:'Marcellus',serif;font-weight:500;font-size:21px;
  margin:0 0 22px;letter-spacing:-0.005em;color:var(--sea-deep);
}

.bd-amen__beds{margin-top:66px;}
.bd-amen__bedrow{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;}
.bd-bed{
  display:flex;flex-direction:column;gap:5px;
  background:var(--white);border:1px solid var(--line);border-radius:2px;padding:22px 24px;
}
.bd-bed__room{
  font-size:11px;letter-spacing:0.14em;text-transform:uppercase;
  color:var(--sand);font-weight:600;
}
.bd-bed__detail{font-size:15.5px;color:var(--sea-deep);line-height:1.45;font-weight:400;}
.bd-bed__places{
  font-family:'Marcellus',serif;font-size:17px;color:var(--stone);
  font-variant-numeric:tabular-nums;margin-top:4px;
}

.bd-amen__grid{
  display:grid;grid-template-columns:repeat(3,1fr);gap:44px 40px;
  margin-top:72px;padding-top:56px;border-top:1px solid var(--line);
}
.bd-amen__grouptitle{
  font-size:11.5px;letter-spacing:0.14em;text-transform:uppercase;
  color:var(--sea);font-weight:600;margin:0 0 16px;
}
.bd-amen__group ul{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:9px;}
.bd-amen__group li{
  font-size:15px;line-height:1.5;color:var(--stone);font-weight:300;
  padding-left:19px;position:relative;
}
/* Trattino invece di pallino: più sobrio, coerente con il resto del sito. */
.bd-amen__group li::before{
  content:"";position:absolute;left:0;top:11px;
  width:9px;height:1px;background:var(--sand);
}

.bd-amen__family{
  margin-top:72px;padding:34px 36px;
  background:var(--ivory-2);border-left:2px solid var(--sand);border-radius:0 2px 2px 0;
}
.bd-amen__family p{
  margin:0;font-size:15.5px;line-height:1.7;color:var(--stone);font-weight:300;max-width:66ch;
}

.bd-amen__rules{margin-top:60px;padding-top:52px;border-top:1px solid var(--line);}
.bd-amen__rules dl{
  margin:0;display:grid;grid-template-columns:repeat(2,1fr);gap:2px 44px;
}
.bd-amen__rules dl > div{
  display:flex;gap:16px;align-items:baseline;
  padding:13px 0;border-bottom:1px solid var(--line);
}
.bd-amen__rules dt{
  flex:none;width:104px;font-size:11.5px;letter-spacing:0.1em;text-transform:uppercase;
  color:var(--sea-deep);font-weight:600;
}
.bd-amen__rules dd{margin:0;font-size:14.5px;line-height:1.55;color:var(--stone);font-weight:300;}

@media (max-width:900px){
  .bd-amen__grid{grid-template-columns:repeat(2,1fr);gap:36px 32px;}
  .bd-amen__bedrow{grid-template-columns:1fr;}
  .bd-amen__rules dl{grid-template-columns:1fr;gap:0;}
}
@media (max-width:600px){
  .bd-amen{padding:80px 22px;}
  .bd-amen__grid{grid-template-columns:1fr;gap:32px;margin-top:52px;padding-top:44px;}
  .bd-amen__family{padding:26px 24px;margin-top:52px;}
  .bd-amen__rules dt{width:88px;}
}

/* Domande frequenti */
.bd-faq{padding:120px 32px;background:var(--ivory);}
.bd-faq__inner{max-width:820px;margin:0 auto;}
.bd-faq__list{margin-top:56px;border-top:1px solid var(--line);}
.bd-faq__item{border-bottom:1px solid var(--line);}
.bd-faq__item summary{
  display:flex;align-items:flex-start;justify-content:space-between;gap:24px;
  padding:22px 0;cursor:pointer;list-style:none;
  font-size:17px;line-height:1.5;font-weight:500;color:var(--sea-deep);
  transition:color .15s;
}
.bd-faq__item summary::-webkit-details-marker{display:none;}
.bd-faq__item summary:hover{color:var(--sea);}
.bd-faq__item summary:focus-visible{outline:2px solid var(--sea);outline-offset:3px;}

/* Il segno è una croce che ruota diventando un meno: due sole barre, nessuna
   icona da caricare. */
.bd-faq__sign{position:relative;flex:none;width:14px;height:14px;margin-top:5px;}
.bd-faq__sign::before,.bd-faq__sign::after{
  content:"";position:absolute;left:0;top:6px;width:14px;height:1.5px;
  background:var(--sand);transition:transform .25s ease;
}
.bd-faq__sign::after{transform:rotate(90deg);}
.bd-faq__item[open] .bd-faq__sign::after{transform:rotate(0deg);}

.bd-faq__answer{padding:0 0 24px;max-width:66ch;}
/* Selettore a due classi, come per gli altri link del sito: la regola
   generale .bd-root a imposta color:inherit e altrimenti vincerebbe. */
.bd-faq .bd-faq__more{
  display:inline-block;margin-top:14px;font-size:12px;letter-spacing:0.06em;
  text-transform:uppercase;font-weight:500;color:var(--sea);
  border-bottom:1px solid currentColor;padding-bottom:3px;
}
.bd-faq .bd-faq__more:hover{opacity:0.7;}
.bd-faq__answer p{
  margin:0;font-size:15.5px;line-height:1.75;color:var(--stone);font-weight:300;
}

@media (max-width:600px){
  .bd-faq{padding:80px 22px;}
  .bd-faq__list{margin-top:40px;}
  .bd-faq__item summary{font-size:16px;gap:16px;padding:19px 0;}
  .bd-faq__answer p{font-size:15px;}
}

/* Modulo richiesta disponibilità */
.bd-form{background:var(--ivory-2);border-top:1px solid var(--line);padding:110px 32px;}
.bd-form__inner{max-width:760px;margin:0 auto;}
.bd-form__grid{
  display:grid;grid-template-columns:1fr 1fr;gap:22px 24px;margin-top:44px;
}
.bd-field{display:flex;flex-direction:column;gap:8px;}
.bd-field--full{grid-column:1 / -1;}
.bd-field > span{
  font-size:11.5px;letter-spacing:0.12em;text-transform:uppercase;
  color:var(--stone);font-weight:500;
}
.bd-form input[type=text],
.bd-form input[type=email],
.bd-form input[type=date],
.bd-form select,
.bd-form textarea{
  font-family:'Inter',sans-serif;font-size:15px;color:var(--sea-deep);
  background:var(--white);border:1px solid var(--line);border-radius:2px;
  padding:13px 14px;width:100%;
  transition:border-color .15s, box-shadow .15s;
}
.bd-form textarea{resize:vertical;min-height:110px;line-height:1.6;}
.bd-form input:focus,.bd-form select:focus,.bd-form textarea:focus{
  outline:none;border-color:var(--sea);box-shadow:0 0 0 3px rgba(43,92,134,0.12);
}
.bd-form input:user-invalid{border-color:#A4553C;}

/* Campo esca per gli spambot: invisibile a chi naviga, compilato dai robot.
   Va nascosto senza display:none, altrimenti alcuni bot lo riconoscono. */
.bd-form__hp{position:absolute;left:-9999px;opacity:0;height:0;overflow:hidden;}

.bd-form__consent{
  display:flex;align-items:flex-start;gap:11px;
  font-size:13.5px;line-height:1.6;color:var(--stone);font-weight:300;cursor:pointer;
}
.bd-form__consent input{margin-top:3px;flex:none;width:16px;height:16px;accent-color:var(--sea);}
.bd-form__consent a{color:var(--sea);border-bottom:1px solid currentColor;}

.bd-form__actions{display:flex;flex-wrap:wrap;align-items:center;gap:18px;margin-top:6px;}
.bd-btn.bd-btn--send{
  background:var(--sea-deep);color:var(--ivory);border:none;
}
.bd-btn.bd-btn--send:hover:not(:disabled){
  background:#0b1d29;transform:translateY(-2px);box-shadow:0 14px 28px rgba(10,40,80,0.2);
}
.bd-btn.bd-btn--send:disabled{opacity:0.55;cursor:default;}
.bd-form__error{font-size:13.5px;color:#A4553C;margin:0;font-weight:400;line-height:1.5;}

.bd-form__done{text-align:center;padding:20px 0;}
.bd-form__done .bd-h3{margin-top:14px;}

@media (max-width:640px){
  .bd-form{padding:76px 22px;}
  .bd-form__grid{grid-template-columns:1fr;gap:18px;margin-top:34px;}
}

.bd-explore{max-width:1280px;margin:110px auto 0;padding:0 32px;}
.bd-explore__grid{display:grid;grid-template-columns:repeat(4,1fr);gap:24px 22px;}
.bd-explore__img{position:relative;aspect-ratio:3/4;overflow:hidden;border-radius:2px;margin-bottom:18px;}
.bd-explore__img img{transition:transform .7s cubic-bezier(.16,.8,.24,1);}
.bd-explore__card:hover .bd-explore__img img{transform:scale(1.06);}
.bd-explore__card h4{font-family:'Marcellus',serif;font-size:17px;font-weight:500;margin:0 0 6px;}
.bd-explore__card p{font-size:13.5px;color:var(--stone);line-height:1.6;margin:0;font-weight:300;}
/* Tutta la scheda e' un link. Selettore a due classi per non perdere contro
   .bd-root a, e contorno visibile quando ci si arriva con il tasto Tab. */
.bd-explore .bd-explore__card{
  display:block;text-decoration:none;color:inherit;border-radius:2px;
}
.bd-explore .bd-explore__card:focus-visible{
  outline:2px solid var(--sea);outline-offset:6px;
}
.bd-explore__link{
  display:inline-block;margin-top:12px;font-size:12px;letter-spacing:0.04em;
  color:var(--sea-deep);border-bottom:1px solid currentColor;padding-bottom:2px;font-weight:500;
}
/* L'etichetta ora e' uno span: l'effetto al passaggio del mouse va preso
   dalla scheda, non da se stessa. */
.bd-explore__card:hover .bd-explore__link{opacity:0.7;}
@media (max-width:900px){
  .bd-explore__grid{grid-template-columns:repeat(2,1fr);}
  .bd-explore{margin-top:76px;}
}

/* Booking */
.bd-booking{background:var(--sea-deep);padding:clamp(110px,13vw,170px) 32px clamp(90px,10vw,140px);position:relative;}
.bd-booking__inner{max-width:640px;margin:0 auto;text-align:center;position:relative;color:var(--white);}
.bd-booking__inner .bd-body{margin-left:auto;margin-right:auto;}
.bd-booking__ctas{display:flex;gap:34px;justify-content:center;align-items:center;flex-wrap:wrap;margin-top:40px;}
/* Le due piattaforme restano raggiungibili ma in secondo piano: testo, non
   pulsanti. Il selettore del link e' a due classi perche .bd-root a
   imposta color:inherit e batterebbe la singola classe. */
.bd-booking__alt{
  font-family:'Inter',sans-serif;font-size:13px;letter-spacing:0.06em;
  text-transform:uppercase;color:rgba(255,255,255,0.55);margin:38px 0 0;
}
.bd-booking__ota{
  display:flex;gap:12px;justify-content:center;align-items:center;
  flex-wrap:wrap;margin-top:12px;font-family:'Inter',sans-serif;font-size:15px;
}
.bd-booking .bd-booking__otalink{
  color:rgba(255,255,255,0.82);text-decoration:none;
  border-bottom:1px solid rgba(255,255,255,0.32);transition:border-color .15s,color .15s;
}
.bd-booking .bd-booking__otalink:hover,
.bd-booking .bd-booking__otalink:focus-visible{color:#fff;border-bottom-color:#fff;}
.bd-booking__sep{color:rgba(255,255,255,0.4);}

/* Footer */
.bd-footer{background:var(--ivory-2);border-top:1px solid var(--line);padding:110px 32px 34px;}
.bd-footer__top{max-width:1280px;margin:0 auto;padding-bottom:56px;}
.bd-logo--footer{display:block;height:56px;width:auto;margin:0 0 14px;}
@media (max-width:700px){.bd-logo--footer{height:44px;}}
.bd-footer__tagline{font-family:'Marcellus',serif;font-style:italic;font-size:16px;color:var(--stone);margin:0;}
.bd-footer__grid{
  max-width:1280px;margin:0 auto;display:grid;grid-template-columns:1fr 1fr;gap:40px;
  padding:40px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);
  font-size:14px;color:var(--stone);font-weight:300;
}
.bd-footer__grid p{margin:0 0 6px;}
.bd-footer__title{text-transform:uppercase;letter-spacing:0.12em;font-size:11px;color:var(--sea-deep);font-weight:600;margin-bottom:14px !important;}
/* Calendario disponibilita */
.bd-cal{padding:0 32px 20px;min-height:120px;}
.bd-cal__inner{max-width:860px;margin:0 auto;}
.bd-cal__stato{text-align:center;color:var(--stone);font-size:15px;margin:26px 0 0;}
.bd-cal__stato--errore{color:var(--sea-deep);}
.bd-cal .bd-cal__link{color:var(--sea);border-bottom:1px solid rgba(43,92,134,0.35);text-decoration:none;white-space:nowrap;}
.bd-cal__esempio{
  text-align:center;font-size:12.5px;letter-spacing:0.04em;color:var(--stone);
  background:var(--ivory-2);border:1px dashed var(--line);border-radius:2px;
  padding:10px 14px;margin:22px auto 0;max-width:520px;
}
.bd-cal__barra{
  display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:12px;
  margin:34px 0 18px;
}
.bd-cal__freccia{
  font-size:17px;line-height:1;color:var(--sea-deep);
  border:1px solid var(--line);border-radius:2px;padding:8px 14px;background:var(--white);
  transition:border-color .15s, opacity .15s;
}
.bd-cal__freccia:hover:not(:disabled){border-color:var(--sea);}
.bd-cal__freccia:disabled{opacity:0.35;cursor:default;}
.bd-cal__legenda{
  display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--stone);
  letter-spacing:0.03em;justify-content:center;white-space:nowrap;
}
.bd-cal__chip{width:13px;height:13px;border-radius:2px;display:inline-block;}
.bd-cal__chip--libero{background:var(--white);border:1px solid var(--line);}
.bd-cal__chip--occupato{background:var(--ivory-2);border:1px solid var(--line);position:relative;}
.bd-cal__chip--occupato::after{
  content:"";position:absolute;inset:1px;
  background:linear-gradient(135deg,transparent 44%,var(--stone) 44%,var(--stone) 56%,transparent 56%);
}
.bd-cal__mesi{display:grid;grid-template-columns:1fr 1fr;gap:34px;}
.bd-cal__titolo{
  font-family:'Marcellus',serif;font-size:17px;font-weight:500;color:var(--sea-deep);
  margin:0 0 12px;text-align:center;text-transform:capitalize;
}
.bd-cal__intestazione,.bd-cal__griglia{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;}
.bd-cal__intestazione{
  font-size:11px;letter-spacing:0.08em;color:var(--stone);text-align:center;
  margin-bottom:6px;text-transform:uppercase;
}
.bd-cal__g,.bd-cal__vuota{
  aspect-ratio:1;display:flex;align-items:center;justify-content:center;
  font-size:13.5px;border-radius:2px;
}
.bd-cal__g{background:var(--white);border:1px solid var(--line);color:var(--sea-deep);}
.bd-cal__g--passata{background:transparent;border-color:transparent;color:rgba(74,84,104,0.35);}
/* Occupato: non solo un colore diverso, anche una trama. Chi non distingue
   bene i colori deve comunque vedere la differenza. */
.bd-cal__g--occupata{
  background:var(--ivory-2);color:rgba(74,84,104,0.55);
  background-image:repeating-linear-gradient(135deg,transparent 0 5px,rgba(74,84,104,0.30) 5px 7px);
}
/* Giorni selezionabili: sono pulsanti veri, raggiungibili da tastiera.
   Il selettore ".bd-cal button.bd-cal__g" pesa più di ".bd-root button",
   che altrimenti toglierebbe sfondo e bordo a tutti i pulsanti del sito.
   Le regole degli stati vengono dopo e hanno lo stesso peso: vincono loro. */
.bd-cal button.bd-cal__g{
  font:inherit;font-size:13.5px;padding:0;cursor:pointer;
  background:var(--white);border:1px solid var(--line);color:var(--sea-deep);
  transition:border-color .15s, background-color .15s;
}
.bd-cal button.bd-cal__g--occupata{
  background:var(--ivory-2);color:rgba(74,84,104,0.55);
  background-image:repeating-linear-gradient(135deg,transparent 0 5px,rgba(74,84,104,0.30) 5px 7px);
}
.bd-cal button.bd-cal__g:hover{border-color:var(--sea);}
.bd-cal button.bd-cal__g:focus-visible{outline:2px solid var(--sea);outline-offset:1px;}
.bd-cal button.bd-cal__g--dentro{background:rgba(43,92,134,0.12);border-color:rgba(43,92,134,0.28);}
.bd-cal button.bd-cal__g--inizio,
.bd-cal button.bd-cal__g--fine{background:var(--sea-deep);background-image:none;border-color:var(--sea-deep);color:var(--white);}
.bd-cal__scelta{margin:26px 0 0;text-align:center;min-height:48px;}
.bd-cal__guida{font-size:14.5px;line-height:1.6;color:var(--stone);margin:0;}
.bd-cal__avviso{font-size:14.5px;line-height:1.6;color:var(--sea-deep);margin:0 0 10px;}
.bd-cal__riepilogo{font-family:'Marcellus',serif;font-size:19px;color:var(--sea-deep);margin:0 0 16px;}
.bd-cal__azioni{display:flex;flex-wrap:wrap;gap:12px 22px;align-items:center;justify-content:center;}
.bd-cal .bd-cal__annulla{
  padding:0 0 2px;font-size:14px;color:var(--stone);
  border-bottom:1px solid rgba(74,84,104,0.35);
}
@media (max-width:700px){
  .bd-cal{padding:0 22px 16px;}
  .bd-cal__mesi{grid-template-columns:1fr;gap:28px;}
  .bd-cal__barra{margin:26px 0 14px;gap:8px;}
  .bd-cal__freccia{padding:8px 11px;}
  .bd-cal__legenda{gap:6px;font-size:12px;}
}

.bd-footer__coda{display:flex;align-items:center;gap:20px;}
.bd-footer__totop{font-size:12px;color:var(--stone);text-decoration:underline;text-underline-offset:3px;letter-spacing:0.02em;}
.bd-footer__totop:hover{color:var(--sea-deep);}
.bd-footer__bottom{max-width:1280px;margin:26px auto 0;font-size:12px;color:var(--stone);letter-spacing:0.02em;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;}
.bd-footer__privacy{text-decoration:underline;text-underline-offset:3px;}
@media (max-width:700px){
  .bd-footer{padding:80px 22px 30px;}
  .bd-footer__grid{grid-template-columns:1fr;gap:28px;}
}
/* Sotto gli 860px compare la sticky CTA mobile (posizionata fixed, bottom:0):
   senza questo spazio extra copre l'ultima riga del footer (copyright/Privacy).
   86px riprende lo stesso ingombro già usato per .bd-whatsapp qui sotto, che
   posiziona il pulsante WhatsApp sopra la stessa barra. */
@media (max-width:860px){
  .bd-footer__bottom{padding-bottom:calc(86px + env(safe-area-inset-bottom));}
}

/* Sticky mobile CTA */
.bd-stickycta{
  position:fixed;left:0;right:0;bottom:-100px;z-index:90;
  padding:14px 18px calc(14px + env(safe-area-inset-bottom));
  background:rgba(251,247,239,0.95);backdrop-filter:blur(8px);
  border-top:1px solid var(--line);
  transition:bottom .4s ease;
  display:none;
}
.bd-stickycta.is-visible{bottom:0;}
.bd-stickycta button{
  width:100%;padding:15px;background:var(--sea-deep);color:var(--white);
  text-transform:uppercase;letter-spacing:0.07em;font-size:13px;font-weight:500;border-radius:2px;
}
@media (max-width:860px){
  .bd-stickycta{display:block;}
}

/* Pulsante WhatsApp */
.bd-whatsapp{
  position:fixed;right:24px;bottom:28px;z-index:95;
  width:54px;height:54px;border-radius:50%;
  background:#25D366;color:#fff;
  display:flex;align-items:center;justify-content:center;
  box-shadow:0 8px 20px rgba(10,40,80,0.28);
  transition:transform .3s ease, box-shadow .3s ease;
}
.bd-whatsapp:hover{transform:translateY(-3px);box-shadow:0 12px 26px rgba(10,40,80,0.34);}
@media (max-width:860px){
  .bd-whatsapp{right:16px;bottom:calc(86px + env(safe-area-inset-bottom));width:50px;height:50px;}
}
@media (max-width:760px){
  .bd-whatsapp{transition:transform .3s ease, box-shadow .3s ease, opacity .3s ease;}
  .bd-whatsapp.bd-whatsapp--apertura{opacity:0;pointer-events:none;transform:scale(0.8);}
}

/* ---------------- Prenotazione diretta ----------------
   Da settembre a dicembre 2026 qui c'era anche la promozione sul prezzo
   (striscia in cima, riquadro nell'apertura, etichette nel menu, nel
   calendario, nella barra mobile e sul pulsante WhatsApp): tolta a dicembre
   2026. Restano le due fasce a metà pagina, la sezione Prenota, il riquadro
   del modulo e il footer. Colore guida: la sabbia del marchio, con testo
   blu scuro (contrasto 7,5:1). Il verde di WhatsApp porta testo blu scuro,
   non bianco: il bianco su quel verde non si legge (2:1). */

/* Apertura compatta sul telefono: niente invito a scorrere e spazi più
   stretti. Nata con il riquadro promozionale (tolto a dicembre 2026) e
   lasciata com'è perché già collaudata. */
@media (max-width:760px){
  .bd-hero__scrolldown{display:none;}
  .bd-hero__content{padding-bottom:40px;}
  .bd-hero__subtitle{margin-bottom:20px;}
  .bd-hero__info{padding-top:18px;}
  .bd-hero__info{margin-bottom:28px;}
  .bd-hero__ctas{gap:18px 28px;}
}

/* Pulsanti dei tre canali */
.bd-promo__azioni{display:flex;flex-wrap:wrap;gap:12px;align-items:center;}
.bd-root .bd-promo__btn{
  display:inline-flex;align-items:center;justify-content:center;gap:9px;
  padding:14px 22px;border-radius:2px;border:1px solid transparent;
  font-size:13px;letter-spacing:0.06em;text-transform:uppercase;font-weight:600;white-space:nowrap;
  transition:transform .3s ease, box-shadow .3s ease, background .3s ease;
}
.bd-root .bd-promo__btn:hover{transform:translateY(-2px);box-shadow:0 12px 24px rgba(10,40,80,0.2);}
.bd-root .bd-promo__btn--wa{background:#25D366;color:var(--sea-deep);}
.bd-root .bd-promo__btn--email{background:var(--sea-deep);color:var(--ivory);}
.bd-root .bd-promo__btn--modulo{background:transparent;color:var(--sea-deep);border-color:var(--sea-deep);}
.bd-root .bd-promo__btn--grande{margin-top:26px;padding:17px 30px;font-size:14px;}
@media (max-width:640px){
  .bd-promo__azioni{width:100%;}
  .bd-root .bd-promo__btn{flex:1 1 auto;}
}

/* Fasce a metà pagina */
.bd-promofascia{background:var(--sand);color:var(--sea-deep);padding:40px 32px;}
.bd-promofascia__inner{
  max-width:1280px;margin:0 auto;
  display:flex;align-items:center;justify-content:space-between;gap:24px 48px;flex-wrap:wrap;
}
.bd-promofascia__testo{
  margin:0;display:flex;align-items:center;gap:20px;max-width:660px;
  font-family:'Marcellus',serif;font-weight:400;font-size:clamp(19px,2.1vw,25px);line-height:1.3;
}
@media (max-width:640px){
  .bd-promofascia{padding:32px 22px;}
  .bd-promofascia__testo{gap:14px;}
}

/* Sezione Prenota */
.bd-booking__ctas .bd-promo__azioni{justify-content:center;}
.bd-booking .bd-promo__btn--email{background:transparent;color:var(--white);border-color:rgba(255,255,255,0.65);}

/* Modulo */
.bd-form__promo{
  display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px 24px;
  margin:-18px 0 0;padding:20px 22px;background:var(--white);
  border:1px solid rgba(193,159,100,0.8);border-left:4px solid var(--sand);border-radius:2px;
}
.bd-form__promo p{margin:0;font-size:15px;line-height:1.55;color:var(--sea-deep);max-width:34ch;}

/* Footer */
.bd-footer__promo{margin:16px 0 0;font-size:14px;line-height:1.7;color:var(--sea-deep);}
.bd-footer__promolink{display:flex;flex-wrap:wrap;gap:8px 20px;margin-top:6px;}
.bd-root .bd-footer__promolink a{display:inline-flex;align-items:center;gap:6px;font-weight:600;text-decoration:underline;text-underline-offset:3px;}
.bd-root .bd-footer__contatto{text-decoration:underline;text-decoration-color:rgba(74,84,104,0.35);text-underline-offset:3px;}
.bd-root .bd-footer__contatto:hover{color:var(--sea-deep);}

/* Fra tablet e computer piccolo lo spazio dell'intestazione è poco: il menu
   resta su una riga e le distanze fra le voci si stringono. */
.bd-nav--desktop a{white-space:nowrap;}
.bd-logo{flex:none;}
@media (max-width:1440px){
  .bd-nav--desktop{gap:26px;}
}
@media (max-width:1280px){
  .bd-nav--desktop{gap:20px;}
}
/* Con la voce "Ospiti" le voci sono sette: sotto i 1180px (tablet e
   portatili piccoli) non stanno più accanto a marchio, lingue e pulsante
   senza schiacciare il logo, quindi si passa al menu a tendina. Il
   pulsante "Prenota" resta visibile finché c'è spazio (fino a 860px). */
@media (max-width:1180px){
  .bd-nav--desktop{display:none;}
  .bd-burger{display:block;}
  .bd-mobilemenu{display:block;}
}

/* Sezione e voce di menu "Ospiti" */
.bd-explore__piano{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:20px 40px;margin-top:40px;}
.bd-explore__piano .bd-body{margin:0;flex:1 1 380px;max-width:60ch;}
.bd-ospiti{background:var(--ivory-2);border-top:1px solid var(--line);padding:72px 32px;}
.bd-ospiti__inner{
  max-width:1100px;margin:0 auto;
  display:flex;align-items:center;justify-content:space-between;gap:28px 56px;flex-wrap:wrap;
}
.bd-ospiti__inner > div{flex:1 1 420px;}
.bd-ospiti__label{margin:0 0 10px;font-size:11.5px;letter-spacing:0.22em;text-transform:uppercase;font-weight:600;color:var(--sea);}
.bd-ospiti .bd-body{margin:0;max-width:56ch;}
.bd-root .bd-ospiti__btn{background:var(--sea-deep);color:var(--ivory);}
.bd-root .bd-ospiti__btn:hover{background:var(--sea);transform:translateY(-2px);}
.bd-mobilemenu.is-open{max-height:520px;}
/* Il menu a tendina sta sopra la velatura scura dell'intestazione
   trasparente (.bd-header::before), che prima lo copriva a inizio pagina;
   e il pulsante Prenota, chiaro su fondo chiaro, non sembrava un pulsante. */
.bd-mobilemenu{position:relative;z-index:1;}
.bd-root .bd-mobilemenu .bd-btn{background:var(--sea-deep);color:var(--ivory);border-bottom:none;}
@media (max-width:640px){
  .bd-ospiti{padding:56px 22px;}
  .bd-ospiti__btn{width:100%;}
}

/* Cookie banner */
.bd-cookiebanner{
  position:fixed;left:20px;right:20px;bottom:20px;z-index:200;
  max-width:640px;margin:0 auto;
  background:var(--ivory);border:1px solid var(--line);border-radius:2px;
  box-shadow:0 20px 50px rgba(10,40,80,0.22);
  padding:22px 24px;
  display:flex;flex-direction:column;gap:16px;
}
.bd-cookiebanner p{margin:0;font-size:13.5px;line-height:1.6;color:var(--stone);font-weight:300;}
.bd-cookiebanner a{text-decoration:underline;color:var(--sea-deep);}
.bd-cookiebanner__actions{display:flex;gap:14px;justify-content:flex-end;flex-wrap:wrap;}
.bd-cookiebanner .bd-btn--ghost{padding:10px 0;border-bottom:1px solid var(--sea-deep);}
.bd-cookiebanner .bd-btn--ghost::after{content:none;}
@media (max-width:860px){
  .bd-cookiebanner{bottom:calc(150px + env(safe-area-inset-bottom));}
}

/* ---------------- Ritocchi alle sezioni di servizio ----------------
   Dicembre 2026, con il nuovo logo: testi piu' leggibili (niente peso 300,
   niente maiuscoletto spaziato), stessi colori e stessa curva ovunque. */

/* Intestazione */
.bd-header::before{background:linear-gradient(180deg, rgba(10,40,80,0.62) 0%, rgba(10,40,80,0.30) 60%, rgba(10,40,80,0) 100%);}
.bd-header--solid{background:rgba(251,247,239,0.96);}
.bd-logo__img,.bd-header--solid .bd-logo__img{height:50px;}
.bd-nav--desktop{font-size:15px;letter-spacing:0;text-transform:none;gap:26px;}
.bd-langswitch{font-size:13px;letter-spacing:0;gap:7px;}
.bd-langswitch a{opacity:0.78;}
.bd-header--solid .bd-btn--primary{background:var(--sea-deep);color:var(--ivory);}
.bd-burger span,.bd-burger span::before,.bd-burger span::after{height:2px;}
.bd-mobilemenu a{font-size:17px;}
.bd-mobilemenu.is-open{padding-bottom:24px;max-height:calc(100vh - 56px);overflow-y:auto;box-shadow:0 24px 40px rgba(10,40,80,0.18);}
.bd-root .bd-mobilemenu .bd-btn{display:flex;margin:22px 22px 0;width:auto;padding:17px;}
@media (max-width:760px){.bd-mobilemenu a{padding:15px 22px;}}
@media (max-width:860px){.bd-logo__img,.bd-header--solid .bd-logo__img{height:40px;}}
@media (max-width:480px){
  .bd-header .bd-logo__img,.bd-header--solid .bd-logo__img{height:36px;}
  .bd-header__inner{gap:10px;}
  .bd-header__right{gap:16px;}
  /* Sette lingue: spazi piu' stretti, o il pulsante del menu esce dallo schermo. */
  .bd-langswitch{gap:clamp(3px,1.75vw,8px);}
  .bd-langswitch span{display:none;}
}
@media (max-width:380px){.bd-logo__img,.bd-header--solid .bd-logo__img{height:33px;}.bd-header .bd-logo__img,.bd-header--solid .bd-logo__img{height:29px;}.bd-header__right{gap:10px;}.bd-header .bd-header__inner{padding-left:16px;padding-right:16px;}}
@media (max-width:350px){
  .bd-header .bd-logo__img,.bd-header--solid .bd-logo__img{height:27px;}
  .bd-header__inner,.bd-header--solid .bd-header__inner{padding-left:16px;padding-right:16px;}
  .bd-langswitch{gap:4px;font-size:12px;}
}
@media (max-width:480px){.bd-btn{white-space:normal;text-align:center;}}

/* Fasce "prenota diretto" */
.bd-promofascia{background:var(--sand);padding:44px 32px;}
.bd-promofascia__testo{font-size:clamp(23px,2.4vw,31px);line-height:1.25;text-wrap:balance;}
.bd-root .bd-promo__btn{padding:15px 28px 15px 20px;font-size:16px;letter-spacing:0;text-transform:none;border-radius:var(--curva);}
.bd-root .bd-promo__btn:hover{transform:none;box-shadow:none;filter:brightness(1.08);}
.bd-promofascia .bd-promo__btn--wa{background:var(--sea-deep);color:var(--white);}
.bd-promofascia .bd-promo__btn--email,.bd-promofascia .bd-promo__btn--modulo{background:transparent;color:var(--sea-deep);border:1.5px solid var(--sea-deep);}

@media (max-width:640px){.bd-promofascia{padding:36px 22px;}}

/* Cosa trovi in casa */
.bd-amen{padding:clamp(80px,10vw,140px) 32px;}
.bd-amen__inner,.bd-faq__inner,.bd-promofascia__inner,.bd-footer__top,.bd-footer__grid,.bd-footer__bottom{max-width:1216px;}
.bd-amen__subtitle{font-weight:400;font-size:28px;line-height:1.2;}
.bd-amen__beds{margin-top:0;}
.bd-amen__bedrow{grid-template-columns:repeat(4,1fr);gap:14px;}
.bd-bed{background:var(--sea-deep);border:0;padding:24px 22px;gap:8px;}
.bd-bed__room{font-family:'Marcellus',serif;font-size:23px;letter-spacing:0;text-transform:none;font-weight:400;color:var(--sand);}
.bd-bed__detail{font-size:16px;color:var(--white);}
.bd-bed__places{font-family:'Inter',sans-serif;font-size:15px;color:rgba(255,255,255,0.8);margin-top:auto;}
.bd-amen__grid{gap:48px 40px;margin-top:64px;padding-top:0;border-top:0;}
.bd-amen__grouptitle{font-family:'Marcellus',serif;font-size:24px;letter-spacing:0;text-transform:none;font-weight:400;color:var(--sea-deep);margin:0 0 14px;padding-top:16px;border-top:2px solid var(--oro);}
.bd-amen__group li{font-size:16px;font-weight:400;padding-left:0;}
.bd-amen__group li::before{content:none;}
.bd-amen__family{margin-top:64px;border-left:0;border-radius:var(--curva);padding:44px 120px 44px 44px;}
.bd-amen__family p{font-size:17px;font-weight:400;}
.bd-amen__rules{margin-top:64px;padding-top:0;border-top:0;}
.bd-amen__rules dt{width:150px;font-size:16px;letter-spacing:0;text-transform:none;}
.bd-amen__rules dd{font-size:16px;font-weight:400;}
@media (max-width:900px){.bd-amen__bedrow{grid-template-columns:repeat(2,minmax(0,1fr));}}
@media (max-width:600px){
  .bd-amen{padding:72px 22px;}
  .bd-bed{padding:18px 16px;}
  .bd-bed__room{font-size:20px;}
  .bd-bed__detail{font-size:15px;}
  .bd-amen__grid{gap:30px;margin-top:44px;padding-top:0;}
  .bd-amen__group ul{display:block;columns:2;column-gap:18px;}
  .bd-amen__group li{font-size:15px;break-inside:avoid;padding-bottom:9px;}
  .bd-amen__family{margin:44px 0 0 -22px;padding:32px 64px 32px 22px;border-radius:2px 120px 120px 2px;}
  .bd-amen__rules{margin-top:44px;}
  .bd-amen__rules dt{width:118px;font-size:15px;}
  .bd-amen__rules dd{font-size:15px;}
}

/* Mappa e dintorni */
@media (max-width:900px){.bd-map{padding:0 22px;}}
.bd-map__address,.bd-map__dist-label{font-weight:400;font-size:16px;}
.bd-map__dist-value{font-size:34px;}
.bd-map__open,.bd-map__cta{font-size:16px;letter-spacing:0;text-transform:none;font-weight:600;}
.bd-map__privacy{font-size:13.5px;font-weight:400;opacity:1;}
.bd-explore{margin-top:clamp(80px,10vw,140px);}
.bd-explore__grid{gap:40px 18px;}
.bd-explore__img{margin-bottom:16px;}
.bd-explore__card h4{font-size:25px;font-weight:400;line-height:1.2;}
.bd-explore__card p{font-size:15.5px;font-weight:400;line-height:1.5;}
.bd-explore__link{font-size:15px;letter-spacing:0;color:var(--sea);}
@media (max-width:900px){
  .bd-explore{padding:0 22px;}
  .bd-explore__grid{
    display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;
    margin:0 -22px;padding:0 22px 8px;scroll-padding-inline:22px;
  }
  .bd-explore .bd-explore__card{flex:0 0 66%;scroll-snap-align:start;}
}

/* Pagina ospiti: in basso lascia il posto alle onde della sezione Prenota */
.bd-ospiti{border-top:0;padding:72px 32px clamp(130px,14vw,210px);}
.bd-ospiti__inner{max-width:1216px;}
@media (max-width:640px){.bd-ospiti{padding:60px 22px 124px;}}

/* Prenota */
.bd-booking__inner{max-width:820px;}
.bd-booking__ctas{gap:14px;}
.bd-booking__alt{font-size:15.5px;letter-spacing:0;text-transform:none;color:rgba(255,255,255,0.8);}
.bd-booking__ota{font-size:17px;}

/* Domande: titolo a sinistra, risposte a destra */
.bd-faq{padding:clamp(80px,10vw,140px) 32px;}
.bd-faq__list{margin-top:0;}
.bd-faq__item summary{font-size:18px;}
.bd-faq__sign::before,.bd-faq__sign::after{background:var(--oro);height:2.5px;}
.bd-faq__answer p{font-size:16.5px;font-weight:400;line-height:1.7;}
.bd-faq .bd-faq__more{font-size:15.5px;letter-spacing:0;text-transform:none;}
@media (min-width:960px){
  .bd-faq__inner{display:grid;grid-template-columns:0.8fr 1.2fr;gap:80px;align-items:start;}
  .bd-faq .bd-section-head{position:sticky;top:120px;}
}
@media (max-width:600px){.bd-faq{padding:72px 22px;}.bd-faq__item summary{font-size:17px;}}

/* Calendario e modulo: un'unica zona azzurra */
.bd-cal{background:var(--ivory-2);padding:clamp(80px,9vw,120px) 32px 24px;}
.bd-cal__inner{max-width:920px;}
.bd-cal__titolo{font-size:24px;font-weight:400;}
.bd-cal__legenda,.bd-cal__intestazione{font-size:14px;letter-spacing:0;}
.bd-cal__g,.bd-cal button.bd-cal__g{font-size:15.5px;border-color:transparent;}
.bd-cal button.bd-cal__g--occupata,.bd-cal__g--occupata{background-color:#D8E2E9;}
.bd-cal__freccia{border-radius:var(--curva);padding:12px 18px 12px 14px;}
.bd-cal__freccia:first-child{border-radius:999px 2px 2px 999px;padding:12px 14px 12px 18px;}
.bd-cal__guida,.bd-cal__avviso{font-size:16px;}
.bd-cal__riepilogo{font-size:25px;}
.bd-form{border-top:0;padding:clamp(56px,7vw,90px) 32px clamp(80px,10vw,130px);}
.bd-form__inner{max-width:920px;}
.bd-field > span{font-size:15.5px;letter-spacing:0;text-transform:none;color:var(--sea-deep);}
.bd-form input[type=text],.bd-form input[type=email],.bd-form input[type=date],.bd-form select,.bd-form textarea{font-size:16px;padding:15px 14px;}
.bd-form__consent{font-size:15px;font-weight:400;}
.bd-form__promo{border:0;margin:0;}
.bd-form__promo p{font-size:16.5px;}
@media (max-width:700px){.bd-cal{padding:72px 22px 16px;}.bd-form{padding:48px 22px 72px;}}

/* Footer */
.bd-footer{background:var(--sea-deep);color:var(--white);border-top:0;padding-top:clamp(72px,8vw,110px);}
.bd-logo--footer{height:92px;margin:0 0 24px -4px;}
.bd-footer__tagline{font-size:22px;font-style:normal;color:var(--white);}
.bd-footer__promo{color:rgba(255,255,255,0.86);font-size:16px;}
.bd-footer__grid{color:rgba(255,255,255,0.86);font-size:16px;font-weight:400;border-color:rgba(255,255,255,0.22);}
.bd-footer__title{font-family:'Marcellus',serif;font-size:21px;letter-spacing:0;text-transform:none;font-weight:400;color:var(--sand);}
.bd-root .bd-footer__contatto,.bd-root .bd-footer__contatto:hover{color:var(--white);text-decoration-color:rgba(255,255,255,0.5);}
.bd-footer__bottom,.bd-footer__totop,.bd-footer__totop:hover{color:rgba(255,255,255,0.8);font-size:14.5px;}
@media (max-width:700px){.bd-logo--footer{height:72px;}}

/* Barra fissa sul telefono e avviso cookie */
.bd-stickycta{background:rgba(251,247,239,0.97);padding-top:10px;padding-bottom:calc(10px + env(safe-area-inset-bottom));}
.bd-stickycta button{text-transform:none;letter-spacing:0;font-size:17px;font-weight:600;border-radius:var(--curva);}
.bd-cookiebanner p{font-size:14.5px;font-weight:400;}
.bd-cookiebanner .bd-btn--primary{background:var(--sea-deep);color:var(--ivory);}
`;

/* ------------------------------------ APP ------------------------------------------ */

/* La lingua arriva dall'attributo lang della pagina (vedi src/main.jsx):
   "it" per index.html, "en" per en/index.html. Non è più uno stato che
   cambia in pagina — cambiare lingua significa cambiare indirizzo, quindi
   titolo, meta e dati strutturati li possiede ognuna delle due pagine HTML,
   coerentemente con la convenzione del progetto (SEO solo nell'HTML). */
export default function BellavistaDomus({ lang = "it" }) {
  const t = translations[lang];
  useScrollDepth();
  const [dateScelte, setDateScelte] = useState(null);

  const go = (href) => {
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="bd-root">
      {/* Gli stili vanno inseriti come HTML grezzo: come testo normale React
          nel prerendering trasforma apostrofi e "&" in codici (&#x27;, &amp;)
          che dentro <style> il browser non riconverte. Il CSS preparato per
          Google risultava rotto e React, trovando una differenza, rifaceva
          tutta la pagina da capo al caricamento. */}
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />
      <Header lang={lang} t={t} go={go} />
      <Hero t={t} go={go} />
      <Intro t={t} />
      <Features t={t} />
      {/* Inviti a prenotare diretto, senza sconti: prima fascia appena
          finiti i punti forti, seconda dopo le recensioni (vedi "promo"
          nelle traduzioni per le regole). */}
      <PromoFascia t={t} go={go} testo={t.promo.fasciaAlto} posizione="fascia_alto" />
      <House t={t} />
      <Gallery t={t} />
      {/* Subito dopo le fotografie: si è appena finito di guardare la casa,
          ed è il momento in cui la parola di un ospite pesa di più. */}
      <Testimonial t={t} />
      <PromoFascia t={t} go={go} testo={t.promo.fasciaRecensioni} posizione="fascia_recensioni" />
      {/* Dopo le fotografie e prima della posizione: si vede la casa, si
          legge cosa contiene, poi si scopre dov'è. */}
      <Amenities t={t} />
      <Location t={t} />
      {/* Subito dopo le guide ai dintorni: chi ha già prenotato le ritrova
          tutte, insieme alle informazioni pratiche, nella pagina ospiti. */}
      <OspitiSezione t={t} />
      <Booking t={t} go={go} />
      {/* Le FAQ stanno subito prima del modulo: si tolgono gli ultimi dubbi,
          e chi ne ha ancora trova il modulo già lì sotto. */}
      <Faq t={t} />
      {/* Il calendario sta appena prima del modulo: l'ospite controlla le sue
          date e, se sono libere, ha già sotto gli occhi dove scrivere. */}
      <Calendario t={t} go={go} onScegli={setDateScelte} />
      {/* Il modulo porta l'id "contact": la voce Contatti del menu ci arriva
          direttamente, e il footer con i recapiti resta subito sotto. */}
      <ContactForm t={t} dateScelte={dateScelte} />
      <Footer t={t} go={go} />
      <StickyCta t={t} go={go} />
      <WhatsAppButton t={t} />
      <CookieBanner t={t} />
    </div>
  );
}
