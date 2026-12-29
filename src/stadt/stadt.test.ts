import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { quellen } from "../welt/strom.ts";
import { hauptstadtVon, hauptstaedte } from "./daten/hauptstaedte.ts";
import { planeAnlagen } from "./kraftwerke.ts";
import { bekannt } from "./leben/plan.ts";
import { strom } from "./pruefung.ts";
import { verdeckt } from "./standorte.ts";
import { bauplaene } from "./wahrzeichen/index.ts";

const mix = (werte: Record<string, number>) => quellen.map(({ id }) => werte[id] ?? 0);

it("kennt zu jeder Hauptstadt ein Bild, das Land und den Strom", () => {
  expect(hauptstaedte.filter((h) => !bauplaene[h.name] || !strom[h.id] || !bekannt.laender.includes(h.land))).toEqual([]);
  expect(new Set(hauptstaedte.map((h) => h.id)).size).toBe(hauptstaedte.length);
  // Keine Stadt liegt ungenutzt im Programm.
  expect(Object.keys(bauplaene).filter((name) => !hauptstaedte.some((h) => h.name === name))).toEqual([]);
});

it("nimmt die Hauptstadt und nicht die größte Stadt", () => {
  const namen = ["CHE", "TUR", "USA", "CAN", "AUS", "BRA", "NGA", "PAK", "KAZ", "MAR", "TZA", "MMR", "NZL"].map((id) => hauptstadtVon(id)?.name);
  expect(namen).toEqual(["Bern", "Ankara", "Washington, D.C.", "Ottawa", "Canberra", "Brasília", "Abuja", "Islamabad", "Astana", "Rabat", "Dodoma", "Naypyidaw", "Wellington"]);
});

it("lässt nur kleine Gebiete ohne eigene Hauptstadt aus", () => {
  const karte = JSON.parse(readFileSync("public/karte/laender.json", "utf8")) as { objects: { laender: { geometries: { properties: { id: string } }[] } } };
  const ohne = karte.objects.laender.geometries.map((g) => g.properties.id).filter((id) => strom[id] && !hauptstadtVon(id));
  expect(ohne.sort()).toEqual(["ABW", "ASM", "COK", "CYM", "FLK", "GUM", "MSR", "SPM", "TCA", "VGB", "VIR"]);
});

it("macht aus dem Strommix Kraftwerke", () => {
  const plan = planeAnlagen(mix({ wind: 0.5, atom: 0.45, gas: 0.045, kohle: 0.005 }));
  const zahl = (id: string) => plan.filter((a) => a.quelle === id).length;
  // Jedes Windrad steht für 2 Prozent.
  expect(plan.filter((a) => a.quelle === "wind").reduce((summe, a) => summe + a.stueck, 0)).toBe(25);
  expect([zahl("atom"), zahl("gas"), zahl("kohle")]).toEqual([2, 1, 0]);
});

it("erkennt, was die Sicht verdeckt", () => {
  const auge = { x: 0, y: 100, z: 0 };
  const ziel = { x: 0, y: 50, z: -1000 };
  expect(verdeckt(auge, ziel, { x: 0, z: -500, radius: 50, oben: 120 })).toBe(true);
  expect(verdeckt(auge, ziel, { x: 0, z: -500, radius: 50, oben: 40 })).toBe(false);
  expect(verdeckt(auge, ziel, { x: 200, z: -500, radius: 50, oben: 120 })).toBe(false);
  expect(verdeckt(auge, ziel, { x: 0, z: -1500, radius: 50, oben: 500 })).toBe(false);
});
