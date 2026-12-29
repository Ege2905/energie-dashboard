import type { BufferGeometry, Vector3 } from "three";
import { seeabstand, standhoehe, type Grund } from "./talform.ts";

/** Ein runder Bauplatz. `hoch` ist die Höhe dessen, was darauf steht. */
type Bedarf = { radius: number; hoch: number; wichtig: number };
export type Platz = { x: number; z: number; y: number; radius: number; hoch: number };

const FELD = 20;
const [LINKS, RECHTS, HINTEN, VORNE] = [-1100, 1100, -1700, 40];
const BREIT = (RECHTS - LINKS) / FELD;
/** So hoch liegen die Inseln, auf denen Kraftwerke im Meer stehen. */
export const INSELHOEHE = 3.4;

/** Merkt sich für jedes Feld von 20 mal 20 Metern, wie hoch dort gebaut ist. */
export class Hoehenkarte {
  private hoch = new Float32Array(BREIT * ((VORNE - HINTEN) / FELD));

  constructor(formen: BufferGeometry[]) {
    for (const form of formen) {
      const ort = form.getAttribute("position");
      for (let i = 0; i < ort.count; i += 3) {
        const x = [ort.getX(i), ort.getX(i + 1), ort.getX(i + 2)];
        const z = [ort.getZ(i), ort.getZ(i + 1), ort.getZ(i + 2)];
        const y = Math.max(ort.getY(i), ort.getY(i + 1), ort.getY(i + 2));
        for (let a = Math.min(...x); a <= Math.max(...x) + FELD; a += FELD)
          for (let b = Math.min(...z); b <= Math.max(...z) + FELD; b += FELD) {
            const s = stelle(Math.min(a, Math.max(...x)), Math.min(b, Math.max(...z)));
            if (s >= 0) this.hoch[s] = Math.max(this.hoch[s], y);
          }
      }
    }
  }

  bei(x: number, z: number): number {
    const s = stelle(x, z);
    return s < 0 ? 0 : this.hoch[s];
  }

  /** Alle Felder, auf denen etwas Hohes steht. */
  get hohes(): { x: number; z: number; hoch: number }[] {
    const liste = [];
    for (let i = 0; i < this.hoch.length; i++)
      if (this.hoch[i] > 26) liste.push({ x: LINKS + ((i % BREIT) + 0.5) * FELD, z: HINTEN + (Math.floor(i / BREIT) + 0.5) * FELD, hoch: this.hoch[i] });
    return liste;
  }
}

function stelle(x: number, z: number): number {
  const [i, k] = [Math.floor((x - LINKS) / FELD), Math.floor((z - HINTEN) / FELD)];
  return i < 0 || i >= BREIT || k < 0 || z >= VORNE ? -1 : k * BREIT + i;
}

/** Wohin man vom Auge aus schaut: Mitte und halbe Breite, gemessen in Metern zur Seite je Meter nach vorn. */
export type Ausschnitt = { mitte: number; weit: number };

type Punkt = { x: number; y: number; z: number };
/** Verdeckt ein runder Turm bei `platz` den Blick vom Auge auf diesen Punkt? */
export function verdeckt(auge: Punkt, punkt: Punkt, platz: { x: number; z: number; radius: number; oben: number }): boolean {
  const [dx, dz] = [punkt.x - auge.x, punkt.z - auge.z];
  const laenge = Math.hypot(dx, dz);
  const t = ((platz.x - auge.x) * dx + (platz.z - auge.z) * dz) / laenge ** 2;
  if (t <= 0.02 || t >= 1 - platz.radius / laenge) return false;
  const quer = Math.hypot(auge.x + dx * t - platz.x, auge.z + dz * t - platz.z);
  return quer < platz.radius && auge.y + (punkt.y - auge.y) * t < platz.oben;
}

/**
 * Sucht für jedes Kraftwerk einen Platz: frei, vom Auge aus gut zu sehen, und nicht vor dem Wahrzeichen.
 * Jeder mögliche Platz bekommt Strafpunkte, der mit den wenigsten gewinnt.
 */
