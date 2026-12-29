/** Hauptstädte, die es bei GLBES nicht gibt. Dort steht für diese Länder eine andere Stadt. */
import { dunkelstein, gold, kuppel, marmor, matt, putz, sandstein, schiefer, stahl, stein, strahler, type Bau, type Farbe } from "./bau.ts";
import type { Bauplan } from "./index.ts";
import { eiffelturm, gipfel, huegel, huette, minarett, palast, palme, stroh, stufenpyramide } from "./teile.ts";

const lehmrot = strahler(0.36, 0.2, 0.11);
const weiss = strahler(0.6, 0.58, 0.54);
const gruendach = strahler(0.06, 0.24, 0.14);

/** Goldene Pagode: breite Stufen, Glocke, lange Spitze. */
function goldpagode(b: Bau, r: number, h: number) {
  b.profil([[r, 0], [r, h * 0.05], [r * 0.86, h * 0.05], [r * 0.86, h * 0.1], [r * 0.72, h * 0.1], [r * 0.7, h * 0.17], [r * 0.5, h * 0.24], [r * 0.43, h * 0.36], [r * 0.24, h * 0.5], [r * 0.15, h * 0.62], [r * 0.12, h * 0.75], [r * 0.03, h * 0.9], [0, h]], 0, 0, 0, gold, 40);
}

