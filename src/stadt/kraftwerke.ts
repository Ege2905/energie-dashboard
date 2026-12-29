import { Vector3 } from "three";
import { quellen, type Quelle } from "../welt/strom.ts";
import type { Hauptstadt } from "./daten/hauptstaedte.ts";
import type { Fahne } from "./dampf.ts";
import { zufallsfolge } from "./material.ts";
import type { Nabe } from "./rotoren.ts";
import { findePlaetze, Hoehenkarte, INSELHOEHE, verdeckt, type Ausschnitt, type Platz } from "./standorte.ts";
import { beton, fenster, glas, licht, matt, stahl, strahler, type Bau, type Farbe, type Stoff } from "./wahrzeichen/bau.ts";

/** Das Schild an einem Kraftwerk. */
export type Marke = { quelle: Quelle; name: string; anteil: number; mitte: Vector3; oben: Vector3; radius: number };
type Anlage = { quelle: Quelle; /** Zahl der Windräder oder Solarfelder, sonst 1. */ stueck: number; radius: number; hoch: number };

/** Kleinere Anteile bekommen kein Kraftwerk, sie stehen nur in der Tafel. */
export const KLEINSTER = 0.01;
/** Ein Kraftwerk steht für höchstens diesen Anteil am Strom. */
const JE_KRAFTWERK = 0.25;
/** In diesen Ländern steckt hinter „Bio und andere“ vor allem Erdwärme. */
const erdwaerme = new Set(["ISL", "KEN", "NZL", "CRI", "SLV", "NIC", "IDN", "PHL"]);

const masse: Record<Quelle, { radius: number; hoch: number }> = {
  atom: { radius: 92, hoch: 125 }, kohle: { radius: 96, hoch: 135 }, gas: { radius: 66, hoch: 70 }, oel: { radius: 62, hoch: 62 },
  bio: { radius: 52, hoch: 46 }, wasser: { radius: 120, hoch: 78 }, wind: { radius: 0, hoch: 122 }, sonne: { radius: 0, hoch: 8 },
};

/** Welche Anlagen den Strommix zeigen. Ein Windrad steht für 2 Prozent, ein Solarfeld auch. */
export function planeAnlagen(anteile: number[]): Anlage[] {
  return quellen.flatMap(({ id }, i): Anlage[] => {
    const anteil = anteile[i];
    if (!(anteil >= KLEINSTER)) return [];
    const { radius, hoch } = masse[id];
    if (id !== "wind" && id !== "sonne") return Array.from({ length: Math.ceil(anteil / JE_KRAFTWERK - 0.04) || 1 }, () => ({ quelle: id, stueck: 1, radius, hoch }));
    const alle = Math.max(1, Math.round(anteil * 50));
    const gruppen = Math.ceil(alle / 9);
    return Array.from({ length: gruppen }, (_, k) => {
      const stueck = Math.floor(alle / gruppen) + (k < alle % gruppen ? 1 : 0);
      return { quelle: id, stueck, radius: id === "wind" ? 26 + 40 * Math.sqrt(stueck - 0.5) : 18 + 31 * Math.sqrt(stueck), hoch };
    });
  });
}

type Baustelle = { b: Bau; platz: Platz; stueck: number; zufall: () => number; windraeder: Nabe[]; dampf: Fahne[]; hang: Farbe };

const weiss = strahler(0.5, 0.5, 0.49);
const hell = matt(0.4, 0.4, 0.39);
const rotweiss = (von: number, streifen: number): Stoff => ({ farbe: (y): Farbe => (y > von && Math.floor((y - von) / streifen) % 2 === 0 ? [0.5, 0.05, 0.03] : [0.48, 0.47, 0.45]), art: "strahler" });

