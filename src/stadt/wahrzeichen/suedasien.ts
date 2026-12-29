/** Städte in Süd- und Südostasien. */
import {
  dachrot, dunkelstein, glas, glasblau, gold, kuppel, licht, marmor, matt, putz, rot, saeulen, sandstein, schiefer, stahl, strahler, ziegel, type Bau, type Farbe, type Stoff,
} from "./bau.ts";
import type { Bauplan } from "./index.ts";
import {
  boot, drehturm, gipfel, halle, holz, huegel, insel, kurve, mauer, minarett, moschee, pagodendach, palme, platte, stelzenhaus, stroh, type Punkt,
} from "./teile.ts";

const weiss = strahler(0.5, 0.49, 0.46);
const rotsand = strahler(0.4, 0.17, 0.11);
const dunkel = matt(0.045, 0.04, 0.035);
const blattgold = strahler(0.5, 0.33, 0.06);
const palmgruen: Farbe = [0.035, 0.08, 0.02];

/** Goldene Stupa: Glocke auf Terrassen mit langer Spitze. */
function stupa(b: Bau, r: number, h: number, s: Stoff, unten = s) {
  for (let i = 0; i < 4; i++) b.zylinder(r * (1.5 - i * 0.13), r * (1.46 - i * 0.13), h * 0.06, 0, i * h * 0.06, 0, unten, 8);
  b.profil([[1.02, 0.24], [0.98, 0.3], [0.8, 0.38], [0.62, 0.48], [0.34, 0.54], [0.3, 0.6], [0.2, 0.7], [0.1, 0.84], [0.04, 0.93], [0.09, 0.95], [0, 1]].map(([x, y]): [number, number] => [x * r, y * h]), 0, 0, 0, s, 28);
}


/** Boden voller Palmen auf einer Insel oder am Ufer. */
function palmen(b: Bau, anzahl: number, [x0, x1, z0, z1]: [number, number, number, number], y: number, h = 12) {
  for (let i = 0; i < anzahl; i++) palme(b, x0 + b.zufall() * (x1 - x0), y, z0 + b.zufall() * (z1 - z0), h * (0.75 + b.zufall() * 0.5));
}

