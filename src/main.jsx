import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import BellavistaDomus from "./App.jsx";

/* Segnala al foglio di stile che JavaScript è attivo. Le animazioni
   d'ingresso (.bd-reveal) partono nascoste solo sotto questa classe: senza,
   una pagina prerenderizzata letta da chi non esegue JavaScript resterebbe
   piena di testo invisibile. Va fatto subito, prima del render. */
document.documentElement.classList.add("bd-js");

/* La lingua non è uno stato interno all'applicazione: la decide la pagina
   che la ospita. index.html dichiara lang="it", en/index.html lang="en",
   fr/index.html lang="fr", de/index.html lang="de",
   es/index.html lang="es", pl/index.html lang="pl", hu/index.html lang="hu". Questo è ciò che rende l'inglese un indirizzo vero (/en/)
   invece di un interruttore che spariva al ricaricamento. */
const LINGUE = ["it", "en", "fr", "de", "es", "pl", "hu"];
const lingua = LINGUE.includes(document.documentElement.lang) ? document.documentElement.lang : "it";

const contenitore = document.getElementById("root");
const app = <BellavistaDomus lang={lingua} />;

/* In produzione il contenitore arriva già pieno di HTML generato dalla build:
   React lo riusa invece di ricostruirlo (hydrateRoot), così la pagina non
   sfarfalla. In sviluppo il contenitore è vuoto e si parte da zero. */
if (contenitore.hasChildNodes()) {
  hydrateRoot(contenitore, app);
} else {
  createRoot(contenitore).render(app);
}