/** Kühlturm mit geschwungener Wand, 118 Meter hoch. */
function kuehlturm({ b, platz, dampf }: Baustelle, x: number, z: number, mass = 1) {
  const wand: [number, number][] = [];
  for (let i = 0; i <= 14; i++) wand.push([26 * mass * Math.sqrt(1 + ((i / 14 - 0.76) / 0.62) ** 2), 6 + 112 * mass * (i / 14)]);
  b.profil(wand, x, 0, z, strahler(0.44, 0.43, 0.41), 40);
  b.profil(wand.map(([r, h]) => [r - 1.2, h]), x, 0, z, matt(0.2, 0.2, 0.2), 40);
  // Unten steht der Turm auf schrägen Stützen, dort strömt die Luft hinein.
  for (let i = 0; i < 20; i++) {
    const [w, v] = [(i / 20) * 6.283, ((i + 0.5) / 20) * 6.283];
    const r = wand[0][0];
    b.balken([x + Math.cos(w) * (r + 1), 0, z + Math.sin(w) * (r + 1)], [x + Math.cos(v) * r, 7, z + Math.sin(v) * r], 0.8, beton);
  }
  dampf.push({ x: platz.x + x, y: platz.y + 114 * mass, z: platz.z + z, breit: 22 * mass, lang: 175 * mass, hell: 1 });
}

function schornstein({ b, platz, dampf }: Baustelle, x: number, z: number, h: number, r: number, hellRauch: number, lang = h * 0.8) {
  b.zylinder(r, r * 0.68, h, x, 0, z, rotweiss(h * 0.62, h * 0.075), 20);
  for (const y of [h * 0.5, h * 0.985]) b.quader(r * 2.1, 0.8, r * 2.1, x, y, z, licht(1.6, 0.12, 0.06));
  dampf.push({ x: platz.x + x, y: platz.y + h, z: platz.z + z, breit: r * 1.5, lang, hell: hellRauch });
}