export function findePlaetze(bedarf: Bedarf[], karte: Hoehenkarte, grund: Grund, auge: Vector3, { mitte, weit }: Ausschnitt, zufall: () => number): (Platz | null)[] {
  const plaetze: (Platz | null)[] = bedarf.map(() => null);
  const belegt: Platz[] = [];
  const hohes = karte.hohes.filter((h) => Math.abs(h.x) < 0.75 * (auge.z - h.z));
  const probe = hohes.filter((_, i) => i % Math.ceil(hohes.length / 160) === 0);
  const boden = (x: number, z: number) => (grund === "meer" ? INSELHOEHE : standhoehe(x, z, grund));
  const vorne = grund === "see" ? -330 : -260;
  // Große Kraftwerke zuerst, kleine finden immer noch eine Lücke.
  const reihenfolge = bedarf.map((_, i) => i).sort((a, b) => bedarf[b].wichtig - bedarf[a].wichtig);

  for (const nr of reihenfolge) {
    const { hoch, wichtig } = bedarf[nr];
    for (const mass of [1, 0.8, 0.62]) {
      const radius = bedarf[nr].radius * mass;
      let [bester, wenigste]: [Platz | null, number] = [null, Infinity];
      for (let z = vorne - radius; z > HINTEN + 300; z -= 45)
        for (let x = LINKS + 100; x <= RECHTS - 100; x += 45) {
          const weite = auge.z - z;
          const seite = Math.abs(x - mitte * weite);
          if (seite + radius * 0.6 > weite * weit) continue;
          if (belegt.some((p) => Math.hypot(p.x - x, p.z - z) < p.radius + radius + 14)) continue;
          const y = boden(x, z);
          if (!istFrei(karte, x, z, radius, y, grund)) continue;
          const oben = y + hoch;
          let strafe = weite / (260 + 260 * wichtig) + (seite / weite / weit) * 0.8 + zufall() * 0.35;
          // Ist es selbst zu sehen? Geprüft werden drei Stellen auf halber Höhe.
          for (const quer of [-0.6, 0, 0.6]) if (!sichtbar(karte, auge, { x: x + quer * radius, y: y + hoch * 0.45, z })) strafe += 4;
          for (const p of belegt) {
            if (verdeckt(auge, { x, y: y + hoch * 0.4, z }, { ...p, oben: p.y + p.hoch })) strafe += 2.5;
            if (verdeckt(auge, { x: p.x, y: p.y + p.hoch * 0.4, z: p.z }, { x, z, radius, oben })) strafe += 2.5;
          }
          let davor = 0;
          for (const h of probe) if (verdeckt(auge, { x: h.x, y: h.hoch * 0.7, z: h.z }, { x, z, radius: radius * 0.8, oben: y + hoch * 0.8 })) davor++;
          strafe += Math.min(8, davor * 0.9);
          if (strafe < wenigste) [bester, wenigste] = [{ x, z, y, radius, hoch }, strafe];
        }
      if (bester && (wenigste < 9 || mass < 0.7)) {
        plaetze[nr] = bester;
        belegt.push(bester);
        break;
      }
    }
  }
  return plaetze;
}

function istFrei(karte: Hoehenkarte, x: number, z: number, radius: number, y: number, grund: Grund): boolean {
  if (grund === "see")
    for (let w = 0; w < 6.28; w += 0.7) if (seeabstand(x + Math.cos(w) * radius, z + Math.sin(w) * radius) < 1.08) return false;
  const r = radius + 8;
  for (let a = -r; a <= r; a += FELD) for (let b = -r; b <= r; b += FELD) if (Math.hypot(a, b) <= r && karte.bei(x + a, z + b) > y + 5) return false;
  return true;
}

function sichtbar(karte: Hoehenkarte, auge: Punkt, punkt: Punkt): boolean {
  for (let t = 0.1; t < 0.97; t += 0.025) {
    const [x, y, z] = [auge.x + (punkt.x - auge.x) * t, auge.y + (punkt.y - auge.y) * t, auge.z + (punkt.z - auge.z) * t];
    if (karte.bei(x, z) > y) return false;
  }
  return true;
}
