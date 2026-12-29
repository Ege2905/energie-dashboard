/**
 * Holt den Strommix aller Länder von Ember und speichert ihn in `public/daten/welt.json`.
 * Ember erneuert die Dateien zweimal im Monat. Sind sie unverändert, wird nichts geladen. Von Hand: `npm run welt`
 */
import { readFile, writeFile } from "node:fs/promises";
import { fasseZusammen, leseEmber, type Weltstrom } from "../src/welt/strom.ts";
import { hole } from "./abruf.ts";

const ZIEL = new URL("../public/daten/welt.json", import.meta.url);
const datei = (art: string) => `https://files.ember-energy.org/public-downloads/generation/outputs/release_generation_${art}_global.csv`;

const alt = await readFile(ZIEL, "utf8").then((text) => JSON.parse(text) as Weltstrom, () => null);
const koepfe = await Promise.all(["monthly", "yearly"].map((art) => fetch(datei(art), { method: "HEAD", signal: AbortSignal.timeout(60_000) })));
const geaendert = koepfe.map((k) => Date.parse(k.headers.get("last-modified") ?? "")).filter((zeit) => zeit > 0);
const stand = new Date(geaendert.length ? Math.max(...geaendert) : Date.now()).toISOString().slice(0, 10);

if (alt?.stand === stand) {
  console.log(`Ember hat seit dem ${stand} nichts geändert.`);
} else {
  const [monatlich, jaehrlich] = await Promise.all(["monthly", "yearly"].map(async (art) => (await hole(datei(art))).text()));
  const neu = fasseZusammen(leseEmber(monatlich, "Date"), leseEmber(jaehrlich, "Year"), stand);
  const anzahl = Object.keys(neu.laender).length;
  // Fehlen plötzlich viele Länder, hat sich das Format geändert. Dann bleibt der alte Stand.
  if (anzahl < 180) throw new Error(`Nur ${anzahl} Länder gefunden, das kann nicht stimmen.`);
  await writeFile(ZIEL, JSON.stringify(neu) + "\n");
  console.log(`${anzahl} Länder, davon ${Object.values(neu.laender).filter((l) => l.monate).length} mit Monatswerten. Stand ${stand}.`);
}
