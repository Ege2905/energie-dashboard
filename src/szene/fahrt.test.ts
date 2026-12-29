import { describe, expect, it } from "vitest";
import { drehzahl, gleite, poseAn, sonnenhoehe, strecke } from "./fahrt.ts";
import { ganz } from "../format.ts";
import { wertAuf } from "../punktwolke.ts";
import { himmelAus, wolkenbild } from "./wetterlage.ts";

const sekunden = (text: string) => Date.parse(text) / 1000;

describe("Kamerafahrt", () => {
  it("beginnt über den Wolken und endet darunter", () => {
    expect(poseAn(0).ort[1]).toBeGreaterThan(425);
    for (const stelle of [1, 1.5, 2.5, 4]) expect(poseAn(stelle).ort[1]).toBeLessThan(225);
  });

  it("bleibt vor dem Anfang und nach dem Ende stehen", () => {
    expect(poseAn(-1)).toEqual(poseAn(0));
    expect(poseAn(9)).toEqual(poseAn(4));
  });

  it("ruckt nirgends und fliegt nie in den Boden", () => {
    let vorher = poseAn(0);
    for (let stelle = 0.002; stelle <= 4; stelle += 0.002) {
      const pose = poseAn(stelle);
      const sprung = Math.hypot(...pose.ort.map((wert, i) => wert - vorher.ort[i]));
      expect(sprung).toBeLessThan(4);
      expect(pose.ort[1]).toBeGreaterThan(12);
      vorher = pose;
    }
  });
});

describe("Schwung", () => {
  const laufe = (sekunden: number, bilder: number) => {
    let lauf = { ort: 0, tempo: 0 };
    const orte = [0];
    for (let i = 0; i < sekunden * bilder; i++) orte.push((lauf = gleite(lauf, 1000, 1 / bilder)).ort);
    return orte;
  };

  it("fährt sanft an, rollt weich aus und schießt nicht übers Ziel hinaus", () => {
    const orte = laufe(5, 60);
    const schritte = orte.slice(1).map((ort, i) => ort - orte[i]);
    expect(Math.min(...schritte)).toBeGreaterThan(0);
    expect(schritte[0]).toBeLessThan(Math.max(...schritte) / 5);
    expect(orte[60]).toBeLessThan(700);
    expect(orte[120]).toBeGreaterThan(900);
    expect(orte.at(-1)).toBeGreaterThan(995);
    expect(orte.at(-1)).toBeLessThanOrEqual(1000);
  });

  it("ist bei 30 und 144 Bildern je Sekunde gleich schnell", () => {
    expect(laufe(1, 30).at(-1)).toBeCloseTo(laufe(1, 144).at(-1)!, 6);
  });
});

describe("Sonnenhöhe über der Mitte Deutschlands", () => {
  it("stimmt mittags zur Sonnenwende", () => {
    // Höchststand: 90° − Breite ± 23,44°, um etwa 11:20 Uhr Weltzeit
    expect(sonnenhoehe(sekunden("2026-06-21T11:20:00Z"))).toBeCloseTo(62.2, 0);
    expect(sonnenhoehe(sekunden("2026-12-21T11:17:00Z"))).toBeCloseTo(15.4, 0);
  });

  it("ist nachts negativ", () => {
    expect(sonnenhoehe(sekunden("2026-06-21T23:20:00Z"))).toBeLessThan(-10);
  });
});

describe("Übergänge", () => {
  it("begrenzt die Strecke auf 0 bis 1", () => {
    expect([strecke(-5, 0, 10), strecke(5, 0, 10), strecke(50, 0, 10)]).toEqual([0, 0.5, 1]);
  });

  it("lässt den Rotor bei Flaute stehen und bei Sturm voll drehen", () => {
    expect(drehzahl(1.5)).toBe(0);
    expect(drehzahl(7)).toBeGreaterThan(drehzahl(5));
    expect(drehzahl(20)).toBe(15);
  });

  it("findet den Punkt auf der Kurve", () => {
    const linie = [{ x: 0, y: 0 }, { x: 10, y: 20 }, { x: 20, y: 20 }];
    expect(wertAuf(linie, 0)).toEqual({ x: 0, y: 0 });
    expect(wertAuf(linie, 0.25)).toEqual({ x: 5, y: 10 });
    expect(wertAuf(linie, 1)).toEqual({ x: 20, y: 20 });
    expect(wertAuf([], 0.5)).toBeNull();
    expect(wertAuf([{ x: 3, y: 4 }], 0.5)).toEqual({ x: 3, y: 4 });
  });
});

describe("Wetter im Bild", () => {
  const himmel = { bewoelkung: 90, niederschlag: 0.5, schneefall: 0, schneehoehe: 0 };

  it("deckt den Himmel mit mehr Wolken stärker zu", () => {
    expect(wolkenbild(90).decke).toBeGreaterThan(wolkenbild(20).decke);
    expect(wolkenbild(90).grau).toBeGreaterThan(wolkenbild(20).grau);
  });

  it("trennt Regen und Schnee", () => {
    expect(himmelAus(himmel, false)).toMatchObject({ flocken: 0, schneedecke: 0 });
    expect(himmelAus(himmel, false).regen).toBeGreaterThan(0.5);
    // 1 cm Neuschnee sind etwa 1,4 mm Wasser. Hier fällt also alles als Schnee.
    const winter = himmelAus({ ...himmel, schneefall: 0.4, schneehoehe: 5 }, false);
    expect(winter.regen).toBe(0);
    expect(winter.flocken).toBeGreaterThan(0.5);
    expect(winter.schneedecke).toBe(1);
  });

  it("schreibt Minuszahlen richtig und nie minus null", () => {
    expect([ganz(-3.4), ganz(-0.3), ganz(2.5)]).toEqual(["−3", "0", "3"]);
  });
});
