import type { Mix } from "../daten/auswertung.ts";
import { strecke, weich } from "./fahrt.ts";

/** Was am Himmel los ist. Alle Werte gehen von 0 bis 1. */
export type Himmel = {
  /** Wie dicht die Wolken sind. Unter 0,3 ist der Himmel frei, ab 0,8 geschlossen. */
  decke: number;
  /** Wie grau und dunkel das Licht wird. */
  grau: number;
  regen: number;
  flocken: number;
  schneedecke: number;
};

/** Wie viel Wolken in Prozent wie aussehen sollen. */
export function wolkenbild(prozent: number): Pick<Himmel, "decke" | "grau"> {
  const p = strecke(prozent, 0, 100);
  return { decke: 0.26 + 0.54 * p, grau: 0.85 * weich(strecke(p, 0.55, 1)) };
}

/**
 * Das echte Wetter einer Stunde oder eines Tages, gemittelt über Deutschland. Ein Mittel aus zehn Orten
 * ist immer kleiner als ein einzelner Schauer, deshalb zählen schon Zehntelmillimeter als Regen.
 */
export function himmelAus(himmel: Mix["himmel"], taeglich: boolean): Himmel {
  const kraeftig = taeglich ? 0.3 : 0.7;
  // 1 Zentimeter Neuschnee entspricht ungefähr 1,4 Millimeter Wasser.
  const schnee = himmel.schneefall * 1.4;
  const regen = Math.max(0, himmel.niederschlag - schnee);
  return {
    ...wolkenbild(himmel.bewoelkung),
    regen: strecke(regen, 0.02, kraeftig) ** 0.7,
    flocken: strecke(schnee, 0.02, kraeftig * 0.6) ** 0.7,
    schneedecke: strecke(himmel.schneehoehe, 0.3, 4),
  };
}