/** Wie jede Art von Kraftwerk aussieht. Alles steht rund um den Punkt 0, 0 auf Höhe 0. */
const bauarten: Record<Quelle | "erdwaerme", (s: Baustelle) => void> = {
  atom(s) {
    const { b } = s;
    kuehlturm(s, -42, -26);
    for (const x of [24, 62]) {
      b.zylinder(15, 15, 34, x, 0, 6, weiss, 36);
      b.kugel(15, x, 34, 6, weiss, 0.75);
      b.zylinder(15.4, 15.4, 1.4, x, 32, 6, matt(0.5, 0.33, 0.05), 36);
      b.zylinder(1.1, 0.9, 62, x + 13, 0, -8, weiss, 10);
    }
    b.quader(84, 21, 24, 42, 0, 36, hell);
    b.quader(84, 3, 24.6, 42, 14, 36, matt(0.1, 0.22, 0.36));
    b.quader(26, 12, 18, -30, 0, 44, fenster(0.42, 0.41, 0.38));
  },
  kohle(s) {
    const { b, zufall } = s;
    kuehlturm(s, -48, -30, 0.86);
    b.quader(34, 66, 32, 16, 0, -14, matt(0.3, 0.31, 0.33));
    b.quader(34.6, 7, 32.6, 16, 52, -14, matt(0.36, 0.12, 0.07));
    b.quader(74, 26, 24, 24, 0, 16, matt(0.24, 0.25, 0.27));
    schornstein(s, 54, -26, 134, 5.2, 0.5, 120);
    // Kohlehalden, dazu das Förderband hinauf zum Kessel
    for (let i = 0; i < 5; i++) b.zylinder(13 + zufall() * 5, 0.6, 9 + zufall() * 4, -56 + i * 20, 0, 52 + zufall() * 8, matt(0.018, 0.018, 0.02), 14);
    b.balken([-34, 6, 44], [8, 55, -4], 4.4, matt(0.33, 0.27, 0.12), 4);
    for (const t of [0.35, 0.7]) b.balken([-34 + 42 * t, 0, 44 - 48 * t], [-34 + 42 * t, 6 + 49 * t, 44 - 48 * t], 1.4, stahl, 4);
  },
  gas(s) {
    const { b } = s;
    for (const x of [-26, 10]) {
      b.quader(24, 24, 40, x, 0, -8, matt(0.34, 0.37, 0.4));
      b.quader(24.6, 4, 40.6, x, 17, -8, matt(0.24, 0.16, 0.42));
      b.quader(12, 11, 26, x, 0, 26, hell);
      schornstein(s, x, -20, 66, 3.6, 0.92, 38);
    }
    for (const [x, z] of [[42, 18], [42, -20]]) {
      b.kugel(12, x, 16, z, weiss);
      for (let i = 0; i < 8; i++) { const w = i * 0.785; b.balken([x + Math.cos(w) * 11, 0, z + Math.sin(w) * 11], [x + Math.cos(w) * 11.4, 15, z + Math.sin(w) * 11.4], 0.7, stahl, 5); }
    }
    for (const y of [2, 4]) b.balken([-30, y, 44], [50, y, 44], 1.3, matt(0.5, 0.36, 0.05), 8);
  },
  oel(s) {
    const { b } = s;
    for (const [x, z, r] of [[-34, 22, 13], [-4, 26, 13], [-34, -10, 13], [26, 28, 11]]) {
      b.zylinder(r, r, 15, x, 0, z, weiss, 32);
      b.zylinder(r, r * 0.2, 2.6, x, 15, z, hell, 32);
      b.zylinder(r + 0.2, r + 0.2, 1.6, x, 11, z, matt(0.4, 0.16, 0.05), 32);
    }
    b.quader(38, 20, 20, 18, 0, -14, matt(0.3, 0.29, 0.27));
    b.quader(38.6, 3, 20.6, 18, 15, -14, matt(0.36, 0.2, 0.06));
    schornstein(s, 8, -34, 58, 3, 0.12, 62);
    schornstein(s, 28, -34, 58, 3, 0.12, 62);
  },
  bio(s) {
    const { b, zufall } = s;
    const gruen = matt(0.1, 0.2, 0.06);
    b.quader(40, 15, 24, 8, 0, -10, matt(0.3, 0.19, 0.09));
    b.dach(42, 8, 26, 8, 15, -10, gruen, true);
    for (const x of [-26, -12]) { b.zylinder(7.5, 7.5, 24, x, 0, -14, matt(0.36, 0.37, 0.33), 24); b.zylinder(7.8, 0.6, 5, x, 24, -14, gruen, 24); }
    schornstein(s, 34, -14, 44, 2.2, 0.9, 40);
    // Holzstapel
    for (let k = 0; k < 3; k++) for (let lage = 0; lage < 4; lage++) for (let i = 0; i < 7 - lage; i++)
      b.balken([-34 + k * 22 + lage * 1.2 + i * 2.4, 1.2 + lage * 2.1, 16], [-34 + k * 22 + lage * 1.2 + i * 2.4, 1.2 + lage * 2.1, 28 + zufall() * 3], 1.2, matt(0.26, 0.15, 0.06), 7);
  },
  erdwaerme(s) {
    const { b, platz, dampf } = s;
    b.quader(44, 15, 20, 12, 0, -16, hell);
    b.dach(46, 6, 22, 12, 15, -16, matt(0.1, 0.2, 0.06), true);
    for (const x of [-30, -18, -6]) { b.quader(10, 12, 12, x, 0, -30, matt(0.32, 0.33, 0.3)); dampf.push({ x: platz.x + x, y: platz.y + 12, z: platz.z - 30, breit: 6, lang: 72, hell: 1 }); }
    for (const [x, z] of [[-34, 22], [-6, 30], [26, 24]]) {
      b.zylinder(4, 4, 5, x, 0, z, matt(0.36, 0.37, 0.36), 18);
      b.kugel(4, x, 5, z, matt(0.36, 0.37, 0.36), 0.7);
      b.balken([x, 3, z], [x + 9, 3, 4], 1.1, stahl, 8);
      b.balken([x + 9, 3, 4], [10, 3, -6], 1.1, stahl, 8);
      dampf.push({ x: platz.x + x, y: platz.y + 8, z: platz.z + z, breit: 3.5, lang: 46, hell: 1 });
    }
  },
  wasser(s) {
    const { b, zufall } = s;
    // Ein Talkessel, nach vorne offen. In der Lücke steht die Mauer, dahinter der Stausee.
    const saat = zufall() * 9;
    const offen = (w: number) => Math.exp(-(((w - Math.PI / 2) / 0.52) ** 4));
    const wall = (w: number) => (70 + 13 * Math.sin(w * 3 + saat) + 8 * Math.sin(w * 7 + saat * 2)) * (1 - offen(w));
    b.flaeche(72, 18, (u, v) => {
      const w = u * Math.PI * 2;
      const r = 34 + v * 86;
      const h = v < 0.42 ? 30 + (wall(w) - 30) * Math.sin((v / 0.42) * 1.571) : wall(w) * (Math.cos(((v - 0.42) / 0.58) * Math.PI) * 0.5 + 0.5);
      const y = v < 0.42 && offen(w) > 0.5 ? 0 : h;
      return [Math.cos(w) * r * (1 + 0.05 * Math.sin(w * 9 + saat)), y - (v === 1 ? 6 : 0), Math.sin(w) * r];
    }, { farbe: (y): Farbe => (y > 52 ? [0.2, 0.19, 0.17] : y > 40 ? [0.13, 0.13, 0.09] : s.hang), art: "matt" });
    b.zylinder(66, 66, 0.6, 0, 46, 0, glas(0.02, 0.09, 0.12), 48);
    // Die Mauer ist gebogen und unten dicker als oben.
    const mauer = (aussen: boolean) => b.flaeche(28, 6, (u, v) => {
      const w = Math.PI / 2 + (u - 0.5) * 1.5;
      const r = aussen ? 70 + (1 - v) ** 2 * 17 : 64;
      return [Math.cos(w) * r, v * 53, Math.sin(w) * r];
    }, strahler(0.42, 0.41, 0.38));
    mauer(true);
    mauer(false);
    b.flaeche(28, 1, (u, v) => { const w = Math.PI / 2 + (u - 0.5) * 1.5; return [Math.cos(w) * (64 + v * 6.2), 53, Math.sin(w) * (64 + v * 6.2)]; }, matt(0.3, 0.3, 0.29));
    // Drei Überläufe mit weißem Wasser, das unten in ein Becken stürzt
    for (const q of [-0.22, 0, 0.22]) {
      b.flaeche(3, 12, (u, v) => { const w = Math.PI / 2 + q + (u - 0.5) * 0.09; const r = 70.8 + v ** 2 * 20; return [Math.cos(w) * r, 49 * (1 - v) + 0.6, Math.sin(w) * r]; }, licht(0.62, 0.7, 0.74));
      s.dampf.push({ x: s.platz.x + Math.cos(Math.PI / 2 + q) * 92 * s.platz.radius / 120, y: s.platz.y + 1, z: s.platz.z + Math.sin(Math.PI / 2 + q) * 92 * s.platz.radius / 120, breit: 6, lang: 15, hell: 1 });
    }
    b.zylinder(25, 25, 0.8, 0, 0, 100, glas(0.03, 0.12, 0.14), 32);
    b.quader(34, 11, 11, 46, 0, 88, hell);
  },
  wind({ b, platz, stueck, zufall, windraeder }) {
    // Wie Sonnenblumenkerne angeordnet: Jedes Windrad hat gleich viel Platz.
    const dreh = (zufall() - 0.5) * 0.7;
    for (let i = 0; i < stueck; i++) {
      const w = i * 2.39996 + dreh * 4;
      const r = stueck > 1 ? (platz.radius - 26) * Math.sqrt((i + 0.35) / stueck) : 0;
      const [x, z] = [Math.cos(w) * r, Math.sin(w) * r];
      const mass = 0.92 + zufall() * 0.16;
      const nabe = 78 * mass;
      b.zylinder(2.6, 1.3, nabe + 14, x, -14, z, weiss, 14);
      b.teil(x, nabe - 1.8, z, () => b.quader(3.6, 3.6, 10, 0, 0, -1, weiss), dreh);
      b.quader(1, 0.8, 1, x, nabe + 2.6, z, licht(1.8, 0.1, 0.06));
      windraeder.push({ x: platz.x + x + Math.sin(dreh) * 5.6, y: platz.y + nabe, z: platz.z + z + Math.cos(dreh) * 5.6, mass, dreh });
    }
  },
  sonne({ b, platz, stueck, zufall }) {
    const [breit, tief] = [44, 44];
    const spalten = Math.ceil(Math.sqrt(stueck));
    const reihen = Math.ceil(stueck / spalten);
    const mass = Math.min(1, (platz.radius * 1.5) / (Math.max(spalten, reihen) * breit));
    for (let i = 0; i < stueck; i++) {
      const x = ((i % spalten) - (spalten - 1) / 2) * (breit + 6) * mass;
      const z = (Math.floor(i / spalten) - (reihen - 1) / 2) * (tief + 6) * mass;
      for (let k = 0; k < 6; k++) b.teil(x, 0, z + (k - 2.5) * 7.6 * mass, () => {
        // Schräge Tafeln, dunkelblau mit hellem Rahmen
        b.flaeche(8, 1, (u, v) => [(u - 0.5) * breit, 1.4 + v * 3.6, (0.5 - v) * 5.4], glas(0.012, 0.03, 0.085 + zufall() * 0.02));
        b.flaeche(8, 1, (u, v) => [(u - 0.5) * (breit + 0.8), 4.9 + v * 0.45, -2.6 - v * 0.2], hell);
        for (let p = -3; p <= 3; p++) b.quader(0.5, 9, 0.5, p * 6.6, -6, 0, stahl);
      }, 0, mass);
    }
  },
};

