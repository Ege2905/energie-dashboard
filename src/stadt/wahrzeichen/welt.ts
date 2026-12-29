import {
  beton, dachrot, dunkelstein, fenster, glas, glasblau, gold, haengebruecke, kirche, kupfer, kuppel, licht, marmor, matt, putz, rot,
  saeulen, sandstein, schiefer, stahl, stein, strahler, ziegel, type Bau, type Farbe, type Stoff,
} from "./bau.ts";
import { eiffelturm, gruen, huegel, pagodendach, rote, zifferblatt, zwiebel } from "./teile.ts";
import type { Bauplan } from "./index.ts";

export const welt: Record<string, Bauplan> = {
  London: {
    bild: "Big Ben, Parlament und London Eye",
    baum: "laub", wasser: "braun",
    baue(b) {
      const gelb = strahler(0.42, 0.32, 0.17);
      b.bei(70, -462, () => { // Elizabeth Tower
        b.quader(12, 62, 12, 0, 0, 0, gelb);
        for (const x of [-4.4, -1.5, 1.5, 4.4]) for (const d of [0, 1, 2, 3]) b.teil(0, 0, 0, () => b.quader(0.7, 50, 0.6, x, 5, 6.1, sandstein), (d * Math.PI) / 2);
        b.quader(13.6, 13, 13.6, 0, 55, 0, gelb);
        for (let d = 0; d < 4; d++) b.teil(0, 61.5, 0, () => {
          b.fuege(zifferblatt(b, 4.3, 0.3, 6.95), gold);
          b.fuege(zifferblatt(b, 3.8, 0.35, 7.05), licht(1.5, 1.35, 1.0));
          b.balken([0, 0, 7.35], [0.3, 3, 7.35], 0.16, matt(0.01, 0.01, 0.01), 4);
          b.balken([0, 0, 7.35], [-1.9, 0.7, 7.35], 0.2, matt(0.01, 0.01, 0.01), 4);
        }, (d * Math.PI) / 2);
        b.pyramide(14, 9, 14, 0, 68, 0, schiefer, 0.6);
        b.quader(8, 5, 8, 0, 77, 0, licht(0.9, 0.65, 0.25));
        b.pyramide(9.4, 14, 9.4, 0, 82, 0, schiefer);
        b.balken([0, 95, 0], [0, 99, 0], 0.3, gold);
      }, { mass: 1.45 });
      b.bei(190, -485, () => { // Westminster-Palast
        b.quader(190, 22, 30, 0, 0, 0, fenster(0.4, 0.3, 0.16));
        for (let i = 0; i < 25; i++) { b.quader(1.6, 26, 1.6, -94 + i * 7.8, 0, 15, gelb); b.pyramide(1.8, 5, 1.8, -94 + i * 7.8, 26, 15, gelb); }
        b.dach(190, 8, 24, 0, 22, 0, schiefer, true);
        b.quader(20, 80, 20, 92, 0, -12, gelb); // Victoria Tower
        for (const x of [82, 102]) for (const z of [-22, -2]) { b.quader(4, 90, 4, x, 0, z, gelb); b.pyramide(4.4, 9, 4.4, x, 90, z, schiefer); }
        b.zylinder(9, 7, 50, 0, 20, -10, gelb, 8); b.zylinder(7, 0.2, 26, 0, 70, -10, gelb, 8);
      }, { mass: 1.25 });
      b.bei(-105, -560, () => { // London Eye
        const p = (w: number, r: number, z = 0): [number, number, number] => [Math.cos(w) * r, 70 + Math.sin(w) * r, z];
        const n = 32;
        for (let i = 0; i < n; i++) {
          const [w0, w1] = [i, i + 1].map((k) => (k / n) * Math.PI * 2);
          for (const z of [-2.5, 2.5]) b.balken(p(w0, 60, z), p(w1, 60, z), 0.7, putz, 5);
          b.balken(p(w0, 56), p(w1, 56), 0.5, putz, 5);
          b.balken(p(w0, 60, 2.5), p(w0, 56), 0.3, putz, 4);
          b.balken(p(w0, 57), [0, 70, i % 2 ? 4 : -4], 0.12, stahl, 3);
          b.kugel(2.3, ...p(w0, 64), licht(0.25, 0.4, 0.75), 0.8);
        }
        b.zylinder(2.6, 2.6, 5, 0, 67.5, 0, putz);
        for (const s of [-24, 24]) b.balken([s, 0, 18], [0, 70, 4], 1.5, putz);
      });
      for (let i = -4; i < 5; i++) b.bei(-30 + i * 38, -340, () => b.bogenwand(38, 11, 12, 0, -4, 0, strahler(0.15, 0.2, 0.16), 1, 31, 9.5), { y: 0 });
      b.stadt("altstadt", 230, [14, 24], [[45, 325, -540, -400], [-180, -30, -620, -400]]);
      b.stadt("hochhaus", 14, [70, 170], [[-3000, 3000, -850, 0], [40, 320, -3000, 0]]);
      b.bei(-20, -1050, () => { b.pyramide(75, 310, 75, 0, 0, 0, glasblau, 0.03); }); // The Shard
    },
  },
  Paris: {
    bild: "Eiffelturm",
    baum: "laub", wasser: "gruen",
    baue(b) {
      b.bei(140, -620, () => eiffelturm(b, 330, strahler(0.3, 0.19, 0.1), 61), { dreh: 0.35 });
      b.berg(-200, -1500, 420, 260, 85, huegel, () => [0.2, 0.18, 0.14]);
      b.bei(-200, -1480, () => { kuppel(b, 9, 0, 22, 0, 12, marmor, marmor, 1.7); b.quader(34, 24, 40, 0, 0, 0, marmor); for (const x of [-13, 13]) kuppel(b, 4.5, x, 22, 12, 6, marmor, marmor, 1.7); }, { y: 80, mass: 1.6 }); // Sacré-Cœur
      b.stadt("hell", 330, [18, 26], [[40, 240, -740, -400]]);
    },
  },
  Rom: {
    bild: "Kolosseum und Petersdom",
    baum: "pinie", boden: "trocken", wasser: "gruen",
    baue(b) {
      b.bei(150, -510, () => {
        const n = 40;
        for (let e = 0; e < 4; e++) for (let i = 0; i < n; i++) {
          const w = ((i + 0.5) / n) * Math.PI * 2;
          // Der äußere Ring ist zur Hälfte eingestürzt.
          const verfallen = Math.sin(w - 0.4) < -0.1;
          if (verfallen && e > 1) continue;
          const [rx, rz] = verfallen ? [80, 65] : [94, 78];
          const breite = (Math.PI * 2 * ((rx + rz) / 2)) / n + 1.4;
          b.teil(Math.cos(w) * rx, e * 12, Math.sin(w) * rz, () => {
            if (e < 3) b.bogenwand(breite, 12, 6, 0, 0, 0, sandstein, 1, breite * 0.52, 9);
            else { b.quader(breite, 13, 5, 0, 0, 0, sandstein); b.quader(1.6, 2.4, 0.4, 0, 5, 2.6, matt(0.03, 0.02, 0.02)); }
          }, Math.atan2(Math.cos(w) * rz, Math.sin(w) * rx));
        }
        for (let i = 0; i < 5; i++) b.zylinder(74 - i * 9, 74 - i * 9, 26 - i * 5, 0, 0, 0, stein, 40);
      });
      b.bei(-60, -900, () => { kuppel(b, 23, 0, 48, 0, 28, putz, strahler(0.26, 0.3, 0.33), 1.25); b.quader(115, 46, 80, 0, 0, 0, sandstein); saeulen(b, 8, -28, 28, 0, 43, 36, 2, marmor); });
      b.stadt("altstadt", 280, [12, 20], [[40, 260, -620, -400], [-130, 10, -960, -700]]);
    },
  },
  Lissabon: {
    bild: "Ponte 25 de Abril und Torre de Belém",
    baum: "pinie", wasser: "blau",
    baue(b) {
      b.bei(70, -520, () => haengebruecke(b, 420, 125, 46, strahler(0.5, 0.1, 0.05)), { y: 0, dreh: 0.12 });
      b.bei(125, -438, () => {
        b.quader(30, 11, 18, -4, -3, 4, marmor); b.quader(13, 34, 13, 5, 0, -2, marmor); b.quader(10, 8, 10, 5, 34, -2, marmor);
        for (const x of [-1, 11]) for (const z of [-8, 4]) kuppel(b, 1.6, x, 33, z, 3, marmor, marmor);
      }, { mass: 1.4, dreh: 0.3 });
      b.stadt("hell", 260, [10, 20], [[95, 155, -520, -400]]);
    },
  },
  Amsterdam: {
    bild: "Grachtenhäuser und Windmühle",
    baum: "birke", wasser: "gruen",
    baue(b) {
      const wand: Farbe[] = [[0.27, 0.09, 0.055], [0.12, 0.1, 0.09], [0.36, 0.26, 0.16], [0.2, 0.07, 0.05], [0.4, 0.36, 0.3]];
      let x = -230;
      for (let i = 0; x < 330; i++) {
        const [breit, h] = [9 + b.zufall() * 5, 20 + b.zufall() * 9];
        const f = wand[Math.floor(b.zufall() * wand.length)];
        if (x < 170 || x > 235) b.bei(x, -455 - Math.abs(x - 40) * 0.09, () => {
          b.quader(breit, h + 5, 18, 0, -5, 0, { farbe: f, art: "fenster" });
          const giebel: [number, number][] = i % 3 ? [[-0.5, 0], [0.5, 0], [0.5, 0.12], [0.33, 0.12], [0.33, 0.26], [0.18, 0.26], [0.18, 0.42], [-0.18, 0.42], [-0.18, 0.26], [-0.33, 0.26], [-0.33, 0.12], [-0.5, 0.12]] : [[-0.5, 0], [0.5, 0], [0.36, 0.2], [0.2, 0.32], [0.15, 0.55], [-0.15, 0.55], [-0.2, 0.32], [-0.36, 0.2]];
          b.fuege(b.scheibe(giebel.map(([gx, gy]) => [gx * breit, gy * breit]), 1.5).translate(0, h, 8.5), { farbe: f, art: "strahler" });
          b.dach(breit, breit * 0.5, 17, 0, h, 0, i % 2 ? dachrot : schiefer);
          b.quader(1.3, 3, 0.3, 0, 0, 9.1, matt(0.05, 0.12, 0.07));
        }, { mass: 1.25 });
        x += breit * 1.25;
      }
      b.bei(202, -458, () => {
        b.zylinder(9.5, 5.6, 26, 0, 0, 0, matt(0.16, 0.11, 0.065), 8); b.zylinder(13, 13, 1.2, 0, 9, 0, putz, 8);
        b.profil([[5.8, 0], [5.4, 3], [3, 5.5], [0, 6]], 0, 26, 0, matt(0.1, 0.07, 0.045), 12);
        for (let i = 0; i < 4; i++) {
          const w = 0.5 + (i * Math.PI) / 2;
          const [c, s] = [Math.cos(w), Math.sin(w)];
          b.balken([0, 28, 8], [c * 25, 28 + s * 25, 8], 0.45, putz);
          for (let k = 4; k < 25; k += 1.5) b.balken([c * k, 28 + s * k, 8], [c * k - s * 4.4, 28 + s * k + c * 4.4, 8], 0.14, putz, 3);
          b.balken([c * 4 - s * 4.4, 28 + s * 4 + c * 4.4, 8], [c * 25 - s * 4.4, 28 + s * 25 + c * 4.4, 8], 0.2, putz, 3);
        }
      }, { mass: 1.6, dreh: -0.3 });
      b.bei(60, -600, () => kirche(b, { turm: 87, tuerme: 1, breite: 13, schiff: [60, 27], helm: "haube", helmhoehe: 38, wand: ziegel, haube: kupfer }));
      b.stadt("altstadt", 200, [12, 20], [[-3000, 3000, -500, 0], [30, 90, -700, -500]]);
    },
  },
  Wien: {
    bild: "Stephansdom und Riesenrad",
    baum: "herbst", wasser: "blau",
    baue(b) {
      b.bei(65, -520, () => {
        kirche(b, { turm: 66, tuerme: 2, breite: 12, schiff: [100, 32], helm: "spitz", helmhoehe: 22, wand: stein, dach: matt(0.2, 0.18, 0.07) });
        b.quader(15, 62, 15, 24, 0, -48, stein); b.zylinder(9, 0.2, 74, 24, 62, -48, stein, 8);
        for (const s of [-1, 1]) for (const z of [-1, 1]) b.pyramide(4, 24, 4, 24 + s * 7, 60, -48 + z * 7, stein);
      }, { dreh: 0.35, mass: 1.2 });
      b.bei(240, -560, () => {
        const p = (w: number, r: number, z: number): [number, number, number] => [Math.cos(w) * r, 35 + Math.sin(w) * r, z];
        for (let i = 0; i < 30; i++) {
          const [w0, w1] = [i, i + 1].map((k) => (k / 30) * Math.PI * 2);
          for (const z of [-3, 3]) { b.balken(p(w0, 30, z), p(w1, 30, z), 0.5, stahl, 4); if (i % 2) b.balken(p(w0, 30, z), [0, 35, z], 0.15, stahl, 3); }
          if (i % 2) b.quader(4, 3.4, 5, p(w0, 31, 0)[0], p(w0, 31, 0)[1] - 1.7, 0, rot);
        }
        for (const s of [-15, 15]) for (const z of [-7, 7]) b.balken([s, 0, z], [0, 35, z * 0.6], 0.9, stahl);
      }, { mass: 1.6, dreh: -0.2 });
      b.stadt("hell", 320, [14, 22], [[20, 150, -700, -400], [180, 300, -640, -400]]);
    },
  },
  Prag: {
    bild: "Karlsbrücke und Prager Burg",
    baum: "laub", boden: "saftig",
    baue(b) {
      b.berg(120, -720, 420, 200, 62, huegel, (y) => (y > 40 ? [0.12, 0.11, 0.07] : gruen));
      b.bei(120, -690, () => {
        b.quader(230, 20, 22, 0, -4, 0, fenster(0.48, 0.42, 0.3)); b.dach(232, 9, 24, 0, 16, 0, dachrot, true);
        b.teil(10, 0, -45, () => { kirche(b, { turm: 82, tuerme: 2, breite: 9, schiff: [90, 34], helm: "spitz", helmhoehe: 30, wand: dunkelstein }); b.quader(13, 60, 13, 24, 0, -40, dunkelstein); b.profil([[7.5, 0], [7.5, 5], [3, 14], [2.5, 22], [0, 38]], 24, 60, -40, kupfer, 10); }, 0.5);
      }, { y: 56 });
      for (let i = 0; i < 13; i++) b.bei(-190 + i * 33, -335, () => { b.bogenwand(33, 13, 10, 0, -4, 0, dunkelstein, 1, 25, 11); b.quader(2.2, 5, 2, 16, 10, 4, dunkelstein); }, { y: 0 });
      b.bei(255, -345, () => { b.quader(12, 38, 11, 0, -4, 0, dunkelstein); b.pyramide(13, 18, 12, 0, 34, 0, schiefer, 0.15); }, { mass: 1.2 });
      b.stadt("altstadt", 330, [10, 17], [[-20, 260, -900, -600], [235, 275, -420, -300]]);
    },
  },
  Warschau: {
    bild: "Kulturpalast",
    baum: "birke",
    baue(b) {
      const w = fenster(0.4, 0.33, 0.23);
      b.bei(130, -640, () => {
        b.quader(130, 34, 80, 0, 0, 0, w); for (const x of [-52, 52]) for (const z of [-30, 30]) { b.quader(22, 62, 22, x, 0, z, w); b.pyramide(16, 12, 16, x, 62, z, sandstein, 0.4); }
        b.quader(46, 130, 46, 0, 0, 0, w); b.quader(36, 32, 36, 0, 130, 0, w);
        for (const x of [-21, 21]) for (const z of [-21, 21]) b.pyramide(6, 14, 6, x, 130, z, sandstein);
        b.quader(22, 18, 22, 0, 162, 0, sandstein); b.zylinder(8, 6, 12, 0, 180, 0, sandstein); b.zylinder(3, 0.3, 45, 0, 192, 0, stahl, 8);
      });
      b.stadt("hell", 240, [16, 32], [[50, 210, -760, -400]]);
      b.stadt("hochhaus", 14, [90, 190], [[-3000, 3000, -640, 0], [40, 220, -3000, 0]]);
    },
  },
  Kopenhagen: {
    bild: "Nyhavn",
    baum: null, wasser: "blau",
    baue(b) {
      const bunt: Farbe[] = [[0.55, 0.3, 0.04], [0.45, 0.08, 0.05], [0.1, 0.2, 0.34], [0.5, 0.46, 0.36], [0.5, 0.2, 0.05], [0.13, 0.27, 0.2]];
      let x = -230;
      for (let i = 0; x < 320; i++) {
        const [breit, h] = [11 + b.zufall() * 7, 15 + b.zufall() * 8];
        b.bei(x, -452 - Math.abs(x - 40) * 0.09, () => { b.quader(breit, h + 5, 15, 0, -5, 0, { farbe: bunt[i % bunt.length], art: "fenster" }); b.dach(breit, 7, 15, 0, h, 0, i % 3 ? dachrot : schiefer, i % 4 !== 0); }, { mass: 1.4 });
        x += breit * 1.4;
      }
      for (const [sx, sz] of [[-20, -330], [90, -318], [185, -335]]) b.bei(sx, sz, () => { // Alte Segelschiffe
        b.fuege(b.scheibe([[-15, 5], [-12, 0], [11, 0], [17, 6.5], [14, 4.4], [-13, 4]], 5), matt(0.12, 0.05, 0.03));
        for (const m of [-6, 5]) { b.balken([m, 3, 0], [m, 27, 0], 0.3, matt(0.25, 0.16, 0.08)); b.balken([m - 6, 11, 0], [m + 2, 11, 0], 0.18, matt(0.25, 0.16, 0.08)); b.balken([m, 27, 0], [m + 11, 5, 0], 0.07, schiefer, 3); b.balken([m, 27, 0], [m - 9, 5, 0], 0.07, schiefer, 3); }
      }, { y: 0, mass: 1.5 });
      b.bei(215, -600, () => { b.quader(16, 48, 16, 0, 0, 0, ziegel); b.profil([[8.5, 0], [8.5, 4], [5.5, 10], [5, 20], [3, 28], [1, 45], [0, 52]], 0, 48, 0, kupfer, 8); });
      b.stadt("altstadt", 180, [12, 20], [[-3000, 3000, -510, 0], [190, 240, -700, -500]]);
    },
  },
  Stockholm: {
    bild: "Stadshuset und Gamla Stan",
    baum: "birke", wasser: "blau",
    baue(b) {
      b.bei(140, -460, () => {
        b.quader(16, 82, 16, 45, -3, 0, ziegel); b.quader(10, 12, 10, 45, 79, 0, kupfer); b.pyramide(11, 7, 11, 45, 91, 0, kupfer, 0.3); b.zylinder(2, 0.2, 8, 45, 98, 0, gold, 8);
        b.quader(88, 28, 45, 0, -3, -8, fenster(0.25, 0.085, 0.05)); b.dach(90, 9, 46, 0, 25, -8, kupfer, true);
        b.bogenwand(74, 9, 3, -6, 0, 16, ziegel, 9, 5.5, 7.5);
      }, { mass: 1.2 });
      for (const [x, z, h] of [[-20, -560, 90], [-85, -600, 96], [30, -640, 66]]) b.bei(x, z, () => kirche(b, { turm: h, tuerme: 1, breite: 11, schiff: [40, 19], helm: "spitz", helmhoehe: h * 0.5, wand: ziegel, haube: schiefer }));
      b.stadt("altstadt", 300, [13, 22], [[80, 210, -540, -400], [-110, 50, -700, -520]]);
    },
  },
  Athen: {
    bild: "Akropolis mit Parthenon",
    baum: "zypresse", boden: "trocken",
    baue(b) {
      b.berg(120, -600, 190, 110, 78, (r) => (r < 0.62 ? 1 : Math.max(0, 1 - ((r - 0.62) / 0.38) ** 0.8)), (y) => (y > 18 ? [0.3, 0.25, 0.18] : [0.12, 0.12, 0.06]));
      b.bei(105, -590, () => {
        for (let i = 0; i < 3; i++) b.quader(72 - i, 0.7, 33 - i, 0, i * 0.7, 0, marmor);
        for (const z of [-14.5, 14.5]) saeulen(b, 17, -34, 34, 2.1, z, 10.4, 0.95, marmor);
        for (const x of [-34, 34]) for (let i = 1; i < 7; i++) b.zylinder(0.95, 0.8, 10.4, x, 2.1, -14.5 + i * 4.14, marmor, 12);
        b.quader(44, 9, 15, 0, 2.1, 0, marmor);
        for (const z of [-14.5, 14.5]) b.quader(70, 3.3, 2.4, 0, 12.5, z, marmor);
        for (const x of [-34, 34]) { b.quader(2.4, 3.3, 30, x, 12.5, 0, marmor); b.fuege(b.scheibe([[-15.5, 0], [15.5, 0], [0, 4]], 2.4).rotateY(Math.PI / 2).translate(x, 15.8, 0), marmor); }
      }, { y: 82, mass: 1.55, dreh: 0.42 });
      b.bei(205, -590, () => { saeulen(b, 6, -6, 6, 0, 4, 8, 0.6, marmor); b.quader(14, 9, 16, 0, 0, -6, marmor); b.dach(14, 3, 20, 0, 9, -4, marmor); }, { y: 78, mass: 1.5 });
      b.stadt("hell", 380, [9, 17], [[-60, 300, -700, -490]]);
    },
  },
  Moskau: {
    bild: "Basilius-Kathedrale und Kreml",
    baum: "birke", boden: "saftig",
    baue(b) {
      const [blau, gruenlich, gelb] = [strahler(0.08, 0.2, 0.42), strahler(0.08, 0.3, 0.16), strahler(0.6, 0.38, 0.08)];
      b.bei(90, -475, () => {
        b.quader(48, 9, 48, 0, 0, 0, putz);
        b.zylinder(6, 5, 38, 0, 0, 0, ziegel, 8); b.zylinder(5.4, 1.2, 18, 0, 38, 0, ziegel, 8); zwiebel(b, 0, 0, 57, 1.8, gold);
        const farben = [rote(), blau, gruenlich, gelb];
        for (let i = 0; i < 8; i++) { const w = (i / 8) * Math.PI * 2 + 0.2; const r = 17; zwiebel(b, Math.cos(w) * r, Math.sin(w) * r, i % 2 ? 22 : 30, i % 2 ? 3.4 : 4.6, farben[i % 4]); }
        b.zylinder(4, 3.6, 18, 26, 0, 12, putz, 8); b.zylinder(4, 0.2, 16, 26, 18, 12, gruenlich, 8);
      }, { mass: 2 });
      b.bei(255, -520, () => { // Erlöserturm und Mauer
        b.quader(17, 40, 17, 0, 0, 0, ziegel); b.quader(12, 14, 12, 0, 40, 0, ziegel); b.zylinder(7, 0.4, 20, 0, 54, 0, kupfer, 8);
        for (let d = 0; d < 4; d++) b.teil(0, 47, 0, () => b.fuege(zifferblatt(b, 3.6, 0.3, 6.2), gold), (d * Math.PI) / 2);
        b.kugel(1.4, 0, 75, 0, licht(4, 0.3, 0.2));
        b.quader(190, 15, 5, 95, 0, -4, ziegel); b.quader(100, 15, 5, -58, 0, -4, ziegel);
      }, { mass: 1.35 });
      b.bei(290, -700, () => { b.quader(20, 60, 20, 0, 0, 0, putz); kuppel(b, 8, 0, 60, 0, 8, putz, gold, 1.3); for (const x of [-32, -50]) { b.quader(18, 34, 18, x, 0, 0, putz); kuppel(b, 6, x, 34, 0, 6, putz, gold, 1.3); } });
      b.stadt("hell", 240, [16, 30], [[20, 340, -760, -400]]);
    },
  },
  "Mexiko-Stadt": {
    bild: "Engel der Unabhängigkeit",
    berge: 0.4,
    baum: "kaktus", boden: "trocken",
    baue(b) {
      b.bei(125, -450, () => {
        for (let i = 0; i < 4; i++) b.zylinder(14 - i * 2, 14 - i * 2, 1.4, 0, i * 1.4, 0, stein, 32);
        b.quader(8, 7, 8, 0, 5.6, 0, marmor); b.zylinder(1.9, 1.6, 24, 0, 12.6, 0, stein, 20); b.zylinder(1.7, 2.6, 2, 0, 36.6, 0, marmor);
        b.zylinder(0.9, 0.5, 4.6, 0, 38.6, 0, gold, 10); b.kugel(0.55, 0, 43.8, 0, gold); b.balken([0.4, 42.4, 0], [1.4, 45.4, 0], 0.22, gold);
        for (const s of [-1, 1]) b.flaeche(8, 8, (u, v) => [s * (0.4 + u * 4), 41.5 + u * 2.4 + (v - 0.5) * 2.6 * Math.sin((0.25 + u * 0.75) * Math.PI) - v * u, -0.6 - u * 0.7], gold);
      }, { mass: 2.7 });
      b.stadt("hell", 220, [12, 30], [[75, 175, -520, -400]]);
      b.stadt("hochhaus", 34, [60, 220], [[-3000, 3000, -560, 0], [90, 165, -3000, 0]]);
    },
  },
  "Buenos Aires": {
    bild: "Obelisk",
    baum: "laub", wasser: "braun",
    baue(b) {
      b.bei(115, -460, () => { b.quader(9, 4, 9, 0, 0, 0, putz); b.pyramide(6.8, 60, 6.8, 0, 4, 0, putz, 0.52); b.pyramide(3.55, 4, 3.55, 0, 64, 0, putz); }, { mass: 1.9 });
      b.stadt("hell", 330, [22, 50], [[60, 170, -640, -400]]);
      b.stadt("hochhaus", 16, [80, 150], [[-3000, 3000, -700, 0], [60, 170, -3000, 0]]);
    },
  },
  Kairo: {
    bild: "Pyramiden von Gizeh und Sphinx",
    boden: "wueste",
    baum: "palme",
    baue(b) {
      const kalk = strahler(0.42, 0.31, 0.18);
      const pyramide = (x: number, z: number, breit: number, h: number) => b.bei(x, z, () => {
        const n = 44;
        for (let i = 0; i < n; i++) { const w = breit * (1 - i / n); b.quader(w, h / n + 0.2, w, 0, (i * h) / n, 0, kalk); }
      }, { dreh: 0.6 });
      pyramide(150, -860, 230, 146); pyramide(-90, -1150, 215, 143); pyramide(330, -1000, 104, 65);
      b.bei(40, -470, () => {
        b.quader(46, 8, 13, 0, 0, 0, kalk); for (const z of [-4.5, 4.5]) b.quader(26, 4, 3.6, -34, 0, z, kalk);
        b.quader(9, 9, 10, -19, 8, 0, kalk); b.kugel(5, -20, 20, 0, kalk, 1.15); b.pyramide(8, 9, 14, -18, 13.5, 0, kalk, 0.55);
      }, { mass: 1.5, dreh: 0.35 });
      b.stadt("sand", 60, [6, 14], [[-30, 3000, -3000, 0]]);
    },
  },
  Nairobi: {
    bild: "Kenyatta-Konferenzzentrum",
    baum: "akazie", boden: "savanne",
    baue(b) {
      b.bei(130, -560, () => {
        b.zylinder(18, 18, 96, 0, 0, 0, fenster(0.32, 0.2, 0.13), 32); b.zylinder(23, 23, 6, 0, 92, 0, beton, 32); b.zylinder(23, 14, 6, 0, 98, 0, stein, 32);
        b.zylinder(0.8, 0.8, 8, 0, 104, 0, stahl); b.zylinder(24, 3, 24, -44, 0, 12, matt(0.28, 0.16, 0.1), 16);
      }, { mass: 1.3 });
      b.stadt("hell", 200, [12, 34], [[60, 180, -660, -400]]);
      b.stadt("hochhaus", 26, [60, 180], [[-3000, 3000, -600, 0], [80, 180, -3000, 0]]);
    },
  },
  Peking: {
    bild: "Himmelstempel",
    baum: "laub", wasser: "gruen",
    baue(b) {
      const blau = strahler(0.05, 0.12, 0.3);
      b.bei(130, -480, () => {
        for (let i = 0; i < 3; i++) { b.zylinder(45 - i * 8, 45 - i * 8, 2.6, 0, i * 2.6, 0, marmor, 48); for (let k = 0; k < 40; k++) b.teil(0, i * 2.6 + 2.6, 0, () => b.quader(0.6, 1.5, 0.6, 0, 0, 44.4 - i * 8, marmor), (k / 40) * Math.PI * 2); }
        [[15, 9, 20], [11.5, 6, 15.5], [8, 5, 12]].reduce((y, [r, h, dach], i) => {
          b.zylinder(r, r, h, 0, y, 0, strahler(0.4, 0.07, 0.04), 32); b.zylinder(r * 1.06, r * 1.12, 1.4, 0, y + h - 1.4, 0, strahler(0.08, 0.25, 0.28), 32);
          b.profil([[dach, 0], [dach * 0.8, 1.6], [dach * 0.6, i === 2 ? 5 : 3.4], ...(i === 2 ? ([[2, 9], [0.8, 10]] as [number, number][]) : [])], 0, y + h, 0, blau, 48);
          return y + h + 3;
        }, 7.8);
        b.kugel(1.7, 0, 45.5, 0, gold, 1.5);
      }, { mass: 1.9 });
      b.stadt("hell", 200, [8, 26], [[30, 230, -640, -400]]);
      b.stadt("hochhaus", 40, [70, 260], [[-3000, 3000, -800, 0], [60, 200, -3000, 0]]);
    },
  },
  Seoul: {
    bild: "N Seoul Tower und Palast Gyeongbokgung",
    baum: "kirsche",
    baue(b) {
      b.berg(200, -1050, 520, 330, 240, huegel, () => gruen);
      b.bei(200, -1050, () => { b.zylinder(6, 4.5, 110, 0, 0, 0, beton); b.profil([[5, 0], [14, 6], [14, 22], [10, 28], [4, 30]], 0, 98, 0, stahl); b.zylinder(14.3, 14.3, 4, 0, 108, 0, licht(0.4, 0.9, 1.3)); b.zylinder(3, 0.4, 100, 0, 128, 0, putz, 8); }, { y: 232 });
      b.bei(95, -465, () => {
        for (let i = 0; i < 2; i++) b.quader(52 - i * 6, 2.4, 38 - i * 6, 0, i * 2.4, 0, marmor);
        saeulen(b, 6, -15, 15, 4.8, 10.5, 9, 0.7, rot); b.quader(31, 9, 20, 0, 4.8, 0, strahler(0.3, 0.06, 0.04)); pagodendach(b, 42, 8, 31, 13.4, schiefer);
        b.quader(22, 6, 13, 0, 18, 0, strahler(0.1, 0.25, 0.2)); pagodendach(b, 32, 10, 23, 23, schiefer);
      }, { mass: 1.8 });
      b.stadt("hell", 200, [12, 34], [[30, 160, -580, -400]]);
      b.stadt("hochhaus", 45, [60, 200], [[-3000, 3000, -640, 0], [110, 290, -3000, 0]]);
    },
  },
  Singapur: {
    bild: "Marina Bay Sands",
    baum: "palme",
    boden: "saftig", wasser: "gruen",
    baue(b) {
      b.bei(150, -560, () => {
        for (const x of [-95, 0, 95]) for (const s of [-1, 1]) b.fuege(b.scheibe([[s * 4, 0], [s * 24, 0], [s * 11, 95], [s * 8, 190], [0, 190], [0, 95]], 42).rotateY(Math.PI / 2 + x * 0.0016).translate(x, 0, 0), glas(0.16, 0.2, 0.23));
        // Das „Schiff“ auf dem Dach
        b.flaeche(40, 12, (u, v) => { const q = u * 2 - 1; const br = 19 * (1 - Math.abs(q) ** 3); const a = v * Math.PI; return [q * 172 + 12, 203 - Math.sin(a) * 10, -Math.cos(a) * br - q * q * 12]; }, putz);
        b.quader(300, 1.4, 26, 8, 202, -4, beton); for (let i = 0; i < 18; i++) b.kugel(4, -130 + i * 16, 206, -4, matt(0.05, 0.13, 0.03));
      }, { dreh: -0.15, mass: 0.95 });
      b.bei(-20, -470, () => { for (let i = 0; i < 9; i++) b.teil(0, 0, 0, () => b.flaeche(8, 14, (u, v) => { const w = (u - 0.5) * 1.1 * Math.sin(v * Math.PI * 0.94 + 0.1); return [w * 16, 3 + 34 * v ** 1.4, 10 + 23 * v]; }, putz), (i / 10) * Math.PI * 2); b.zylinder(14, 11, 4, 0, 0, 0, beton); }, { mass: 1.1 }); // ArtScience Museum
      b.stadt("hochhaus", 80, [70, 260], [[0, 340, -3000, 0], [-3000, 3000, -560, 0]]);
      b.stadt("hell", 60, [10, 24], [[-60, 340, -640, -400]]);
    },
  },
  Bangkok: {
    bild: "Wat Arun",
    baum: "palme",
    boden: "saftig", wasser: "braun",
    baue(b) {
      const prang = (x: number, z: number, h: number, r: number) => {
        for (let i = 0; i < 7; i++) b.quader(r * (2 - i * 0.16), h * 0.06, r * (2 - i * 0.16), x, i * h * 0.06, z, i % 2 ? marmor : putz);
        b.profil([[r * 0.62, 0], [r * 0.5, h * 0.1], [r * 0.42, h * 0.22], [r * 0.4, h * 0.36], [r * 0.32, h * 0.46], [r * 0.14, h * 0.52], [0, h * 0.54]], x, h * 0.42, z, marmor, 12);
        b.zylinder(r * 0.05, 0.1, h * 0.1, x, h * 0.95, z, gold, 6);
      };
      b.bei(130, -470, () => { prang(0, 0, 70, 22); for (const x of [-27, 27]) for (const z of [-27, 27]) prang(x, z, 34, 9); b.quader(80, 4, 80, 0, -2, 0, marmor); }, { mass: 1.7, dreh: 0.4 });
      b.bei(10, -470, () => { b.quader(24, 11, 34, 0, 0, 0, putz); b.dach(30, 10, 40, 0, 10, 0, strahler(0.5, 0.17, 0.04)); b.dach(22, 12, 30, 0, 13, 0, strahler(0.5, 0.17, 0.04)); saeulen(b, 6, -11, 11, 0, 20, 10, 0.7, putz); }, { mass: 1.3 });
      b.stadt("hell", 180, [8, 24], [[-30, 220, -600, -400]]);
      b.stadt("hochhaus", 55, [70, 270], [[-3000, 3000, -720, 0], [60, 200, -3000, 0]]);
    },
  },
  "Kuala Lumpur": {
    bild: "Petronas Towers",
    baum: "dschungel", boden: "saftig",
    baue(b) {
      const g = glas(0.2, 0.23, 0.25);
      for (const x of [105, 205]) b.bei(x, -900, () => {
        [[23, 0, 270], [20.5, 270, 55], [17.5, 325, 30], [13.5, 355, 18], [8, 373, 12]].forEach(([r, y, h]) => { b.zylinder(r, r, h, 0, y, 0, g, 16); b.quader(r * 1.7, h, r * 1.7, 0, y, 0, g); b.zylinder(r * 1.05, r * 1.05, 1.5, 0, y + h - 1, 0, stahl, 16); });
        b.zylinder(6, 0.8, 34, 0, 385, 0, stahl, 12); b.zylinder(0.9, 0.2, 34, 0, 418, 0, stahl, 8); b.kugel(2.6, 0, 422, 0, stahl);
        b.teil(x < 150 ? -34 : 34, 0, -14, () => b.zylinder(14, 14, 175, 0, 0, 0, g, 16));
      });
      b.bei(155, -900, () => { b.quader(60, 9, 6, 0, 170, 0, stahl); for (const s of [-1, 1]) b.balken([s * 26, 118, 0], [0, 170, 0], 1.4, stahl); }); // Himmelsbrücke
      b.bei(300, -1100, () => { b.zylinder(8, 6, 320, 0, 0, 0, beton); b.profil([[6, 0], [22, 14], [22, 24], [8, 32]], 0, 315, 0, stahl); b.zylinder(3, 0.4, 75, 0, 346, 0, putz, 8); });
      b.stadt("hochhaus", 70, [40, 160], [[40, 350, -3000, 0], [-3000, 3000, -560, 0]]);
      b.stadt("hell", 130, [10, 26], [[80, 240, -960, -640]]);
    },
  },
};




