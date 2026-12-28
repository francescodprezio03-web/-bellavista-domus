import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

// package.json ha "type": "module", quindi questo file gira come ESM:
// __dirname non esiste, va ricavato da import.meta.url.
const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  build: {
    // Sito multi-pagina: index.html (app React) + pagine statiche come
    // torre-a-mare.html. Senza questo, "npm run build" includerebbe solo
    // index.html in dist/. Ogni nuova pagina statica in root va aggiunta
    // qui per finire nella build.
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        // Homepage in inglese: stessa applicazione React, head proprio.
        // Finisce in dist/en/index.html, servita all'indirizzo /en/.
        mainEn: resolve(__dirname, "en/index.html"),
        // Francese e tedesco (settembre 2026): stesso schema dell'inglese.
        mainFr: resolve(__dirname, "fr/index.html"),
        mainDe: resolve(__dirname, "de/index.html"),
        // Spagnolo (ottobre 2026): stesso schema.
        mainEs: resolve(__dirname, "es/index.html"),
        // Polacco (dicembre 2026): stesso schema.
        mainPl: resolve(__dirname, "pl/index.html"),
        // Ungherese (dicembre 2026): stesso schema.
        mainHu: resolve(__dirname, "hu/index.html"),
        torreAMare: resolve(__dirname, "torre-a-mare.html"),
        torreAMareEn: resolve(__dirname, "torre-a-mare-en.html"),
        polignanoAMare: resolve(__dirname, "polignano-a-mare.html"),
        polignanoAMareEn: resolve(__dirname, "polignano-a-mare-en.html"),
        monopoli: resolve(__dirname, "monopoli.html"),
        monopoliEn: resolve(__dirname, "monopoli-en.html"),
        bari: resolve(__dirname, "bari.html"),
        bariEn: resolve(__dirname, "bari-en.html"),
        alberobello: resolve(__dirname, "alberobello.html"),
        alberobelloEn: resolve(__dirname, "alberobello-en.html"),
        comeArrivare: resolve(__dirname, "come-arrivare.html"),
        comeArrivareEn: resolve(__dirname, "come-arrivare-en.html"),
        castellana: resolve(__dirname, "grotte-di-castellana.html"),
        castellanaEn: resolve(__dirname, "grotte-di-castellana-en.html"),
        matera: resolve(__dirname, "matera.html"),
        materaEn: resolve(__dirname, "matera-en.html"),
        valleDItria: resolve(__dirname, "valle-d-itria.html"),
        valleDItriaEn: resolve(__dirname, "valle-d-itria-en.html"),
        // Guide in francese e tedesco (settembre 2026): stesso schema -en.
        torreAMareFr: resolve(__dirname, "torre-a-mare-fr.html"),
        torreAMareDe: resolve(__dirname, "torre-a-mare-de.html"),
        polignanoAMareFr: resolve(__dirname, "polignano-a-mare-fr.html"),
        polignanoAMareDe: resolve(__dirname, "polignano-a-mare-de.html"),
        monopoliFr: resolve(__dirname, "monopoli-fr.html"),
        monopoliDe: resolve(__dirname, "monopoli-de.html"),
        bariFr: resolve(__dirname, "bari-fr.html"),
        bariDe: resolve(__dirname, "bari-de.html"),
        alberobelloFr: resolve(__dirname, "alberobello-fr.html"),
        alberobelloDe: resolve(__dirname, "alberobello-de.html"),
        comeArrivareFr: resolve(__dirname, "come-arrivare-fr.html"),
        comeArrivareDe: resolve(__dirname, "come-arrivare-de.html"),
        castellanaFr: resolve(__dirname, "grotte-di-castellana-fr.html"),
        castellanaDe: resolve(__dirname, "grotte-di-castellana-de.html"),
        materaFr: resolve(__dirname, "matera-fr.html"),
        materaDe: resolve(__dirname, "matera-de.html"),
        valleDItriaFr: resolve(__dirname, "valle-d-itria-fr.html"),
        valleDItriaDe: resolve(__dirname, "valle-d-itria-de.html"),
        // Guide in spagnolo (ottobre 2026): stesso schema -en.
        torreAMareEs: resolve(__dirname, "torre-a-mare-es.html"),
        polignanoAMareEs: resolve(__dirname, "polignano-a-mare-es.html"),
        monopoliEs: resolve(__dirname, "monopoli-es.html"),
        bariEs: resolve(__dirname, "bari-es.html"),
        alberobelloEs: resolve(__dirname, "alberobello-es.html"),
        comeArrivareEs: resolve(__dirname, "come-arrivare-es.html"),
        castellanaEs: resolve(__dirname, "grotte-di-castellana-es.html"),
        materaEs: resolve(__dirname, "matera-es.html"),
        valleDItriaEs: resolve(__dirname, "valle-d-itria-es.html"),
        // Guide in polacco (dicembre 2026): stesso schema -en.
        torreAMarePl: resolve(__dirname, "torre-a-mare-pl.html"),
        polignanoAMarePl: resolve(__dirname, "polignano-a-mare-pl.html"),
        monopoliPl: resolve(__dirname, "monopoli-pl.html"),
        bariPl: resolve(__dirname, "bari-pl.html"),
        alberobelloPl: resolve(__dirname, "alberobello-pl.html"),
        comeArrivarePl: resolve(__dirname, "come-arrivare-pl.html"),
        castellanaPl: resolve(__dirname, "grotte-di-castellana-pl.html"),
        materaPl: resolve(__dirname, "matera-pl.html"),
        valleDItriaPl: resolve(__dirname, "valle-d-itria-pl.html"),
        // Pagina per gli ospiti che hanno già prenotato, in sei lingue.
        ospiti: resolve(__dirname, "ospiti.html"),
        ospitiEn: resolve(__dirname, "ospiti-en.html"),
        ospitiFr: resolve(__dirname, "ospiti-fr.html"),
        ospitiDe: resolve(__dirname, "ospiti-de.html"),
        ospitiEs: resolve(__dirname, "ospiti-es.html"),
        ospitiPl: resolve(__dirname, "ospiti-pl.html"),
        // Pagine in ungherese (dicembre 2026): stesso schema -en.
        torreAMareHu: resolve(__dirname, "torre-a-mare-hu.html"),
        polignanoAMareHu: resolve(__dirname, "polignano-a-mare-hu.html"),
        monopoliHu: resolve(__dirname, "monopoli-hu.html"),
        bariHu: resolve(__dirname, "bari-hu.html"),
        alberobelloHu: resolve(__dirname, "alberobello-hu.html"),
        comeArrivareHu: resolve(__dirname, "come-arrivare-hu.html"),
        castellanaHu: resolve(__dirname, "grotte-di-castellana-hu.html"),
        materaHu: resolve(__dirname, "matera-hu.html"),
        valleDItriaHu: resolve(__dirname, "valle-d-itria-hu.html"),
        ospitiHu: resolve(__dirname, "ospiti-hu.html"),
        // Pianificatore di itinerari, in sette lingue.
        itinerari: resolve(__dirname, "itinerari.html"),
        itinerariEn: resolve(__dirname, "itinerari-en.html"),
        itinerariFr: resolve(__dirname, "itinerari-fr.html"),
        itinerariDe: resolve(__dirname, "itinerari-de.html"),
        itinerariEs: resolve(__dirname, "itinerari-es.html"),
        itinerariPl: resolve(__dirname, "itinerari-pl.html"),
        itinerariHu: resolve(__dirname, "itinerari-hu.html"),
      },
    },
  },
});
