import { mitStellen } from "../format.ts";
import * as englisch from "./englisch.ts";
import type { Quelle } from "./strom.ts";

/** Der Globus spricht Deutsch und Englisch. Die Deutschlandseite ist nur deutsch. */
export type Sprache = "de" | "en";

/**
 * Steht die Sprache in der Adresse, gilt sie. Sonst zählt, was im Browser zuerst kommt: Deutsch oder etwas anderes.
 * Gespeichert wird nichts, deshalb steht die Wahl in der Adresse und gilt auch für weitergegebene Links.
 */
export function waehleSprache(adresse: string, browser: readonly string[]): Sprache {
  const gewaehlt = new URLSearchParams(adresse).get("lang");
  if (gewaehlt === "de" || gewaehlt === "en") return gewaehlt;
  return /^de\b/i.test(browser[0] ?? "") ? "de" : "en";
}

/** Ohne Browser, also in Tests und Skripten, ist alles deutsch. */
export const sprache: Sprache = typeof document === "undefined" ? "de" : waehleSprache(location.search, navigator.languages);
export const gebiet = sprache === "de" ? "de-DE" : "en-GB";

export const t = (deutsch: string, englisch: string) => (sprache === "de" ? deutsch : englisch);

export const ganz = mitStellen(0, gebiet);
export const eine = mitStellen(1, gebiet);
/** Im Deutschen steht vor dem Prozentzeichen eine Lücke, im Englischen nicht. */
export const mitProzent = (zahl: string) => t(`${zahl} %`, `${zahl}%`);
export const prozent = (wert: number) => mitProzent(ganz(wert * 100));

const quellnamen: Record<Quelle, [string, string]> = {
  atom: ["Atomkraft", "Nuclear"],
  sonne: ["Sonne", "Solar"],
  wasser: ["Wasser", "Hydro"],
  bio: ["Bio und andere", "Bio and other"],
  wind: ["Wind", "Wind"],
  kohle: ["Kohle", "Coal"],
  gas: ["Gas", "Gas"],
  oel: ["Öl und andere", "Oil and other"],
};
export const quellname = (quelle: Quelle) => t(...quellnamen[quelle]);

/** Name in der Sprache der Seite und dazu der andere. Die Suche findet beide. */
export function landnamen(id: string, deutsch: string, s = sprache): { name: string; auch: string } {
  const andere = englisch.laender[id] ?? deutsch;
  return s === "de" ? { name: deutsch, auch: andere } : { name: andere, auch: deutsch };
}
export const stadtname = (id: string, deutsch: string) => t(deutsch, englisch.hauptstaedte[id] ?? deutsch);

/**
 * Übersetzt, was fest in `index.html` steht. `data-en` ersetzt den Text, `data-en-title` und so weiter ein Attribut.
 * Längere Absätze mit Links stehen dort in beiden Sprachen, gezeigt wird nur eine.
 */
export function uebersetzeSeite() {
  document.documentElement.lang = sprache;
  for (const e of document.querySelectorAll<HTMLElement>("[data-nur]")) e.hidden = e.dataset.nur !== sprache;
  if (sprache === "de") return;
  for (const e of document.querySelectorAll<HTMLElement>("[data-en]")) e.textContent = e.dataset.en!;
  for (const name of ["aria-label", "placeholder", "content"])
    for (const e of document.querySelectorAll(`[data-en-${name}]`)) e.setAttribute(name, e.getAttribute(`data-en-${name}`)!);
}
