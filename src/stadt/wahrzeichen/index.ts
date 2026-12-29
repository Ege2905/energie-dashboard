import type { Baumart } from "../baeume.ts";
import type { Grund } from "../talform.ts";
import { Bau, type Farbe } from "./bau.ts";
import { deutschland } from "./deutschland.ts";
import { europa } from "./europa.ts";
import { vorderasien } from "./vorderasien.ts";
import { suedasien } from "./suedasien.ts";
import { ostasien } from "./ostasien.ts";
import { afrika } from "./afrika.ts";
import { ergaenzt } from "./ergaenzt.ts";
import { nordamerika } from "./nordamerika.ts";
import { suedamerika } from "./suedamerika.ts";
import { ozeanien } from "./ozeanien.ts";
import { welt } from "./welt.ts";

export type Bauplan = {
  /** Was zu sehen ist, für den Text auf der Seite. */
  bild: string;
  baue: (b: Bau) => void;
  /** Wie hoch die Berge am Horizont auch ohne Schnee sind, 0 bis 1. */
  berge?: number;
  /** Was vor der Kamera liegt. Ohne Angabe ein See. */
  grund?: Grund;
  boden?: Bodenart;
  wasser?: keyof typeof wasserfarben;
  /** Farbe der Steinplatten bei `grund: "platz"`. */
  pflaster?: Farbe;
  baum?: Baumart | null;
};

type Bodenart = "wiese" | "trocken" | "savanne" | "steppe" | "saftig" | "wueste" | "roterde" | "lava" | "salz" | "strand" | "lavastrand" | "tundra";
/** `ton` färbt Sand, `wiese` färbt das Gras. */
export const bodenarten: Record<Bodenart, { sand?: boolean; strand?: boolean; ton?: Farbe; wiese?: Farbe }> = {
  wiese: {},
  saftig: { wiese: [0.75, 1.35, 0.8] },
  trocken: { wiese: [2.1, 1.45, 1.1] },
  savanne: { wiese: [3, 1.95, 1] },
  steppe: { wiese: [1.7, 1.35, 0.9] },
  tundra: { wiese: [1.5, 0.95, 0.9] },
  wueste: { sand: true, ton: [0.4, 0.3, 0.185] },
  roterde: { sand: true, ton: [0.33, 0.13, 0.055] },
  lava: { sand: true, ton: [0.075, 0.068, 0.066] },
  salz: { sand: true, ton: [0.78, 0.77, 0.74] },
  strand: { strand: true, ton: [0.62, 0.52, 0.37] },
  lavastrand: { strand: true, ton: [0.09, 0.083, 0.08] },
};
export const wasserfarben = {
  klar: [0.01, 0.026, 0.03],
  blau: [0.012, 0.05, 0.11],
  gruen: [0.025, 0.09, 0.06],
  tuerkis: [0.03, 0.27, 0.28],
  braun: [0.13, 0.085, 0.04],
} satisfies Record<string, Farbe>;

export const bauplaene: Record<string, Bauplan> = { ...deutschland, ...europa, ...vorderasien, ...suedasien, ...ostasien, ...afrika, ...nordamerika, ...suedamerika, ...ozeanien, ...welt, ...ergaenzt };

/** Baut die Gebäude eines Plans. Jede Stadt würfelt ihre Häuser anders aus. */
export function baueStadt(plan: Bauplan): Bau {
  const bau = new Bau(plan.grund, [...plan.bild].reduce((s, c) => (s * 31 + c.charCodeAt(0)) | 0, 7));
  plan.baue(bau);
  return bau;
}
