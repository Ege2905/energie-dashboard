import { readFileSync } from "node:fs";
import type { Topology } from "topojson-specification";
import { expect, it } from "vitest";
import { mitStellen } from "../format.ts";
import { hauptstaedte } from "../stadt/daten/hauptstaedte.ts";
import * as englisch from "./englisch.ts";
import { leseLaender } from "./karte.ts";
import { landnamen, waehleSprache } from "./sprache.ts";
import { suche } from "./suche.ts";

const lies = (pfad: string) => readFileSync(new URL(`../../${pfad}`, import.meta.url), "utf8");
const laender = leseLaender(JSON.parse(lies("public/karte/laender.json")) as Topology);

it("nimmt die Sprache aus der Adresse, sonst vom Browser", () => {
  expect(waehleSprache("?lang=en", ["de-DE"])).toBe("en");
  expect(waehleSprache("?lang=de", ["en-US"])).toBe("de");
  expect(["de-AT", "en-US", "fr", "den"].map((s) => waehleSprache("?lang=xx", [s, "de"]))).toEqual(["de", "en", "en", "en"]);
  expect(waehleSprache("", [])).toBe("en");
});

it("hat für jedes Land und jede Hauptstadt einen englischen Namen", () => {
  const englischeNamen = laender.map((l) => landnamen(l.id, l.name, "en").name);
  // Umlaute und deutsche Wörter verraten einen vergessenen Namen. Die Ålandinseln und Saint-Barthélemy haben eigene Zeichen.
  expect(englischeNamen.filter((n) => /[äöüß]|insel|republik|und |^St\. |Kongo/i.test(n))).toEqual([]);
  expect(new Set(englischeNamen).size).toBe(laender.length);
  expect(Object.keys(englisch.laender).filter((id) => !laender.some((l) => l.id === id))).toEqual([]);
  expect(Object.keys(englisch.hauptstaedte).filter((id) => !hauptstaedte.some((h) => h.id === id))).toEqual([]);
});

it("findet Länder in beiden Sprachen", () => {
  const auf = (s: "de" | "en", text: string) => suche(laender.map((l) => ({ ...l, ...landnamen(l.id, l.name, s) })), text).map((l) => l.id);
  expect([auf("en", "germany")[0], auf("en", "deutschland")[0], auf("de", "germany")[0], auf("en", "czech republic")[0]]).toEqual(["DEU", "DEU", "DEU", "CZE"]);
  expect(auf("en", "turkiye")[0]).toBe("TUR");
  // „Ireland“ enthält „reland“, „Irland“ nicht.
  expect(auf("de", "reland")).toEqual([]);
});

it("schreibt Zahlen auf Englisch mit Punkt", () => {
  expect([mitStellen(1, "en-GB")(1234.56), mitStellen(1, "en-GB")(-0.01), mitStellen(1)(1234.56), mitStellen(1)(-0.01)]).toEqual(["1,234.6", "0.0", "1.234,6", "0,0"]);
});

it("hat auf der Startseite zu jedem deutschen Text einen englischen", () => {
  const seite = lies("index.html").replace(/<div data-nur="(de|en)"[\s\S]*?<\/div>/g, "");
  const ohne = [...seite.matchAll(/<(\w+)([^>]*)>([^<>]*\p{L}[^<>]*)</gu)].filter(([, , merkmale]) => !/data-en=|data-nur=/.test(merkmale));
  expect(ohne.map(([, , , text]) => text.trim())).toEqual([]);
  for (const [marke] of seite.matchAll(/<[^!/][^>]*>/g))
    for (const art of ["aria-label", "placeholder"]) if (marke.includes(` ${art}=`) && !marke.includes("data-nur")) expect(marke).toContain(`data-en-${art}=`);
});
