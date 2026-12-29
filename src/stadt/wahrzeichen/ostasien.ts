/** Städte in China, Japan, Korea, Taiwan und der Mongolei. */
import {
  fenster, glas, glasblau, gold, marmor, matt, putz, saeulen, sandstein, stahl, stein, strahler, type Farbe,
} from "./bau.ts";
import type { Bauplan } from "./index.ts";
import {
  bogenbruecke, boot, holz, huegel, jurte, platte, reiter,
} from "./teile.ts";

const dunkel = matt(0.045, 0.04, 0.035);
const wald = (y: number): Farbe => [0.035 + y * 0.00004, 0.07, 0.03];





export const ostasien: Record<string, Bauplan> = {
  Hongkong: {
    bild: "Skyline mit Dschunke im Victoria Harbour",
    wasser: "gruen",
    boden: "wiese",
    baum: "palme",
    baue(b) {
      b.berg(120, -1300, 1100, 320, 330, huegel, () => [0.035, 0.075, 0.03]); b.berg(-600, -1400, 800, 320, 250, huegel, () => [0.035, 0.075, 0.03]);
      b.bei(70, -560, () => { const g = glas(0.18, 0.25, 0.3); const h = [120, 165, 200, 236]; for (const [i, [x, z]] of ([[-10, 10], [10, 10], [-10, -10], [10, -10]] as [number, number][]).entries()) { b.quader(20, h[i], 20, x, 0, z, g); b.pyramide(20, 20, 20, x, h[i], z, g, 0.1); } for (let k = 0; k < 4; k++) { b.balken([-20, k * 40, 20.4], [20, k * 40 + 40, 20.4], 0.8, putz, 4); b.balken([20, k * 40, 20.4], [-20, k * 40 + 40, 20.4], 0.8, putz, 4); } for (const x of [6, 14]) b.zylinder(0.7, 0.2, 44, x, 246, -10, stahl, 6); }); // Bank of China
      b.bei(170, -580, () => { b.profil([[24, 0], [24, 180], [22, 236], [17, 268], [15, 276]], 0, 0, 0, glas(0.28, 0.32, 0.35), 8); for (let i = 0; i < 12; i++) b.quader(2.4, 12, 2.4, Math.cos(i * 0.5236) * 15, 272, Math.sin(i * 0.5236) * 15, stahl); }); // IFC
      b.bei(-60, -600, () => { b.quader(34, 190, 34, 0, 0, 0, glas(0.3, 0.24, 0.12)); b.pyramide(34, 34, 34, 0, 190, 0, glas(0.3, 0.24, 0.12), 0.1); b.zylinder(1, 0.1, 40, 0, 220, 0, stahl, 6); });
      b.stadt("hochhaus", 120, [70, 190], [[40, 200, -640, -400]]); b.bei(10, -455, () => { b.flaeche(16, 8, (u, v) => [(u - 0.5) * 90, 14 + 9 * Math.sin(u * 3.14) + 8 * Math.abs(v - 0.5), (v - 0.5) * 50], putz); b.quader(80, 14, 34, 0, 0, 0, glasblau); });
      b.bei(28, -118, () => { b.fuege(b.scheibe([[-12, 2.4], [-10, -1], [9, -1], [13, 3.4], [8, 2], [-7, 1.6], [-8, 4.6], [-12, 4.6]], 4.6), strahler(0.24, 0.11, 0.05)); const segel = strahler(0.46, 0.07, 0.04); for (const [x, h, w] of [[-7, 10, 5], [0, 16, 8], [7.6, 11, 5.4]]) { b.balken([x, 1, 0], [x, h + 3, 0], 0.22, holz, 6); const u: [number, number][] = [[-w * 0.35, 3], [w * 0.62, 3.4], [w * 0.72, h * 0.6], [w * 0.4, h], [-w * 0.24, h + 1.6]]; b.fuege(b.scheibe(u, 0.16).translate(x, 0, 0.2), segel); for (let k = 1; k < 6; k++) b.balken([x - w * 0.33, 3 + (k / 6) * (h - 2), 0.4], [x + w * 0.62, 3.2 + (k / 6) * (h - 3), 0.4], 0.09, holz, 4); } }, { y: 0.6, mass: 1.5, dreh: -0.2 }); boot(b, -70, -260, "faehre", [0.1, 0.3, 0.16], 1.1);
    },
  },
  Macau: {
    bild: "Ruinen von St. Paul und Grand Lisboa",
    grund: "platz",
    pflaster: [0.42, 0.4, 0.36],
    baum: null,
    baue(b) {
      const s = strahler(0.44, 0.38, 0.29); b.bei(44, -120, () => { for (let i = 0; i < 16; i++) b.quader(38 - i * 0.3, 0.8, 26 - i * 1.5, 0, i * 0.8, 14 - i * 0.75, stein); b.teil(0, 12.8, 0, () => { b.quader(28, 9, 3.4, 0, 0, 0, s); b.quader(28, 8, 3.4, 0, 9.6, 0, s); b.quader(20, 7, 3.4, 0, 18.4, 0, s); platte(b, [[-14, 0], [-10, 0], [-10, 6]], 3, 0, 17.6, 0, s); platte(b, [[14, 0], [10, 0], [10, 6]], 3, 0, 17.6, 0, s); b.quader(11, 5, 3.2, 0, 26, 0, s); platte(b, [[-6.6, 0], [6.6, 0], [0, 5]], 3.2, 0, 31, 0, s); for (const [y, h, n, w] of [[0, 9, 10, 27], [9.6, 8, 10, 27], [18.4, 7, 6, 18]]) { saeulen(b, n, -w / 2, w / 2, y, 2.2, h, 0.55, s); b.quader(w + 2.6, 0.8, 5.4, 0, y + h - 0.2, 0.4, s); } for (const x of [-8.5, 0, 8.5]) { b.quader(3.4, 6, 3.8, x, 0, 0, dunkel); b.quader(2.4, 4.4, 3.8, x, 11, 0, glasblau); } b.quader(0.5, 4, 0.5, 0, 36, 0, s); b.quader(2, 0.5, 0.5, 0, 38, 0, s); }); }, { mass: 1.15 });
      b.bei(-44, -430, () => { const g = glas(0.4, 0.28, 0.05); b.profil([[20, 0], [32, 16], [34, 28], [24, 40], [16, 46]], 0, 0, 0, g, 24); b.flaeche(24, 22, (u, v) => { const w = -u * 6.283; const r = 15 + 34 * v ** 2.4 * (0.35 + 0.65 * Math.max(0, Math.cos(w * 2.5)) ** 0.7); return [Math.cos(w) * r, 40 + v * 170, Math.sin(w) * r]; }, g); b.kugel(12, 0, 206, 0, gold, 0.5); }, { mass: 1.1 }); // Grand Lisboa
      for (let i = 0; i < 6; i++) for (const s2 of [-1, 1]) b.bei(44 + s2 * (43 + i * 3), -88 - i * 15 + 0, () => { b.quader(14, 13, 13, 0, 0, 0, { farbe: ([[0.5, 0.38, 0.14], [0.44, 0.24, 0.24], [0.26, 0.38, 0.34]] as Farbe[])[(i + s2 + 1) % 3], art: "fenster" }); b.quader(14.6, 1, 13.6, 0, 13, 0, putz); }); b.stadt("hochhaus", 40, [50, 130], [[-3000, 3000, -480, 0]]); b.stadt("bunt", 50, [12, 26], [[-3000, 3000, -240, 0]]);
    },
  },
  Taipeh: {
    bild: "Taipei 101",
    grund: "land",
    boden: "saftig",
    baum: "bambus",
    baue(b) {
      const g = glas(0.08, 0.26, 0.24); b.berg(300, -1100, 700, 260, 170, huegel, wald); b.berg(-420, -1200, 700, 260, 140, huegel, wald);
      b.bei(118, -590, () => { b.quader(80, 24, 60, 0, 0, 0, g); b.pyramide(48, 66, 48, 0, 0, 0, g, 0.74); for (let i = 0; i < 8; i++) { const y = 66 + i * 20; b.zylinder(23, 29, 18.6, 0, y, 0, g, 4); b.zylinder(30, 30, 1.4, 0, y + 18.6, 0, stahl, 4); for (let d = 0; d < 4; d++) b.teil(0, y + 9, 0, () => b.kugel(1.7, 0, 9, 19, gold), d * 1.5708); } b.quader(24, 16, 24, 0, 226, 0, g); b.quader(15, 14, 15, 0, 242, 0, g); b.zylinder(4, 3, 14, 0, 256, 0, stahl, 12); b.zylinder(1.4, 0.2, 36, 0, 270, 0, stahl, 8); });
      b.bei(-52, -210, () => { for (let i = 0; i < 4; i++) b.quader(44 - i * 4, 2, 44 - i * 4, 0, i * 2, 0, marmor); b.quader(26, 24, 26, 0, 8, 0, putz); b.bogenwand(12, 18, 27, 0, 8, 0, putz, 1, 7, 14); b.quader(6.6, 13, 0.5, 0, 8, 13.6, dunkel); const d = strahler(0.04, 0.13, 0.36); b.zylinder(21, 14, 5, 0, 31, 0, d, 8); b.zylinder(13, 13, 4, 0, 36, 0, putz, 8); b.zylinder(17, 0.4, 13, 0, 40, 0, d, 8); b.kugel(1.4, 0, 54, 0, gold); }); // Chiang-Kai-shek-Halle
      b.stadt("hochhaus", 26, [30, 90], [[50, 190, -700, -300]]); b.stadt("hell", 110, [14, 34], [[-3000, 3000, -290, 0]]);
    },
  },
  Ulaanbaatar: {
    bild: "Dschingis-Khan-Reiterstatue und Jurten",
    grund: "land",
    boden: "steppe",
    baum: null,
    baue(b) {
      for (const [x, z, r, h] of [[-700, -1700, 1100, 210], [500, -1900, 1200, 260], [1500, -1700, 1000, 230]]) b.berg(x, z, r, 430, h, huegel, () => [0.2, 0.18, 0.09]);
      b.bei(62, -230, () => { b.zylinder(30, 30, 12, 0, 0, 0, sandstein, 36); saeulen(b, 13, -28, 28, 0, 30, 12, 1, putz); b.zylinder(33, 33, 2, 0, 12, 0, putz, 36); b.teil(0, 14, 0, () => reiter(b, 46, strahler(0.4, 0.42, 0.44)), -0.5); });
      for (const [x, z, r] of [[-12, -72, 4], [14, -86, 4.2], [-34, -96, 4.6], [-6, -118, 4.4], [104, -120, 5]]) jurte(b, x, z, r); for (let i = 0; i < 9; i++) b.bei(-44 + i * 5 + b.zufall() * 4, -140 - b.zufall() * 16, () => { const k = matt(...(i % 3 ? [0.16, 0.08, 0.04] : [0.36, 0.33, 0.28]) as Farbe); b.kugel(0.9, 0, 1.7, 0, k, 0.7); for (const x of [-0.6, 0.6]) for (const z of [-0.25, 0.25]) b.zylinder(0.13, 0.1, 1.4, x, 0, z, k, 6); b.balken([0.7, 1.9, 0], [1.4, 2.9, 0], 0.26, k, 6); b.balken([1.4, 2.9, 0], [1.9, 2.6, 0], 0.2, k, 6); });
    },
  },
  Pjöngjang: {
    bild: "Ryugyong-Hotel und Juche-Turm",
    wasser: "gruen",
    baum: "laub",
    baue(b) {
      const g = glas(0.18, 0.25, 0.3); b.bei(80, -900, () => { for (let d = 0; d < 3; d++) b.teil(0, 0, 0, () => b.fuege(b.scheibe([[0, 0], [84, 0], [66, 30], [16, 260], [6, 290], [0, 290]], 17), g), d * 2.094 + 0.5); for (let i = 0; i < 8; i++) b.zylinder(17 - i * 1.7, 16 - i * 1.7, 5, 0, 252 + i * 6, 0, stahl, 20); b.zylinder(2, 0.1, 26, 0, 300, 0, stahl, 8); });
      b.bei(200, -470, () => { b.quader(40, 5, 40, 0, 0, 0, stein); b.pyramide(18, 128, 18, 0, 5, 0, strahler(0.42, 0.4, 0.36), 0.62); for (let i = 1; i < 14; i++) b.quader(18.4 - i * 0.49, 0.7, 18.4 - i * 0.49, 0, 5 + i * 9, 0, stein); b.zylinder(6, 8, 4, 0, 133, 0, gold, 12); b.profil([[4, 0], [6, 4], [4.6, 10], [2, 16], [0, 20]], 0, 137, 0, { farbe: [0.9, 0.14, 0.05], art: "licht" }, 12); });
      for (let i = 0; i < 44; i++) { const [x, z] = [-300 + (i % 22) * 30, -500 - Math.floor(i / 22) * 90]; const h = 30 + ((i * 17) % 5) * 14; b.bei(x, z, () => { b.quader(24, h, 16, 0, 0, 0, fenster(...([[0.46, 0.34, 0.3], [0.32, 0.42, 0.38], [0.48, 0.44, 0.32], [0.36, 0.4, 0.46]] as Farbe[])[(i * 7) % 4])); }); } b.zeile("hell", -260, 170, -456, [12, 18]); b.bei(-60, -390, () => bogenbruecke(b, 150, 26, 15, stahl), { y: 0 });
    },
  },
};
