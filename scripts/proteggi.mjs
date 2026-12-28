/* Dopo la build: toglie commenti e nomi leggibili dal codice del pianificatore
   pubblicato (dist/js/itinerari.js) e ci mette davanti la riga di copyright.
   L'originale commentato resta in public/js/. Non rende la copia impossibile:
   quello che un browser mostra si puo' sempre ricopiare. La rende scomoda.
   esbuild arriva insieme a Vite, non e' una dipendenza in piu'. */
import { readFile, writeFile } from "node:fs/promises";
import { transform } from "esbuild";

const file = new URL("../dist/js/itinerari.js", import.meta.url);
const { code } = await transform(await readFile(file, "utf8"), { minify: true, target: "es2017", legalComments: "none" });
await writeFile(file, "/*! (c) 2026 Bellavista Domus, bellavistadomus.netlify.app. Tutti i diritti riservati: vietata la copia. */\n" + code, "utf8");
console.log("  compresso        js/itinerari.js");
