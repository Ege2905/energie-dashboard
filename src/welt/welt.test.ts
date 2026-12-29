import { readFileSync } from "node:fs";
import type { Topology } from "topojson-specification";
import { describe, expect, it } from "vitest";
import { findeLand, leseGrenzen, leseLaender, mitteVon, rasterIn } from "./karte.ts";
import { fasseZusammen, leseEmber, quellen, sauberAnteil, summe, zerlege, type Weltstrom } from "./strom.ts";
import { suche } from "./suche.ts";

const lies = (pfad: string) => JSON.parse(readFileSync(new URL(`../../public/${pfad}`, import.meta.url), "utf8")) as unknown;
const strom = lies("daten/welt.json") as Weltstrom;
const topologie = lies("karte/laender.json") as Topology;
const laender = leseLaender(topologie);
const land = (id: string) => laender.find((l) => l.id === id)!;

const kopf = "Area,ISO 3 code,Date,Electricity source,Is aggregated source,Generation (TWh)";
const zeile = (monat: string, quelle: string, twh: number | "", sammel = "False") => `"Muster, Republik",MUS,${monat}-01,${quelle},${sammel},${twh}`;
const monate = Array.from({ length: 14 }, (_, i) => `${2025 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`);
const monatlich = (zeilen: string[]) => leseEmber([kopf, ...zeilen].join("\n"), "Date");
const jaehrlich = leseEmber(`${kopf.replace("Date", "Year")}\nMuster,MUS,2025,Coal,False,30\nMuster,MUS,2024,Coal,False,99`, "Year");
const hole = (zeilen: string[]) => fasseZusammen(monatlich(zeilen), jaehrlich, "2026-03-01").laender.MUS;

describe("Daten von Ember", () => {
  it("liest Felder mit Komma", () => {
    expect(zerlege('"Muster, Republik",MUS,1')).toEqual(["Muster, Republik", "MUS", "1"]);
  });

  it("zählt die letzten zwölf Monate zusammen, ohne Sammelwerte und Einfuhr", () => {
    const zeilen = monate.flatMap((m) => [zeile(m, "Wind", 3), zeile(m, "Coal", 1), zeile(m, "Fossil", 1, "True"), zeile(m, "Net imports", 5)]);
    const daten = hole(zeilen);
    expect([daten.von, daten.bis]).toEqual(["2025-03", "2026-02"]);
    expect(summe(daten.twh)).toBe(48);
    expect(sauberAnteil(daten.twh)).toBe(0.75);
    expect(daten.monate).toEqual(Array(12).fill(0.75));
  });

  it("nimmt das letzte Jahr, wenn ein Monat oder eine wichtige Quelle fehlt", () => {
    const voll = monate.flatMap((m) => [zeile(m, "Wind", 3), zeile(m, "Coal", 1)]);
    const jahr = { von: "2025", bis: "2025", twh: quellen.map((q) => (q.id === "kohle" ? 30 : 0)) };
    expect(hole(voll.filter((z) => !z.includes("2025-08")))).toEqual(jahr);
    expect(hole(voll.filter((z) => !z.includes("2025-08-01,Coal")))).toEqual(jahr);
    // Eine winzige Quelle darf fehlen.
    expect(hole([...voll, zeile("2026-02", "Bioenergy", 0.01)]).bis).toBe("2026-02");
  });

  it("meldet, wenn eine Spalte fehlt", () => {
    expect(() => leseEmber("Area,Date\nx,y", "Date")).toThrow("ISO 3 code");
  });
});

describe("Gespeicherte Weltdaten", () => {
  it("haben Werte für fast alle Länder", () => {
    expect(Object.keys(strom.laender).length).toBeGreaterThan(180);
    for (const id of ["DEU", "USA", "CAN", "MEX", "CHN", "IND", "AUS", "BRA", "ZAF"]) expect(strom.laender[id], id).toBeDefined();
  });

  it("sind in sich stimmig", () => {
    for (const [id, l] of Object.entries(strom.laender)) {
      expect(l.twh, id).toHaveLength(quellen.length);
      expect(Math.min(...l.twh), id).toBeGreaterThanOrEqual(0);
      expect(summe(l.twh), id).toBeGreaterThan(0);
      expect(l.von <= l.bis, id).toBe(true);
      if (l.monate) expect(l.monate.every((m) => m >= 0 && m <= 1) && l.monate.length === 12, id).toBe(true);
    }
  });

  it("passen zu dem, was man über die Länder weiß", () => {
    const anteil = (id: string) => sauberAnteil(strom.laender[id].twh);
    expect(anteil("NOR")).toBeGreaterThan(0.9);
    expect(anteil("FRA")).toBeGreaterThan(0.8);
    expect(anteil("SAU")).toBeLessThan(0.3);
  });

  it("finden ihr Land auf der Karte", () => {
    // Diese vier gehören auf der Karte zu Frankreich.
    const fehlt = Object.keys(strom.laender).filter((id) => !land(id));
    expect(fehlt).toEqual(["GLP", "GUF", "MTQ", "REU"]);
  });
});

describe("Karte", () => {
  it("findet das Land an einem Ort", () => {
    const orte: [string, number, number][] = [
      ["DEU", 13.4, 52.5], ["USA", -98, 39], ["AUS", 134, -25], ["RUS", 37.6, 55.7], ["RUS", -174, 66], ["FJI", 178, -17.8], ["ZAF", 28, -26.2], ["LSO", 28.3, -29.6], ["UKR", 34.1, 45.2],
    ];
    for (const [id, laenge, breite] of orte) expect(findeLand(laender, laenge, breite)?.id, id).toBe(id);
    expect(findeLand(laender, -30, 40)).toBeNull();
  });

  it("kennt jedes Land nur einmal und hat für jedes einen Namen", () => {
    expect(new Set(laender.map((l) => l.id)).size).toBe(laender.length);
    expect(laender.every((l) => l.name.length > 2)).toBe(true);
  });

  it("legt Lichtpunkte nur ins Land, auch in sehr kleine und über die Datumsgrenze", () => {
    for (const l of laender) expect(rasterIn(l, 0.8).length, l.id).toBeGreaterThan(0);
    for (const id of ["DEU", "RUS", "ZAF", "FJI"])
      for (const [laenge, breite] of rasterIn(land(id), 1.5)) expect(findeLand([land(id)], laenge, breite), `${id} ${laenge} ${breite}`).not.toBeNull();
  });

  it("dreht bei Frankreich nach Europa und bei den USA nach Nordamerika", () => {
    expect(mitteVon(land("FRA"))[1]).toBeGreaterThan(42);
    expect(mitteVon(land("USA"))[0]).toBeGreaterThan(-110);
    expect(leseGrenzen(topologie).length).toBeGreaterThan(300);
  });
});

describe("Suche", () => {
  const namen = (text: string) => suche(laender, text).map((l) => l.name);
  it("findet Länder ohne Akzente und unter anderen Namen", () => {
    expect(namen("turkei")[0]).toBe("Türkei");
    expect(namen("USA")[0]).toBe("Vereinigte Staaten");
    expect(namen("holland")[0]).toBe("Niederlande");
    expect(namen("niger").slice(0, 2)).toEqual(["Niger", "Nigeria"]);
    expect(namen("xyz")).toEqual([]);
    expect(namen("")).toHaveLength(laender.length);
  });
});