/** Auto aus wenigen Flächen, entlang der z-Achse. Man sieht entweder die Scheinwerfer oder die Rücklichter. */
export function auto(b: Bau, x: number, z: number, lack: Stoff, taxi: boolean, vorne: boolean) {
  b.bei(x, z, () => {
    b.fuege(b.scheibe([[-2.4, 0.4], [2.4, 0.4], [2.45, 0.85], [1.5, 0.98], [0.85, 1.5], [-1.1, 1.52], [-1.9, 1.02], [-2.4, 0.95]], 1.8).rotateY(Math.PI / 2), lack);
    b.fuege(b.scheibe([[1.25, 1.02], [0.78, 1.42], [-1.02, 1.44], [-1.65, 1.04]], 1.84).rotateY(Math.PI / 2), matt(0.012, 0.014, 0.018));
    for (const wx of [-0.86, 0.86]) for (const wz of [-1.5, 1.5]) b.fuege(b.scheibe(Array.from({ length: 14 }, (_, i) => [Math.cos((i / 14) * 6.283) * 0.34, 0.34 + Math.sin((i / 14) * 6.283) * 0.34]), 0.24).rotateY(Math.PI / 2).translate(wx, 0, wz), matt(0.012, 0.012, 0.013));
    for (const wx of [-0.65, 0.65]) b.quader(0.36, 0.16, 0.06, wx, 0.72, 2.42, vorne ? licht(5, 4.6, 3.6) : licht(2.6, 0.12, 0.06));
    if (taxi) b.quader(0.7, 0.2, 0.3, 0, 1.52, 0, licht(2, 1.7, 0.9));
  }, { y: 0 });
}

