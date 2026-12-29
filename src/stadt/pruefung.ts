import { readFileSync } from "node:fs";
import { summe, type Quelle, type Weltstrom } from "../welt/strom.ts";
import { AUSBLICK } from "./bodenszene.ts";
import { hauptstaedte } from "./daten/hauptstaedte.ts";
import { baueKraftwerke, planeAnlagen } from "./kraftwerke.ts";
import type { Ausschnitt } from "./standorte.ts";
import { baueStadt, bauplaene } from "./wahrzeichen/index.ts";

export const strom = (JSON.parse(readFileSync("public/daten/welt.json", "utf8")) as Weltstrom).laender;

/** Baut alle Hauptstädte mit ihren Kraftwerken und meldet, welche Quellen keinen Platz gefunden haben. */
export function ohnePlatz(ausschnitt: Ausschnitt): string[] {
  return hauptstaedte.flatMap((stadt) => {
    const { twh } = strom[stadt.id];
    const anteile = twh.map((wert) => wert / summe(twh));
    const { marken } = baueKraftwerke(baueStadt(bauplaene[stadt.name]), stadt, anteile, AUSBLICK, ausschnitt, [0, 0, 0]);
    const da = new Set<Quelle>(marken.map((m) => m.quelle));
    return [...new Set(planeAnlagen(anteile).map((a) => a.quelle))].filter((quelle) => !da.has(quelle)).map((quelle) => `${stadt.name}: ${quelle}`);
  });
}