export const suedasien: Record<string, Bauplan> = {
  Islamabad: {
    bild: "Faisal-Moschee vor den Margalla-Hügeln",
    grund: "land",
    boden: "wiese",
    baum: "laub",
    baue(b) {
      for (const [x, z, r, h] of [[-700, -1500, 800, 330], [150, -1700, 900, 420], [1000, -1500, 800, 360]]) b.berg(x, z, r, 420, h, huegel, () => [0.045, 0.08, 0.03]);
      b.bei(46, -200, () => {
        b.quader(140, 7, 84, 0, 0, 4, weiss);
        const p = (x: number, z: number, y: number): Punkt => [x, y, z]; const spitze = p(0, 0, 47);
        for (let d = 0; d < 4; d++) b.teil(0, 6, 0, () => { b.flaeche(1, 1, (u, v) => { const [a, c] = [[-34, 5, 34], [0, 19, 34]]; const q = [a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u, a[2]]; return [q[0] * (1 - v), q[1] + (spitze[1] - q[1]) * v, q[2] * (1 - v)]; }, weiss); b.flaeche(1, 1, (u, v) => { const [a, c] = [[0, 19, 34], [34, 5, 34]]; const q = [a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u, a[2]]; return [q[0] * (1 - v), q[1] + (spitze[1] - q[1]) * v, q[2] * (1 - v)]; }, weiss); platte(b, [[-33, 0], [33, 0], [33, 5], [0, 18.4], [-33, 5]], 0.5, 0, 0, 32, glasblau); }, d * 1.5708);
        for (const x of [-46, 46]) for (const z of [-42, 42]) { b.pyramide(5, 82, 5, x, 0, z, weiss, 0.7); b.pyramide(3.5, 20, 3.5, x, 82, z, weiss); }
        b.zylinder(0.4, 0.1, 5, 0, 53, 0, gold, 8);
      });
      b.stadt("hell", 60, [9, 20], [[-90, 190, -3000, 0]]);
    },
  },
  Delhi: {
    bild: "India Gate und Lotustempel",
    grund: "platz",
    pflaster: [0.42, 0.26, 0.17],
    baum: "laub",
    baue(b) {
      const s = strahler(0.46, 0.34, 0.2);
      b.bei(28, -118, () => { b.bogenwand(19, 27, 10, 0, 0, 0, s, 1, 9, 21); b.quader(22, 2, 12, 0, 0, 0, rotsand); b.quader(21, 1.6, 11.6, 0, 25, 0, s); b.quader(19, 4.4, 10, 0, 27, 0, s); for (const [w, y] of [[15, 31.4], [11, 33], [6, 34.4]]) b.quader(w, 1.6, w * 0.6, 0, y, 0, s); b.quader(7, 2, 8, 0, 0, 14, dunkelstein); b.kugel(0.4, 0, 2.4, 14, licht(4, 2, 0.6), 1.6); }, { mass: 1.45 });
      b.bei(118, -250, () => { const w = weiss; for (const [n, r0, r1, h, a] of [[9, 25, 34, 14, 0.35], [9, 20, 24, 26, 0], [9, 14, 8, 33, 0.35]]) for (let i = 0; i < n; i++) b.teil(0, 0, 0, () => b.flaeche(8, 8, (u, v) => { const t = Math.abs(u * 2 - 1); const breit = 9.5 * Math.sin(Math.min(1, 1.15 - v * 1.1) * 1.5708); return [(u * 2 - 1) * breit, v * h * (1 - t * t * 0.25 * (1 - v)), r0 + (r1 - r0) * v * v - t * t * 2.5]; }, w), a + (i * 6.283) / n); b.zylinder(38, 38, 2, 0, 0, 0, sandstein, 9); });
      b.bei(-44, -330, () => { let y = 0; for (const [r, h] of [[9, 32], [7, 22], [5.4, 17], [3.8, 13], [2.6, 9]]) { b.zylinder(r, r * 0.8, h, 0, y, 0, rotsand, 20); y += h; b.zylinder(r * 1.05, r * 1.1, 1.6, 0, y - 1, 0, s, 20); } }); // Qutb Minar
      b.stadt("hell", 130, [9, 20], [[60, 180, -400, 0]]);
    },
  },
  Kathmandu: {
    bild: "Große Stupa von Boudhanath",
    grund: "platz",
    pflaster: [0.36, 0.28, 0.22],
    baum: null,
    berge: 0.6,
    baue(b) {
      b.bei(42, -165, () => { for (let i = 0; i < 3; i++) { b.quader(86 - i * 14, 4.4, 60 - i * 6, 0, i * 4.4, 0, weiss); b.quader(60 - i * 6, 4.4, 86 - i * 14, 0, i * 4.4, 0, weiss); } b.profil(Array.from({ length: 11 }, (_, i): [number, number] => [27 * Math.cos(i * 0.15), 20 * Math.sin(i * 0.157)]), 0, 13.2, 0, weiss, 40); b.quader(9, 8, 9, 0, 32, 0, gold); for (let d = 0; d < 4; d++) b.teil(0, 32, 0, () => { for (const x of [-2, 2]) { b.fuege(b.scheibe([[-1.5, 0], [0, 0.75], [1.5, 0], [0, -0.55]], 0.2).translate(x, 4.6, 4.6), weiss); b.kugel(0.44, x, 4.7, 4.8, matt(0.02, 0.05, 0.16)); kurve(b, (t) => [x - 1.6 + t * 3.2, 5.7 + Math.sin(t * 3.14) * 0.6, 4.7], 5, 0.16, dunkel, 4); } kurve(b, (t) => [Math.sin(t * 6) * 0.4, 3.8 - t * 2, 4.7], 6, 0.15, matt(0.4, 0.06, 0.04), 4); }, d * 1.5708); for (let i = 0; i < 13; i++) b.quader(8.4 - i * 0.55, 0.95, 8.4 - i * 0.55, 0, 40 + i * 1.05, 0, blattgold); b.zylinder(3.4, 3.4, 0.6, 0, 54, 0, gold, 20); b.zylinder(0.9, 0.05, 5, 0, 54.6, 0, gold, 10); const fahnen: Farbe[] = [[0.05, 0.16, 0.45], [0.5, 0.49, 0.46], [0.48, 0.07, 0.05], [0.08, 0.32, 0.12], [0.5, 0.38, 0.04]]; for (let i = 0; i < 12; i++) { const w = i * 0.5236; for (let k = 1; k < 20; k++) { const t = k / 20; const [r, y] = [t * 46, 54 - 48 * t - Math.sin(t * 3.14) * 7]; b.teil(Math.cos(w) * r, y, Math.sin(w) * r, () => b.quader(1.5, 1.5, 0.08, 0, -1.5, 0, matt(...fahnen[(k + i) % 5])), -w); } kurve(b, (t) => [Math.cos(w) * t * 46, 54 - 48 * t - Math.sin(t * 3.14) * 7, Math.sin(w) * t * 46], 10, 0.07, putz, 3); } });
      for (let i = 0; i < 18; i++) { const w = 0.35 + i * 0.145; b.bei(42 - Math.cos(w) * 118, -185 - Math.sin(w) * 60, () => b.haus("ziegelrot", 0, 0, 15 + (i % 4) * 2, 0)); } gipfel(b, [[-800, -3000, 900, 900], [100, -3200, 1100, 1250], [1000, -3000, 900, 980]], [0.18, 0.18, 0.2], 520);
    },
  },
  Thimphu: {
    bild: "Tashichho-Dzong, Klosterburg in Bhutan",
    grund: "land",
    boden: "saftig",
    baum: "nadel",
    berge: 0.35,
    baue(b) {
      b.berg(-420, -760, 520, 330, 300, huegel, () => [0.035, 0.065, 0.025]); b.berg(480, -820, 560, 330, 350, huegel, () => [0.035, 0.065, 0.025]); const dach = strahler(0.4, 0.24, 0.06); const trakt = (w: number, h: number, t: number) => { b.pyramide(w, h, t, 0, 0, 0, { ...weiss, art: "strahler" }, 0.95); b.quader(w * 0.97, h * 0.13, t * 0.98, 0, h * 0.8, 0, strahler(0.3, 0.06, 0.035)); for (let i = 0; i < Math.floor(w / 5); i++) for (const y of [0.35, 0.58]) b.quader(2, h * 0.14, 0.5, (i - (Math.floor(w / 5) - 1) / 2) * 5, h * y, t * 0.495, holz); b.dach(w * 1.12, h * 0.16, t * 1.3, 0, h * 1.02, 0, dach, w > t); }; b.bei(44, -200, () => { for (const [x, z, w, t] of [[0, 18, 74, 12], [0, -22, 74, 12], [-36, -2, 12, 42], [36, -2, 12, 42]]) b.teil(x, 0, z, () => trakt(w, 19, t)); for (const [x, z] of [[-37, 18], [37, 18], [-37, -22], [37, -22]]) b.teil(x, 0, z, () => { trakt(17, 25, 17); b.quader(10, 4, 10, 0, 28, 0, holz); b.pyramide(16, 5, 16, 0, 32, 0, dach, 0.2); b.zylinder(0.7, 0.05, 4, 0, 36, 0, gold, 8); }); b.teil(0, 0, -2, () => { trakt(22, 34, 20); b.quader(14, 6, 13, 0, 38, 0, holz); b.pyramide(22, 7, 20, 0, 44, 0, dach, 0.2); b.zylinder(1, 0.05, 6, 0, 50, 0, gold, 8); }); }); for (let i = 0; i < 9; i++) b.bei(-44 + (i % 5) * 8, -120 - i * 5, () => { b.balken([0, 0, 0], [0, 12, 0], 0.13, holz, 4); b.quader(1.1, 10, 0.06, 0.6, 1.8, 0, matt(...([[0.5, 0.49, 0.46], [0.46, 0.08, 0.05], [0.5, 0.36, 0.05], [0.06, 0.18, 0.42]] as Farbe[])[i % 4])); }); b.stadt("asia", 26, [8, 12], [[-30, 130, -3000, 0]]);
    },
  },
  Dhaka: {
    bild: "Nationalparlament von Louis Kahn",
    wasser: "gruen",
    boden: "saftig",
    baum: "palme",
    baue(b) {
      const s = strahler(0.36, 0.34, 0.31); const linie = strahler(0.5, 0.49, 0.46); b.bei(130, -480, () => { b.zylinder(38, 38, 52, 0, 0, 0, s, 8); for (let i = 0; i < 8; i++) b.teil(0, 0, 0, () => { const rund = i % 2; if (rund) { b.zylinder(16, 16, 44, 0, 0, 46, s, 28); for (let k = 1; k < 8; k++) b.zylinder(16.2, 16.2, 0.5, 0, k * 5.5, 46, linie, 28); } else { b.quader(34, 48, 22, 0, 0, 44, s); for (let k = 1; k < 9; k++) b.quader(34.4, 0.5, 22.4, 0, k * 5.4, 44, linie); if (i % 4 === 0) b.fuege(b.scheibe(Array.from({ length: 28 }, (_, q): [number, number] => [Math.cos(q * 0.2244) * 11, 22 + Math.sin(q * 0.2244) * 11]), 0.6).translate(0, 0, 55.2), dunkel); else b.fuege(b.scheibe([[-11, 8], [11, 8], [0, 34]], 0.6).translate(0, 0, 55.2), dunkel); } }, i * 0.785 + 0.12); b.zylinder(26, 26, 10, 0, 52, 0, s, 16); }, { mass: 1.15 }); for (let i = 0; i < 12; i++) for (const q of [-1, 1]) b.bei(130 + q * (90 + (i % 6) * 17), -500 - Math.floor(i / 6) * 40, () => { b.quader(15, 15, 15, 0, 0, 0, ziegel); b.fuege(b.scheibe(Array.from({ length: 18 }, (_, k): [number, number] => [Math.cos(k * 0.349) * 4.4, 7.5 + Math.sin(k * 0.349) * 4.4]), 0.5).translate(0, 0, 7.5), dunkel); }); b.stadt("tropen", 90, [16, 34], [[-3000, 3000, -600, 0]]); boot(b, 30, -200, "einbaum", [0.18, 0.09, 0.04], 1.8);
    },
  },
  Colombo: {
    bild: "Lotus Tower",
    wasser: "gruen",
    baum: "palme",
    baue(b) {
      b.bei(150, -560, () => { b.zylinder(26, 12, 12, 0, 0, 0, strahler(0.1, 0.3, 0.16), 16); b.zylinder(9, 6.4, 200, 0, 10, 0, strahler(0.12, 0.34, 0.2), 20); b.profil([[7, 0], [13, 8], [22, 20], [25, 32], [22, 40], [0, 42]], 0, 208, 0, strahler(0.34, 0.08, 0.3), 24); for (let i = 0; i < 12; i++) b.teil(0, 208, 0, () => b.flaeche(6, 6, (u, v) => { const t = u * 2 - 1; const br = 7 * Math.sin(Math.min(1, (1 - v) * 1.4 + 0.02) * 1.5708); return [t * br, v * 46, 9 + 19 * Math.sin(v * 1.5) - t * t * 2]; }, i % 2 ? strahler(0.5, 0.2, 0.42) : strahler(0.36, 0.08, 0.32)), i * 0.5236); b.zylinder(2.4, 0.3, 92, 0, 248, 0, putz, 10); }, { mass: 1 }); b.bei(20, -460, () => { for (const [w, y, h] of [[34, 0, 9], [26, 9, 8], [18, 17, 7]]) { b.quader(w, h, 18, 0, y, 0, strahler(0.46, 0.4, 0.3)); b.teil(0, y + h, 0, () => pagodendach(b, w * 1.2, 4, 24, 0, dachrot)); } }, { mass: 1.2 }); b.stadt("hochhaus", 34, [60, 170], [[80, 240, -760, -400]]); b.stadt("tropen", 90, [10, 24]); palmen(b, 26, [-190, 330, -452, -442], 1, 15);
    },
  },
  Malé: {
    bild: "Bungalows über der Lagune",
    grund: "meer",
    boden: "strand",
    wasser: "tuerkis",
    baum: "palme",
    baue(b) {
      kurve(b, (t) => [14 + t * 150, 2.4, -34 - t * 210 + Math.sin(t * 4) * 16], 40, 1.3, holz, 4); for (let i = 0; i < 11; i++) { const t = 0.12 + i * 0.085; const [x, z] = [14 + t * 150, -34 - t * 210 + Math.sin(t * 4) * 16]; stelzenhaus(b, x + (i % 2 ? 13 : -13), z - (i % 2 ? 4 : -4), 9, holz, stroh, 0); } insel(b, -110, -330, 90, 40, 2, palmgruen, [0.5, 0.45, 0.35]); palmen(b, 34, [-165, -55, -350, -312], 3, 14); insel(b, 260, -900, 330, 90, 3, palmgruen, [0.5, 0.45, 0.35]); b.viertel("bunt", 70, [20, 50], [130, 400, -940, -860], 3, 1); b.bei(250, -850, () => { b.quader(34, 14, 28, 0, 0, 0, weiss); kuppel(b, 13, 0, 14, 0, 3, weiss, gold, 0.85); minarett(b, 24, 0, 52, weiss); }, { y: 3, mass: 1.3 }); boot(b, 0, -150, "dau", [0.5, 0.49, 0.45], 1.1); insel(b, -420, -1200, 160, 50, 2, palmgruen, [0.5, 0.45, 0.35]);
    },
  },
  Vientiane: {
    bild: "Pha That Luang",
    grund: "platz",
    pflaster: [0.34, 0.32, 0.29],
    baum: "palme",
    baue(b) {
      b.bei(42, -170, () => { b.quader(86, 7, 70, 0, 0, 0, blattgold); mauer(b, [-43, 35], [43, 35], 2, blattgold, { y0: 6.5, dick: 1, zinne: 1.4 }); b.quader(62, 7, 52, 0, 7, 0, blattgold); for (let i = 0; i < 30; i++) { const w = i * 0.2094; const q = 1 / Math.max(Math.abs(Math.cos(w)) / 28, Math.abs(Math.sin(w)) / 23); b.teil(Math.cos(w) * q, 14, Math.sin(w) * q, () => { b.quader(3, 2.6, 3, 0, 0, 0, blattgold); b.pyramide(2.4, 7, 2.4, 0, 2.6, 0, blattgold, 0.1); }); } b.quader(38, 6, 34, 0, 14, 0, blattgold); b.pyramide(30, 6, 28, 0, 20, 0, blattgold, 0.55); b.flaeche(16, 14, (u, v) => { const w = -u * 6.283; const e = 1 / Math.max(Math.abs(Math.cos(w)), Math.abs(Math.sin(w))); const r = (6.4 + 1.6 * Math.sin(v * 3)) * (1 - v ** 1.6 * 0.86); return [Math.cos(w) * r * e, 26 + v * 26, Math.sin(w) * r * e]; }, blattgold); b.zylinder(1, 0.05, 9, 0, 52, 0, gold, 8); }); for (const [x, d] of [[-34, 0.3], [126, -0.3]]) b.bei(x, -200, () => { b.quader(24, 9, 34, 0, 0, 0, weiss); for (const [w, y] of [[34, 7], [26, 12], [18, 17]]) b.dach(w, 9, 38, 0, y, 0, strahler(0.36, 0.12, 0.05)); }, { dreh: d }); b.stadt("tropen", 110, [8, 16]);
    },
  },
  "Phnom Penh": {
    bild: "Königspalast am Tonle Sap",
    wasser: "braun",
    baum: "palme",
    baue(b) {
      const dach = strahler(0.5, 0.36, 0.08); const bau = (w: number, h: number, turm: number) => { b.quader(w, h, 26, 0, 0, 0, weiss); saeulen(b, Math.round(w / 6), -w / 2, w / 2, 0, 15, h, 0.8, putz); for (let i = 0; i < 3; i++) { b.dach(w * (1.12 - i * 0.24), 10, 32 - i * 5, 0, h + i * 5, 0, i % 2 ? strahler(0.1, 0.3, 0.16) : dach, true); for (const s of [-1, 1]) kurve(b, (t) => [s * w * (0.56 - i * 0.12) + s * t * 3, h + i * 5 + 2 + t * t * 7, 0], 5, 0.6, gold); } b.dach(w * 0.34, 12, 36, 0, h + 5, 0, dach); if (turm) { for (let i = 0; i < 5; i++) b.quader(9 - i * 1.5, 4, 9 - i * 1.5, 0, h + 17 + i * 4, 0, dach); b.zylinder(1.6, 0.05, turm, 0, h + 37, 0, gold, 10); } }; b.bei(150, -480, () => bau(70, 17, 24), { mass: 1.25 }); b.bei(20, -500, () => bau(44, 13, 0), { mass: 1.2 }); b.bei(290, -500, () => bau(40, 13, 16), { mass: 1.2 }); mauer(b, [-120, -452], [420, -452], 9, strahler(0.5, 0.42, 0.22), { y0: 1 }); for (const x of [78, 226]) b.bei(x, -470, () => stupa(b, 9, 46, weiss)); b.stadt("tropen", 100, [14, 34], [[-3000, 3000, -560, 0]]); for (const x of [30, -50]) boot(b, x, -200, "einbaum", [0.2, 0.12, 0.06], 1.8); palmen(b, 18, [-160, 420, -446, -440], 1, 17);
    },
  },
  Hanoi: {
    bild: "Schildkrötenturm und rote Brücke im Hoan-Kiem-See",
    wasser: "gruen",
    baum: "laub",
    baue(b) {
      insel(b, 60, -250, 24, 14, 1.6, [0.05, 0.1, 0.03], [0.14, 0.12, 0.09]); b.bei(60, -250, () => { const s = strahler(0.4, 0.37, 0.3); for (const [w, y, h, n] of [[15, 0, 7, 3], [12, 7, 5, 3], [8, 12, 4.4, 1]]) { b.bogenwand(w, h, w * 0.62, 0, y, 0, s, n, w / n * 0.52, h * 0.76); b.quader(w + 1, 0.6, w * 0.66, 0, y + h, 0, s); } b.teil(0, 17, 0, () => pagodendach(b, 9, 3.4, 7, 0, s)); }, { y: 1.6, mass: 1.6 }); b.bei(-30, -170, () => { for (let i = 0; i < 24; i++) { const x = -34 + i * 3; const y = 3 + 4.6 * Math.sin((i / 23) * 3.14); b.quader(3.1, 0.5, 5, x, y, 0, rot); for (const z of [-2.4, 2.4]) { b.balken([x, -2, z], [x, y + 2.6, z], 0.18, rot, 6); b.balken([x, y + 2.3, z], [x + 3, 3 + 4.6 * Math.sin(((i + 1) / 23) * 3.14) + 2.3, z], 0.16, rot, 4); } } }, { y: 0, mass: 1.05, dreh: -0.1 }); b.bei(-92, -180, () => { insel(b, 0, 0, 0.1, 0.1, 0.1); halle(b, 22, 14, 12, dachrot); }, { y: 3 }); insel(b, -96, -182, 34, 18, 2.4, [0.05, 0.1, 0.03], [0.16, 0.14, 0.1]); for (let i = 0; i < 40; i++) b.haus("bunt", -260 + i * 17, -470 - (i % 2) * 14, 20 + b.zufall() * 16, 0, undefined, 0.8); b.stadt("tropen", 110, [18, 36], [[-3000, 3000, -500, 0]]); for (let i = 0; i < 46; i++) b.bei(-280 + i * 15, -446, () => b.kugel(8, 0, 7, 0, matt(0.035, 0.08, 0.025), 0.9)); b.stadt("hochhaus", 5, [90, 200], [[-3000, 3000, -900, 0]]);
    },
  },
  Jakarta: {
    bild: "Nationaldenkmal Monas",
    grund: "platz",
    pflaster: [0.38, 0.35, 0.31],
    baum: "palme",
    baue(b) {
      b.bei(42, -190, () => { b.quader(52, 3, 52, 0, 0, 0, marmor); b.zylinder(17, 9, 6, 0, 3, 0, marmor, 4); b.zylinder(9, 28, 9, 0, 8, 0, marmor, 4); b.zylinder(28, 28, 2.4, 0, 17, 0, marmor, 4); drehturm(b, 92, 4, (v) => [7.4 - 4.8 * v ** 0.6, 0.785], marmor, 0.3); b.zylinder(3, 9, 4, 0, 90, 0, marmor, 4); b.quader(11, 2.4, 11, 0, 94, 0, marmor); b.profil([[1.6, 0], [4.2, 3], [4, 6.4], [2, 11], [0, 16]], 0, 96, 0, { farbe: [0.5, 0.33, 0.05], art: "licht" }, 14); }); b.stadt("hochhaus", 90, [70, 230], [[-3000, 3000, -430, 0]]); b.bei(-60, -330, () => { b.quader(50, 16, 40, 0, 0, 0, weiss); kuppel(b, 18, 0, 16, 0, 3, weiss, weiss, 0.9); b.zylinder(3, 2, 66, 34, 0, 0, stahl, 12); b.zylinder(1.6, 0.05, 20, 34, 66, 0, stahl, 8); }); b.stadt("tropen", 60, [10, 20], [[-3000, 3000, -400, 0]]);
    },
  },
  "Bandar Seri Begawan": {
    bild: "Omar-Ali-Saifuddien-Moschee mit Steinboot",
    wasser: "gruen",
    baum: "palme",
    baue(b) {
      b.bei(140, -500, () => { moschee(b, 58, 22, 17, weiss, blattgold, [], { spitz: 1.05 }); for (const x of [-27, 27]) for (const z of [-21, 21]) { b.zylinder(4, 3.6, 30, x, 0, z, weiss, 8); kuppel(b, 4, x, 30, z, 1.4, weiss, blattgold, 1.1); } b.quader(9, 60, 9, 42, 0, 6, marmor); b.zylinder(4.4, 4, 9, 42, 60, 6, marmor, 8); kuppel(b, 4.6, 42, 69, 6, 1, marmor, blattgold, 1.1); }, { mass: 1.35 }); b.bei(-10, -360, () => { b.fuege(b.scheibe([[-42, 7], [-34, -2], [34, -2], [44, 9], [40, 5], [-36, 4]], 13), marmor); for (const x of [-22, 0, 22]) { for (const p of [-6, 6]) for (const z of [-4, 4]) b.zylinder(0.6, 0.5, 9, x + p, 4, z, weiss, 8); b.pyramide(17, x ? 6 : 10, 12, x, 13, 0, blattgold, 0.15); } b.balken([-34, 3, 0], [-62, 14, 0], 0.01, weiss); }, { y: 0, mass: 1.15 }); for (let i = 0; i < 30; i++) stelzenhaus(b, 260 + (i % 10) * 17, -390 - Math.floor(i / 10) * 18, 11, { farbe: ([[0.4, 0.2, 0.12], [0.16, 0.34, 0.4], [0.46, 0.4, 0.26], [0.2, 0.36, 0.2]] as Farbe[])[i % 4], art: "matt" }, matt(0.25, 0.24, 0.24), 0); b.stadt("tropen", 60, [10, 24], [[40, 240, -640, -400]]); b.berg(-400, -1500, 1200, 400, 170, huegel, () => palmgruen); palmen(b, 26, [-200, 90, -470, -445], 1, 18);
    },
  },
  Manila: {
    bild: "Kathedrale und Jeepneys in Intramuros",
    grund: "platz",
    pflaster: [0.27, 0.25, 0.23],
    baum: "palme",
    baue(b) {
      const s = strahler(0.42, 0.37, 0.29); b.bei(48, -165, () => { b.quader(40, 26, 60, 0, 0, -22, s); b.dach(41, 9, 60, 0, 26, -22, schiefer); b.quader(42, 24, 6, 0, 0, 10, s); b.bogenwand(40, 14, 3, 0, 0, 14, s, 3, 7, 11); b.fuege(b.scheibe([[-14, 0], [14, 0], [9, 9], [0, 13], [-9, 9]], 5).translate(0, 24, 10), s); b.fuege(b.scheibe(Array.from({ length: 24 }, (_, i): [number, number] => [Math.cos(i * 0.2618) * 4, Math.sin(i * 0.2618) * 4]), 0.4).translate(0, 20, 14), glas(0.2, 0.16, 0.3)); kuppel(b, 10, 0, 32, -34, 9, s, kupferdach, 1); b.quader(12, 40, 12, 27, 0, 6, s); b.bogenwand(12, 9, 12, 27, 40, 6, s, 1, 5, 7); b.pyramide(13, 6, 13, 27, 49, 6, dachrot, 0.2); }, { mass: 1.15 }); for (const [x, z, i] of [[-14, -66, 0], [16, -84, 1], [44, -72, 2]]) b.bei(x, z, () => { const f = ([[0.48, 0.1, 0.06], [0.08, 0.25, 0.45], [0.5, 0.36, 0.05]] as Farbe[])[i]; b.quader(7.6, 1.2, 2.2, 0, 0.7, 0, matt(...f)); b.quader(5.4, 1.1, 2.1, -1, 1.9, 0, glas(0.05, 0.06, 0.07)); b.quader(6, 0.35, 2.4, -1, 3, 0, stahl); b.quader(6, 0.3, 2.3, -1, 1.7, 0, matt(...([[0.5, 0.4, 0.05], [0.5, 0.48, 0.44], [0.06, 0.3, 0.4]] as Farbe[])[i])); for (const px of [-2.6, 2.4]) for (const pz of [-1, 1]) b.fuege(b.scheibe(Array.from({ length: 12 }, (_, k): [number, number] => [Math.cos(k * 0.5236) * 0.6, 0.6 + Math.sin(k * 0.5236) * 0.6]), 0.3).translate(px, 0, pz), matt(0.02, 0.02, 0.02)); }, { mass: 1.2, dreh: 0.15 * i }); b.stadt("hochhaus", 50, [60, 200], [[-3000, 3000, -480, 0]]); b.stadt("tropen", 80, [9, 20]);
    },
  },
};

const kupferdach = strahler(0.13, 0.29, 0.23);