export const ergaenzt: Record<string, Bauplan> = {
  Rabat: {
    bild: "Hassan-Turm und Mausoleum Mohammeds V.", wasser: "blau", boden: "trocken", baum: "palme",
    baue(b) {
      b.bei(40, -475, () => {
        b.quader(250, 6, 110, 30, -3, 0, sandstein);
        b.quader(22, 60, 22, -60, 3, 0, lehmrot);
        for (const y of [16, 30, 44]) for (const x of [-5.5, 0, 5.5]) b.quader(2.4, 8, 0.6, -60 + x, y, 11.1, dunkelstein);
        // Die Säulen der Moschee, die nie fertig wurde
        for (let i = 0; i < 12; i++) for (let k = 0; k < 5; k++) b.zylinder(1.5, 1.4, 5 + b.zufall() * 6, -34 + i * 8, 3, -30 + k * 15, marmor, 8);
        b.quader(34, 22, 34, 105, 3, 0, marmor);
        b.pyramide(38, 17, 38, 105, 25, 0, gruendach);
        b.kugel(1.6, 105, 43, 0, gold);
      });
      b.stadt("weiss", 150, [10, 26], [[-120, 200, -560, -400]]);
    },
  },
  Dodoma: {
    bild: "Löwenfelsen und Parlament", grund: "land", boden: "savanne", baum: "akazie",
    baue(b) {
      b.berg(260, -760, 260, 170, 90, huegel, () => [0.13, 0.11, 0.06]);
      const fels = (y: number): Farbe => (y > 60 ? [0.33, 0.28, 0.23] : [0.26, 0.21, 0.17]);
      for (const [x, z, r, h] of [[230, -745, 42, 100], [290, -760, 52, 122], [345, -770, 34, 96], [180, -770, 30, 74]]) b.klumpen(r, x, h - r, z, { farbe: fels, art: "matt" }, 1.1);
      b.bei(70, -330, () => {
        b.zylinder(46, 46, 14, 0, 0, 0, putz, 40);
        b.zylinder(47, 30, 7, 0, 14, 0, matt(0.2, 0.08, 0.05), 40);
        kuppel(b, 16, 0, 21, 0, 5, putz, gruendach, 0.8);
        for (const x of [-72, 72]) b.quader(44, 16, 22, x, 0, 6, putz);
      });
      b.stadt("blech", 150, [5, 12], [[-30, 170, -390, -260], [130, 420, -900, -620]]);
    },
  },
  Naypyidaw: {
    bild: "Uppatasanti-Pagode", wasser: "gruen", boden: "saftig", baum: "dschungel", berge: 0.3,
    baue(b) {
      b.berg(110, -590, 260, 130, 24, huegel, () => [0.05, 0.1, 0.03]);
      b.bei(110, -560, () => {
        b.quader(170, 12, 100, 0, 0, 0, weiss);
        b.teil(0, 12, 0, () => goldpagode(b, 44, 124));
        for (let i = 0; i < 16; i++) { const w = (i / 16) * 6.283; b.teil(Math.cos(w) * 70, 12, Math.sin(w) * 42, () => goldpagode(b, 5, 17)); }
        for (let i = 0; i < 12; i++) b.quader(24, 1.2, 5, 0, i, 52 + (11 - i) * 3, weiss);
      }, { y: 14 });
      b.stadt("ziegeldach", 90, [9, 20], [[-60, 280, -700, -420]]);
    },
  },
  "Porto-Novo": {
    bild: "Große Moschee mit bunter Fassade", grund: "platz", pflaster: [0.4, 0.22, 0.13], baum: "palme",
    baue(b) {
      const [gelb, rosa, blau] = [strahler(0.56, 0.4, 0.14), strahler(0.5, 0.22, 0.16), strahler(0.14, 0.3, 0.42)];
      b.bei(48, -150, () => {
        b.quader(46, 17, 60, 0, 0, -30, gelb);
        b.dach(48, 9, 60, 0, 17, -30, matt(0.24, 0.09, 0.05));
        b.fuege(b.scheibe([[-23, 0], [23, 0], [23, 19], [15, 21], [10, 28], [0, 32], [-10, 28], [-15, 21], [-23, 19]], 2.4), rosa);
        for (const x of [-18, -6, 6, 18]) b.quader(1.6, 19, 1, x, 0, 1.6, weiss);
        for (const x of [-12, 0, 12]) { b.quader(5, 8, 0.6, x, 1, 1.4, blau); b.quader(4, 5, 0.6, x, 12, 1.4, blau); }
        for (const x of [-28, 28]) { b.quader(9, 32, 9, x, 0, -2, gelb); b.quader(11, 1.6, 11, x, 20, -2, weiss); b.quader(7, 7, 7, x, 32, -2, rosa); b.kugel(3.6, x, 41, -2, blau); }
      });
      b.zeile("buntdach", -150, 0, -172, [7, 12]);
      for (const x of [-60, -28, 96, 120]) palme(b, x, 4, -132, 15);
      b.stadt("blech", 150, [5, 11]);
    },
  },
  Gitega: {
    bild: "Heiligtum der königlichen Trommeln in Gishora", grund: "land", boden: "saftig", baum: "laub",
    baue(b) {
      for (const [x, z, r, h] of [[-520, -1250, 520, 150], [120, -1400, 640, 190], [700, -1300, 520, 160]]) b.berg(x, z, r, 260, h, huegel, () => [0.06, 0.12, 0.04]);
      b.berg(60, -330, 210, 90, 16, huegel, () => [0.07, 0.13, 0.04]);
      b.bei(60, -320, () => {
        b.profil([[17, 0], [18.5, 5], [16.5, 12], [11, 19], [4.5, 24], [1, 28], [0, 30]], 0, 0, 0, stroh, 36);
        b.quader(6, 8, 3, 0, 0, 17.6, matt(0.05, 0.035, 0.025));
        for (const [x, z, r] of [[-44, 8, 9], [-66, -8, 7], [44, 6, 9], [68, -10, 7], [30, -26, 8]]) b.bei(x, z, () => huette(b, 0, 0, r, stroh, 1.3), { y: 0 });
        for (let i = 0; i < 9; i++) { b.zylinder(1.9, 1.5, 3.4, -24 + i * 6, 0, 32, matt(0.3, 0.05, 0.03), 12); b.zylinder(1.95, 1.95, 0.4, -24 + i * 6, 3.4, 32, putz, 12); }
      }, { y: 19 });
      b.stadt("blech", 110, [5, 10], [[-90, 210, -400, -250]]);
    },
  },
  Belmopan: {
    bild: "Nationalversammlung in Form eines Maya-Tempels", grund: "land", boden: "saftig", baum: "dschungel",
    baue(b) {
      for (const [x, z, r, h] of [[-300, -1500, 700, 190], [500, -1600, 800, 240]]) b.berg(x, z, r, 300, h, huegel, () => [0.045, 0.09, 0.04]);
      b.bei(60, -300, () => {
        b.berg(0, 0, 130, 90, 12, huegel, () => [0.06, 0.13, 0.04]);
        b.teil(0, 9, 0, () => {
          stufenpyramide(b, 86, 18, 4, stein, 0.62);
          b.quader(50, 15, 34, 0, 18, 0, putz);
          for (let i = 0; i < 9; i++) b.quader(2.2, 15, 2, -22 + i * 5.5, 18, 17.6, stein);
          b.pyramide(58, 9, 42, 0, 33, 0, stein, 0.7);
          b.zylinder(0.5, 0.3, 20, 0, 42, 0, stahl, 6);
        });
        for (const x of [-92, 92]) { b.quader(44, 13, 20, x, 0, -6, putz); b.quader(48, 2, 24, x, 13, -6, stein); }
      });
      b.stadt("tropen", 90, [6, 12], [[-90, 210, -400, -210]]);
    },
  },
  Ramallah: {
    bild: "Mausoleum mit Minarett vor den Hügeln", grund: "platz", pflaster: [0.46, 0.41, 0.32], baum: "pinie",
    baue(b) {
      const jerusalem = strahler(0.52, 0.44, 0.31);
      b.bei(44, -125, () => {
        b.quader(70, 1.2, 46, 0, 0, 0, jerusalem);
        b.quader(24, 24, 24, 0, 1.2, 0, jerusalem);
        for (const x of [-7, 0, 7]) b.quader(4, 17, 0.5, x, 3, 12.2, { farbe: [0.06, 0.1, 0.12], art: "glas" });
        b.quader(25, 1.4, 25, 0, 25.2, 0, putz);
      });
      b.bei(92, -150, () => { b.quader(30, 12, 26, 0, 0, 0, jerusalem); minarett(b, -20, 6, 46, jerusalem); });
      b.hangstadt("sand", 170, [8, 20], { x: 190, z: -560, rx: 440, rz: 240, h: 80, farbe: [0.26, 0.23, 0.14] });
      b.stadt("sand", 130, [9, 24], [[-60, 640, -820, -300]]);
    },
  },
  Tokio: {
    bild: "Tokyo Tower und Zojo-ji-Tempel", wasser: "klar", baum: "kirsche",
    baue(b) {
      b.bei(130, -520, () => eiffelturm(b, 250, strahler(0.6, 0.12, 0.04), 74));
      b.bei(130, -520, () => { b.quader(40, 14, 40, 0, 0, 0, weiss); b.quader(26, 12, 26, 0, 108, 0, weiss); });
      b.bei(10, -480, () => palast(b, 70, 16, 30, [0.36, 0.06, 0.035], schiefer, { ecken: false }));
      gipfel(b, [[-1500, -5600, 1700, 900]], [0.2, 0.22, 0.28], 560);
      b.stadt("hochhaus", 190, [24, 150], [[60, 200, -600, -430], [-40, 60, -540, -430]]);
      b.stadt("hell", 60, [14, 34], [[60, 200, -600, -430], [-40, 60, -540, -430]]);
    },
  },
};
