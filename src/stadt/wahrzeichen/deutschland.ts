import {
  beton, glas, kupfer, licht, putz, rot, saeulen, sandstein,
  stahl, strahler, type Bau,
} from "./bau.ts";
import type { Bauplan } from "./index.ts";

/** Rot-weißer Sendemast. */
function antenne(b: Bau, x: number, von: number, bis: number, dick: number) {
  const n = 7;
  for (let i = 0; i < n; i++) {
    const h = (bis - von) / n;
    b.zylinder(dick * (1 - i / n) + 0.3, dick * (1 - (i + 1) / n) + 0.3, h, x, von + i * h, 0, i % 2 ? putz : rot, 12);
  }
  b.kugel(1.6, x, bis, 0, licht(6, 0.4, 0.2));
}


export const deutschland: Record<string, Bauplan> = {
  Berlin: {
    bild: "Fernsehturm und Brandenburger Tor",
    baum: "laub",
    baue(b) {
      b.bei(205, -800, () => {
        b.profil([[17, -6], [12, 6], [8.5, 30], [6.4, 90], [4.8, 198]], 0, 0, 0, beton);
        b.kugel(16, 0, 213, 0, strahler(0.42, 0.44, 0.47));
        for (const y of [207, 213]) b.zylinder(16.1, 16.1, 2.2, 0, y - 1, 0, glas(0.1, 0.12, 0.14), 40);
        b.zylinder(6, 4, 18, 0, 228, 0, stahl);
        antenne(b, 0, 246, 368, 3.2);
      });
      b.bei(45, -455, () => {
        for (const z of [-5, 5]) saeulen(b, 6, -13.5, 13.5, 0, z, 15, 1.15, sandstein);
        b.quader(33, 5.5, 13, 0, 15, 0, sandstein);
        b.quader(18, 3, 10, 0, 20.5, 0, sandstein);
        for (const x of [-22, 22]) {
          saeulen(b, 4, x - 5, x + 5, 0, 5, 9, 0.7, sandstein);
          b.quader(12, 9, 8, x, 0, -1, sandstein);
          b.dach(13, 3, 12, x, 9, 0, sandstein);
        }
        for (const x of [-3, -1, 1, 3]) b.quader(0.8, 2.6, 3, x, 23.5, 3, kupfer); // Die vier Pferde der Quadriga
        b.zylinder(1.4, 0.5, 5.5, 0, 23.5, -1, kupfer, 8);
      }, { mass: 1.5, dreh: -0.15 });
      b.stadt("hell", 260, [16, 26], [[-10, 105, -600, -400], [170, 240, -840, -500]]);
    },
  },
};