/** Setzt die Kraftwerke eines Landes neben seine Hauptstadt. Häuser, die im Weg stehen, verschwinden. */
export function baueKraftwerke(b: Bau, stadt: Hauptstadt, anteile: number[], auge: Vector3, ausschnitt: Ausschnitt, hang: Farbe): { marken: Marke[]; windraeder: Nabe[]; dampf: Fahne[] } {
  const anlagen = planeAnlagen(anteile);
  const zufall = zufallsfolge([...stadt.id].reduce((s, c) => s * 31 + c.charCodeAt(0), 11));
  const anteilVon = (q: Quelle) => anteile[quellen.findIndex(({ id }) => id === q)];
  // Das erste Kraftwerk jeder Art kommt vor den weiteren, damit jede Quelle einen guten Platz hat.
  const bedarf = anlagen.map((a, i) => ({ ...a, wichtig: anteilVon(a.quelle) + (anlagen.findIndex((o) => o.quelle === a.quelle) === i ? 1 : 0) }));
  const plaetze = findePlaetze(bedarf, new Hoehenkarte(b.festes), b.grund, auge, ausschnitt, zufall);
  const gebaut = anlagen.flatMap((anlage, i) => (plaetze[i] ? [{ ...anlage, platz: plaetze[i], voll: anlage.radius }] : []));

  b.raeume((x, z, hoch) => gebaut.some(({ platz }) => Math.hypot(platz.x - x, platz.z - z) < platz.radius + 16
    || verdeckt(auge, { x: platz.x, y: platz.y + platz.hoch * 0.3, z: platz.z }, { x, z, radius: 24, oben: hoch })));

  const imMeer = b.grund === "meer";
  const marken = new Map<Quelle, Marke>();
  const [windraeder, dampf]: [Nabe[], Fahne[]] = [[], []];
  for (const { quelle, stueck, platz, voll } of gebaut) {
    const flach = quelle === "wind" || quelle === "sonne";
    if (imMeer && quelle !== "wind") insel(b, platz);
    if (imMeer && quelle === "wind") platz.y = 0;
    const mass = flach ? 1 : platz.radius / voll;
    platz.hoch *= mass;
    const art = quelle === "bio" && erdwaerme.has(stadt.id) ? "erdwaerme" : quelle;
    const neu: Fahne[] = [];
    b.bei(platz.x, platz.z, () => bauarten[art]({ b, platz, stueck, zufall, windraeder, dampf: neu, hang }), { y: platz.y, mass });
    // Die Fahnen kennen die Größe des Kraftwerks nicht, das wird hier nachgeholt.
    for (const f of neu) dampf.push({ x: platz.x + (f.x - platz.x) * mass, y: platz.y + (f.y - platz.y) * mass, z: platz.z + (f.z - platz.z) * mass, breit: f.breit * mass, lang: f.lang * mass, hell: f.hell });
    if (marken.has(quelle)) continue;
    marken.set(quelle, {
      quelle, name: quellen.find(({ id }) => id === quelle)!.name, anteil: anteilVon(quelle), radius: platz.radius,
      mitte: new Vector3(platz.x, platz.y + platz.hoch * 0.4, platz.z), oben: new Vector3(platz.x, platz.y + platz.hoch + 14, platz.z),
    });
  }
  return { marken: [...marken.values()].sort((a, c) => c.anteil - a.anteil), windraeder, dampf };
}

/** Flache Insel mit Strand, damit im Meer etwas stehen kann. */
function insel(b: Bau, { x, z, radius }: Platz) {
  b.profil([[radius * 1.22, -3], [radius * 1.12, 1.2], [radius * 1.04, INSELHOEHE], [0, INSELHOEHE + 0.1]], x, 0, z, { farbe: (y): Farbe => (y > 2.4 ? [0.1, 0.13, 0.05] : [0.46, 0.39, 0.27]), art: "matt" }, 40);
}
