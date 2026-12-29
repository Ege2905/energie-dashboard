/** Städte in Europa. Die ersten Weltstädte stehen in `welt.ts`, die deutschen in `deutschland.ts`. */
import {
  beton, dachrot, fenster, glas, glasblau, gold, haengebruecke, kirche, kupfer, kuppel, licht, marmor, matt, putz, rot,
  saeulen, sandstein, schiefer, stahl, stein, strahler, ziegel, type Bau,
} from "./bau.ts";
import type { Bauplan } from "./index.ts";
import {
  bogenbruecke, boot, gipfel, holz, huegel, insel, kurve, mauer, minarett, palast, platte,
  reiter, statue, steinbruecke, triumphbogen, uhr, uhrturm, wehrturm, zwiebel, type Punkt, kreis,
} from "./teile.ts";

const weiss = strahler(0.7, 0.69, 0.65);

export const europa: Record<string, Bauplan> = {
  Dublin: {
    bild: "Samuel-Beckett-Brücke und Ha’penny Bridge",
    wasser: "braun",
    baum: null,
    baue(b) {
      b.bei(140, -420, () => {
        b.quader(150, 3, 18, 0, 8, 0, weiss);
        const mast = (t: number): Punkt => [-30 + 34 * t * t - 26 * t, 6 + 62 * t, 0];
        kurve(b, mast, 12, 2, weiss, 8);
        for (let i = 0; i < 25; i++) b.balken(mast(0.25 + i * 0.031), [-24 + i * 3.9, 10, 0], 0.16, weiss, 3);
        for (let i = 0; i < 6; i++) b.balken(mast(0.6 + i * 0.07), [-70, 10, i * 2 - 5], 0.2, weiss, 3);
      }, { y: 0, mass: 1.25, dreh: 0.12 });
      b.bei(-40, -330, () => { for (const z of [-2, 2]) kurve(b, (t) => [(t - 0.5) * 64, 1 + 9 * Math.sin(t * Math.PI) ** 0.7, z], 18, 0.6, weiss); for (const x of [-1, 0, 1]) { kurve(b, (t) => [x * 20 - 2 + t * 4, 12.5 - Math.abs(x) * 3 + Math.sin(t * Math.PI) * 2, 0], 6, 0.16, weiss); } }, { y: 0, mass: 1.2 });
      for (const [x0, x1] of [[-260, 60], [200, 360]]) b.zeile("buntdach", x0, x1, -455, [13, 19]);
      b.bei(300, -560, () => { b.zylinder(20, 27, 42, 0, 0, 0, glas(0.14, 0.18, 0.2), 28); });
      b.stadt("ziegelrot", 170, [12, 20], [[-3000, 3000, -480, 0]]);
    },
  },
  Madrid: {
    bild: "Puerta de Alcalá und Palacio de Cibeles",
    grund: "platz",
    pflaster: [0.22, 0.2, 0.18],
    baum: "laub",
    baue(b) {
      b.bei(32, -135, () => {
        b.bogenwand(38, 13, 10, 0, 0, 0, stein, 3, 6.5, 10.5); for (const x of [-22, 22]) b.quader(6, 11, 9, x, 0, 0, stein);
        for (let i = 0; i < 6; i++) b.zylinder(0.8, 0.7, 12, -19 + i * 7.6, 0, 5.6, marmor, 12); b.quader(52, 1.6, 11, 0, 13, 0, stein); b.quader(14, 6, 9, 0, 14.6, 0, stein); platte(b, [[-8, 0], [8, 0], [0, 3.4]], 9, 0, 20.6, 0, stein);
      }, { mass: 1.35, dreh: -0.1 });
      b.bei(120, -290, () => {
        const w = fenster(0.6, 0.57, 0.5); b.quader(90, 34, 40, 0, 0, 0, w); b.quader(30, 58, 30, 0, 0, 4, w); uhr(b, 4.5, 0, 48, 19.3);
        for (const [x, z, h] of [[-15, 18, 66], [15, 18, 66], [-45, 18, 48], [45, 18, 48], [-15, -10, 60], [15, -10, 60]]) { b.zylinder(4, 3.4, h, x, 0, z, weiss, 8); b.zylinder(3.6, 0.2, 12, x, h, z, weiss, 8); } b.pyramide(22, 14, 22, 0, 58, 4, schiefer, 0.4);
      }, { dreh: -0.2 });
      b.stadt("ziegeldach", 190, [16, 26]); for (const [x, s] of [[-140, 1], [-80, -1]]) b.bei(x, -900, () => b.fuege(b.scheibe([[-17, 0], [17, 0], [17 + s * 30, 114], [-17 + s * 30, 114]], 34), glas(0.12, 0.14, 0.16))); // Schiefe Türme
    },
  },
  Valletta: {
    bild: "Festungsstadt mit Karmelitenkuppel",
    wasser: "blau",
    boden: "trocken",
    baum: null,
    baue(b) {
      const g = strahler(0.56, 0.43, 0.25);
      b.bei(110, -470, () => { for (const [x0, x1, h] of [[-190, -60, 26], [-60, 80, 32], [80, 210, 24]]) { b.fuege(b.scheibe([[x0, -4], [x1, -4], [x1 - 4, h], [x0 + 4, h]], 26), g); } for (const x of [-60, 80, 206]) { b.pyramide(30, h2(x), 40, x, -4, 6, g, 0.8); kuppel(b, 3, x, h2(x) - 2, 14, 5, g, g, 0.9); } b.bogenwand(80, 15, 4, -6, 32, -2, g, 8, 6, 12); });
      for (let r = 0; r < 4; r++) for (let i = 0; i < 24; i++) b.haus("sand", -90 + i * 17 + r * 5, -505 - r * 24, 14 + b.zufall() * 9, 0, 26 + r * 7);
      b.bei(140, -560, () => { b.zylinder(17, 17, 22, 0, 0, 0, g, 24); kuppel(b, 16, 0, 22, 0, 8, g, strahler(0.5, 0.4, 0.26), 1.4); b.quader(9, 46, 9, 30, 0, 4, g); b.zylinder(5, 0.2, 34, 30, 46, 4, g, 8); }, { y: 40 });
      for (const [x, z, f] of [[20, -150, 0], [60, -210, 1], [-30, -240, 2]]) boot(b, x, z, "fischer", [[0.6, 0.45, 0.05], [0.05, 0.25, 0.5], [0.5, 0.08, 0.06]][f] as [number, number, number], 1.3);
    },
  },
  Luxemburg: {
    bild: "Adolphe-Brücke und Bockfelsen",
    grund: "land",
    boden: "saftig",
    baum: "laub",
    baue(b) {
      b.bei(48, -230, () => { b.bogenwand(88, 48, 8, 0, 0, 5, sandstein, 1, 80, 42); b.bogenwand(88, 48, 8, 0, 0, -9, sandstein, 1, 80, 42); for (const s of [-1, 1]) b.bogenwand(44, 48, 22, s * 66, 0, -2, sandstein, 2, 17, 42); b.quader(230, 2.4, 26, 0, 48, -2, sandstein); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) if (i > 4) b.quader(2, 48 - 42 * Math.sqrt(Math.max(0, 1 - (i * 4.6 / 41) ** 2)), 8, s * i * 4.6, 42 * Math.sqrt(Math.max(0, 1 - (i * 4.6 / 41) ** 2)), 5, sandstein); });
      b.berg(-100, -360, 170, 80, 46, (r) => (r < 0.75 ? 1 : Math.max(0, 1 - ((r - 0.75) / 0.25) ** 0.6)), (y) => (y > 5 ? [0.3, 0.24, 0.17] : [0.05, 0.09, 0.03])); b.berg(260, -360, 180, 90, 47, (r) => (r < 0.75 ? 1 : Math.max(0, 1 - ((r - 0.75) / 0.25) ** 0.6)), () => [0.06, 0.1, 0.035]);
      b.viertel("asia", 26, [9, 14], [-210, -10, -380, -340], 44); b.viertel("asia", 26, [12, 18], [160, 370, -390, -340], 45); b.bei(-60, -365, () => { for (const x of [-14, 0, 14]) { b.quader(8, 26, 8, x, 0, 0, stein); b.zylinder(4.5, 0.2, 40, x, 26, 0, schiefer, 8); } }, { y: 45 });
      b.stadt("asia", 90, [10, 16], [[-300, 500, -520, -100]]); b.quader(30, 0.1, 130, 48, 4.1, -200, glasblau);
    },
  },
  Brüssel: {
    bild: "Atomium",
    grund: "land",
    boden: "saftig",
    baum: "laub",
    baue(b) {
      b.bei(48, -175, () => {
        const s = glas(0.42, 0.44, 0.47); const [e, h] = [30, 52]; const c = Math.PI / 4;
        const ecken: Punkt[] = [[0, 9, 0], [0, h * 1.73 + 9, 0], ...[0, 1, 2].map((i): Punkt => [Math.sin(c + i * 2.094) * e * 0.82, 9 + e, Math.cos(c + i * 2.094) * e * 0.82]), ...[0, 1, 2].map((i): Punkt => [Math.sin(c + 1.047 + i * 2.094) * e * 0.82, 9 + e * 2, Math.cos(c + 1.047 + i * 2.094) * e * 0.82]), [0, 9 + e * 1.5, 0]];
        ecken[1] = [0, 9 + e * 3, 0]; for (const p of ecken) b.kugel(9, ...p, s);
        for (let i = 0; i < 9; i++) for (let k = i + 1; k < 9; k++) { const d = Math.hypot(...ecken[i].map((q, j) => q - ecken[k][j])); if (d < 47 ) b.balken(ecken[i], ecken[k], 1.6, s, 8); }
        for (let i = 0; i < 3; i++) b.balken(ecken[2 + i], [ecken[2 + i][0] * 1.25, 0, ecken[2 + i][2] * 1.25], 1.1, stahl); b.zylinder(12, 12, 3, 0, 0, 0, beton);
      }, { mass: 0.92 });
      b.stadt("altstadt", 140, [10, 18]);
    },
  },
  Bern: {
    bild: "Bundeshaus über der Aare",
    wasser: "tuerkis",
    baum: "laub",
    berge: 0.6,
    baue(b) {
      b.berg(120, -590, 560, 150, 40, (r) => (r < 0.75 ? 1 : Math.max(0, 1 - ((r - 0.75) / 0.25))), () => [0.045, 0.085, 0.03]);
      b.bei(150, -530, () => { const w: [number, number, number] = [0.36, 0.37, 0.31]; palast(b, 66, 26, 30, w, schiefer, { mitte: 0.4, hoeher: 1.1 }); kuppel(b, 13, 0, 28, 0, 9, stein, kupfer, 1.05); for (const x of [-82, 82]) b.teil(x, 0, 0, () => palast(b, 78, 22, 26, w, schiefer, { mitte: 0.2, saeulenzahl: 0 })); }, { y: 38, mass: 1.05 });
      b.bei(-50, -560, () => { b.quader(13, 60, 13, 0, 0, 0, stein); b.zylinder(6.5, 5.5, 14, 0, 60, 0, stein, 8); b.zylinder(5.5, 0.2, 30, 0, 74, 0, stein, 8); b.quader(26, 22, 64, 0, 0, -36, stein); b.dach(26, 14, 64, 0, 22, -36, dachrot); }, { y: 38 });
      b.bei(20, -350, () => bogenbruecke(b, 150, 34, 38, strahler(0.2, 0.26, 0.24), 4), { y: 0 }); b.viertel("altstadt", 90, [12, 17], [-300, 480, -660, -590], 38);
    },
  },
  Budapest: {
    bild: "Parlament und Kettenbrücke",
    wasser: "blau",
    baum: null,
    baue(b) {
      const w = strahler(0.56, 0.5, 0.39);
      b.bei(165, -470, () => { b.quader(230, 24, 44, 0, 0, 0, { ...w, art: "fenster" }); b.dach(228, 13, 34, 0, 24, 0, matt(0.2, 0.08, 0.06), true); for (let i = 0; i < 25; i++) { b.quader(1.8, 28, 2, -114 + i * 9.5, 0, 23, w); b.pyramide(1.8, 7, 1.8, -114 + i * 9.5, 28, 23, w); } b.zylinder(17, 17, 40, 0, 0, 0, w, 16); b.profil(Array.from({ length: 9 }, (_, i): [number, number] => [15 * Math.cos(i * 0.185), 24 * Math.sin(i * 0.19)]), 0, 40, 0, matt(0.24, 0.09, 0.06), 16); for (let i = 0; i < 16; i++) b.zylinder(1, 0.1, 13, Math.cos(i * 0.3927) * 17, 38, Math.sin(i * 0.3927) * 17, w, 5); b.zylinder(3, 0.2, 32, 0, 63, 0, w, 8); for (const x of [-34, 34, -112, 112]) for (const z of [-19, 19]) { b.quader(5, 36, 5, x, 0, z, w); b.zylinder(2.8, 0.1, 20, x, 36, z, w, 8); } });
      b.bei(-80, -400, () => { haengebruecke(b, 190, 48, 15, strahler(0.4, 0.36, 0.29), stahl); for (const x of [-95, 95]) b.bogenwand(24, 42, 13, x, -4, 0, strahler(0.4, 0.36, 0.29), 1, 9, 34); }, { y: 0, dreh: 0.35 });
      b.stadt("hell", 260, [16, 24], [[30, 300, -540, -400]]);
    },
  },
  Bratislava: {
    bild: "Burg und UFO-Brücke",
    wasser: "braun",
    baum: "laub",
    baue(b) {
      b.berg(200, -640, 220, 140, 82, (r) => Math.max(0, 1 - r ** 2) ** 0.8, () => [0.055, 0.09, 0.035]);
      b.bei(200, -620, () => { b.quader(66, 30, 52, 0, 0, 0, fenster(0.7, 0.68, 0.62)); b.pyramide(67, 12, 53, 0, 30, 0, matt(0.36, 0.13, 0.07), 0.72); for (const x of [-32, 32]) for (const z of [-25, 25]) { b.quader(11, 40, 11, x, 0, z, weiss); b.pyramide(12, 13, 12, x, 40, z, matt(0.36, 0.13, 0.07), 0.12); } }, { y: 76, mass: 1.15, dreh: 0.3 });
      b.bei(20, -420, () => { b.quader(330, 4, 20, 0, 14, 0, stahl); for (const z of [-8, 8]) b.balken([70, 0, z], [92, 84, z * 0.7], 2.2, stahl); b.zylinder(6, 17, 5, 92, 84, 0, stahl, 28); b.zylinder(17, 13, 5, 92, 89, 0, glasblau, 28); for (const x of [-80, -30, 20]) b.balken([90, 82, 0], [x, 16, 0], 0.5, stahl); b.balken([92, 82, 0], [160, 16, 0], 0.7, stahl); }, { y: 0, dreh: 0.2 }); b.bei(110, -500, () => kirche(b, { turm: 82, tuerme: 1, breite: 12, schiff: [52, 28], helm: "spitz", helmhoehe: 34, wand: stein, haube: kupfer, dach: dachrot })); b.stadt("ziegeldach", 200, [11, 18], [[90, 300, -760, -540]]);
    },
  },
  Ljubljana: {
    bild: "Drachenbrücke und Burg",
    wasser: "gruen",
    baum: "laub",
    baue(b) {
      b.berg(160, -640, 220, 130, 92, huegel, () => [0.04, 0.08, 0.025]); b.bei(160, -625, () => { mauer(b, [-46, 10], [46, 10], 14, stein); wehrturm(b, 10, 0, 6, 36, putz, { rund: false, dach: dachrot }); wehrturm(b, -44, 8, 9, 19, stein, { dach: dachrot, dachhoehe: 9 }); b.quader(60, 17, 14, -4, 0, -6, fenster(0.55, 0.5, 0.42)); b.dach(61, 7, 15, -4, 17, -6, dachrot, true); }, { y: 86, mass: 1.25 });
      const gruenspan = strahler(0.14, 0.36, 0.28); b.bei(60, -120, () => { b.bogenwand(66, 9.5, 14, 0, -4, 0, beton, 1, 52, 8); b.quader(80, 1, 15, 0, 5.4, 0, beton); for (const x of [-34, 34]) for (const z of [-6.5, 6.5]) { b.quader(4, 6.5, 3.4, x, 4, z, beton); b.teil(x, 10.5, z, () => { const s = x < 0 ? 1 : -1; b.kugel(1.5, 0, 1.4, 0, gruenspan, 1.1); kurve(b, (t) => [s * (0.6 + 2 * t), 2 + 2.6 * Math.sin(t * 2), 0], 6, 0.5, gruenspan); b.kugel(0.75, s * 2.8, 4.4, 0, gruenspan, 0.8); kurve(b, (t) => [-s * (0.8 + 3 * t), 0.8 + Math.sin(t * 5) * 0.6, 0], 7, 0.35, gruenspan); for (const w of [-1, 1]) platte(b, [[0, 0], [-s * 3.4, 3.6], [-s * 2.4, 1.6], [-s * 3.6, 0.8]], 0.2, 0, 2, w * 0.8, gruenspan, w * 0.4); }); } }, { y: 0, dreh: 0.18 }); b.stadt("ziegeldach", 210, [12, 18], [[80, 240, -760, -540]]);
    },
  },
  Zagreb: {
    bild: "Markuskirche mit buntem Dach",
    grund: "platz",
    pflaster: [0.24, 0.22, 0.2],
    baum: "laub",
    baue(b) {
      b.bei(48, -135, () => { b.quader(20, 13, 34, 0, 0, 0, putz); for (let i = 0; i < 5; i++) b.quader(20.3, 7, 1.8, 0, 4, -13 + i * 6.4, matt(0.08, 0.06, 0.05)); const rauten = (y: number, x: number): [number, number, number] => ((Math.floor(x * 0.5 + 50) + Math.floor(y * 0.7 + 50)) % 3 === 0 ? [0.5, 0.06, 0.04] : (Math.floor(x * 0.5 + 50) + Math.floor(y * 0.7 + 50)) % 3 === 1 ? [0.62, 0.6, 0.55] : [0.05, 0.12, 0.35]); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) for (let k = 0; k < 14; k++) b.balken([s * (11 - i * 1.22), 13 + i * 1.5, -16 + k * 2.5], [s * (9.9 - i * 1.22), 14.4 + i * 1.5, -16 + k * 2.5], 1.15, { farbe: rauten(i * 1.43, k * 2), art: "strahler" }, 4); b.quader(7, 22, 7, -9, 0, 16, putz); b.profil([[4.4, 0], [4.8, 3], [2, 6], [2, 9], [0, 13]], -9, 22, 16, schiefer, 10); b.quader(5, 7, 0.6, 3, 0, 17.2, holz); }, { dreh: 0.95, mass: 1.2 });
      b.bei(190, -420, () => { for (const x of [-12, 12]) { b.quader(12, 62, 12, x, 0, 0, stein); b.zylinder(6.5, 0.2, 44, x, 62, 0, stein, 8); } b.quader(32, 34, 66, 0, 0, -36, stein); b.dach(33, 16, 66, 0, 34, -36, dachrot); }); b.stadt("ziegeldach", 170, [10, 15]);
    },
  },
  Sarajevo: {
    bild: "Sebilj-Brunnen in der Baščaršija",
    grund: "platz",
    pflaster: [0.27, 0.25, 0.23],
    baum: "laub",
    berge: 0.35,
    baue(b) {
      b.bei(27, -88, () => { b.zylinder(6.4, 6, 1.4, 0, 0, 0, stein, 8); b.zylinder(4, 4, 7, 0, 1.4, 0, holz, 8); for (let i = 0; i < 8; i++) b.teil(0, 1.4, 0, () => { b.quader(2, 4, 0.2, 0, 1.8, 3.8, matt(0.3, 0.2, 0.1)); b.zylinder(0.2, 0.2, 7, 1.6, 0, 3.9, holz, 6); }, i * 0.785); b.zylinder(6.6, 6.2, 0.5, 0, 8.2, 0, holz, 8); b.profil([[6.4, 0], [4, 1.4], [3, 3.6], [1.6, 5], [0, 5.6]], 0, 8.6, 0, kupfer, 8); b.zylinder(0.15, 0.05, 2, 0, 14, 0, gold, 6); }, { mass: 1.35 });
      b.hangstadt("ziegeldach", 110, [7, 11], { x: 330, z: -520, rx: 320, rz: 260, h: 130 }); b.hangstadt("ziegeldach", 100, [7, 11], { x: -330, z: -560, rx: 330, rz: 260, h: 150 });
      for (const [x, z] of [[82, -190], [-34, -210]]) b.bei(x, z, () => { b.quader(20, 11, 20, 0, 0, 0, stein); kuppel(b, 9, 0, 11, 0, 3, stein, strahler(0.3, 0.33, 0.34), 0.85); minarett(b, 14, 8, 42, putz); }); b.zeile("asia", -90, 2, -135, [6, 8], 9); b.zeile("asia", 58, 170, -140, [6, 8], 9);
    },
  },
  Belgrad: {
    bild: "Dom des Heiligen Sava",
    grund: "platz",
    pflaster: [0.32, 0.31, 0.29],
    baum: "laub",
    baue(b) {
      b.bei(52, -200, () => { b.quader(70, 26, 60, 0, 0, 0, weiss); b.quader(46, 38, 46, 0, 0, 0, weiss); for (const [x, z] of [[0, 30], [-35, 0], [35, 0]]) { kuppel(b, 13, x, 24, z, 1, weiss, kupfer, 1); } b.bogenwand(24, 26, 4, 0, 0, 38, weiss, 3, 5, 16); for (const x of [-29, -20, 20, 29]) for (const y of [5, 15]) b.quader(3, 6, 0.6, x, y, 30.2, matt(0.05, 0.06, 0.07)); b.zylinder(19, 19, 14, 0, 38, 0, weiss, 28); for (let i = 0; i < 20; i++) b.teil(0, 41, 0, () => b.quader(2, 9, 0.5, 0, 0, 18.9, matt(0.05, 0.06, 0.07)), i * 0.314); kuppel(b, 19, 0, 52, 0, 1, weiss, kupfer, 1); for (const x of [-26, 26]) for (const z of [-24, 24]) { b.quader(8, 40, 8, x, 0, z, weiss); kuppel(b, 4.4, x, 40, z, 5, weiss, kupfer, 1.1); b.quader(0.4, 5, 0.4, x, 51, z, gold); } b.quader(0.9, 12, 0.9, 0, 74, 0, gold); b.quader(6, 0.9, 0.9, 0, 80, 0, gold); }, { dreh: -0.3, mass: 1.05 });
      b.stadt("ziegeldach", 150, [12, 26]);
    },
  },
  Podgorica: {
    bild: "Millennium-Brücke über die Morača",
    wasser: "tuerkis",
    boden: "trocken",
    baum: "zypresse",
    berge: 0.45,
    baue(b) {
      b.bei(90, -440, () => { b.quader(330, 3.4, 20, 0, 18, 0, weiss); b.balken([-40, 0, 0], [22, 72, 0], 3, weiss, 10); for (let i = 0; i < 12; i++) for (const z of [-8, 8]) b.balken([-40 + 62 * (0.42 + i * 0.05), 72 * (0.42 + i * 0.05), 0], [30 + i * 11, 20, z], 0.24, weiss, 3); for (let i = 0; i < 9; i++) b.balken([-40 + 62 * (0.5 + i * 0.055), 72 * (0.5 + i * 0.055), 0], [-78 - i * 3, 20, i % 2 ? 7 : -7], 0.24, weiss, 3); }, { y: 0, dreh: 0.12, mass: 1.15 });
      b.bei(240, -600, () => { b.quader(36, 24, 30, 0, 0, 0, stein); for (const x of [-15, 15]) { b.quader(8, 38, 8, x, 0, 13, stein); kuppel(b, 4, x, 38, 13, 4, stein, gold); } kuppel(b, 9, 0, 24, 0, 10, stein, gold, 1); }, { mass: 1.3 }); gipfel(b, [[-300, -2300, 900, 420], [500, -2500, 1100, 520]], [0.29, 0.28, 0.24]); b.stadt("ziegeldach", 170, [10, 30], [[200, 290, -680, -400]]);
    },
  },
  Pristina: {
    bild: "Nationalbibliothek mit 99 Kuppeln",
    grund: "land",
    boden: "wiese",
    baum: "laub",
    baue(b) {
      b.bei(46, -150, () => { for (let i = 0; i < 7; i++) for (let k = 0; k < 4; k++) { const h = 9 + ((i * 5 + k * 3) % 4) * 4; b.quader(11, h, 11, -36 + i * 12, 0, 12 - k * 12, fenster(0.42, 0.4, 0.36)); kuppel(b, 4.6, -36 + i * 12, h, 12 - k * 12, 0.6, weiss, glas(0.45, 0.46, 0.46), 0.95); for (let n = 0; n < 9; n++) b.quader(0.35, h, 0.35, -41 + i * 12 + n * 1.25, 0, 17.9 - k * 12, stahl); } b.quader(24, 26, 20, 0, 0, -8, fenster(0.42, 0.4, 0.36)); kuppel(b, 9, 0, 26, -8, 1, weiss, glas(0.45, 0.46, 0.46), 1); }, { dreh: -0.3, mass: 1.15 });
      b.bei(-46, -170, () => { b.quader(14, 16, 26, 0, 0, 0, ziegel); b.dach(15, 6, 27, 0, 16, 0, schiefer); }); b.stadt("ziegeldach", 170, [12, 34]);
    },
  },
  Skopje: {
    bild: "Steinerne Brücke und Reiterdenkmal",
    wasser: "braun",
    baum: "laub",
    baue(b) {
      b.bei(110, -345, () => steinbruecke(b, 9, 25, 14, sandstein), { y: 0, dreh: 0.08 }); b.bei(150, -450, () => { for (let i = 0; i < 3; i++) b.zylinder(17 - i * 3, 17 - i * 3, 2, 0, i * 2, 0, marmor, 28); b.zylinder(4, 3.6, 26, 0, 6, 0, marmor, 20); for (const y of [12, 20, 28]) b.zylinder(4.6, 4.6, 1.4, 0, y, 0, strahler(0.3, 0.18, 0.08), 20); b.teil(0, 32, 0, () => reiter(b, 17, strahler(0.3, 0.18, 0.08)), -0.4); }, { mass: 1.35 }); for (const [x, w] of [[250, 90], [30, 90]]) b.bei(x, -470, () => { palast(b, w, 26, 24, [0.6, 0.57, 0.5], null, { mitte: 0.24, saeulenzahl: 8 }); if (x > 100) kuppel(b, 9, 0, 30, 0, 6, weiss, strahler(0.3, 0.33, 0.35)); }, { mass: 1.1 }); b.berg(-300, -1700, 900, 420, 340, huegel, () => [0.06, 0.09, 0.04]); b.bei(-300, -1700, () => { for (let i = 0; i < 4; i++) b.balken([i % 2 ? 6 : -6, 0, i < 2 ? 6 : -6], [0, 60, 0], 1.6, stahl); b.quader(4, 66, 4, 0, 0, 0, stahl); b.quader(42, 4, 4, 0, 44, 0, stahl); }, { y: 335, mass: 1.6 }); b.stadt("ziegeldach", 160, [10, 24], [[-30, 310, -560, -400]]);
    },
  },
  Tirana: {
    bild: "Skanderbeg-Platz und Pyramide",
    grund: "platz",
    pflaster: [0.38, 0.32, 0.27],
    baum: "laub",
    berge: 0.3,
    baue(b) {
      b.bei(18, -95, () => { b.quader(10, 5, 5, 0, 0, 0, stein); b.teil(0, 5, 0, () => reiter(b, 11, strahler(0.16, 0.12, 0.08))); }, { dreh: 0.25 }); b.bei(72, -185, () => { for (let i = 0; i < 12; i++) b.teil(0, 0, 0, () => { b.balken([0, 24, 4], [0, 0, 36], 1.8, weiss, 4); for (let k = 0; k < 8; k++) b.quader(8 - k * 0.4, 0.6, 3, 0, 1.8 + k * 2.8, 32 - k * 3.6, beton); }, i * 0.5236); b.zylinder(33, 3, 24, 0, 0, 0, glas(0.1, 0.13, 0.15), 12); for (const [x, z, f] of [[-30, 26, rot], [36, 20, strahler(0.6, 0.42, 0.05)], [20, 36, strahler(0.05, 0.25, 0.45)]] as const) b.quader(6, 6, 6, x, 0, z, f); }, { mass: 1.05 }); b.bei(-36, -160, () => { b.quader(20, 9, 20, 0, 0, 0, strahler(0.5, 0.38, 0.24)); kuppel(b, 8, 0, 9, 0, 3, putz, strahler(0.4, 0.2, 0.12), 0.9); minarett(b, 13, 6, 34, putz); b.teil(28, 0, 4, () => uhrturm(b, 32, 6, sandstein, dachrot)); }); b.stadt("bunt", 170, [14, 32]);
    },
  },
  Sofia: {
    bild: "Alexander-Newski-Kathedrale",
    grund: "platz",
    pflaster: [0.42, 0.33, 0.13],
    baum: "laub",
    berge: 0.4,
    baue(b) {
      b.bei(50, -175, () => { const [g, kp] = [strahler(0.62, 0.4, 0.09), strahler(0.16, 0.34, 0.28)]; b.quader(56, 17, 70, 0, 0, -10, putz); for (const x of [-20, 20]) b.quader(16, 22, 54, x, 0, -10, putz); b.quader(30, 28, 40, 0, 0, -10, putz); kuppel(b, 13, 0, 28, -10, 9, putz, g, 0.8); for (const [x, z, y] of [[-19, 6, 22], [19, 6, 22], [-19, -30, 22], [19, -30, 22]]) kuppel(b, 6, x, y, z, 5, putz, kp, 0.8); b.quader(20, 38, 14, 0, 0, 24, putz); b.bogenwand(12, 9, 12, 0, 38, 24, putz, 2, 3.4, 7); kuppel(b, 6.4, 0, 47, 24, 3, putz, g, 1); b.bogenwand(58, 9, 4, 0, 0, 33, putz, 7, 5, 7); for (let i = 0; i < 9; i++) b.quader(2.4, 6, 0.5, -24 + i * 6, 10, 25.4, matt(0.06, 0.05, 0.04)); }, { dreh: -0.4, mass: 1.15 }); gipfel(b, [[-200, -3000, 1700, 640]], [0.1, 0.12, 0.1], 470); b.stadt("ziegeldach", 170, [14, 24]);
    },
  },
  Bukarest: {
    bild: "Parlamentspalast",
    grund: "platz",
    pflaster: [0.3, 0.3, 0.28],
    baum: "laub",
    baue(b) {
      b.bei(75, -290, () => { const f: [number, number, number] = [0.6, 0.56, 0.47]; for (const [w, h, t] of [[250, 24, 90], [200, 40, 76], [150, 56, 62], [96, 72, 50], [60, 84, 40]]) { b.quader(w, h, t, 0, 0, 0, { farbe: f, art: "fenster" }); b.quader(w + 2, 1.6, t + 2, 0, h, 0, putz); } b.bogenwand(96, 20, 4, 0, 0, 46, putz, 9, 7, 16); saeulen(b, 12, -44, 44, 24, 40, 14, 1.4, putz); for (const x of [-94, 94]) b.quader(20, 48, 80, x, 0, 0, { farbe: f, art: "fenster" }); }); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) b.bei(38 + s * 12 - i, -80 - i * 14, () => { b.balken([0, 0, 0], [0, 7, 0], 0.13, matt(0.05, 0.05, 0.05)); b.kugel(0.5, 0, 7.2, 0, licht(2, 1.7, 1.1)); }); b.bei(26, -150, () => { b.zylinder(13, 13, 1, 0, 0, 0, marmor, 32); for (let i = 0; i < 12; i++) kurve(b, (t) => [Math.cos(i * 0.5236) * t * 9, 1 + 9 * t * (1.6 - t * 1.5), Math.sin(i * 0.5236) * t * 9], 6, 0.2, licht(0.5, 0.55, 0.6), 4); }); b.stadt("hell", 170, [24, 38], [[-70, 220, -400, -200]]);
    },
  },
  Chișinău: {
    bild: "Triumphbogen und Kathedrale",
    grund: "platz",
    pflaster: [0.3, 0.27, 0.24],
    baum: "laub",
    baue(b) {
      b.bei(28, -100, () => { triumphbogen(b, 13, 15, 10, weiss); uhr(b, 1.5, 0, 13.5, 5.4); }, { mass: 1.25 }); b.bei(48, -185, () => { b.quader(36, 15, 36, 0, 0, 0, weiss); for (let d = 0; d < 4; d++) b.teil(0, 0, 0, () => { saeulen(b, 6, -11, 11, 0, 21, 13, 0.9, weiss); b.quader(26, 2.4, 6, 0, 13, 20, weiss); platte(b, [[-13, 0], [13, 0], [0, 5]], 5, 0, 15.4, 20, weiss); }, d * 1.5708); kuppel(b, 12, 0, 15, 0, 8, weiss, strahler(0.3, 0.33, 0.36), 0.9); b.quader(0.5, 5, 0.5, 0, 40, 0, gold); }, { mass: 1.1 }); b.bei(98, -170, () => { b.quader(9, 12, 9, 0, 0, 0, weiss); b.bogenwand(8, 11, 8, 0, 12, 0, weiss, 1, 4, 8); b.zylinder(3.4, 3.4, 7, 0, 23, 0, weiss, 14); kuppel(b, 3.6, 0, 30, 0, 1, weiss, strahler(0.3, 0.33, 0.36), 1); }, { mass: 1.2 }); b.stadt("tropen", 160, [9, 22]);
    },
  },
  Kyjiw: {
    bild: "Höhlenkloster und Mutter-Heimat-Statue",
    wasser: "blau",
    baum: "laub",
    baue(b) {
      b.berg(150, -680, 640, 200, 72, huegel, () => [0.045, 0.09, 0.03]); b.bei(250, -660, () => { b.pyramide(30, 38, 30, 0, 0, 0, stein, 0.5); b.teil(0, 38, 0, () => { statue(b, 58, stahl, "schwert"); b.quader(9, 13, 1.2, -13, 46, 2, stahl); b.balken([-8, 45, 0], [-13, 56, 2], 1.6, stahl); }); }, { y: 66, mass: 1.15 });
      const gr = strahler(0.12, 0.3, 0.2); for (const [x, h, m] of [[60, 20, 1.2], [110, 16, 0.9], [10, 15, 0.9], [160, 15, 0.8]]) b.bei(x, -620, () => { b.quader(26, h, 24, 0, 0, 0, weiss); for (const [dx, dz, r] of [[0, 0, 5.4], [-9, 8, 3.4], [9, 8, 3.4], [-9, -8, 3.4], [9, -8, 3.4]]) { b.zylinder(r, r, r * 1.8, dx, h, dz, weiss, 16); b.profil([[r, 0], [r * 1.2, r * 0.7], [r * 0.9, r * 1.5], [r * 0.3, r * 2.1], [r * 0.25, r * 2.8], [0, r * 3.5]], dx, h + r * 1.8, dz, dx || dz ? gr : gold, 18); } }, { y: 66, mass: m }); b.bei(84, -640, () => { for (const [r, y, h] of [[10, 0, 26], [8, 26, 18], [6, 44, 14], [4.6, 58, 12]]) { b.zylinder(r, r, h, 0, y, 0, weiss, 8); b.zylinder(r * 1.12, r * 1.12, 1.2, 0, y + h - 1.2, 0, weiss, 8); } b.profil([[4.6, 0], [5.2, 3], [2, 7], [1.6, 10], [0, 14]], 0, 70, 0, gold, 16); }, { y: 66, mass: 1.1 }); b.stadt("hell", 130, [14, 40], [[-3000, 3000, -900, 0]]);
    },
  },
  Minsk: {
    bild: "Nationalbibliothek, ein Kristall aus Glas",
    grund: "land",
    baum: "birke",
    baue(b) {
      b.bei(48, -175, () => { b.zylinder(38, 34, 9, 0, 0, 0, glas(0.18, 0.2, 0.22), 40); const r = 31; const g = glas(0.16, 0.24, 0.32); const c = r * 0.86; const e = r * 0.42; for (let i = 0; i < 8; i++) { const [w0, w1] = [i, i + 1].map((k) => (k + 0.5) * 0.7854); const p = (w: number, q: number, y: number): Punkt => [Math.cos(w) * q, 46 + y, Math.sin(w) * q]; const stufen: [number, number][] = [[e * 1.3, -c], [r, -e], [r, e], [e * 1.3, c]]; for (let k = 0; k < 3; k++) { const [[q0, y0], [q1, y1]] = [stufen[k], stufen[k + 1]]; b.flaeche(1, 1, (u, v) => { const [q, y] = [q0 + (q1 - q0) * v, y0 + (y1 - y0) * v]; const [a, d] = [p(w1, q, y), p(w0, q, y)]; return [a[0] + (d[0] - a[0]) * u, a[1], a[2] + (d[2] - a[2]) * u]; }, k === 1 ? g : glas(0.22, 0.3, 0.37)); b.balken(p(w0, q0, y0), p(w0, q1, y1), 0.5, licht(0.25, 0.45, 0.8), 4); } } b.zylinder(e * 1.3, e * 1.3, 0.5, 0, 46 + c, 0, stahl, 8); b.zylinder(13, 13, 12, 0, 8, 0, beton, 12); }, { mass: 1.05 }); b.stadt("hell", 170, [24, 55]);
    },
  },
  Vilnius: {
    bild: "Kathedrale und Gediminas-Turm",
    grund: "platz",
    pflaster: [0.34, 0.31, 0.29],
    baum: "laub",
    baue(b) {
      b.bei(50, -155, () => { b.quader(34, 15, 58, 0, 0, -14, weiss); tempelvorn(b, 34, 19, 6); b.dach(35, 6, 58, 0, 15, -14, strahler(0.3, 0.33, 0.35)); for (const [x, y] of [[0, 24.5], [-15, 19], [15, 19]]) b.teil(x, y, 16, () => statue(b, 5, weiss)); }, { mass: 1.15, dreh: -0.25 }); b.bei(-10, -145, () => { b.zylinder(7, 6.6, 18, 0, 0, 0, weiss, 20); b.zylinder(6, 5.6, 12, 0, 18, 0, weiss, 8); b.zylinder(5, 4.6, 9, 0, 30, 0, weiss, 8); uhr(b, 1.8, 0, 35, 4.9); b.profil([[5, 0], [4, 3], [1.4, 5], [1.4, 8], [0, 14]], 0, 39, 0, strahler(0.28, 0.22, 0.16), 12); }, { mass: 1.15 }); b.berg(130, -330, 130, 90, 50, huegel, () => [0.045, 0.09, 0.03]); b.bei(130, -330, () => { b.zylinder(10, 9, 20, 0, 0, 0, ziegel, 8); b.balken([0, 20, 0], [0, 34, 0], 0.2, stahl); for (const [y, s] of [[31, strahler(0.6, 0.42, 0.03)], [29.4, strahler(0.03, 0.25, 0.1)], [27.8, strahler(0.45, 0.04, 0.04)]] as const) b.quader(8, 1.6, 0.2, 4, y, 0, s); }, { y: 48, mass: 1.3 }); b.stadt("ziegeldach", 180, [11, 17]);
    },
  },
  Riga: {
    bild: "Schwarzhäupterhaus und Petrikirche",
    grund: "platz",
    pflaster: [0.25, 0.23, 0.21],
    baum: null,
    baue(b) {
      b.bei(38, -128, () => { for (const [x, w, h] of [[-9, 19, 15], [12, 20, 14]]) { b.quader(w, h, 26, x, 0, -13, { farbe: [0.42, 0.13, 0.08], art: "fenster" }); const g = strahler(0.42, 0.13, 0.08); const zacken: [number, number][] = [[-w / 2, 0], [w / 2, 0], [w / 2, 3], [w * 0.38, 3.4], [w * 0.38, 7], [w * 0.25, 7.4], [w * 0.25, 11], [w * 0.12, 11.4], [w * 0.1, 15], [-w * 0.1, 15], [-w * 0.12, 11.4], [-w * 0.25, 11], [-w * 0.25, 7.4], [-w * 0.38, 7], [-w * 0.38, 3.4], [-w / 2, 3]]; platte(b, zacken, 1.4, x, h, 0, g); for (const y of [0, 5, 10]) b.quader(w + 0.6, 0.6, 0.6, x, y + 4, 0.3, weiss); b.dach(w - 1, 13, 25, x, h, -13, dachrot); uhr(b, 2, x, h + 4, 0.8); for (const [ex, ey] of [[-0.44, 3.4], [0.44, 3.4], [-0.31, 7.4], [0.31, 7.4], [0, 15]]) b.teil(x + ex * w, h + ey, 0, () => statue(b, 2.4, gold)); b.quader(3.4, 5.5, 0.6, x, 0, 0.4, weiss); } }, { mass: 1.5 }); b.bei(110, -215, () => { b.quader(13, 48, 13, 0, 0, 0, ziegel); for (const [y, r, h] of [[48, 6.4, 12], [66, 4.8, 11], [82, 3.4, 9]]) { b.zylinder(r, r * 0.9, h, 0, y, 0, kupfer, 8); b.profil([[r * 1.15, 0], [r * 0.9, 3], [r * 0.6, 7]], 0, y + h, 0, kupfer, 8); } b.zylinder(1.6, 0.1, 26, 0, 97, 0, kupfer, 8); b.quader(26, 24, 60, 0, 0, -34, ziegel); b.dach(27, 14, 60, 0, 24, -34, dachrot); }); b.stadt("buntdach", 170, [13, 19]);
    },
  },
  Tallinn: {
    bild: "Viru-Tor und mittelalterliche Stadtmauer",
    grund: "land",
    baum: "laub",
    baue(b) {
      for (const x of [22, 52]) b.bei(x, -110, () => wehrturm(b, 0, 0, 5.4, 18, stein, { dach: matt(0.38, 0.13, 0.06), dachhoehe: 13 })); for (const [p, q] of [[[-190, -150], [-120, -140]], [[-120, -140], [-55, -128]], [[-55, -128], [22, -116]], [[52, -116], [120, -128]], [[120, -128], [200, -150]]] as [[number, number], [number, number]][]) b.bei(0, 0, () => { mauer(b, p, q, 11, stein, { dick: 3 }); b.teil(p[0], 0, p[1], () => wehrturm(b, 0, 0, 6, 20, stein, { dach: matt(0.38, 0.13, 0.06), dachhoehe: 13 })); });
      b.bei(120, -330, () => { b.quader(14, 66, 14, 0, 0, 0, putz); b.zylinder(8.4, 0.2, 58, 0, 66, 0, schiefer, 8); b.quader(26, 30, 60, 0, 0, -34, putz); b.dach(27, 18, 60, 0, 30, -34, dachrot); }); b.berg(-40, -420, 160, 80, 34, (r) => (r < 0.75 ? 1 : 1 - (r - 0.75) / 0.25), () => [0.06, 0.09, 0.035]); b.bei(-30, -410, () => { b.quader(30, 18, 30, 0, 0, 0, strahler(0.45, 0.22, 0.2)); for (const [x, z, r] of [[0, 0, 5], [-10, 10, 3], [10, 10, 3]]) zwiebel(b, x, z, 26, r, schiefer); b.teil(46, 0, 0, () => wehrturm(b, 0, 0, 5, 42, stein)); }, { y: 33 }); b.viertel("buntdach", 60, [10, 16], [-150, 190, -300, -160]); b.stadt("buntdach", 60, [9, 14], [[-150, 200, -560, -100]]);
    },
  },
  Helsinki: {
    bild: "Weißer Dom am Senatsplatz",
    grund: "platz",
    pflaster: [0.27, 0.26, 0.26],
    baum: null,
    baue(b) {
      b.bei(46, -190, () => { for (let i = 0; i < 22; i++) b.quader(96, 0.6, 30 - i, 0, i * 0.6, 34 - i * 0.5, strahler(0.45, 0.43, 0.4)); b.teil(0, 13, 0, () => { b.quader(30, 18, 30, 0, 0, 0, weiss); for (let d = 0; d < 4; d++) b.teil(0, 0, 0, () => { b.quader(22, 16, 12, 0, 0, 18, weiss); saeulen(b, 6, -10, 10, 0, 25.4, 14, 1, weiss); b.quader(23, 2.4, 14, 0, 14, 19, weiss); platte(b, [[-12, 0], [12, 0], [0, 5]], 14, 0, 16.4, 19, weiss); }, d * 1.5708); b.zylinder(9.4, 9.4, 16, 0, 18, 0, weiss, 28); for (let i = 0; i < 16; i++) b.zylinder(0.6, 0.6, 12, Math.cos(i * 0.3927) * 9.8, 19, Math.sin(i * 0.3927) * 9.8, weiss, 8); kuppel(b, 9.6, 0, 34, 0, 0.6, weiss, kupfer, 1.15); for (const x of [-15, 15]) for (const z of [-15, 15]) { b.quader(7, 26, 7, x, 0, z, weiss); kuppel(b, 3.2, x, 26, z, 3, weiss, kupfer, 1.1); } }); }); b.bei(-30, -150, () => palast(b, 60, 15, 18, [0.62, 0.48, 0.2], schiefer), { dreh: 1.1 }); b.bei(150, -180, () => palast(b, 60, 15, 18, [0.62, 0.48, 0.2], schiefer), { dreh: -1.1 }); b.bei(16, -88, () => { b.quader(3, 3.6, 3, 0, 0, 0, strahler(0.3, 0.16, 0.12)); b.teil(0, 3.6, 0, () => statue(b, 3.6, kupfer)); }); b.stadt("hell", 130, [16, 22]);
    },
  },
  Oslo: {
    bild: "Opernhaus und Barcode-Skyline",
    baum: "nadel",
    berge: 0.15,
    baue(b) {
      b.bei(110, -430, () => { const m = strahler(0.74, 0.74, 0.74); b.flaeche(1, 1, (u, v) => [-95 + u * 190, -1.5 + v * 15 * (1 - u * 0.6) + (v > 0.5 ? 0 : 0), 60 - v * 60], m); b.flaeche(1, 1, (u, v) => [-95 + u * 90, 1 + u * 27 + v * 3, 30 - v * 46], m); b.quader(66, 26, 34, 14, 0, -8, glas(0.2, 0.27, 0.3)); b.fuege(b.scheibe([[-46, 25], [54, 30], [52, 32.5], [-46, 28]], 52).translate(14, 0, -6), m); b.quader(44, 18, 26, 16, 28, -14, strahler(0.55, 0.55, 0.55)); }, { y: 2, mass: 1.15, dreh: 0.12 }); [[44, 9], [58, 12], [36, 8], [66, 14], [50, 9], [62, 11], [40, 13], [54, 8], [70, 12], [46, 10], [60, 9]].reduce((x, [h, w], i) => { b.bei(x + w * 0.8, -580, () => b.quader(w * 1.6, h * 1.35, 60, 0, 0, 0, i % 3 === 0 ? glas(0.14, 0.16, 0.18) : i % 3 === 1 ? fenster(0.6, 0.6, 0.58) : fenster(0.2, 0.19, 0.18))); return x + w * 1.6 + 5; }, 5); b.bei(-60, -450, () => { const f = fenster(0.24, 0.1, 0.065); b.quader(50, 28, 30, 0, 0, 0, f); for (const x of [-20, 20]) b.quader(18, 60, 22, x, 0, -8, f); }, { mass: 1.05 }); boot(b, 20, -240, "segel", [0.62, 0.62, 0.6], 1.2); b.berg(60, -2100, 1900, 500, 260, huegel, () => [0.03, 0.055, 0.025]); b.stadt("ziegelrot", 120, [12, 22], [[-100, 280, -660, -400]]);
    },
  },
  Reykjavík: {
    bild: "Hallgrímskirkja",
    grund: "land",
    boden: "tundra",
    baum: null,
    berge: 0.25,
    baue(b) {
      b.bei(48, -165, () => { const s = strahler(0.52, 0.51, 0.47); for (let i = 0; i < 15; i++) for (const q of [-1, 1]) { const h = 62 * Math.exp(-i * 0.24) + 4; b.quader(2.2, h, 6 + (14 - i) * 0.2, q * (4 + i * 2.2), 0, 0, s); } b.quader(8, 62, 10, 0, 0, 0, s); b.pyramide(8, 11, 10, 0, 62, 0, s, 0.12); b.quader(0.6, 6, 0.6, 0, 72, 0, s); b.quader(3, 0.6, 0.6, 0, 75, 0, s); b.quader(4, 9, 0.6, 0, 0, 5.4, matt(0.05, 0.04, 0.03)); b.quader(3, 22, 0.6, 0, 18, 5.3, glas(0.1, 0.12, 0.14)); b.quader(22, 26, 52, 0, 0, -28, s); b.dach(23, 13, 52, 0, 26, -28, s); }, { mass: 1.05 }); b.bei(30, -92, () => { b.fuege(b.scheibe([[-3, 0], [3, 0], [2, 5], [-1.6, 5]], 3), strahler(0.3, 0.17, 0.14)); b.teil(0, 5, 0, () => statue(b, 5, kupfer)); }); for (let i = 0; i < 70; i++) { const [x, z] = [(b.zufall() - 0.5) * 560, -150 - b.zufall() * 260]; if (Math.abs(x + z * 0.27) > 48) b.haus("holz", x, z, 6 + b.zufall() * 4); } b.berg(-500, -2800, 1700, 500, 430, (r) => Math.max(0, 1 - r) ** 0.6, (y) => (y > 280 ? [0.62, 0.65, 0.7] : [0.12, 0.13, 0.15]));
    },
  },
  Tórshavn: {
    bild: "Grasdachhäuser auf Tinganes",
    grund: "meer",
    boden: "saftig",
    baum: null,
    baue(b) {
      insel(b, 140, -330, 190, 60, 9, [0.055, 0.12, 0.03], [0.09, 0.09, 0.085]); const dunkelrot = { farbe: [0.32, 0.045, 0.03] as [number, number, number], art: "fenster" as const }; for (let i = 0; i < 20; i++) b.bei(30 + ((i * 53) % 210), -318 - (i % 4) * 11, () => { const w = 15 + (i % 4) * 4; b.quader(w, 4, 10, 0, -3, 0, stein); b.quader(w, 7, 10, 0, 1, 0, i % 5 === 2 ? { farbe: [0.03, 0.03, 0.03], art: "fenster" } : dunkelrot); b.dach(w + 1, 5.6, 11.5, 0, 8, 0, matt(0.06, 0.14, 0.03), true); }, { y: 9 }); for (const [x, z, r, h] of [[-420, -1500, 700, 390], [500, -1300, 900, 470], [1300, -1700, 800, 560], [-1200, -1800, 700, 420]]) b.berg(x, z, r, 330, h, (t) => (t < 0.3 ? 1 - t * 0.5 : Math.max(0, 0.85 * (1 - ((t - 0.3) / 0.7) ** 0.8))), (y) => (Math.sin(y * 0.13) > 0.6 ? [0.09, 0.09, 0.085] : [0.05, 0.11, 0.03])); boot(b, 20, -190, "fischer", [0.1, 0.25, 0.45], 1.7); boot(b, 74, -240, "fischer", [0.55, 0.5, 0.45], 1.5); boot(b, -60, -300, "segel", [0.5, 0.1, 0.06], 1.3); b.viertel("holz", 50, [7, 10], [320, 760, -1080, -960], 40, 1.4);
    },
  },
  Nuuk: {
    bild: "Bunte Holzhäuser und Eisberge",
    grund: "meer",
    boden: "tundra",
    wasser: "blau",
    baum: null,
    baue(b) {
      insel(b, 170, -420, 260, 80, 17, [0.12, 0.115, 0.1], [0.11, 0.105, 0.1]); for (let i = 0; i < 44; i++) b.haus("holz", 10 + b.zufall() * 330, -390 - b.zufall() * 60, 6 + b.zufall() * 4, b.zufall() - 0.5, 16); b.bei(120, -392, () => { b.quader(14, 9, 26, 0, 0, 0, strahler(0.45, 0.05, 0.035)); b.dach(15, 8, 27, 0, 9, 0, matt(0.08, 0.08, 0.09)); b.quader(6, 17, 6, 0, 0, 14, strahler(0.45, 0.05, 0.035)); b.pyramide(6.6, 13, 6.6, 0, 17, 14, matt(0.08, 0.08, 0.09)); }, { y: 16, mass: 1.35, dreh: 0.4 }); for (const [x, z, r, h] of [[-70, -260, 22, 24], [30, -210, 10, 9], [-180, -430, 50, 44], [90, -250, 7, 5], [420, -560, 60, 60], [-20, -170, 5, 3.6]]) b.berg(x, z, r * 1.3, r, h, (t) => Math.max(0, 1 - t ** 4) * (1 - 0.5 * t) * (1 + 0.35 * Math.sin(t * 7 + x)), (y) => (y < 2.5 ? [0.25, 0.5, 0.58] : [0.68, 0.76, 0.82])); gipfel(b, [[-500, -2300, 800, 720], [500, -2500, 1100, 900], [1500, -2400, 900, 640], [-1500, -2600, 900, 600]], [0.17, 0.16, 0.17], 420);
    },
  },
  Nikosia: {
    bild: "Famagusta-Tor und Selimiye-Moschee",
    grund: "land",
    boden: "trocken",
    baum: "palme",
    baue(b) {
      const s = strahler(0.56, 0.42, 0.23); b.bei(30, -125, () => { for (const x of [-1, 1]) for (let r = 0; r < 6; r++) b.quader(66 - r * 0.8, 1.45, 12 - r * 0.5, x * 42, r * 1.5, 0, r % 2 ? strahler(0.5, 0.37, 0.2) : s); b.bogenwand(22, 15, 14, 0, 0, 0, s, 1, 8, 11); b.quader(8, 11, 1, 0, 0, -5, strahler(0.2, 0.1, 0.05)); b.quader(24, 1.6, 15, 0, 15, 0, s); for (const x of [-7, 7]) b.fuege(b.scheibe(kreis(1.2, x, 11, 14), 0.4).translate(0, 0, 7), matt(0.05, 0.04, 0.03)); for (let i = 0; i < 9; i++) b.quader(1.6, 1.6, 2, -10 + i * 2.5, 16.6, 6, s); }); b.bei(70, -215, () => { b.bogenwand(38, 26, 5, 0, 0, 24, s, 3, 9, 19); b.quader(34, 28, 62, 0, 0, -10, s); for (let i = 0; i < 6; i++) for (const q of [-1, 1]) b.balken([q * 26, 0, 14 - i * 11], [q * 16, 26, 14 - i * 11], 1.2, s); for (const x of [-15, 15]) { b.quader(11, 30, 11, x, 0, 22, s); minarett(b, x, 22, 62, s); } }, { mass: 1.2, dreh: -0.3 }); b.stadt("sand", 200, [7, 14]); gipfel(b, [[-300, -2700, 900, 330], [500, -2900, 1200, 420], [1300, -2700, 900, 340]], [0.3, 0.26, 0.2]);
    },
  },
};

const h2 = (x: number) => (x < 0 ? 34 : x < 100 ? 36 : 28);




/** Säulenvorbau mit Giebel vor einer schon vorhandenen Halle. */
function tempelvorn(b: Bau, breit: number, z: number, anzahl: number) {
  saeulen(b, anzahl, -breit / 2 + 2, breit / 2 - 2, 0, z, 13, 1.2, weiss);
  b.quader(breit, 2.4, 7, 0, 13, z - 1.5, weiss);
  platte(b, [[-breit / 2, 0], [breit / 2, 0], [0, 6]], 7, 0, 15.4, z - 1.5, weiss);
}

